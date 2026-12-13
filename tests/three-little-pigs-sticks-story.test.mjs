import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/three-little-pigs/index.js';
import { DANCE, DANCE_CINEMATIC, STICKS_INTRO, STICKS_LAYOUT as L, STICKS_SPOTS as P, STICKS_STEPS as S } from '../stories/three-little-pigs/sticks-scene.js';

// Scene 3 tells its story (cinematic plan v2): Pod comes out of the woods to his
// stick pile, the sticks fly over and his house goes up, walls then roof, and he
// plays his fiddle; a story tap on Pod is a fiddle dance with a camera moment.
const FACTORIES = story.load().sceneFactories;
const build = () => {
  let cues = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { cues.push(cue); return true; } } } });
  const index = FACTORIES.findIndex(entry => entry.id === 'sticks');
  return { loader, scene: loader.load(FACTORIES[index], index), cues: () => cues, clear: () => { cues = []; } };
};
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
const near = (object, spot, limit) => Math.hypot(object.position.x - spot.x, object.position.z - spot.z) < limit;
const parts = scene => {
  const house = scene.scene.getObjectByName('Stick house');
  return { pod: scene.tapTargets.find(t => t.id === 'pod').object, body: house.getObjectByName('Stick house body'), roof: house.getObjectByName('Stick roof') };
};

test('scene 3 opening: Pod at his stick pile, the house goes up walls first then roof, Pod ends on his spot', () => {
  const { loader, scene, cues, clear } = build();
  const { pod, body, roof } = parts(scene);
  assert.ok(STICKS_INTRO.duration <= 14 && S.settle <= 14);
  run(scene, .1);
  assert.ok(near(pod, P.woods, .3), 'Pod comes out of the woods');
  assert.equal(body.visible, false, 'no house yet');
  run(scene, S.drop);
  assert.ok(near(pod, P.pile, .1), 'Pod at his stick pile');
  run(scene, (S.build[0] + S.build[1]) / 2 - S.drop - .1);
  assert.ok(body.visible && body.scale.y > .5, 'the walls are going up');
  assert.ok(!roof.visible || roof.position.y > L.house.height + 1, 'the roof is not on yet');
  run(scene, S.build[1] - (S.build[0] + S.build[1]) / 2 + .2);
  assert.ok(Math.abs(body.scale.y - 1) < 1e-6 && roof.visible && Math.abs(roof.position.y - L.house.height) < .1, 'the house is finished');
  run(scene, S.settle - S.build[1]);
  assert.ok(near(pod, L.pod, .02) && Math.cos(pod.rotation.y - L.pod.yaw) > .999, 'Pod ends on his own spot');
  const first = new Set(cues());
  scene.reset();
  clear();
  run(scene, .1);
  assert.equal(body.visible, false, 'a reset (the replay button) plays the opening again');
  run(scene, S.settle + .5);
  for (const cue of first) assert.ok(cues().includes(cue), 'with the same sounds');
  loader.unload();
});

test('scene 3 opening and dance are calm: no joint, and Pod himself, turns more than 0.13 rad a frame', () => {
  const { loader, scene } = build();
  const { pod } = parts(scene);
  const joints = [pod];
  pod.traverse(node => { if (/Shoulder|Elbow|Hip|Knee|spine|chest|head/.test(node.name)) joints.push(node); });
  scene.update(1 / 60);
  const last = joints.map(j => j.quaternion.clone());
  let worst = 0;
  const step = () => { scene.update(1 / 60); joints.forEach((j, k) => { worst = Math.max(worst, j.quaternion.angleTo(last[k])); last[k].copy(j.quaternion); }); };
  for (let i = 0; i < (S.settle + .5) * 60; i++) step();
  scene.tapTargets.find(t => t.id === 'pod').onTap({});
  for (let i = 0; i < (DANCE.end + .5) * 60; i++) step();
  assert.ok(worst < .13, `worst step ${worst.toFixed(3)}`);
  loader.unload();
});

test('scene 3 story tap: a fiddle dance round the clearing with a camera moment, every other tap on Pod', () => {
  const { loader, scene } = build();
  const target = scene.tapTargets.find(t => t.id === 'pod');
  const { pod } = parts(scene);
  assert.equal(target.cinematic(), null, 'not during the opening');
  run(scene, S.settle + .3);
  assert.equal(target.cinematic(), DANCE_CINEMATIC);
  assert.ok(DANCE_CINEMATIC.fromPose && DANCE_CINEMATIC.keys.every(k => k.t > 0 && k.t < DANCE_CINEMATIC.duration));
  target.onTap({});
  assert.equal(target.cinematic(), null, 'no new dance while one plays');
  let farthest = 0;
  for (let i = 0; i < DANCE.end * 60; i++) { scene.update(1 / 60); farthest = Math.max(farthest, Math.hypot(pod.position.x - L.pod.x, pod.position.z - L.pod.z)); }
  assert.ok(farthest > 2.5, `dances round the clearing (${farthest.toFixed(1)})`);
  run(scene, .5);
  assert.ok(near(pod, L.pod, .02), 'and back on his spot');
  assert.equal(target.cinematic(), null, 'the next tap is his usual reaction');
  target.onTap({});
  run(scene, 3);
  assert.equal(target.cinematic(), DANCE_CINEMATIC, 'then a dance again');
  loader.unload();
});
