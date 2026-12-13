import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/little-mermaid/index.js';
import { MERMAIDS } from '../stories/little-mermaid/mermaids.js';
import { seaFloorHeight } from '../stories/little-mermaid/sea-floor.js';

function build() {
  const loader = createSceneLoader(THREE);
  return { loader, scene: loader.load(story.load().sceneFactories[0], 0) };
}
const run = (scene, seconds) => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };

test('the Little Mermaid and her two sisters are in the middle of the scene and tappable', () => {
  const { loader, scene } = build();
  const ids = scene.tapTargets.map(target => target.id);
  for (const id of ['little-mermaid', 'sister-1', 'sister-2']) assert.ok(ids.includes(id), id);
  assert.equal(MERMAIDS.length, 3);
  for (const look of MERMAIDS) assert.ok(Math.hypot(look.x, look.z) < 2.2, `${look.id} near the center`);
  loader.unload();
});

test('mermaids have a humanoid upper body and a jointed tail instead of legs', () => {
  const { loader, scene } = build();
  for (const look of MERMAIDS) {
    const root = scene.scene.getObjectByName(look.name);
    const parts = new Set(), names = new Set();
    root.traverse(node => { if (node.userData.humanoidPart) parts.add(node.userData.humanoidPart); names.add(node.name); });
    for (const part of ['head', 'hair', 'torso', 'arm', 'hand']) assert.ok(parts.has(part), `${look.id} ${part}`);
    assert.ok(!parts.has('leg') && !parts.has('foot'), `${look.id} has no legs`);
    let joints = 0;
    root.traverse(node => { if (node.name === 'Mermaid tail joint') joints++; });
    assert.equal(joints, 6);
    assert.ok(names.has('Mermaid tail fin'));
  }
  loader.unload();
});

test('designs are original: no red hair with a green tail and a purple top', () => {
  const hue = hex => new THREE.Color(hex).getHSL({}).h * 360;
  for (const look of MERMAIDS) {
    const redHair = (hue(look.hair.color) < 15 || hue(look.hair.color) > 345) && new THREE.Color(look.hair.color).getHSL({}).s > .5;
    const greenTail = hue(look.tail) > 90 && hue(look.tail) < 160;
    const purpleTop = hue(look.top) > 260 && hue(look.top) < 300;
    assert.ok(!(redHair || greenTail || purpleTop), look.id);
  }
});

test('mermaids float above the sand while they swim and react', () => {
  const { loader, scene } = build();
  const tip = new THREE.Vector3();
  for (const id of ['little-mermaid', 'sister-1', 'sister-2']) scene.tapTargets.find(target => target.id === id).onTap({});
  for (let step = 0; step < 40; step++) {
    run(scene, .25);
    scene.scene.traverse(node => {
      if (node.name !== 'Mermaid tail fin') return;
      node.getWorldPosition(tip);
      assert.ok(tip.y > seaFloorHeight(tip.x, tip.z) + .05, `tail fin above the sand (${tip.y.toFixed(2)})`);
    });
  }
  loader.unload();
});

test('a tap spins the Little Mermaid and flips a sister, then they settle', () => {
  const { loader, scene } = build();
  const little = scene.scene.getObjectByName('Little Mermaid'), sister = scene.scene.getObjectByName('Big sister Coral');
  run(scene, 11); // after the opening (its story actions)
  scene.tapTargets.find(target => target.id === 'little-mermaid').onTap({}); // her story tap: a swim round the garden
  run(scene, 8);
  const yaw = little.rotation.y;
  scene.tapTargets.find(target => target.id === 'little-mermaid').onTap({});
  scene.tapTargets.find(target => target.id === 'sister-1').onTap({});
  run(scene, .6);
  assert.ok(Math.abs(little.rotation.y - yaw) > 1, 'spins');
  assert.ok(Math.abs(sister.rotation.x) > 1, 'flips');
  run(scene, 2);
  assert.equal(sister.rotation.x, 0);
  loader.unload();
});
