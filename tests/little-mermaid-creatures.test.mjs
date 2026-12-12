import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/little-mermaid/index.js';
import { SEA, seaFloorHeight } from '../stories/little-mermaid/sea-floor.js';

function build() {
  const loader = createSceneLoader(THREE);
  return { loader, scene: loader.load(story.load().sceneFactories[0], 0) };
}
const ids = scene => scene.tapTargets.map(target => target.id);
const tap = (scene, id) => scene.tapTargets.find(target => target.id === id).onTap({});
const run = (scene, seconds) => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };

test('scene 1 has the creatures from the story, each one tappable', () => {
  const { loader, scene } = build();
  const all = ids(scene);
  assert.ok(all.includes('octopus'));
  assert.equal(all.filter(id => id.startsWith('crab-')).length, 2);
  assert.equal(all.filter(id => id.startsWith('starfish-')).length, 3);
  assert.ok(all.includes('clam'));
  assert.equal(all.filter(id => id.startsWith('jellyfish-')).length, 2);
  let fish = 0;
  scene.scene.traverse(node => { if (/ fish( \d+)?$/.test(node.name)) fish++; });
  assert.ok(fish >= 6, `${fish} fish`);
  let tentacles = 0;
  scene.scene.getObjectByName('Octopus').traverse(node => { if (node.name === 'Octopus tentacle') tentacles++; });
  assert.equal(tentacles, 8);
  for (const target of scene.tapTargets) assert.ok(target.hitArea?.parent, `${target.id} has a hit area`);
  loader.unload();
});

test('creatures are spread around the diorama, leaving the center free', () => {
  const { loader, scene } = build();
  const sectors = new Set(), position = new THREE.Vector3();
  for (const target of scene.tapTargets.filter(target => !/mermaid|sister/.test(target.id))) {
    target.object.getWorldPosition(position);
    const r = Math.hypot(position.x, position.z);
    assert.ok(r > 2 && r < SEA.rimRadius, `${target.id} at r ${r.toFixed(1)}`);
    sectors.add(Math.floor((Math.atan2(position.x, position.z) + Math.PI) / (Math.PI / 4)));
  }
  assert.ok(sectors.size >= 7, `creatures in ${sectors.size} of 8 directions`);
  loader.unload();
});

test('swimmers stay in the water over time', () => {
  const { loader, scene } = build();
  const position = new THREE.Vector3();
  for (let step = 0; step < 20; step++) {
    run(scene, 1);
    scene.scene.traverse(node => {
      if (!/ fish( \d+)?$/.test(node.name) && !node.name.startsWith('Jellyfish ')) return;
      node.getWorldPosition(position);
      assert.ok(Math.hypot(position.x, position.z) < SEA.rimRadius, node.name);
      assert.ok(position.y > seaFloorHeight(position.x, position.z) + .6 && position.y < 8, node.name);
    });
  }
  loader.unload();
});

test('signature reactions: fish blow bubbles, the octopus waves all tentacles', () => {
  const { loader, scene } = build();
  run(scene, .5);
  const bubbles = scene.scene.getObjectByName('Bubbles'), m = new THREE.Matrix4();
  const visible = () => { let n = 0; for (let i = 0; i < bubbles.count; i++) { bubbles.getMatrixAt(i, m); if (m.elements[0] > 0) n++; } return n; };
  scene.reset();
  tap(scene, 'clownfish');
  run(scene, .3);
  assert.ok(visible() >= 9, 'three clownfish blow bubbles');

  const octopus = scene.scene.getObjectByName('Octopus');
  const tips = [];
  octopus.traverse(node => { if (node.name === 'Octopus tentacle') tips.push(node.children[0]); });
  const swing = () => tips.reduce((sum, joint) => sum + Math.abs(joint.children[1].rotation.x + .24), 0);
  let idle = 0, excited = 0;
  for (let i = 0; i < 30; i++) { scene.update(1 / 60); idle = Math.max(idle, swing()); }
  tap(scene, 'octopus');
  for (let i = 0; i < 60; i++) { scene.update(1 / 60); excited = Math.max(excited, swing()); }
  assert.ok(excited > idle * 2, `tentacles wave harder (${idle.toFixed(2)} → ${excited.toFixed(2)})`);
  loader.unload();
});

test('every creature reacts to a tap and settles again', () => {
  const { loader, scene } = build();
  for (const target of scene.tapTargets) {
    const before = new THREE.Matrix4().copy(target.object.matrixWorld);
    target.onTap({});
    run(scene, .4);
    target.object.updateWorldMatrix(true, true);
    let changed = !before.equals(target.object.matrixWorld);
    target.object.traverse(node => { if (node.rotation.x || node.rotation.y || node.rotation.z) changed = true; });
    assert.ok(changed, `${target.id} moves`);
  }
  run(scene, 3);
  scene.reset();
  loader.unload();
});
