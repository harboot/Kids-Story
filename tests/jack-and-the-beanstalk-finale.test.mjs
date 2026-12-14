import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/jack-and-the-beanstalk/index.js';
import { SOUNDS } from '../stories/jack-and-the-beanstalk/audio.js';
import { FALL_INTRO, FALL_POSE, fallGround, createFallingBeanstalkScene } from '../stories/jack-and-the-beanstalk/falling-beanstalk-scene.js';
import { assertCameraClear, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

for (const scale of [1, PORTRAIT_SCALE]) test(`finale camera is clear at scale ${scale}`, () => {
  assertCameraClear(FALL_INTRO, fallGround, 34, scale, FALL_POSE);
});

test('the eighth and final scene cuts the beanstalk down and can replay', () => {
  const factories = story.load().sceneFactories;
  assert.equal(factories.length, 8);
  assert.equal(factories.at(-1).id, 'falling-beanstalk');
  const scene = new THREE.Scene(), cues = [];
  const finale = factories.at(-1).build({ THREE, scene, audio: { playCue: cue => cues.push(cue) } });
  const pivot = scene.getObjectByName('Beanstalk fall pivot'), cut = scene.getObjectByName('Fresh cut');
  assert.equal(scene.getObjectByName('Giant'), undefined);
  assert.equal(cut.visible, false);
  assert.equal(pivot.rotation.z, 0);
  for (let frame = 0; frame < 60 * 14; frame++) finale.update(1 / 60);
  assert.equal(cut.visible, true);
  assert.ok(pivot.rotation.z < -1.5);
  assert.equal(cues.filter(cue => cue === SOUNDS.stalkChop).length, 3);
  assert.ok(cues.includes(SOUNDS.stalkFall));
  finale.reset();
  assert.equal(pivot.rotation.z, 0);
  assert.equal(cut.visible, false);
});

test('reduced motion opens on the cut stump and fallen vine with no opening sounds', () => {
  const scene = new THREE.Scene(), cues = [];
  const finale = createFallingBeanstalkScene({ THREE, scene, reducedMotion: () => true,
    audio: { playCue: cue => cues.push(cue) } });
  assert.deepEqual(cues, []);
  assert.ok(scene.getObjectByName('Beanstalk fall pivot').rotation.z < -1.5);
  finale.tapTargets.find(target => target.id === 'bean-stump').onTap();
  assert.deepEqual(cues, [SOUNDS.leaves]);
});
