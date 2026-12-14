import test from 'node:test';
import assert from 'node:assert/strict';
import { createTapFocus, focusAmount, focusLook, TAP_FOCUS } from '../core/tap-focus.js';

const pose = { position: [0, 4.2, 10.5], target: [0, 1, 0] };
const object = [2, 1, 3];
const run = (focus, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) focus.update(1 / 60); };
const distance = (a, b) => Math.hypot(...a.map((n, i) => n - b[i]));

test('a tap moves the camera 30% toward the object, then runs the reaction, then goes back', () => {
  const focus = createTapFocus();
  let reacted = 0;
  focus.focus(object, () => reacted++);
  assert.equal(reacted, 0, 'the reaction waits for the camera');
  run(focus, TAP_FOCUS.approach + .05);
  assert.equal(reacted, 1);
  const near = focus.apply(pose).position;
  const before = distance(pose.position, object);
  assert.ok(Math.abs(distance(near, object) - before * .7) < 1e-6, 'moved 30% of the distance');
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

// User (2026-12-14): a small object zooms in further, a double tap zooms 50%.
test('a small object gets a deeper zoom, a big one the plain 30%, never too close', () => {
  assert.equal(focusAmount({ radius: 3, distance: 10 }), .3, 'a house');
  assert.equal(focusAmount({}), .3, 'no size known');
  const flower = focusAmount({ radius: .15, distance: 10 });
  assert.ok(flower > .45 && flower <= .5, `a flower ${flower}`);
  assert.ok(focusAmount({ radius: .6, distance: 10 }) < flower, 'smaller means deeper');
  const near = focusAmount({ radius: .1, distance: 2 });
  assert.ok(near === .4, `a small object close by keeps a gap: ${near}`);
  assert.equal(focusAmount({ radius: .1, distance: 1 }), .3, 'never less than 30%');
  assert.equal(focusAmount({ radius: 3, distance: 10, double: true }), .5, 'double tap on a house');
  const deep = focusAmount({ radius: .15, distance: 10, double: true });
  assert.ok(deep > .65 && deep <= .7, `double tap on a flower ${deep}`);
  assert.ok(focusLook(.7) > focusLook(.5) && focusLook(.5) > TAP_FOCUS.look && focusLook(.3) === TAP_FOCUS.look);
});

test('a deeper zoom keeps the object near the middle of the view', () => {
  for (const amount of [.3, .5, .7]) {
    const focus = createTapFocus();
    focus.focus(object, null, { amount });
    run(focus, 1);
    const { position, target } = focus.apply(pose);
    const view = target.map((n, i) => n - position[i]), to = object.map((n, i) => n - position[i]);
    const dot = view.reduce((s, n, i) => s + n * to[i], 0);
    const angle = Math.acos(dot / Math.hypot(...view) / Math.hypot(...to)) * 180 / Math.PI;
    assert.ok(angle < 22, `${amount}: object ${angle.toFixed(1)}° off the middle`);
    assert.ok(Math.abs(distance(position, object) - distance(pose.position, object) * (1 - amount)) < 1e-6);
  }
});

test('a double tap deepens the zoom smoothly, without a second reaction, and holds again', () => {
  const focus = createTapFocus();
  let reacted = 0;
  assert.equal(focus.deepen(.5), false, 'nothing in focus');
  focus.focus(object, () => reacted++);
  run(focus, .2);
  assert.equal(focus.deepen(.5), true);
  assert.equal(reacted, 0, 'the first reaction still waits for the camera');
  let last = focus.apply(pose).position, worst = 0;
  for (let i = 0; i < 90; i++) {
    focus.update(1 / 60);
    const now = focus.apply(pose).position;
    worst = Math.max(worst, distance(now, last));
    last = now;
  }
  assert.equal(reacted, 1, 'one reaction for the two taps');
  assert.ok(worst < .25, `camera step ${worst.toFixed(3)} per frame`);
  assert.ok(Math.abs(distance(last, object) - distance(pose.position, object) * .5) < .01, 'moved 50%');
  run(focus, .4);
  assert.equal(focus.phase, 'hold');
  focus.deepen(.5);
  run(focus, .5);
  assert.equal(focus.phase, 'hold', 'a double tap holds the zoom again');
  focus.deepen(.3);
  assert.equal(focus.amount, .5, 'a deepen never zooms back out');
  run(focus, TAP_FOCUS.hold + TAP_FOCUS.back + .1);
  assert.equal(focus.active, false);
  focus.focus(object, null);
  assert.equal(focus.amount, .3, 'the next tap starts at 30% again');
});
