import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createRacingDuck } from '../models/racing-duck/model.js';
import { createTurntable, fitDistance } from '../models/racing-duck/turntable.js';
import { VIEW } from '../models/racing-duck/page.js';

const build = options => { const duck = createRacingDuck(THREE, options); duck.object.updateMatrixWorld(true); return duck; };
const cameraAt = (yaw, pitch, aspect) => {
  const camera = new THREE.PerspectiveCamera(VIEW.fov, aspect, .5, 200);
  camera.position.set(...createTurntable({ yaw, pitch }).position(VIEW.target, fitDistance(VIEW.fov, aspect, VIEW.radius, VIEW.half)));
  camera.lookAt(...VIEW.target);
  camera.updateMatrixWorld(true);
  return camera;
};

test('the duck stands on the ground on both wheels', () => {
  const { object } = build();
  const box = new THREE.Box3().setFromObject(object, true);
  assert.ok(Math.abs(box.min.y) < .005, `lowest point ${box.min.y}`);
  assert.ok(box.max.y > 4 && box.max.y < 5, `height ${box.max.y}`);
  for (const name of ['left wheel', 'right wheel'])
    assert.ok(Math.abs(new THREE.Box3().setFromObject(object.getObjectByName(name), true).min.y) < .005, name);
});

test('the whole duck stays in view through a full turn, in landscape and portrait', () => {
  const { object, update } = build(), point = new THREE.Vector3();
  for (const time of [0, 1.3]) {
    update(time);
    object.updateMatrixWorld(true);
    for (const aspect of [16 / 9, 1, 9 / 19.5]) for (let k = 0; k < 12; k++) for (const pitch of [.02, .13, .8, 1.45]) {
      const camera = cameraAt(k / 12 * Math.PI * 2, pitch, aspect);
      let far = 0;
      object.traverse(node => {
        const at = node.geometry?.attributes.position;
        for (let i = 0; i < (at?.count ?? 0); i++) { point.fromBufferAttribute(at, i).applyMatrix4(node.matrixWorld).project(camera); far = Math.max(far, Math.abs(point.x), Math.abs(point.y)); }
      });
      assert.ok(far < 1, `aspect ${aspect.toFixed(2)}, turn ${k}, pitch ${pitch}: ${far.toFixed(2)}`);
    }
  }
});

test('nothing hides the face, the vent or the engine at the start', () => {
  const { object } = build({ merge: false }), camera = cameraAt(VIEW.yaw, VIEW.pitch, 16 / 9), ray = new THREE.Raycaster();
  const seen = name => {
    const node = object.getObjectByName(name), at = new THREE.Vector3();
    node.isMesh ? new THREE.Box3().setFromObject(node, true).getCenter(at) : node.getWorldPosition(at);
    ray.set(camera.position, at.sub(camera.position).normalize());
    let hit = ray.intersectObject(object, true)[0]?.object;
    const path = [];
    for (; hit; hit = hit.parent) path.push(hit.name);
    return path;
  };
  for (const name of ['right pupil', 'left pupil', 'vent', 'right fan', 'right upper gear', 'right wheel', 'bill'])
    assert.ok(seen(name).includes(name), `${name}: ${seen(name)}`);
});

test('closed parts face outwards, also while the scarf moves', () => {
  const { object, update } = build({ merge: false });
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (const time of [0, .9, 2.4]) {
    update(time);
    object.traverse(node => {
      if (!node.isMesh || node.material.side === THREE.DoubleSide) return;
      const { position: p } = node.geometry.attributes, { index } = node.geometry, count = index?.count ?? p.count;
      if (node.parent.position.y === 3.29 && !node.name && node.material.color.r < .06) return; // open helmet patches
      let volume = 0;
      for (let i = 0; i < count; i += 3) {
        [a, b, c].forEach((v, k) => v.fromBufferAttribute(p, index ? index.getX(i + k) : i + k));
        volume += a.dot(b.cross(c)) / 6;
      }
      assert.ok(volume > 0, `${node.name || node.geometry.type} ${node.material.color.getHexString()}: ${volume}`);
    });
  }
});

test('the model is light enough for a phone', () => {
  let meshes = 0, triangles = 0;
  build().object.traverse(node => { if (node.isMesh) { meshes++; triangles += (node.geometry.index?.count ?? node.geometry.attributes.position.count) / 3; } });
  assert.ok(meshes < 200 && triangles < 30000, `${meshes} meshes, ${triangles} triangles`);
});

test('the turntable goes all the way round and never below the ground', () => {
  const table = createTurntable(VIEW), start = table.position([0, 0, 0], 10);
  for (let i = 0; i < 100; i++) table.drag(7, 0, 700);
  table.release(true);
  table.position([0, 0, 0], 10).forEach((n, i) => assert.ok(Math.abs(n - start[i]) < 1e-9));
  table.drag(0, -5000, 700);
  assert.ok(table.position([0, 0, 0], 10)[1] > 0);
  table.drag(0, 5000, 700);
  assert.ok(table.pitch < Math.PI / 2);
});
