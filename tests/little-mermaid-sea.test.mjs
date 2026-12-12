import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import { adaptStoryFraming } from '../core/story-framing.js';
import story from '../stories/little-mermaid/index.js';
import { SEA, seaFloorHeight } from '../stories/little-mermaid/sea-floor.js';

function build() {
  const loader = createSceneLoader(THREE);
  return { loader, scene: loader.load(story.load().sceneFactories[0], 0) };
}

test('the camera clears the floor and the cliffs all the way around, in landscape and portrait', () => {
  const { loader, scene } = build();
  const phone = adaptStoryFraming(scene.config.framing, 390 / 844).distanceScale;
  // Cliff rocks are baked into instanced batches: read each instance's position and size.
  const cliffs = [], m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  scene.scene.getObjectByName('Rock cliffs').traverse(node => {
    if (node.isInstancedMesh) for (let i = 0; i < node.count; i++) {
      node.getMatrixAt(i, m); m.decompose(p, q, s);
      cliffs.push(Math.hypot(p.x, p.z) - Math.max(s.x, s.z));
    } else if (node.isMesh) cliffs.push(Math.hypot(node.position.x, node.position.z) - Math.max(node.scale.x, node.scale.z));
  });
  assert.ok(cliffs.length >= 22);
  for (const scale of [1, phone, 1.45]) {
    const orbit = createSceneOrbit({ position: scene.position, target: scene.target });
    orbit.setDistanceScale(scale);
    for (let step = 0; step < 16; step++) {
      orbit.nudge(Math.PI / 8);
      const [x, y, z] = orbit.pose().position, r = Math.hypot(x, z);
      assert.ok(y - seaFloorHeight(x, z) > 1.5, `camera above the floor at scale ${scale}`);
      assert.ok(cliffs.every(inner => inner > r + .5), `camera outside the cliff ring at scale ${scale}`);
    }
  }
  loader.unload();
});

test('the diorama has scenery on every side and a quiet center for the story', () => {
  const { loader, scene } = build();
  const sectors = new Set();
  scene.scene.traverse(node => {
    if (!['Coral garden', 'Kelp'].includes(node.name)) return;
    const r = Math.hypot(node.position.x, node.position.z);
    assert.ok(r > 3 && r < SEA.rimRadius, `${node.name} sits on the play floor ring`);
    sectors.add(Math.floor((Math.atan2(node.position.x, node.position.z) + Math.PI) / (Math.PI / 4)));
  });
  assert.equal(sectors.size, 8, 'coral or kelp in all eight directions');
  for (const name of ['Water dome', 'Sea palace', 'Light ray', 'Bubbles']) assert.ok(scene.scene.getObjectByName(name), name);
  loader.unload();
});

test('ambient bubbles rise from the vents and the starfish tap adds more', () => {
  const { loader, scene } = build();
  const bubbles = scene.scene.getObjectByName('Bubbles');
  for (let i = 0; i < 300; i++) scene.update(1 / 60);
  const visible = () => { let n = 0; const m = new THREE.Matrix4(); for (let i = 0; i < bubbles.count; i++) { bubbles.getMatrixAt(i, m); if (m.elements[0] > 0) n++; } return n; };
  assert.ok(visible() > 0, 'vents release bubbles within five seconds');
  const before = visible();
  scene.tapTargets.find(target => target.id === 'starfish-1').onTap({});
  for (let i = 0; i < 30; i++) scene.update(1 / 60);
  assert.ok(visible() > before);
  scene.reset();
  assert.equal(visible(), 0);
  loader.unload();
});
