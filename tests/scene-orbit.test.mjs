import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSceneOrbit } from '../core/scene-orbit.js';

const close = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ≈ ${b}`);

test('orbit starts at the scene camera pose and keeps height and distance', () => {
  const orbit = createSceneOrbit({ position: [0, 4, 10], target: [0, 1, 0] });
  assert.deepEqual(orbit.pose(), { position: [0, 4, 10], target: [0, 1, 0] });
  orbit.drag(-200, 800); orbit.update(1 / 60);
  const { position } = orbit.pose();
  close(position[1], 4); close(Math.hypot(position[0], position[2]), 10);
});

test('a full-width drag turns half a circle and the angle wraps for 360 degrees', () => {
  const orbit = createSceneOrbit({ position: [0, 4, 10], target: [0, 1, 0] });
  orbit.drag(-800, 800); orbit.update(1 / 60);
  close(orbit.angle, Math.PI);
  orbit.drag(-800, 800); orbit.update(1 / 60);
  close(orbit.angle, 0, 1e-9);
  orbit.drag(400, 800); orbit.update(1 / 60);
  close(orbit.angle, Math.PI * 1.5);
});

test('releasing a drag coasts and stops; holding still stops at once', () => {
  const orbit = createSceneOrbit({ position: [3, 4, 9], target: [0, 1, 0] });
  orbit.drag(-30, 800); orbit.update(1 / 60);
  orbit.release();
  const before = orbit.angle;
  orbit.update(1 / 60);
  assert.ok(orbit.angle > before, 'coasts after release');
  for (let i = 0; i < 300; i++) orbit.update(1 / 60);
  assert.equal(orbit.velocity, 0);
  assert.equal(orbit.moving, false);
  orbit.drag(-30, 800); orbit.update(1 / 60);
  orbit.update(1 / 60);
  assert.equal(orbit.velocity, 0, 'a held finger stops the turn');
});

test('orbit rejects invalid poses and input', () => {
  assert.throws(() => createSceneOrbit({ position: [0, 5, 0], target: [0, 0, 0] }), RangeError);
  assert.throws(() => createSceneOrbit({ position: [0, 5], target: [0, 0, 0] }), TypeError);
  const orbit = createSceneOrbit({ position: [0, 4, 10], target: [0, 1, 0] });
  assert.equal(orbit.drag(NaN, 800), false);
  assert.equal(orbit.drag(10, 0), false);
  orbit.nudge(Math.PI / 2); close(orbit.angle, Math.PI / 2);
  orbit.reset(); assert.equal(orbit.angle, 0);
});
