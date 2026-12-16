import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/abc-land/index.js';
import { around } from '../stories/abc-land/layout.js';
import { SPACE_INTRO, SPACE_POSE, spaceGround } from '../stories/abc-land/space-scene.js';
import { adaptStoryFraming } from '../core/story-framing.js';
import { assertCameraClear, buildScene, checkMergeSafety, checkScaleAndTempo } from './helpers/story-checks.mjs';

checkScaleAndTempo(story, { scenery: /./ });
checkMergeSafety(story);

for (const aspect of [16 / 9, 9 / 16]) test(`space opening clears the deck and the base at aspect ratio ${aspect}`, () => {
  const { distanceScale } = adaptStoryFraming({ referenceAspect: 16 / 9, minVerticalFov: 42, ...SPACE_POSE.framing }, aspect);
  assert.equal(distanceScale, 1, 'portrait never steps the camera back from its spot');
  assertCameraClear(SPACE_INTRO, spaceGround, 30, distanceScale, SPACE_POSE);
});

test('around: 0° is straight ahead, 90° to the right, and the front faces the camera', () => {
  const ahead = around(0, 10), right = around(90, 10);
  assert.ok(Math.abs(ahead.x) < 1e-9 && Math.abs(ahead.z + 10) < 1e-9);
  assert.ok(Math.abs(right.x - 10) < 1e-9 && Math.abs(right.z) < 1e-9);
  for (const spot of [ahead, right, around(215, 16)]) {
    const front = [Math.sin(spot.yaw), Math.cos(spot.yaw)]; // local +z in the world
    const toCamera = [-spot.x, -spot.z].map(n => n / Math.hypot(spot.x, spot.z));
    assert.ok(front[0] * toCamera[0] + front[1] * toCamera[1] > .999);
  }
});

test('the space scene keeps the camera on its spot: turning and tilting move only the view', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 0);
  assert.equal(scene.config.rotateInPlace, true);
  assert.deepEqual(scene.position, [0, 1.6, 0]);
  assert.equal(scene.config.lookUpLimit, 60);
  assert.equal(scene.config.lookDownLimit, 25);
  loader.unload();
});
