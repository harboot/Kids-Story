import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { SOUNDS } from '../stories/jack-and-the-beanstalk/audio.js';
import { createHappyHomeScene, DANCE_LOOK, HOME_CLOSE_UPS, HOME_LAYOUT as L, HOME_POSE, homeGround } from '../stories/jack-and-the-beanstalk/happy-home-scene.js';
import { HOME_FILM as F } from '../stories/jack-and-the-beanstalk/happy-home-watch.js';
import { assertCameraClear, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

for (const plan of [DANCE_LOOK, ...Object.values(HOME_CLOSE_UPS)]) for (const scale of [1, PORTRAIT_SCALE]) {
  test(`happy home camera stays clear (at ${plan.keys[0].look.join(', ')}, scale ${scale})`, () => {
    assertCameraClear(plan, homeGround, 31, scale, HOME_POSE);
  });
}
const advance = (scene, seconds, each = () => {}) => {
  for (let frame = 0; frame < Math.round(seconds * 60); frame++) { scene.update(1 / 60); each(); }
};
const build = (options = {}) => {
  const root = new THREE.Scene(), cues = [];
  const chapter = createHappyHomeScene({ THREE, scene: root, audio: { playCue: cue => cues.push(cue) }, ...options });
  return { root, cues, chapter, targets: new Map(chapter.tapTargets.map(target => [target.id, target])) };
};
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

const film = chapter => {
  chapter.watch.start();
  let now = 0;
  return (to, each = () => {}) => { for (; now < to - 1e-9; now += 1 / 60) { chapter.watch.update(1 / 60); chapter.update(1 / 60); each(); } };
};

test('an egg is laid, Jack leads the cow home, the pail fills and Mother hugs him', () => {
  const { root, cues, chapter } = build();
  const jack = root.getObjectByName('Jack'), mother = root.getObjectByName('Mother'), cow = root.getObjectByName('Cow');
  const milk = root.getObjectByName('Fresh milk'), rope = root.getObjectByName('Cow lead rope');
  const rest = cow.position.clone();
  const to = film(chapter);
  to(F.plan - .2);
  assert.equal(root.getObjectByName('Laid golden egg').visible, true);
  assert.equal(milk.visible, false);
  to(F.home + .2);
  const start = cow.position.clone();
  assert.equal(rope.visible, true);
  let apart = Infinity;
  const watch = () => { apart = Math.min(apart, flat(cow.position, jack.position), flat(cow.position, mother.position)); };
  to(F.milk, watch);
  assert.ok(flat(cow.position, L.cow) < .01);
  assert.equal(rope.visible, false);
  assert.ok(apart > 1, `the cow never walks into anyone (${apart.toFixed(2)})`);
  to(F.hug + 3);
  assert.equal(milk.visible, true);
  assert.ok(flat(jack.position, mother.position) < .7);
  assert.ok(mother.getObjectByName('rightShoulder').rotation.x < -.5, 'her arms are round him');
  to(F.end - .1);
  assert.ok(flat(jack.position, L.jack) < .01);
  assert.ok(cues.includes(SOUNDS.goldEgg) && cues.includes(SOUNDS.moo) && cues.includes(SOUNDS.party));
  chapter.reset();
  assert.deepEqual(cow.position.toArray(), rest.toArray(), 'it opens with the cow home');
  assert.notDeepEqual(start.toArray(), rest.toArray());
  assert.equal(milk.visible, true);
});

test('reduced motion shows the happy yard; Jack dances on every other tap', () => {
  const { root, cues, chapter, targets } = build({ reducedMotion: () => true });
  assert.deepEqual(cues, []);
  assert.equal(root.getObjectByName('Fresh milk').visible, true);
  assert.equal(root.getObjectByName('Laid golden egg').visible, true);
  const jack = targets.get('jack');
  assert.equal(jack.cinematic(), DANCE_LOOK);
  assert.equal(jack.onTap(), 'story');
  advance(chapter, 2.2);
  assert.ok(Math.abs(jack.object.rotation.y - L.jack.yaw) > 1);
  assert.deepEqual(cues, [SOUNDS.party]);
  advance(chapter, 3.5);
  assert.equal(jack.cinematic(), null);
  assert.equal(jack.onTap(), 'reaction');
});

test('the cow splashes the milk, the hen lays up to three eggs, and the sprout stretches', () => {
  const { root, cues, chapter, targets } = build({ reducedMotion: () => true });
  targets.get('cow').onTap();
  targets.get('bean-sprout').onTap();
  advance(chapter, .8);
  assert.deepEqual(cues, [SOUNDS.moo, SOUNDS.milkPour, SOUNDS.sproutPop]);
  assert.ok(root.getObjectsByProperty('name', 'Milk drop').some(drop => drop.visible));
  assert.ok(root.getObjectByName('Sprout stem').scale.y > 2);
  const shown = () => root.getObjectsByProperty('name', 'Laid golden egg').filter(egg => egg.visible).length;
  for (const count of [2, 3, 1]) {
    targets.get('golden-hen').onTap();
    advance(chapter, 2.8);
    assert.equal(shown(), count);
  }
});
