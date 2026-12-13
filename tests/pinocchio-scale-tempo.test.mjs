import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/pinocchio/index.js';

// Size and tempo rules for every scene (see AGENTS.md): no tappable character
// smaller than MIN_SIZE, the main character is the largest, and reactions never shake.
const MIN_SIZE = 1.4;
const SCENERY = /^(round-window$|workbench$|shavings$|fireplace$|cuckoo-clock$|toy-ship$|rocking-horse$|marionettes$|coat$|candle$|moon$|cypress-|pinocchio-nose$|fountain$|school-bell$|puppet-tent$|laundry$|curtain$|coins$|lanterns$|squirrel$|mushrooms$|stream$|carousel$|castle$|seesaw$|ferris$|lollipops$|balloons$|fireworks$|boat$|lighthouse$|waves$|ribs$|pool$|fish$|soup$)/; // scenery and parts, not figures
const MAIN = { workshop: 'geppetto', alive: 'stella', square: 'pinocchio', show: 'bruno', treehouse: 'stella', playtime: 'pinocchio', shore: 'big-blue', belly: 'geppetto', home: 'stella' }; // the main (largest) character of each scene

const FACTORIES = story.load().sceneFactories;
function build(index) {
  const loader = createSceneLoader(THREE, { services: { audio: { playCue() { return true; } } } });
  return { loader, scene: loader.load(FACTORIES[index], index) };
}
const eachScene = (name, fn) => FACTORIES.forEach((entry, index) => test(`${entry.id}: ${name}`, () => fn(index)));

function visibleSize(object) {
  object.updateWorldMatrix(true, true);
  const box = new THREE.Box3();
  object.traverse(node => {
    let hidden = false;
    for (let n = node; n && n !== object; n = n.parent) if (!n.visible) hidden = true;
    if (!node.isMesh || node.isInstancedMesh || node.material.visible === false || hidden) return;
    node.geometry.computeBoundingBox();
    box.union(node.geometry.boundingBox.clone().applyMatrix4(node.matrixWorld));
  });
  const size = box.getSize(new THREE.Vector3());
  return Math.max(size.x, size.y, size.z);
}

eachScene('no tappable character is too small, and the main character is the largest', index => {
  const { loader, scene } = build(index);
  const sizes = Object.fromEntries(scene.tapTargets.filter(t => !SCENERY.test(t.id)).map(t => [t.id, visibleSize(t.object)]));
  for (const [id, size] of Object.entries(sizes)) assert.ok(size >= MIN_SIZE, `${id} is ${size.toFixed(2)}, below ${MIN_SIZE}`);
  const mainId = MAIN[FACTORIES[index].id], { [mainId]: main, ...others } = sizes;
  assert.ok(main, `${mainId} is in the scene`);
  for (const [id, size] of Object.entries(others)) assert.ok(main > size * 1.1, `${mainId} (${main.toFixed(2)}) is larger than ${id} (${size.toFixed(2)})`);
  loader.unload();
});

eachScene('tap reactions are smooth: no joint jumps between frames, even late in a long session', index => {
  const { loader, scene } = build(index);
  for (let i = 0; i < 60 * 120; i++) scene.update(1 / 60);
  const nodes = [];
  scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const shown = node => { for (let n = node; n; n = n.parent) if (!n.visible) return false; return true; };
  const previous = nodes.map(node => ({ q: node.quaternion.clone(), shown: shown(node) }));
  let worst = 0, worstName = '';
  for (const round of [0, 1]) for (const target of scene.tapTargets) {
    target.onTap({});
    for (let frame = 0; frame < 60 * (round ? .7 : 3); frame++) { // the second round taps again mid-reaction
      scene.update(1 / 60);
      nodes.forEach((node, i) => {
        const now = shown(node);
        if (now && previous[i].shown) { const step = node.quaternion.angleTo(previous[i].q); if (step > worst) { worst = step; worstName = node.name; } }
        previous[i].q.copy(node.quaternion); previous[i].shown = now;
      });
    }
  }
  assert.ok(worst < .13, `${worstName} turns ${worst.toFixed(3)} rad in one frame`);
  loader.unload();
});
