import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { SOUNDS } from '../stories/jack-and-the-beanstalk/audio.js';
import { CASTLE_LOOK, CLOUD_POSE, cloudGround, createAboveCloudsScene } from '../stories/jack-and-the-beanstalk/above-clouds-scene.js';
import { cloudStoryAt } from '../stories/jack-and-the-beanstalk/above-clouds-watch.js';
import { BRIDGE_HEIGHT } from '../stories/jack-and-the-beanstalk/cloud-castle.js';
import { assertCameraClear, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

for (const plan of [CASTLE_LOOK]) for (const scale of [1, PORTRAIT_SCALE]) {
  test(`above the clouds camera stays clear (${plan.duration}s, scale ${scale})`, () => {
    assertCameraClear(plan, cloudGround, 34, scale, CLOUD_POSE);
  });
}

const advance = (scene, seconds) => {
  for (let frame = 0; frame < Math.round(seconds * 60); frame++) scene.update(1 / 60);
};
const film = (chapter, storyAt) => {
  chapter.watch.start();
  let now = 0;
  return to => {
    for (; storyAt(now) < to - 1e-9 && now < 90; now += 1 / 60) { chapter.watch.update(1 / 60); chapter.update(1 / 60); }
  };
};

test('Jack climbs, pushes the cloud aside, and reaches the castle bridge', () => {
  const scene = new THREE.Scene(), cues = [];
  const chapter = createAboveCloudsScene({ THREE, scene, audio: { playCue: cue => cues.push(cue) } });
  const jack = chapter.tapTargets[0].object;
  const cloud = scene.getObjectByName('Jack’s face cloud');
  const to = film(chapter, cloudStoryAt);
  to(.02);
  const cloudStart = cloud.position.x, start = jack.position.clone();
  to(3.3);
  assert.ok(jack.position.y > start.y + 1);
  assert.ok(jack.getObjectByName('leftShoulder').rotation.x < -.8);
  to(6.7);
  assert.equal(jack.position.y, BRIDGE_HEIGHT);
  assert.ok(cloud.position.x > cloudStart + 2);
  to(13);
  assert.ok(jack.position.z < start.z - 2);
  assert.deepEqual(cues, [SOUNDS.skyLeaf, SOUNDS.skyPuff, SOUNDS.skyReveal]);
  chapter.reset();
  assert.equal(jack.position.y, BRIDGE_HEIGHT, 'it opens with him on the bridge');
  assert.ok(cloud.position.x > cloudStart + 2);
});

test('reduced motion starts on the bridge and the giant knocker still moves on tap', () => {
  const scene = new THREE.Scene(), cues = [];
  const chapter = createAboveCloudsScene({
    THREE, scene, reducedMotion: () => true, audio: { playCue: cue => cues.push(cue) },
  });
  assert.equal(chapter.tapTargets[0].object.position.y, BRIDGE_HEIGHT);
  assert.deepEqual(cues, []);
  const door = chapter.tapTargets.find(target => target.id === 'giant-door');
  door.onTap();
  advance(chapter, .93);
  assert.ok(Math.abs(scene.getObjectByName('Giant door knocker').rotation.x) > .1);
  assert.deepEqual(cues, [SOUNDS.skyKnock]);
});

test('castle curiosities activate independently and reset on replay', () => {
  const root = new THREE.Scene(), cues = [];
  const chapter = createAboveCloudsScene({ THREE, scene: root, audio: { playCue: cue => cues.push(cue) } });
  const yard = root.getObjectByName('Castle curiosities');
  assert.equal(yard.visible, true);
  const targets = new Map(chapter.tapTargets.map(target => [target.id, target]));
  cues.length = 0;
  for (const id of ['chick-armour', 'hiccup-teapot', 'confused-sign', 'sleepy-bells']) targets.get(id).onTap();
  advance(chapter, .77);
  assert.ok(root.getObjectByName('Armour chick').visible);
  assert.ok(root.getObjectByName('Tea bubble').visible);
  assert.ok(root.getObjectByName('Confused arrow').rotation.y > .3);
  assert.ok(Math.abs(root.getObjectByName('Sleepy chime').rotation.z) > .05);
  assert.deepEqual(cues, [SOUNDS.armorChirp, SOUNDS.teaHiccup, SOUNDS.signSpin, SOUNDS.sleepyBells]);
  chapter.reset();
  chapter.watch.start();
  chapter.update(1 / 60);
  assert.equal(yard.visible, false, 'the film has the castle before the surprises');
  assert.equal(root.getObjectByName('Armour chick').visible, false);
  assert.equal(root.getObjectByName('Confused arrow').rotation.y, 0);
});

test('the castle is enlarged and birds travel beneath the rainbow', () => {
  const root = new THREE.Scene();
  const chapter = createAboveCloudsScene({ THREE, scene: root, reducedMotion: () => true });
  const rainbow = root.getObjectByName('Great rainbow');
  const flock = root.getObjectsByProperty('name', 'Flying castle bird');
  assert.equal(rainbow.children.length, 7);
  assert.equal(flock.length, 8);
  assert.ok(root.getObjectByName('Giant’s castle').scale.x > 1.3);
  const start = flock[0].position.clone();
  const wing = flock[0].getObjectByName('Flying bird wing');
  const atRest = wing.rotation.z;
  advance(chapter, .7);
  assert.ok(flock[0].position.distanceTo(start) > .5);
  assert.ok(Math.abs(wing.rotation.z - atRest) > .05);
  chapter.reset();
  assert.ok(flock[0].position.distanceTo(start) < .001);
});
