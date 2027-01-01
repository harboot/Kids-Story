import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { SOUNDS } from '../stories/jack-and-the-beanstalk/audio.js';
import { DESCENT_POSE, descentGround, createDownBeanstalkScene } from '../stories/jack-and-the-beanstalk/down-beanstalk-scene.js';
import { DESCENT_FILM as F } from '../stories/jack-and-the-beanstalk/down-beanstalk-watch.js';
import { DESCENT_CLOSE_UPS } from '../stories/jack-and-the-beanstalk/escape-gags.js';
import { assertCameraClear, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

for (const [id, plan] of Object.entries(DESCENT_CLOSE_UPS)) for (const scale of [1, PORTRAIT_SCALE]) {
  test(`the close-up of ${id} stays clear at scale ${scale}`, () => assertCameraClear(plan, descentGround, 34, scale, DESCENT_POSE));
}

const advance = (scene, seconds) => {
  for (let frame = 0; frame < Math.round(seconds * 60); frame++) scene.update(1 / 60);
};
const film = chapter => {
  chapter.watch.start();
  let now = 0;
  return to => { for (; now < to - 1e-9; now += 1 / 60) { chapter.watch.update(1 / 60); chapter.update(1 / 60); } };
};

test('Jack descends with the hen, the giant hand lets go, and Jack meets Mother', () => {
  const root = new THREE.Scene(), cues = [];
  const chapter = createDownBeanstalkScene({ THREE, scene: root, audio: { playCue: cue => cues.push(cue) } });
  const jack = root.getObjectByName('Jack'), hen = root.getObjectByName('Golden hen');
  const hand = root.getObjectByName('Giant hand above the clouds'), stalk = root.getObjectByName('Growing beanstalk');
  const rest = jack.position.clone();
  const to = film(chapter);
  to(.02);
  const start = jack.position.clone();
  assert.ok(start.y > 11);
  assert.equal(hen.parent, jack.getObjectByName('Jack’s pocket'));
  assert.equal(hand.visible, false);
  to(F.hold);
  assert.ok(jack.position.y < start.y - 1);
  assert.equal(hand.visible, true);
  const clouds = root.getObjectByName('Cloud bank over the beanstalk');
  const palm = hand.getObjectByName('Giant gripping finger').getWorldPosition(new THREE.Vector3());
  const shoulder = hand.getObjectByName('Giant shoulder');
  const sleeve = new THREE.Box3().setFromObject(hand.getObjectByName('Giant sleeve'));
  assert.ok(palm.y < clouds.position.y - 1.5, 'fingers are visible below the clouds');
  assert.ok(sleeve.containsPoint(shoulder.getWorldPosition(new THREE.Vector3())), 'sleeve reaches the shoulder');
  assert.ok(Math.abs(stalk.rotation.z) > .005);
  to(F.mother);
  assert.equal(hand.visible, false);
  assert.equal(jack.position.y, 0);
  to(F.end - .1);
  assert.ok(jack.position.distanceTo(root.getObjectByName('Mother').position) < 2.25);
  assert.deepEqual(cues, [SOUNDS.stalkCreak, SOUNDS.goldHen, SOUNDS.yardLanding, SOUNDS.goldHen]);
  chapter.reset();
  assert.deepEqual(jack.position.toArray(), rest.toArray(), 'it opens with him home');
  assert.equal(hand.visible, false);
});

test('reduced motion settles in the yard and tapping the vine still shakes it', () => {
  const root = new THREE.Scene(), cues = [];
  const chapter = createDownBeanstalkScene({
    THREE, scene: root, reducedMotion: () => true, audio: { playCue: cue => cues.push(cue) },
  });
  assert.equal(root.getObjectByName('Jack').position.y, 0);
  assert.equal(root.getObjectByName('Giant hand above the clouds').visible, false);
  assert.deepEqual(cues, []);
  chapter.tapTargets.find(target => target.id === 'beanstalk').onTap();
  advance(chapter, .9);
  assert.ok(Math.abs(root.getObjectByName('Growing beanstalk').rotation.z) > .005);
  assert.deepEqual(cues, [SOUNDS.stalkCreak]);
});
