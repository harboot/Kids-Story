import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/three-little-pigs/index.js';
import { BLOW, BLOW_CINEMATIC, DOOR, HUFF_LAYOUT as H } from '../stories/three-little-pigs/huff-scene.js';
import { HUFF_FILM, HUFF_STEPS as S } from '../stories/three-little-pigs/huff-watch.js';

// Scene 5 tells its story (cinematic plan v2, user decisions): Wolfie strolls up,
// knocks, steps back and blows the straw house down in the opening; it stays down
// to the end of the opening, then stands again when play starts (Pip hidden). A tap
// on Wolfie while it stands is his big blow with a camera moment.
const FACTORIES = story.load().sceneFactories;
const build = () => {
  let cues = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { cues.push(cue); return true; } } } });
  const index = FACTORIES.findIndex(entry => entry.id === 'huff');
  return { loader, scene: loader.load(FACTORIES[index], index), cues: () => cues, clear: () => { cues = []; } };
};
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
const near = (object, spot, limit) => Math.hypot(object.position.x - spot.x, object.position.z - spot.z) < limit;
const parts = scene => ({
  wolfie: scene.tapTargets.find(t => t.id === 'wolfie'), pip: scene.tapTargets.find(t => t.id === 'pip').object,
  heap: scene.scene.getObjectByName('Straw heap'),
});

test('scene 5 film: Wolfie strolls up and knocks, blows the house down, and Pip squeals in the straw', () => {
  const { loader, scene, cues } = build();
  const { wolfie, pip, heap } = parts(scene);
  scene.watch.start();
  let time = 0;
  const until = when => { for (; time < when - 1e-9; time += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  until(.1);
  assert.ok(!near(wolfie.object, H.wolfie, 3), 'Wolfie starts away down by the road');
  until(S.knock[0] + 2);
  assert.ok(near(wolfie.object, DOOR, .1), 'Wolfie knocks at the door');
  assert.ok(wolfie.object.getObjectByName('rightShoulder').rotation.x < -.8, 'his fist is up');
  assert.equal(heap.visible, false);
  until(HUFF_FILM.pip);
  assert.ok(near(wolfie.object, H.wolfie, .02), 'back on his spot to blow');
  assert.equal(heap.visible, true, 'the house is blown down');
  assert.equal(pip.visible, true, 'Pip squeals in the heap');
  assert.ok(cues().length >= 3);
  scene.reset();
  assert.equal(heap.visible, false, 'after the film the house stands again');
  assert.equal(pip.visible, false, 'with Pip hidden inside');
  loader.unload();
});

test('scene 5 story tap: while the house stands, a tap on Wolfie is his big blow with a camera moment; the heap rebuilds it', () => {
  const { loader, scene } = build();
  const { wolfie, pip, heap } = parts(scene);
  const house = scene.tapTargets.find(t => t.id === 'straw-house');
  run(scene, .5);
  assert.equal(wolfie.cinematic(), BLOW_CINEMATIC);
  assert.ok(BLOW_CINEMATIC.fromPose && BLOW_CINEMATIC.keys.every(k => k.t > 0 && k.t < BLOW_CINEMATIC.duration));
  wolfie.onTap({});
  assert.equal(wolfie.cinematic(), null, 'no new one while it plays');
  run(scene, BLOW.end);
  assert.equal(heap.visible, true, 'the house is blown down');
  assert.equal(pip.visible, true);
  assert.equal(wolfie.cinematic(), null, 'while it is down, taps on Wolfie are his usual reactions');
  house.onTap({});
  run(scene, 3.5);
  assert.equal(heap.visible, false, 'a tap on the heap rebuilds it');
  assert.equal(wolfie.cinematic(), BLOW_CINEMATIC, 'and he can blow it down again');
  loader.unload();
});
