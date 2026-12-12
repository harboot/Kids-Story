import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/little-mermaid/index.js';

// Size and tempo rules for every scene (see AGENTS.md): no tappable object smaller
// than MIN_SIZE, the main character is the largest, and reactions never shake.
const MIN_SIZE = 1.4;
const SCENERY = /^(kelp-|coral-|shipwreck$|ship$|moon$|sky$|clouds$|waves$|bell$|orange-tree$|palace$|balcony$|whirlpool$|fountain$|lanterns$|sun$|foam$|rainbow$|cloud-|balloons-)/; // scenery, not figures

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
    for (let n = node; n && n !== object.parent; n = n.parent) if (!n.visible) hidden = true;
    if (!node.isMesh || node.isInstancedMesh || node.material.visible === false || hidden) return;
    node.geometry.computeBoundingBox();
    box.union(node.geometry.boundingBox.clone().applyMatrix4(node.matrixWorld));
  });
  const size = box.getSize(new THREE.Vector3());
  return Math.max(size.x, size.y, size.z);
}

eachScene('no tappable character, animal or treasure is too small, and the Little Mermaid is the largest', index => {
  const { loader, scene } = build(index);
  const sizes = Object.fromEntries(scene.tapTargets.filter(t => !SCENERY.test(t.id)).map(t => [t.id, visibleSize(t.object)]));
  for (const [id, size] of Object.entries(sizes)) assert.ok(size >= MIN_SIZE, `${id} is ${size.toFixed(2)}, below ${MIN_SIZE}`);
  const { 'little-mermaid': hero, ...others } = sizes;
  for (const [id, size] of Object.entries(others)) assert.ok(hero > size * 1.1, `the Little Mermaid (${hero.toFixed(2)}) is larger than ${id} (${size.toFixed(2)})`);
  loader.unload();
});

eachScene('the mermaids float above the sea floor', index => {
  if (['birthday', 'storm', 'beach', 'palace', 'garden', 'party', 'air'].includes(FACTORIES[index].id)) return; // at the surface or behind the rock (tails under the water), or on her new legs
  const { loader, scene } = build(index);
  for (const id of ['little-mermaid', 'sister-1', 'sister-2']) {
    const target = scene.tapTargets.find(t => t.id === id);
    if (!target) continue;
    target.object.updateWorldMatrix(true, true);
    const box = new THREE.Box3();
    target.object.traverse(node => { if (node.isMesh && node.material.visible !== false) box.expandByObject(node); });
    assert.ok(box.min.y > .05, `${id} bottom at ${box.min.y.toFixed(2)}`);
  }
  loader.unload();
});

eachScene('tap reactions are smooth: no joint jumps between frames, even late in a long session', index => {
  const { loader, scene } = build(index);
  for (let i = 0; i < 60 * 120; i++) scene.update(1 / 60); // two minutes in: large clock values
  const nodes = [];
  scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const shown = node => { for (let n = node; n; n = n.parent) if (!n.visible) return false; return true; };
  // Compare orientations as quaternions (Euler angles can flip between equal poses).
  const previous = nodes.map(node => ({ q: node.quaternion.clone(), shown: shown(node) }));
  let worst = 0, worstName = '';
  for (const target of scene.tapTargets) target.onTap({});
  for (let frame = 0; frame < 60 * 3; frame++) {
    scene.update(1 / 60);
    nodes.forEach((node, i) => {
      const now = shown(node);
      if (now && previous[i].shown) {
        const step = node.quaternion.angleTo(previous[i].q);
        if (step > worst) { worst = step; worstName = node.name; }
      }
      previous[i].q.copy(node.quaternion);
      previous[i].shown = now;
    });
  }
  assert.ok(worst < .13, `${worstName} turns ${worst.toFixed(3)} rad in one frame`);
  loader.unload();
});
