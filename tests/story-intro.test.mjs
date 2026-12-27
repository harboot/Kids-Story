import test from 'node:test';
import assert from 'node:assert/strict';
import { createStoryIntro, DEFAULT_INTRO, validateIntro } from '../core/story-intro.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import { seaFloorHeight } from '../stories/little-mermaid/sea-floor.js';
import { assertCameraClear, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

const pose = { position: [0, 4.2, 10.5], target: [0, 1, 0] };
const close = (a, b, label) => a.forEach((n, i) => assert.ok(Math.abs(n - b[i]) < 1e-6, `${label}: ${a} vs ${b}`));
const run = (intro, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) intro.update(1 / 60); };
const dist = (a, b) => Math.hypot(...a.map((n, i) => n - b[i]));

test('the default cinematic lasts ten seconds and ends exactly on the normal pose', () => {
  const intro = createStoryIntro();
  assert.equal(intro.duration, DEFAULT_INTRO.duration);
  assert.equal(intro.active, false);
  intro.play();
  assert.ok(intro.apply(pose).position[1] > pose.position[1] * 1.8, 'starts high above the scene');
  run(intro, 9.9);
  assert.equal(intro.active, true);
  run(intro, .2);
  assert.equal(intro.active, false);
  close(intro.apply(pose).position, pose.position, 'end pose');
});

test('the default cinematic keeps the camera above the floor, inside the scene, and moving smoothly (landscape and portrait)', () => {
  // Each story checks its own cinematics: tests/<story>-camera.test.mjs (tests/helpers/story-checks.mjs).
  for (const scale of [1, PORTRAIT_SCALE]) assertCameraClear(DEFAULT_INTRO, seaFloorHeight, 21, scale);
});

test('a tap or drag hurries the cinematic to a smooth finish; replay restarts it', () => {
  const intro = createStoryIntro(DEFAULT_INTRO);
  intro.play();
  run(intro, 1);
  intro.hurry();
  run(intro, .3);
  assert.equal(intro.active, true);
  run(intro, .35);
  assert.equal(intro.active, false);
  intro.play();
  assert.equal(intro.active, true);
});

test('cinematic data is validated', () => {
  assert.throws(() => validateIntro({ duration: 3, keys: [] }));
  assert.throws(() => validateIntro({ duration: 3, keys: [{ t: 4, look: [0, 0, 0], angle: 0, distance: 1, height: 1 }] }));
  assert.throws(() => validateIntro({ ...DEFAULT_INTRO, endAngle: 1 }), /2π/);
});

test('a moment with world angles can circle all the way round, turning the short way between keys', () => {
  const plan = { duration: 6, fromPose: true, absolute: true, keys: [1, 2, 3, 4, 5].map((t, i) => ({ t, look: [0, 1, 0], angle: i * 1.5, distance: 8, height: 2 })) };
  const orbit = createSceneOrbit(pose);
  const intro = createStoryIntro(plan);
  intro.play();
  let last = intro.apply(orbit.pose()).position, fastest = 0;
  for (let frame = 0; frame <= plan.duration * 60; frame++) {
    const { position } = intro.apply(orbit.pose());
    fastest = Math.max(fastest, dist(position, last));
    last = position;
    intro.update(1 / 60);
  }
  assert.ok(fastest < .45, `camera moves ${fastest.toFixed(2)} per frame`);
  close(intro.apply(orbit.pose()).position, orbit.pose().position, 'ends on the normal pose');
});
