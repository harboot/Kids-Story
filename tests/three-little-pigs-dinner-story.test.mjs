import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/three-little-pigs/index.js';
import { SOUNDS } from '../stories/three-little-pigs/audio.js';
import { DINNER_INTRO, DINNER_LAYOUT as P, DINNER_STEPS as S, MOTHER_FROM, SHARE, SHARE_CINEMATIC } from '../stories/three-little-pigs/dinner-scene.js';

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

test('scene 10 opening: a rumble and sorry, a ladle of soup, Mother Pig brings the pie in, then everyone eats together', () => {
  const { loader, scene, cues, clear } = build();
  const { mother, pieAt } = parts(scene);
  assert.ok(DINNER_INTRO.duration <= 14 && S.settle <= DINNER_INTRO.duration);
  const onTable = pieAt();
  run(scene, S.rumble + .3);
  assert.ok(cues().includes(SOUNDS.rumble), 'his tummy rumbles');
  assert.ok(near(mother, MOTHER_FROM, .1), 'Mother Pig is outside at the door');
  assert.ok(pieAt().distanceTo(onTable) > 1, 'with the pie in her hands');
  run(scene, (S.walk[0] + S.walk[1]) / 2 - S.rumble - .3);
  assert.ok(!near(mother, MOTHER_FROM, .5) && !near(mother, P.mother, .5), 'she walks in');
  assert.ok(Math.hypot(pieAt().x - mother.position.x, pieAt().z - mother.position.z) < .6, 'carrying the pie');
  clear();
  run(scene, S.eat + .3 - (S.walk[0] + S.walk[1]) / 2);
  assert.ok(near(mother, P.mother, .05), 'at her place at the table');
  assert.ok(cues().includes(SOUNDS.slurp), 'Wolfie eats');
  run(scene, S.settle - S.eat);
  assert.ok(pieAt().distanceTo(onTable) < .01, 'the pie on the table');
  const first = new Set(cues());
  scene.reset();
  clear();
  run(scene, .2);
  assert.ok(near(mother, MOTHER_FROM, .1), 'a reset (the replay button) plays the opening again');
  run(scene, S.settle + .5);
  for (const cue of first) assert.ok(cues().includes(cue), 'with the same sounds');
  loader.unload();
});

test('scene 10 opening is calm: no joint of Mother Pig or Wolfie turns more than 0.13 rad a frame', () => {
  const { loader, scene } = build();
  const { mother } = parts(scene);
  const joints = [mother];
  for (const object of [mother, scene.tapTargets.find(t => t.id === 'wolfie').object]) object.traverse(node => { if (/Shoulder|Elbow|Hip|Knee|spine|chest|head/.test(node.name)) joints.push(node); });
  scene.update(1 / 60);
  const last = joints.map(j => j.quaternion.clone());
  let worst = 0;
  for (let i = 0; i < (S.settle + .5) * 60; i++) { scene.update(1 / 60); joints.forEach((j, k) => { worst = Math.max(worst, j.quaternion.angleTo(last[k])); last[k].copy(j.quaternion); }); }
  assert.ok(worst < .13, `worst step ${worst.toFixed(3)}`);
  loader.unload();
});

test('scene 10 story tap: every other tap on the soup pot Penny takes soup round to Wolfie, with a camera moment', () => {
  const { loader, scene, cues, clear } = build();
  const { penny, pot } = parts(scene);
  assert.equal(pot.cinematic(), null, 'not during the opening');
  run(scene, S.settle + .5);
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
