import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import { createStoryIntro } from '../core/story-intro.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import story from '../stories/pinocchio/index.js';
import { NOSE_CINEMATIC, GROW_AT, TREEHOUSE_LAYOUT, TREEHOUSE_POSE, TREEHOUSE_STEPS } from '../stories/pinocchio/treehouse-scene.js';
import { FILM_GROW, TREEHOUSE_FILM } from '../stories/pinocchio/treehouse-watch.js';
import { DANCE_CINEMATIC } from '../stories/pinocchio/alive-scene.js';

// The growing nose belongs to scene 5 only: a tap on Pinocchio there plays a camera
// moment (close-up, then back) while the nose grows four times; the next tap brings
// it back. No other scene has a nose tap.
const FACTORIES = story.load().sceneFactories;
const build = id => {
  const loader = createSceneLoader(THREE, { services: { audio: { playCue() { return true; } } } });
  const index = FACTORIES.findIndex(entry => entry.id === id);
  return { loader, scene: loader.load(FACTORIES[index], index) };
};
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };

test('only scene 5 lets the nose grow; no scene has a separate nose target (scene 2 has a dance close-up, scene 3 the skip round the fountain, scene 10 the real-boy moment)', () => {
  for (const { id } of FACTORIES) {
    if (story.scenes.find(scene => scene.id === id)?.kind === 'reading') continue;
    const { loader, scene } = build(id);
    assert.ok(!scene.tapTargets.some(t => t.id === 'pinocchio-nose'), `${id} has no nose tap`);
    const pinocchio = scene.tapTargets.find(t => t.id === 'pinocchio');
    assert.equal(Boolean(pinocchio.cinematic), ['alive', 'square', 'treehouse', 'playtime', 'shore', 'belly', 'swim', 'home'].includes(id), `${id}: tap cinematic only in scene 2 (dance), 3 (skip), 5 (nose), 6 (home), 7 (swim), 8 (sneeze), 9 (paddle) and 10 (real boy)`);
    loader.unload();
  }
});

test('scene 5: a tap plays the nose cinematic and grows the nose four times; the next tap brings it back', () => {
  const { loader, scene } = build('treehouse');
  run(scene, 1.5); // not watching: the story has happened
  const target = scene.tapTargets.find(t => t.id === 'pinocchio');
  const nose = () => scene.scene.getObjectByName('Nose peg').scale.z;
  const short = nose();
  assert.equal(target.cinematic(), NOSE_CINEMATIC);
  target.onTap({});
  run(scene, GROW_AT[1] + .5);
  assert.equal(target.cinematic(), null, 'no second cinematic while it grows');
  run(scene, NOSE_CINEMATIC.duration);
  const long = nose();
  assert.ok(long > short * 10, 'a long nose');
  assert.ok(scene.scene.getObjectByName('Nose twigs').visible, 'leaves');
  assert.ok(scene.scene.getObjectByName('Second sparrow').visible, 'birds');
  assert.equal(target.cinematic(), null, 'the next tap is a plain one');
  target.onTap({});
  run(scene, 3);
  assert.ok(Math.abs(nose() - short) < .01, 'back to normal');
  assert.equal(target.cinematic(), NOSE_CINEMATIC, 'and it can start again');
  loader.unload();
});

test('the nose cinematic starts and ends at the camera, closes in on the face, then steps back, never through the ground or the tree', () => {
  const T = TREEHOUSE_LAYOUT, P = T.pinocchio;
  for (const angle of [0, 1.5, -2.5]) for (const scale of [1, 1.45]) {
    const orbit = createSceneOrbit(TREEHOUSE_POSE);
    orbit.setDistanceScale(scale);
    orbit.nudge(angle);
    const moment = createStoryIntro(NOSE_CINEMATIC);
    const start = orbit.pose();
    moment.play();
    let last = moment.apply(start, scale).position, fastest = 0, closest = Infinity;
    assert.ok(Math.hypot(...last.map((v, i) => v - start.position[i])) < 1e-6, 'starts where the camera is');
    for (let frame = 0; frame <= NOSE_CINEMATIC.duration * 60; frame++) {
      const { position } = moment.apply(orbit.pose(), scale);
      assert.ok(position[1] > 1.2, 'above the ground');
      assert.ok(Math.hypot(position[0] - T.tree.x, position[2] - T.tree.z) > 3.2, 'clear of the giant tree');
      closest = Math.min(closest, Math.hypot(position[0] - P.x, position[2] - P.z));
      fastest = Math.max(fastest, Math.hypot(...position.map((v, i) => v - last[i])));
      last = position;
      moment.update(1 / 60);
    }
    assert.ok(closest < 2.2 * scale, 'a close-up of his face');
    assert.ok(fastest < .45, `moves smoothly (${fastest.toFixed(2)} per frame)`);
    assert.deepEqual(moment.apply(start, scale), start, 'ends back on the normal pose');
  }
});

test('scene 2: once alive, a tap on Pinocchio dances with a close-up camera moment (not twice at once)', () => {
  const { loader, scene } = build('alive');
  const target = scene.tapTargets.find(t => t.id === 'pinocchio');
  scene.watch.start();
  scene.watch.update(1 / 60); scene.update(1 / 60);
  assert.equal(target.cinematic(), null, 'not before he comes alive (the night in the film)');
  scene.reset();
  run(scene, 1);
  assert.equal(target.cinematic(), DANCE_CINEMATIC);
  assert.ok(DANCE_CINEMATIC.fromPose && DANCE_CINEMATIC.keys.every(key => key.t > 0 && key.t < DANCE_CINEMATIC.duration && key.distance <= 2.2));
  target.onTap({});
  run(scene, 1);
  assert.equal(target.cinematic(), null, 'no restart in the middle');
  run(scene, DANCE_CINEMATIC.duration);
  assert.equal(target.cinematic(), DANCE_CINEMATIC, 'again after it ends');
  loader.unload();
});

test('scene 5: the film tells the lie: the nose grows four times with leaves and birds, then pops back', () => {
  const { loader, scene } = build('treehouse');
  const target = scene.tapTargets.find(t => t.id === 'pinocchio');
  const nose = () => scene.scene.getObjectByName('Nose peg').scale.z;
  let now = 0;
  const to = t => { for (; now < t; now += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  scene.watch.start();
  to(TREEHOUSE_FILM.lie - .5);
  const short = nose();
  assert.equal(target.cinematic(), null, 'no nose tap while the film tells it');
  to(TREEHOUSE_FILM.lie + FILM_GROW[3] + 1);
  assert.ok(nose() > short * 10, 'a long nose');
  assert.ok(scene.scene.getObjectByName('Second sparrow').visible, 'birds');
  to(TREEHOUSE_FILM.end + 2);
  assert.ok(Math.abs(nose() - short) < .01, 'short again at the end');
  scene.reset(); // the film is over
  run(scene, 1);
  assert.equal(target.cinematic(), NOSE_CINEMATIC, 'and the child can make it grow');
  loader.unload();
});
