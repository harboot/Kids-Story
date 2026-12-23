import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/jack-and-the-beanstalk/index.js';
import { SOUNDS } from '../stories/jack-and-the-beanstalk/audio.js';
import { FALL_INTRO, FALL_POSE, RECHOP_INTRO, fallGround, createFallingBeanstalkScene } from '../stories/jack-and-the-beanstalk/falling-beanstalk-scene.js';
import { assertCameraClear, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

for (const scale of [1, PORTRAIT_SCALE]) test(`finale camera is clear at scale ${scale}`, () => {
  assertCameraClear(FALL_INTRO, fallGround, 34, scale, FALL_POSE);
  assertCameraClear(RECHOP_INTRO, fallGround, 34, scale, FALL_POSE);
});

test('scene 9 of ten cuts the beanstalk down and can replay', () => {
  const factories = story.load().sceneFactories;
  assert.equal(factories.length, 11);
  assert.deepEqual(factories.slice(6).map(({ id }) => id), ['cloud-run', 'down-beanstalk', 'falling-beanstalk', 'happy-home', 'full-story']);
  const scene = new THREE.Scene(), cues = [];
  const finale = factories[8].build({ THREE, scene, audio: { playCue: cue => cues.push(cue) } });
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

test('tapping the fallen vine raises it, and tapping Mother chops it again with dust on impact', () => {
  const scene = new THREE.Scene(), cues = [];
  const finale = createFallingBeanstalkScene({ THREE, scene, reducedMotion: () => true,
    audio: { playCue: cue => cues.push(cue) } });
  const vine = finale.tapTargets.find(target => target.id === 'fallen-vine');
  const mother = finale.tapTargets.find(target => target.id === 'mother');
  const dust = scene.getObjectByName('Impact dust');
  const axe = scene.getObjectByName('Mother’s woodcutting axe');
  const pivot = vine.object;
  const advance = seconds => { for (let frame = 0; frame < seconds * 60; frame++) finale.update(1 / 60); };

  assert.equal(mother.cinematic(), null);
  for (let cycle = 0; cycle < 2; cycle++) {
    vine.onTap();
    advance(1);
    assert.ok(pivot.rotation.z > -1.5 && pivot.rotation.z < 0);
    assert.equal(mother.cinematic(), null);
    advance(1.25);
    assert.equal(pivot.rotation.z, 0);
    assert.equal(mother.cinematic(), RECHOP_INTRO);
    mother.onTap();
    advance(.1);
    assert.equal(axe.visible, true);
    assert.equal(dust.visible, false);
    advance(10.5);
    assert.ok(pivot.rotation.z < -1.46);
    assert.equal(dust.visible, true);
    advance(3.1);
    assert.equal(dust.visible, false);
    assert.equal(mother.cinematic(), null);
  }
  assert.equal(cues.filter(cue => cue === SOUNDS.stalkChop).length, 6);
  assert.equal(cues.filter(cue => cue === SOUNDS.stalkFall).length, 2);
  finale.reset();
  assert.equal(dust.visible, false);
  assert.equal(mother.cinematic(), null);
});
