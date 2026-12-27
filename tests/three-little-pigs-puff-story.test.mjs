import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/three-little-pigs/index.js';
import { SOUNDS } from '../stories/three-little-pigs/audio.js';
import { DOOR, PUFF_BLOW, PUFF_BLOW_CINEMATIC, PUFF_LAYOUT as P } from '../stories/three-little-pigs/puff-scene.js';
import { PUFF_FILM, PUFF_STEPS as S } from '../stories/three-little-pigs/puff-watch.js';

// Scene 6 tells its story (cinematic plan v2, user decisions): Pod and Pip are seen
// inside only at the windows; Wolfie walks up, knocks, steps back and blows the stick
// house down in the opening; it stays down to the end of the opening, then stands
// again when play starts. A tap on Wolfie while it stands is his big blow.
const FACTORIES = story.load().sceneFactories;
const build = () => {
  let cues = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { cues.push(cue); return true; } } } });
  const index = FACTORIES.findIndex(entry => entry.id === 'puff');
  return { loader, scene: loader.load(FACTORIES[index], index), cues: () => cues, clear: () => { cues = []; } };
};
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
const near = (object, spot, limit) => Math.hypot(object.position.x - spot.x, object.position.z - spot.z) < limit;
const parts = scene => {
  const find = id => scene.tapTargets.find(t => t.id === id);
  return {
    wolfie: find('wolfie'), house: find('stick-house'), heapPigs: [find('pod').object, find('pip').object],
    windowPigs: [find('pod-window').object, find('pip-window').object],
  };
};

test('scene 6 film: pigs at the windows, Wolfie knocks and blows the house down, two pigs squeal in the sticks', () => {
  const { loader, scene, cues } = build();
  const { wolfie, heapPigs, windowPigs } = parts(scene);
  scene.watch.start();
  let time = 0;
  const until = when => { for (; time < when - 1e-9; time += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  until(1);
  assert.ok(windowPigs.every(pig => pig.visible), 'Pod and Pip peek out of the windows');
  assert.ok(heapPigs.every(pig => !pig.visible));
  assert.ok(!near(wolfie.object, P.wolfie, 3), 'Wolfie starts away down the footpath');
  until(S.knock[0] + 2);
  assert.ok(near(wolfie.object, DOOR, .1), 'Wolfie knocks at the door');
  assert.ok(wolfie.object.getObjectByName('rightShoulder').rotation.x < -.8, 'his fist is up');
  assert.ok(cues().includes(SOUNDS.knock), 'tok tok tok');
  until(PUFF_FILM.help);
  assert.ok(near(wolfie.object, P.wolfie, .02), 'back on his spot to blow');
  assert.ok(heapPigs.every(pig => pig.visible), 'the house is down, two pigs squeal in the sticks');
  assert.ok(windowPigs.every(pig => !pig.visible));
  scene.reset();
  assert.ok(heapPigs.every(pig => !pig.visible), 'after the film the house stands again');
  loader.unload();
});

test('scene 6 story tap: while the house stands, a tap on Wolfie is his big blow with a camera moment; the heap rebuilds it', () => {
  const { loader, scene } = build();
  const { wolfie, house, heapPigs } = parts(scene);
  run(scene, .5);
  assert.equal(wolfie.cinematic(), PUFF_BLOW_CINEMATIC);
  assert.ok(PUFF_BLOW_CINEMATIC.fromPose && PUFF_BLOW_CINEMATIC.keys.every(k => k.t > 0 && k.t < PUFF_BLOW_CINEMATIC.duration));
  wolfie.onTap({});
  assert.equal(wolfie.cinematic(), null, 'no new one while it plays');
  run(scene, PUFF_BLOW.end);
  assert.ok(heapPigs.every(pig => pig.visible), 'the house is blown down');
  assert.equal(wolfie.cinematic(), null, 'while it is down, taps on Wolfie are his usual reactions');
  house.onTap({});
  run(scene, 3.5);
  assert.ok(heapPigs.every(pig => !pig.visible), 'a tap on the heap rebuilds it');
  assert.equal(wolfie.cinematic(), PUFF_BLOW_CINEMATIC, 'and he can blow it down again');
  loader.unload();
});
