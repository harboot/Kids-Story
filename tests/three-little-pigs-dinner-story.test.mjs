import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/three-little-pigs/index.js';
import { SOUNDS } from '../stories/three-little-pigs/audio.js';
import { DINNER_LAYOUT as P, MOTHER_FROM, SHARE, SHARE_CINEMATIC } from '../stories/three-little-pigs/dinner-scene.js';
import { DINNER_STEPS as S } from '../stories/three-little-pigs/dinner-watch.js';

// Scene 10 tells its story (cinematic plan v2, user decision: Mother Pig comes in
// carrying a pie): Wolfie's tummy rumbles, he is sorry, Penny offers soup, Mother Pig
// walks in with the apple pie and sets it down, Wolfie eats and the party starts.
// Every other tap on the soup pot (in play) Penny shares the soup round to Wolfie.
const FACTORIES = story.load().sceneFactories;
const build = () => {
  let cues = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { cues.push(cue); return true; } } } });
  const index = FACTORIES.findIndex(entry => entry.id === 'dinner');
  return { loader, scene: loader.load(FACTORIES[index], index), cues: () => cues, clear: () => { cues = []; } };
};
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
const near = (object, spot, limit) => Math.hypot(object.position.x - spot.x, object.position.z - spot.z) < limit;
const parts = scene => {
  const find = id => scene.tapTargets.find(t => t.id === id);
  const pie = scene.scene.getObjectByName('Apple pie');
  const pieAt = () => pie.getWorldPosition(new THREE.Vector3());
  return { mother: find('mother-pig').object, penny: find('penny').object, pot: find('soup-pot'), pieAt };
};

test('scene 10 film: a rumble and sorry, a ladle of soup, Mother Pig brings the pie in, then everyone eats', () => {
  const { loader, scene, cues, clear } = build();
  const { mother, pieAt } = parts(scene);
  const onTable = pieAt();
  scene.watch.start();
  let time = 0;
  const until = when => { for (; time < when - 1e-9; time += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  until(S.rumble[0] + .5);
  assert.ok(cues().includes(SOUNDS.rumble), 'his tummy rumbles');
  assert.ok(near(mother, MOTHER_FROM, .1), 'Mother Pig is outside at the door');
  assert.ok(pieAt().distanceTo(onTable) > 1, 'with the pie in her hands');
  until((S.walk[0] + S.walk[1]) / 2);
  assert.ok(!near(mother, MOTHER_FROM, .5) && !near(mother, P.mother, .5), 'she walks in');
  assert.ok(Math.hypot(pieAt().x - mother.position.x, pieAt().z - mother.position.z) < .6, 'carrying the pie');
  clear();
  until(S.eat + .5);
  assert.ok(near(mother, P.mother, .05), 'at her place at the table');
  assert.ok(cues().includes(SOUNDS.slurp), 'Wolfie eats');
  assert.ok(pieAt().distanceTo(onTable) < .01, 'the pie on the table');
  scene.reset();
  assert.ok(near(mother, P.mother, .05) && mother.visible && pieAt().distanceTo(onTable) < .01, 'after the film all are at the table');
  loader.unload();
});

test('scene 10 story tap: every other tap on the soup pot Penny takes soup round to Wolfie, with a camera moment', () => {
  const { loader, scene, cues, clear } = build();
  const { penny, pot } = parts(scene);
  run(scene, .5);
  assert.equal(pot.cinematic(), SHARE_CINEMATIC);
  assert.ok(SHARE_CINEMATIC.fromPose && SHARE_CINEMATIC.keys.every(k => k.t > 0 && k.t < SHARE_CINEMATIC.duration));
  pot.onTap({});
  assert.equal(pot.cinematic(), null, 'no new one while it plays');
  run(scene, SHARE.dip);
  assert.ok(Math.hypot(penny.position.x - P.pot.x, penny.position.z - P.pot.z) < 1, 'Penny goes to the pot');
  clear();
  run(scene, SHARE.eat + .2 - SHARE.dip);
  assert.ok(Math.hypot(penny.position.x - P.wolfie.x, penny.position.z - P.wolfie.z) < 1, 'and takes the soup to Wolfie');
  assert.ok(cues().includes(SOUNDS.slurp), 'he eats');
  run(scene, SHARE.end + .5 - SHARE.eat - .2);
  assert.ok(near(penny, P.penny, .05), 'back at her place');
  assert.equal(pot.cinematic(), null, 'the next tap is the pot by itself');
  pot.onTap({});
  run(scene, 1);
  assert.equal(pot.cinematic(), SHARE_CINEMATIC, 'and then the story again');
  loader.unload();
});
