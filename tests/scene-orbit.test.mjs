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

test('dragging up or down raises the camera to 20° beyond 30% of its height, or lowers it by 30%, and it stays there', () => {
  const pose = { position: [0, 4.2, 10.5], target: [0, 1, 0] };
  const orbit = createSceneOrbit(pose);
  orbit.drag(0, 800, 2000, 600); orbit.release(); orbit.update(1 / 60);
  const highest = 1 + 10.5 * Math.tan(Math.atan2(3.2 * 1.3, 10.5) + 20 * Math.PI / 180);
  assert.ok(Math.abs(orbit.pose().position[1] - highest) < 1e-9, 'highest: 20° steeper than 30% above');
  for (let i = 0; i < 120; i++) orbit.update(1 / 60);
  assert.ok(Math.abs(orbit.pose().position[1] - highest) < 1e-9, 'stays raised');
  orbit.drag(0, 800, -75, 600);
  const halfway = orbit.pose().position[1];
  assert.ok(halfway > 4.2 && halfway < highest, 'in between, smoothly');
  orbit.drag(0, 800, -4000, 600);
  assert.ok(Math.abs(orbit.pose().position[1] - (1 + 3.2 * .7)) < 1e-9, 'lowest: 30% below');
  assert.equal(Math.hypot(orbit.pose().position[0], orbit.pose().position[2]), 10.5, 'the turning circle is unchanged');
  orbit.reset();
  assert.equal(orbit.pose().position[1], 4.2);
});

test('a turn limit keeps an interior scene to its open side: no full turn, it stops softly at the ends', () => {
  const orbit = createSceneOrbit({ position: [0, 4, 10], target: [0, 1, 0], turnLimit: 1 });
  assert.equal(orbit.turnLimit, 1);
  for (let i = 0; i < 40; i++) { orbit.drag(-200, 800); orbit.update(1 / 60); }
  orbit.release();
  for (let i = 0; i < 120; i++) orbit.update(1 / 60);
  assert.ok(Math.abs(orbit.angle - 1) < 1e-9, `held at the limit (${orbit.angle})`);
  assert.equal(orbit.moving, false, 'no coasting against the end');
  for (let i = 0; i < 80; i++) { orbit.drag(200, 800); orbit.update(1 / 60); }
  assert.ok(Math.abs(orbit.angle + 1) < 1e-9, 'and at the other end');
  orbit.nudge(-.5);
  assert.ok(Math.abs(orbit.angle + 1) < 1e-9, 'keys stop there too');
  assert.ok(orbit.pose().position[2] > 10 * Math.cos(1) - 1e-6, 'the camera stays on the open side');
  assert.throws(() => createSceneOrbit({ position: [0, 4, 10], target: [0, 1, 0], turnLimit: -1 }));
});

test('without a turn limit the orbit still turns all the way round', () => {
  const orbit = createSceneOrbit({ position: [0, 4, 10], target: [0, 1, 0] });
  assert.equal(orbit.turnLimit, null);
  for (let i = 0; i < 60; i++) { orbit.drag(-200, 800); orbit.update(1 / 60); }
  assert.ok(orbit.angle > 0 && orbit.angle < Math.PI * 2);
  let total = 0;
  for (let i = 0; i < 60; i++) { orbit.drag(-200, 800); total += 200 / 800 * Math.PI; orbit.update(1 / 60); }
  assert.ok(total > Math.PI * 2, 'more than a full turn was asked and allowed');
});

test('rotating in place keeps the eye fixed and pitches between the look-down and look-up limits', () => {
  const pitch = pose => Math.atan2(pose.target[1] - pose.position[1], Math.hypot(pose.target[0] - pose.position[0], pose.target[2] - pose.position[2])) * 180 / Math.PI;
  const orbit = createSceneOrbit({ position: [0, 1.6, 0], target: [0, .7, -10], rotateInPlace: true, lookUpLimit: 60, lookDownLimit: 25 });
  const start = orbit.pose();
  assert.deepEqual(start.position, [0, 1.6, 0]);
  assert.ok(Math.abs(pitch(start) - -5.14) < .1);
  orbit.drag(0, 1000, 1000, 1000); // all the way down the screen: look up
  assert.deepEqual(orbit.pose().position, [0, 1.6, 0]);
  assert.ok(Math.abs(pitch(orbit.pose()) - 60) < .01);
  orbit.drag(0, 1000, -2000, 1000); // all the way up: look down
  assert.deepEqual(orbit.pose().position, [0, 1.6, 0]);
  assert.ok(Math.abs(pitch(orbit.pose()) - -25) < .01);
  orbit.drag(500, 1000); orbit.update(1 / 60);
  assert.deepEqual(orbit.pose().position, [0, 1.6, 0], 'turning moves only the look target');
});

test('an orbit with lookUpLimit keeps its height and tips the view up when dragged up', () => {
  const pose = { position: [0, 2, 5], target: [0, 1, 0], lookUpLimit: 60 };
  const orbit = createSceneOrbit(pose);
  const start = orbit.pose();
  orbit.drag(0, 100, -1000, 100);
  orbit.update(1 / 60);
  const up = orbit.pose();
  assert.deepEqual(up.position, start.position);
  const pitch = Math.atan2(up.target[1] - up.position[1], Math.hypot(up.target[0] - up.position[0], up.target[2] - up.position[2]));
  assert.ok(Math.abs(pitch - Math.PI / 3) < 1e-9, `looks 60° up (${pitch})`);
  // Without lookUpLimit an orbit still lowers itself and keeps looking at its target.
  const plain = createSceneOrbit({ position: pose.position, target: pose.target });
  plain.drag(0, 100, -1000, 100);
  plain.update(1 / 60);
  assert.ok(plain.pose().position[1] < 2);
  assert.deepEqual(plain.pose().target, pose.target);
});

test('a drag straight up or down reports a change so the camera is posed again', () => {
  const orbit = createSceneOrbit({ position: [0, 2, 5], target: [0, 1, 0] });
  orbit.drag(0, 100, 20, 100);
  assert.equal(orbit.update(1 / 60), true);
  assert.equal(orbit.update(1 / 60), false);
});

test('optional orbit clearance keeps clear poses and changes distance instead of limiting yaw', () => {
  const pose = { position: [0, 4, 5], target: [0, 1, 0], lookUpLimit: 55 };
  const ground = (x, z) => z < -3 ? 7 : 0;
  const orbit = createSceneOrbit({ ...pose, orbitGround: ground });
  const plain = createSceneOrbit(pose);
  assert.deepEqual(orbit.pose(), plain.pose());
  for (const camera of [orbit, plain]) {
    camera.drag(0, 800, 1000, 600);
    camera.update(1 / 60);
  }
  assert.deepEqual(orbit.pose(), plain.pose(), 'downward view unchanged in clear space');
  orbit.reset();
  orbit.nudge(Math.PI);
  const back = orbit.pose();
  assert.ok(back.position[2] < -1 && back.position[2] >= -3, 'moves inward on the obstructed side');
  assert.deepEqual(back.target, pose.target);
  orbit.nudge(Math.PI);
  assert.equal(orbit.angle, 0, 'turns freely beyond the rear');
});
