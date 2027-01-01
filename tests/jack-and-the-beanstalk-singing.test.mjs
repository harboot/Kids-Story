import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { KITCHEN_POSE } from '../stories/jack-and-the-beanstalk/giant-kitchen-scene.js';
import { SOUNDS } from '../stories/jack-and-the-beanstalk/audio.js';
import { SINGING_LOOK, SINGING_POSE, singingGround, createSingingHarpScene } from '../stories/jack-and-the-beanstalk/singing-harp-scene.js';
import { SINGING_FILM as F } from '../stories/jack-and-the-beanstalk/singing-harp-watch.js';
import { SINGING_CLOSE_UPS } from '../stories/jack-and-the-beanstalk/escape-gags.js';
import { assertCameraClear, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

for (const plan of [SINGING_LOOK, ...Object.values(SINGING_CLOSE_UPS)]) for (const scale of [1, PORTRAIT_SCALE]) {
  test(`singing harp camera stays clear (at ${plan.keys[0].look.join(', ')}, at scale ${scale})`, () => {
    assertCameraClear(plan, singingGround, 31, scale, SINGING_POSE);
  });
}
const advance = (scene, seconds) => {
  for (let frame = 0; frame < Math.round(seconds * 60); frame++) scene.update(1 / 60);
};
const film = chapter => {
  chapter.watch.start();
  let now = 0;
  return to => { for (; now < to - 1e-9; now += 1 / 60) { chapter.watch.update(1 / 60); chapter.update(1 / 60); } };
};

test('Jack catches the hen, brushes the harp, and carries her towards the door', () => {
  const root = new THREE.Scene(), cues = [];
  const scene = createSingingHarpScene({ THREE, scene: root, audio: { playCue: cue => cues.push(cue) } });
  const hen = root.getObjectByName('Golden hen'), giant = root.getObjectByName('Giant');
  const jack = root.getObjectByName('Jack'), harp = root.getObjectByName('Golden harp');
  assert.equal(SINGING_POSE, KITCHEN_POSE);
  const jackRest = jack.position.clone(), henRest = hen.position.clone();
  const to = film(scene);
  to(.02);
  const jackStart = jack.position.clone();
  const eyes = giant.getObjectByName('head').children.filter(part => part.name === 'eye');
  const start = eyes.map(eye => eye.scale.y);
  to(F.hug - 1);
  assert.ok(jack.position.y > .60);
  const palm = jack.getObjectByName('Open palm').getWorldPosition(new THREE.Vector3());
  assert.ok(palm.distanceTo(hen.position) < .52);
  to(F.bump + 2.6);
  assert.ok(Math.abs(harp.rotation.z) > .05);
  assert.ok(cues.includes(SOUNDS.harpAlarm));
  const arm = giant.getObjectByName('rightElbow');
  const restingArm = arm.rotation.x;
  to(F.wake + 1);
  assert.ok(arm.rotation.x < restingArm - .3, 'the giant jerks his arm awake');
  to(F.wake + 4);
  assert.ok(giant.getObjectByName('head').rotation.y > .3, 'the giant looks toward Jack');
  to(F.end - .1);
  assert.ok(jack.position.x > 7, 'he is at the door');
  assert.ok(eyes.some((eye, i) => eye.scale.y > start[i] * 3));
  assert.ok(eyes.some((eye, i) => eye.scale.y < start[i] * 2));
  assert.deepEqual(cues, [SOUNDS.goldHen, SOUNDS.henCatch, SOUNDS.harpAlarm, SOUNDS.giantStir, SOUNDS.kitchenLatch]);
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
