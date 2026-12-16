import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/danau-toba/index.js';
import { INTRO, POSE, REPLAY, promiseGround } from '../stories/danau-toba/promise-scene.js';
import { LUNCH_INTRO, LUNCH_POSE, LUNCH_REPLAY, lunchGround } from '../stories/danau-toba/lunch-scene.js';
import { assertCameraClear, buildScene, checkMergeSafety, checkScaleAndTempo, PORTRAIT_SCALE, visibleSize } from './helpers/story-checks.mjs';

for (const scale of [1, PORTRAIT_SCALE]) {
  test(`Toba opening and replay cameras clear the valley at scale ${scale}`, () => {
    for (const plan of [INTRO, REPLAY]) assertCameraClear(plan, promiseGround, 35, scale, POSE);
    for (const plan of [LUNCH_INTRO, LUNCH_REPLAY]) assertCameraClear(plan, lunchGround, 35, scale, LUNCH_POSE);
  });
}
checkScaleAndTempo(story, { main: { promise: 'toba' }, scenery: /^(float|frog-stone|lunch-parcel|yard-hen|samosir)$/, retap: true });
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

test('Samosir gets up, takes the parcel, and can replay the sniff while the yard hen chases a grain', () => {
  const { scene, loader } = buildScene(story.load().sceneFactories, 1);
  const advance = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
  const parcel = scene.tapTargets.find(target => target.id === 'lunch-parcel');
  const hen = scene.tapTargets.find(target => target.id === 'yard-hen');
  const child = scene.scene.getObjectByName('Samosir');
  const grain = scene.scene.getObjectByName('Rolling rice grain');
  const startingParcel = parcel.object.position.clone();
  const startingHen = hen.object.position.clone();
  const crouchedSize = visibleSize(child);
  advance(13);
  assert.ok(visibleSize(child) >= 1.4);
  assert.ok(visibleSize(child) > crouchedSize);
  assert.ok(parcel.object.position.distanceTo(startingParcel) > 1);
  assert.ok(parcel.object.position.distanceTo(child.position) < 1);
  assert.equal(parcel.cinematic(), LUNCH_REPLAY);
  parcel.onTap();
  advance(1.5);
  assert.ok(scene.scene.getObjectByName('Rice steam').visible);
  advance(3);
  assert.equal(parcel.cinematic(), null);
  hen.onTap();
  advance(.85);
  assert.ok(hen.object.position.distanceTo(startingHen) > .7);
  assert.equal(grain.visible, true);
  advance(1.5);
  assert.ok(hen.object.position.distanceTo(startingHen) < .001);
  assert.equal(grain.visible, false);
  scene.reset();
  assert.ok(parcel.object.position.distanceTo(startingParcel) < .001);
  loader.unload();
});
