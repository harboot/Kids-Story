import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { KITCHEN_POSE } from '../stories/jack-and-the-beanstalk/giant-kitchen-scene.js';
import { SOUNDS } from '../stories/jack-and-the-beanstalk/audio.js';
import { SINGING_LOOK, SINGING_POSE, singingGround, createSingingHarpScene } from '../stories/jack-and-the-beanstalk/singing-harp-scene.js';
import { singingStoryAt } from '../stories/jack-and-the-beanstalk/singing-harp-watch.js';
import { assertCameraClear, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

for (const plan of [SINGING_LOOK]) for (const scale of [1, PORTRAIT_SCALE]) {
  test(`singing harp camera stays clear (${plan.duration}s at scale ${scale})`, () => {
    assertCameraClear(plan, singingGround, 31, scale, SINGING_POSE);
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

test('Jack catches the hen, brushes the harp, and carries her towards the door', () => {
  const root = new THREE.Scene(), cues = [];
  const scene = createSingingHarpScene({ THREE, scene: root, audio: { playCue: cue => cues.push(cue) } });
  const hen = root.getObjectByName('Golden hen'), giant = root.getObjectByName('Giant');
  const jack = root.getObjectByName('Jack'), harp = root.getObjectByName('Golden harp');
  assert.equal(SINGING_POSE, KITCHEN_POSE);
  const jackRest = jack.position.clone(), henRest = hen.position.clone();
  const to = film(scene, singingStoryAt);
  to(.02);
  const jackStart = jack.position.clone();
  const eyes = giant.getObjectByName('head').children.filter(part => part.name === 'eye');
  const start = eyes.map(eye => eye.scale.y);
  to(5.55);
  assert.ok(jack.position.y > .60);
  const palm = jack.getObjectByName('Open palm').getWorldPosition(new THREE.Vector3());
  assert.ok(palm.distanceTo(hen.position) < .52);
  to(6.72);
  assert.ok(harp.rotation.z > .08);
  assert.ok(cues.includes(SOUNDS.harpAlarm));
  const arm = giant.getObjectByName('rightElbow');
  const restingArm = arm.rotation.x;
  to(8.91);
  assert.ok(arm.rotation.x < restingArm - .3, 'the giant jerks his arm awake');
  to(9.99);
  assert.ok(giant.getObjectByName('head').rotation.y > .3, 'the giant looks toward Jack');
  to(13.5);
  assert.ok(jack.position.x > 3);
  assert.ok(eyes.some((eye, i) => eye.scale.y > start[i] * 3));
  assert.ok(eyes.some((eye, i) => eye.scale.y < start[i] * 2));
  assert.deepEqual(cues, [SOUNDS.goldHen, SOUNDS.henCatch, SOUNDS.harpAlarm, SOUNDS.giantStir]);
  scene.reset();
  assert.deepEqual(jack.position.toArray(), jackRest.toArray(), 'it opens with him at the door');
  assert.deepEqual(hen.position.toArray(), henRest.toArray());
  assert.notDeepEqual(jackStart.toArray(), jackRest.toArray());
});

test('reduced motion settles the rescue and exposes the door and harp', () => {
  const cues = [];
  const scene = createSingingHarpScene({ THREE, scene: new THREE.Scene(), reducedMotion: () => true,
    audio: { playCue: cue => cues.push(cue) } });
  const targets = new Map(scene.tapTargets.map(target => [target.id, target]));
  assert.ok(targets.get('jack').object.position.x > 3);
  assert.deepEqual(cues, []);
  targets.get('escape-door').onTap();
  targets.get('golden-harp').onTap();
  advance(scene, .69);
  assert.deepEqual(cues, [SOUNDS.kitchenLatch, SOUNDS.harpAlarm]);
});
