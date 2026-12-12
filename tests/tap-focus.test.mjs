import test from 'node:test';
import assert from 'node:assert/strict';
import { createTapFocus, TAP_FOCUS } from '../core/tap-focus.js';

const pose = { position: [0, 4.2, 10.5], target: [0, 1, 0] };
const object = [2, 1, 3];
const run = (focus, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) focus.update(1 / 60); };
const distance = (a, b) => Math.hypot(...a.map((n, i) => n - b[i]));

test('a tap moves the camera 20% toward the object, then runs the reaction, then goes back', () => {
  const focus = createTapFocus();
  let reacted = 0;
  focus.focus(object, () => reacted++);
  assert.equal(reacted, 0, 'the reaction waits for the camera');
  run(focus, TAP_FOCUS.approach + .05);
  assert.equal(reacted, 1);
  const near = focus.apply(pose).position;
  const before = distance(pose.position, object);
  assert.ok(Math.abs(distance(near, object) - before * .8) < 1e-6, 'moved 20% of the distance');
  run(focus, TAP_FOCUS.hold + TAP_FOCUS.back + .1);
  assert.equal(focus.active, false);
  assert.deepEqual(focus.apply(pose), pose, 'back at the normal pose');
});

test('a drag sends the camera back and still runs a waiting reaction', () => {
  const focus = createTapFocus();
  let reacted = 0;
  focus.focus(object, () => reacted++);
  run(focus, .2);
  focus.release();
  assert.equal(reacted, 1);
  assert.equal(focus.phase, 'out');
  run(focus, TAP_FOCUS.back);
  assert.equal(focus.active, false);
});

test('a second tap during a focus glides to the new object without a jump', () => {
  const focus = createTapFocus();
  let reacted = 0;
  focus.focus(object, () => reacted++);
  run(focus, 1);
  let last = focus.apply(pose).position, worst = 0;
  focus.focus([-3, .5, 2], () => reacted++);
  assert.equal(reacted, 2, 'the camera is already close: the reaction starts at once');
  for (let i = 0; i < 60; i++) {
    focus.update(1 / 60);
    const now = focus.apply(pose).position;
    worst = Math.max(worst, distance(now, last));
    last = now;
  }
  assert.ok(worst < .06, `camera step ${worst.toFixed(3)} per frame`);
});
