import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneKit } from '../core/scene-kit.js';
import { storyMetadata } from '../stories/catalog.js';
import { createWorkshopRoom } from '../stories/pinocchio/rooms.js';
import { createWorkshopScene, WORKSHOP_LAYOUT } from '../stories/pinocchio/workshop-scene.js';

const room = (options = {}) => {
  const scene = new THREE.Scene(), kit = createSceneKit(THREE, scene, { flatShading: true });
  return { scene, built: createWorkshopRoom({ THREE, scene, kit }, options) };
};

test('Pinocchio is listed in Choose Story with a placeholder thumbnail', () => {
  const meta = storyMetadata.pinocchio;
  assert.equal(meta.title, 'Pinocchio');
  assert.deepEqual(meta.scenes.map(s => s.id), ['workshop']);
  assert.ok(existsSync(new URL('../stories/pinocchio/thumbnail.jpg', import.meta.url)));
  assert.ok(existsSync(new URL('../stories/pinocchio/SCENES.md', import.meta.url)), 'the story folder documents its scenes');
});

test('the workshop is a doll\'s house: no solid front wall, only lines for it, its door and window', () => {
  const { scene, built } = room(WORKSHOP_LAYOUT.room);
  scene.updateMatrixWorld(true);
  const front = built.size.front;
  const ray = new THREE.Raycaster();
  for (const x of [-3, -2, -1, 0, 1, 1.6, 2.5, 3]) for (const y of [.4, 1, 1.6, 2.2, 2.7]) {
    ray.set(new THREE.Vector3(x, y, 12), new THREE.Vector3(0, 0, -1));
    const hit = ray.intersectObjects(scene.children, true).find(h => h.object.isMesh);
    assert.ok(hit, `looks into the room at ${x}, ${y}`);
    assert.ok(hit.point.z < front - .3, `nothing solid in the front plane at ${x}, ${y} (hit ${hit.object.name} at z ${hit.point.z.toFixed(2)})`);
  }
  assert.ok(built.outline.isLineSegments && built.outline.geometry.attributes.position.count >= 30, 'outline, gable, door and window');
  assert.ok(built.doorLines.isLineSegments);
  assert.equal(built.outline.raycast.length, 0, 'the lines never catch a tap');
});

test('the other walls stay solid and never fade', () => {
  const { built } = room();
  assert.deepEqual(built.walls.map(w => w.name).sort(), ['Back wall', 'Left wall', 'Right wall']);
  const scene = new THREE.Scene();
  const story = createWorkshopScene({ THREE, scene });
  for (let i = 0; i < 120; i++) story.update(1 / 60);
  const workshop = scene.getObjectByName('Geppetto workshop');
  let meshes = 0;
  workshop.traverse(o => {
    if (!o.isMesh || o.material.visible === false) return;
    meshes++;
    for (const m of [o.material].flat()) { assert.equal(m.transparent, false, `${o.name} is opaque`); assert.equal(m.opacity, 1); }
  });
  assert.ok(meshes > 3, 'walls, floor and roof are there');
});

test('the round window is in the back wall, so the stars can be seen through the open front', () => {
  const { scene, built } = room(WORKSHOP_LAYOUT.room);
  scene.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(new THREE.Vector3(built.roundWindow.x, built.roundWindow.y, 12), new THREE.Vector3(0, 0, -1));
  const hits = ray.intersectObjects(scene.children, true).filter(h => h.object.isMesh && /wall/i.test(h.object.name));
  assert.equal(hits.length, 0, 'the ray passes through the round window');
});

test('scene 1 tap targets are large enough to tap', () => {
  const scene = new THREE.Scene();
  const story = createWorkshopScene({ THREE, scene });
  scene.updateMatrixWorld(true);
  const box = new THREE.Box3(), size = new THREE.Vector3();
  for (const target of story.tapTargets) {
    if (target.id === 'pinocchio-nose') { assert.ok(target.hitArea.geometry.parameters.radius >= .3, 'the nose has a big hit area'); continue; }
    box.setFromObject(target.object).getSize(size);
    assert.ok(Math.max(size.x, size.y, size.z) >= 1.4, `${target.id} is ${Math.max(size.x, size.y, size.z).toFixed(2)}`);
  }
});
