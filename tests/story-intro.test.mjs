import test from 'node:test';
import assert from 'node:assert/strict';
import { createStoryIntro, STORY_INTRO } from '../core/story-intro.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import { seaFloorHeight } from '../stories/little-mermaid/sea-floor.js';

const pose = { position: [0, 4.2, 10.5], target: [0, 1, 0] };
const close = (a, b) => a.forEach((n, i) => assert.ok(Math.abs(n - b[i]) < 1e-9, `${a} vs ${b}`));

test('the intro lasts five seconds and ends exactly on the normal pose', () => {
  const intro = createStoryIntro();
  assert.equal(STORY_INTRO.duration, 5);
  assert.equal(intro.active, false);
  intro.play();
  const first = intro.apply(pose);
  assert.ok(first.position[1] > pose.position[1] * 1.8, 'starts high above the scene');
  for (let step = 0; step < 48; step++) intro.update(.1);
  assert.equal(intro.active, true, 'still playing just before five seconds');
  intro.update(.25);
  assert.equal(intro.active, false);
  close(intro.apply(pose).position, pose.position);
});

test('a tap or drag hurries the intro to a smooth finish instead of a cut', () => {
  const intro = createStoryIntro();
  intro.play();
  intro.update(1);
  intro.hurry();
  intro.update(.3);
  assert.equal(intro.active, true);
  intro.update(.35);
  assert.equal(intro.active, false);
  intro.play();
  assert.equal(intro.active, true, 'replay restarts it');
});

test('the camera stays above the sea floor and inside the cliffs during the intro, also in portrait', () => {
  for (const scale of [1, 1.45]) {
    const orbit = createSceneOrbit(pose);
    orbit.setDistanceScale(scale);
    const intro = createStoryIntro();
    intro.play();
    for (let t = 0; t <= 5; t += .05) {
      const { position: [x, y, z] } = intro.apply(orbit.pose());
      assert.ok(Math.hypot(x, z) < 21, `inside the cliffs at ${t.toFixed(2)}s`);
      assert.ok(y > seaFloorHeight(x, z) + 1.5, `above the floor at ${t.toFixed(2)}s`);
      intro.update(.05);
    }
  }
});
