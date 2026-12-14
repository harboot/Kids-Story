import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../core/story-timeline.js';

const run = (clock, seconds, each = () => {}) => { for (let i = 0; i < Math.round(seconds * 60); i++) { clock.update(1 / 60); each(); } };

test('easing helpers: smooth, span, hold and calm turns', () => {
  assert.equal(smooth(-1), 0); assert.equal(smooth(.5), .5); assert.equal(smooth(2), 1);
  assert.equal(span(3, [2, 4]), .5);
  assert.equal(hold(1, [2, 4], .5), 0);
  assert.equal(hold(3, [2, 4], .5), 1);
  assert.ok(hold(2.25, [2, 4], .5) > 0 && hold(2.25, [2, 4], .5) < 1, 'eases in');
  assert.equal(hold(5, [2, 4], .5), 0);
  assert.equal(turnToward(0, .01, 1 / 60), .01, 'arrives when close');
  assert.ok(Math.abs(turnToward(0, 1, 1 / 60) - 3.4 / 60) < 1e-12, 'at most 3.4 rad/s by default');
  assert.ok(turnToward(3, -3, 1 / 60) > 3, 'the short way round, across ±π');
});

test('a story clock fires each step once, settles when ready, and replays after a reset', () => {
  let ready = false, settles = 0, hops = 0;
  const clock = createStoryClock({ settle: 2, ready: () => ready, onSettle: () => settles++ });
  run(clock, 1.5, () => { if (clock.passed(1)) hops++; });
  assert.equal(hops, 1);
  assert.equal(clock.settled, false);
  run(clock, 1);
  assert.equal(clock.settled, false, 'waits while someone is still busy');
  ready = true;
  clock.update(1 / 60);
  assert.equal(clock.settled, true);
  assert.equal(clock.active, false);
  run(clock, 1);
  assert.equal(settles, 1, 'onSettle runs once');
  clock.reset();
  assert.equal(clock.settled, false);
  hops = 0;
  run(clock, 1.5, () => { if (clock.passed(1)) hops++; });
  assert.equal(hops, 1, 'the opening plays its cues again after a reset');
});

test('a story clock never hangs: play starts `grace` seconds after the settle', () => {
  const clock = createStoryClock({ settle: 2, ready: () => false, grace: 1 });
  run(clock, 2.9);
  assert.equal(clock.settled, false);
  run(clock, .2);
  assert.equal(clock.settled, true);
});

test('with reduced motion the story clock goes straight to the settle', () => {
  const clock = createStoryClock({ settle: 12, reducedMotion: () => true });
  clock.update(1 / 60);
  assert.equal(clock.settled, true);
  assert.ok(clock.t >= 12);
  assert.throws(() => createStoryClock({}), TypeError);
});

test('an action clock runs once from start to its duration, then stops by itself', () => {
  let ended = 0, steps = 0;
  const action = createActionClock(1, { onEnd: () => ended++ });
  assert.equal(action.active, false);
  assert.equal(action.update(1 / 60), -1);
  action.start();
  let last = 0;
  run(action, 2, () => { if (action.passed(.5)) steps++; if (action.passed(1)) steps += 10; if (action.active) last = action.t; });
  assert.equal(steps, 11, 'each step once, the last one too');
  assert.equal(action.active, false);
  assert.equal(ended, 1);
  assert.ok(last < 1);
  action.start(); action.update(.1); action.reset();
  assert.equal(action.active, false);
  assert.throws(() => createActionClock(0), TypeError);
});

test('a story tap tells the story on every other tap, never while busy, and keeps it for later during the action', () => {
  let settled = false, busy = false, stories = 0, reactions = 0;
  const action = createActionClock(2);
  const plan = { duration: 2, fromPose: true, keys: [] };
  const tap = createStoryTap({ plan, ready: () => settled && !action.active && !busy, playing: () => action.active,
    start: () => { stories++; action.start(); }, react: () => reactions++ });
  // During the opening: the usual reaction, no camera moment.
  assert.equal(tap.cinematic(), null);
  assert.equal(tap.onTap(), 'reaction');
  settled = true;
  // First tap after the settle: the story, with its camera moment.
  assert.equal(tap.cinematic(), plan);
  assert.equal(tap.onTap(), 'story');
  assert.equal(stories, 1);
  // A tap during the action: a reaction, and the story stays for the tap after.
  assert.equal(tap.cinematic(), null);
  assert.equal(tap.onTap(), 'reaction');
  run(action, 2.1);
  assert.equal(tap.onTap(), 'reaction', 'the tap after the story is the usual reaction');
  assert.equal(tap.onTap(), 'story', 'then the story again');
  run(action, 2.1);
  busy = true;
  tap.onTap();
  assert.equal(tap.onTap(), 'reaction', 'never while the figure is busy');
  busy = false;
  assert.equal(tap.onTap(), 'story');
  assert.equal(stories, 3);
  tap.reset();
  assert.equal(tap.storyNext, true);
  assert.throws(() => createStoryTap({}), TypeError);
});
