import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/three-little-pigs/index.js';
import { BLOW, BLOW_CINEMATIC, DOOR, HUFF_INTRO, HUFF_LAYOUT as H, HUFF_STEPS as S } from '../stories/three-little-pigs/huff-scene.js';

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

test('scene 5 opening: Wolfie strolls up and knocks, blows the house down; it stays down to the end, then stands for play', () => {
  const { loader, scene, cues, clear } = build();
  const { wolfie, pip, heap } = parts(scene);
  assert.ok(HUFF_INTRO.duration <= 14 && S.settle <= HUFF_INTRO.duration);
  run(scene, .1);
  assert.ok(!near(wolfie.object, H.wolfie, 3), 'Wolfie starts away down by the road');
  run(scene, (S.knock[0] + S.knock[1]) / 2);
  assert.ok(near(wolfie.object, DOOR, .1), 'Wolfie knocks at the door');
  assert.ok(wolfie.object.getObjectByName('rightShoulder').rotation.x < -.8, 'his fist is up');
  assert.equal(heap.visible, false);
  run(scene, S.blow + 4 - (S.knock[0] + S.knock[1]) / 2);
  assert.ok(near(wolfie.object, H.wolfie, .02), 'back on his spot to blow');
  assert.equal(heap.visible, true, 'the house is blown down');
  assert.equal(pip.visible, true, 'Pip squeals in the heap');
  run(scene, S.settle - S.blow - 4 - .2);
  assert.equal(heap.visible, true, 'it stays down to the end of the opening');
  run(scene, .4);
  assert.equal(heap.visible, false, 'when play starts the house stands again');
  assert.equal(pip.visible, false, 'with Pip hidden inside');
  const first = new Set(cues());
  scene.reset();
  clear();
  run(scene, .1);
  assert.ok(!near(wolfie.object, H.wolfie, 3), 'a reset (the replay button) plays the opening again');
  run(scene, S.settle + .5);
  for (const cue of first) assert.ok(cues().includes(cue), 'with the same sounds');
  loader.unload();
});

test('scene 5 opening is calm: no joint, and Wolfie himself, turns more than 0.13 rad a frame', () => {
  const { loader, scene } = build();
  const { wolfie } = parts(scene);
  const joints = [wolfie.object];
  wolfie.object.traverse(node => { if (/Shoulder|Elbow|Hip|Knee|spine|chest|head/.test(node.name)) joints.push(node); });
  scene.update(1 / 60);
  const last = joints.map(j => j.quaternion.clone());
  let worst = 0;
  for (let i = 0; i < (S.settle + .5) * 60; i++) { scene.update(1 / 60); joints.forEach((j, k) => { worst = Math.max(worst, j.quaternion.angleTo(last[k])); last[k].copy(j.quaternion); }); }
  assert.ok(worst < .13, `worst step ${worst.toFixed(3)}`);
  loader.unload();
});

test('scene 5 story tap: while the house stands, a tap on Wolfie is his big blow with a camera moment; the heap rebuilds it', () => {
  const { loader, scene } = build();
  const { wolfie, pip, heap } = parts(scene);
  const house = scene.tapTargets.find(t => t.id === 'straw-house');
  assert.equal(wolfie.cinematic(), null, 'not during the opening');
  run(scene, S.settle + .5);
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
