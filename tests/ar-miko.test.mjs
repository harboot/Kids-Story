import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import { AR_MIKO_CYCLE, AR_MIKO_HEIGHT, AR_MIKO_STEPS as S, createMikoAR } from '../stories/flying-monkey/ar-adapter.js';

const STEP = 1 / 30;
test('Miko stands on the real floor, flies a little round and nothing jumps', () => {
  const { object, update } = createMikoAR({ THREE }); object.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object, true); assert.ok(Math.abs(box.min.y) < .02, `lowest ${box.min.y}`); assert.ok(Math.abs(box.max.y - AR_MIKO_HEIGHT) < .05, `height ${box.max.y}`);
  const head = () => object.getObjectByName('Miko').getWorldPosition(new THREE.Vector3()); let last = head(), high = 0;
  for (let t = STEP; t < AR_MIKO_CYCLE * 2; t += STEP) { update(STEP); object.updateMatrixWorld(true); const now = head(); assert.ok(now.distanceTo(last) < .03, `jump at ${t}`); last = now; high = Math.max(high, now.y); const c = t % AR_MIKO_CYCLE; if (c > S.joy[1]) assert.ok(now.y < .03); }
  assert.ok(high > .12); let meshes = 0; object.traverse(node => { if (node.isMesh) meshes++; }); assert.ok(meshes < 200, `${meshes}`);
});

test('with reduced motion he stays where he is', () => {
  const { object, update } = createMikoAR({ THREE, reducedMotion: () => true }); for (let t = 0; t < AR_MIKO_CYCLE; t += STEP) { update(STEP); assert.ok(object.getObjectByName('Miko').position.length() < .02); }
});
