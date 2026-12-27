import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/three-little-pigs/index.js';
import { DANCE, DANCE_CINEMATIC, STICKS_LAYOUT as L } from '../stories/three-little-pigs/sticks-scene.js';
import { STICKS_FILM, STICKS_SPOTS as P, STICKS_STEPS as S } from '../stories/three-little-pigs/sticks-watch.js';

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

test('scene 3 film: Pod at his stick pile, the house goes up walls first then roof, he dances and ends on his spot', () => {
  const { loader, scene } = build();
  const { pod, body, roof } = parts(scene);
  scene.watch.start();
  let time = 0;
  const until = when => { for (; time < when - 1e-9; time += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  until(.1);
  assert.ok(near(pod, P.woods, .3), 'Pod comes out of the woods');
  assert.equal(body.visible, false, 'no house yet');
  until(S.drop);
  assert.ok(near(pod, P.pile, .1), 'Pod at his stick pile');
  until((S.build[0] + S.build[1]) / 2);
  assert.ok(body.visible && body.scale.y > .5, 'the walls are going up');
  assert.ok(!roof.visible || roof.position.y > L.house.height + 1, 'the roof is not on yet');
  until(S.build[1] + .2);
  assert.ok(Math.abs(body.scale.y - 1) < 1e-6 && roof.visible && Math.abs(roof.position.y - L.house.height) < .1, 'the house is finished');
  until((S.dance[0] + S.dance[1]) / 2);
  assert.ok(Math.hypot(pod.position.x - L.pod.x, pod.position.z - L.pod.z) > 2, 'dancing round the clearing');
  until(STICKS_FILM.end - .1);
  assert.ok(near(pod, L.pod, .02) && Math.cos(pod.rotation.y - L.pod.yaw) > .999, 'Pod ends on his own spot');
  loader.unload();
});

test('scene 3 dance tap is calm: no joint, and Pod himself, turns more than 0.13 rad a frame', () => {
  const { loader, scene } = build();
  const { pod } = parts(scene);
  const joints = [pod];
  pod.traverse(node => { if (/Shoulder|Elbow|Hip|Knee|spine|chest|head/.test(node.name)) joints.push(node); });
  run(scene, .5);
  const last = joints.map(j => j.quaternion.clone());
  let worst = 0;
  scene.tapTargets.find(t => t.id === 'pod').onTap({});
  for (let i = 0; i < (DANCE.end + .5) * 60; i++) { scene.update(1 / 60); joints.forEach((j, k) => { worst = Math.max(worst, j.quaternion.angleTo(last[k])); last[k].copy(j.quaternion); }); }
  assert.ok(worst < .13, `worst step ${worst.toFixed(3)}`);
  loader.unload();
});

test('scene 3 story tap: a fiddle dance round the clearing with a camera moment, every other tap on Pod', () => {
  const { loader, scene } = build();
  const target = scene.tapTargets.find(t => t.id === 'pod');
  const { pod } = parts(scene);
  run(scene, .3);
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
