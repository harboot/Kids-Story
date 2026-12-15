import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/malin-kundang/index.js';
import { FAREWELL_INTRO, FAREWELL_POSE, farewellGround } from '../stories/malin-kundang/farewell-scene.js';
import { assertCameraClear, buildScene, checkMergeSafety, checkScaleAndTempo, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

for (const scale of [1, PORTRAIT_SCALE]) test(`farewell camera clears the village at scale ${scale}`, () => {
  assertCameraClear(FAREWELL_INTRO, farewellGround, 30, scale, FAREWELL_POSE);
});
checkScaleAndTempo(story, { scenery: /^(fish-basket|sailboat)$/ });
checkMergeSafety(story);

test('Malin boards and sails away, and replay returns him to shore', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 0);
  const boat = scene.scene.getObjectByName('Malin’s wooden sailing boat');
  const malin = scene.scene.getObjectByName('Malin');
  assert.equal(malin.parent, scene.scene);
  const start = boat.position.clone();
  for (let frame = 0; frame < 60 * 14; frame++) scene.update(1 / 60);
  assert.equal(malin.parent, boat);
  assert.ok(boat.position.distanceTo(start) > 6);
  scene.reset();
  assert.equal(malin.parent, scene.scene);
  loader.unload();
});
