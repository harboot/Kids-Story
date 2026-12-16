import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/danau-toba/index.js';
import { INTRO, POSE, REPLAY, promiseGround } from '../stories/danau-toba/promise-scene.js';
import { assertCameraClear, buildScene, checkMergeSafety, checkScaleAndTempo, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

for (const scale of [1, PORTRAIT_SCALE]) {
  test(`Toba opening and replay cameras clear the valley at scale ${scale}`, () => {
    for (const plan of [INTRO, REPLAY]) assertCameraClear(plan, promiseGround, 35, scale, POSE);
  });
}
checkScaleAndTempo(story, { main: 'toba', scenery: /^(float|frog-stone)$/, retap: true });
checkMergeSafety(story);

test('the fish transforms in the opening and the float alternates transformation and a splash', () => {
  const { scene, loader } = buildScene(story.load().sceneFactories, 0);
  const advance = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
  const fish = scene.scene.getObjectByName('Golden fish');
  const woman = scene.scene.getObjectByName('The woman from the golden fish');
  const float = scene.tapTargets.find(target => target.id === 'float');
  const frog = scene.scene.getObjectByName('Frog');
  const stone = scene.tapTargets.find(target => target.id === 'frog-stone');

  assert.equal(woman.visible, false);
  advance(5);
  assert.equal(fish.visible, true);
  advance(9);
  assert.equal(fish.visible, false);
  assert.equal(woman.visible, true);
  assert.equal(float.cinematic(), REPLAY);
  float.onTap();
  advance(1.5);
  assert.equal(fish.visible, true);
  assert.equal(woman.visible, false);
  advance(7);
  assert.equal(woman.visible, true);
  assert.equal(float.cinematic(), null);
  float.onTap();
  advance(.5);
  assert.equal(fish.visible, true);
  assert.equal(woman.visible, true);
  stone.onTap();
  advance(.9);
  assert.ok(frog.position.x > 1.9);
  scene.reset();
  assert.equal(frog.position.x, 1.03);
  assert.equal(woman.visible, false);
  loader.unload();
});
