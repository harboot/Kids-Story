import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createShadowClock } from '../core/shadow-clock.js';

function fixture() {
  const scene = new THREE.Scene(), sun = new THREE.DirectionalLight();
  Object.assign(sun.shadow.camera, { left: -17, right: 17 });
  sun.shadow.mapSize.set(1024, 1024);
  const part = (radius, scale = 1) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 6, 4));
    mesh.scale.setScalar(scale); mesh.castShadow = true; scene.add(mesh); return mesh;
  };
  return { scene, clock: createShadowClock(scene, sun), body: part(1), eye: part(.03), folded: part(.03, .001) };
}
const refreshes = (fps, seconds = 4) => {
  const { scene, clock } = fixture();
  let count = 0, last = false;
  for (let i = 0; i < fps * seconds; i++) {
    clock.update(1 / fps);
    assert.ok(!(last && scene.userData.liveShadows), 'never two frames in a row');
    last = scene.userData.liveShadows;
    if (last) count++;
  }
  return count / seconds;
};
test('shadows follow at about 30 per second and never cost every frame', () => {
  assert.ok(Math.abs(refreshes(60) - 30) < 1);
  assert.ok(Math.abs(refreshes(120) - 30) < 1);
  assert.ok(Math.abs(refreshes(30) - 15) < 1, 'a slow phone draws them every second frame');
});
test('only parts too small to see stop casting, and a reset refreshes at once', () => {
  const { scene, clock, body, eye, folded } = fixture();
  clock.update(0);
  assert.ok(eye.castShadow, 'the scene may still be under construction');
  clock.update(1 / 60);
  assert.deepEqual([body.castShadow, eye.castShadow, folded.castShadow], [true, false, true]);
  clock.reset(); clock.update(0);
  assert.equal(scene.userData.liveShadows, true);
});
