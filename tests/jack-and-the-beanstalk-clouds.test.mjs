import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { SOUNDS } from '../stories/jack-and-the-beanstalk/audio.js';
import { CASTLE_LOOK, CLOUD_INTRO, CLOUD_POSE, cloudGround, createAboveCloudsScene } from '../stories/jack-and-the-beanstalk/above-clouds-scene.js';
import { BRIDGE_HEIGHT } from '../stories/jack-and-the-beanstalk/cloud-castle.js';
import { assertCameraClear, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

for (const plan of [CLOUD_INTRO, CASTLE_LOOK]) for (const scale of [1, PORTRAIT_SCALE]) {
  test(`above the clouds camera stays clear (${plan.duration}s, scale ${scale})`, () => {
    assertCameraClear(plan, cloudGround, 34, scale, CLOUD_POSE);
  });
}

const advance = (scene, seconds) => {
  for (let frame = 0; frame < Math.round(seconds * 60); frame++) scene.update(1 / 60);
};

test('Jack climbs, pushes the cloud aside, and reaches the castle bridge', () => {
  const scene = new THREE.Scene(), cues = [];
  const chapter = createAboveCloudsScene({ THREE, scene, audio: { playCue: cue => cues.push(cue) } });
  const jack = chapter.tapTargets[0].object;
  const cloud = scene.getObjectByName('Jack’s face cloud');
  const cloudStart = cloud.position.x, start = jack.position.clone();
  advance(chapter, 3.3);
  assert.ok(jack.position.y > start.y + 1);
  assert.ok(jack.getObjectByName('leftShoulder').rotation.x < -.8);
  advance(chapter, 3.4);
  assert.equal(jack.position.y, BRIDGE_HEIGHT);
  assert.ok(cloud.position.x > cloudStart + 2);
  advance(chapter, 6.5);
  assert.ok(jack.position.z < start.z - 2);
  assert.deepEqual(cues, [SOUNDS.skyLeaf, SOUNDS.skyPuff, SOUNDS.skyReveal]);
  chapter.reset();
  assert.deepEqual(jack.position.toArray(), start.toArray());
  assert.equal(cloud.position.x, cloudStart);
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
