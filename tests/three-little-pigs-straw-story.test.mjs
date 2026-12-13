import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/three-little-pigs/index.js';
import { REBUILD, REBUILD_CINEMATIC, STRAW_INTRO, STRAW_LAYOUT as L, STRAW_SPOTS as P, STRAW_STEPS as S } from '../stories/three-little-pigs/straw-scene.js';

// Scene 2 tells its story (cinematic plan v2): Pip walks to the cart of straw, the
// straw flies over and his house goes up, walls then roof, and he plays his flute;
// a story tap on the house builds it again with a camera moment.
const FACTORIES = story.load().sceneFactories;
const build = () => {
  let cues = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { cues.push(cue); return true; } } } });
  const index = FACTORIES.findIndex(entry => entry.id === 'straw');
  return { loader, scene: loader.load(FACTORIES[index], index), cues: () => cues, clear: () => { cues = []; } };
};
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
const near = (object, spot, limit) => Math.hypot(object.position.x - spot.x, object.position.z - spot.z) < limit;
const parts = scene => {
  const house = scene.scene.getObjectByName('Straw house');
  return { pip: scene.tapTargets.find(t => t.id === 'pip').object, body: house.getObjectByName('Straw house body'), roof: house.getObjectByName('Straw roof') };
};

test('scene 2 opening: Pip at the cart, the house goes up walls first then roof, Pip ends on his spot', () => {
  const { loader, scene, cues, clear } = build();
  const { pip, body, roof } = parts(scene);
  assert.ok(STRAW_INTRO.duration <= 14 && S.settle <= 14);
  run(scene, .1);
  assert.ok(near(pip, P.road, .3), 'Pip starts by the road');
  assert.equal(body.visible, false, 'no house yet');
  run(scene, S.pat);
  assert.ok(near(pip, P.cart, .1), 'Pip at the cart');
  run(scene, (S.build[0] + S.build[1]) / 2 - S.pat - .1);
  assert.ok(body.visible && body.scale.y > .5, 'the walls are going up');
  assert.ok(!roof.visible || roof.position.y > L.house.height + 1, 'the roof is not on yet');
  run(scene, S.build[1] - (S.build[0] + S.build[1]) / 2 + .2);
  assert.ok(Math.abs(body.scale.y - 1) < 1e-6 && roof.visible && Math.abs(roof.position.y - L.house.height) < .1, 'the house is finished');
  run(scene, S.settle - S.build[1]);
  assert.ok(near(pip, L.pip, .02) && Math.cos(pip.rotation.y - L.pip.yaw) > .999, 'Pip ends on his own spot');
  const first = new Set(cues());
  scene.reset();
  clear();
  run(scene, .1);
  assert.equal(body.visible, false, 'a reset (the replay button) plays the opening again');
  run(scene, S.settle + .5);
  for (const cue of first) assert.ok(cues().includes(cue), 'with the same sounds');
  loader.unload();
});

test('scene 2 opening is calm: no joint, and Pip himself, turns more than 0.13 rad a frame', () => {
  const { loader, scene } = build();
  const { pip } = parts(scene);
  const joints = [pip];
  pip.traverse(node => { if (/Shoulder|Elbow|Hip|Knee|spine|chest|head/.test(node.name)) joints.push(node); });
  scene.update(1 / 60);
  const last = joints.map(j => j.quaternion.clone());
  let worst = 0;
  for (let i = 0; i < (S.settle + .5) * 60; i++) {
    scene.update(1 / 60);
    joints.forEach((j, k) => { worst = Math.max(worst, j.quaternion.angleTo(last[k])); last[k].copy(j.quaternion); });
  }
  assert.ok(worst < .13, `worst step ${worst.toFixed(3)}`);
  loader.unload();
});

test('scene 2 story tap: the house is built again with a camera moment, every other tap', () => {
  const { loader, scene } = build();
  const house = scene.tapTargets.find(t => t.id === 'straw-house');
  const { body, roof } = parts(scene);
  assert.equal(house.cinematic(), null, 'not during the opening');
  run(scene, S.settle + .3);
  assert.equal(house.cinematic(), REBUILD_CINEMATIC);
  assert.ok(REBUILD_CINEMATIC.fromPose && REBUILD_CINEMATIC.keys.every(k => k.t > 0 && k.t < REBUILD_CINEMATIC.duration));
  house.onTap({});
  assert.equal(house.cinematic(), null, 'no new one while it plays');
  run(scene, REBUILD.down[1] + .1);
  assert.ok(!body.visible || body.scale.y < .05, 'the straw is off the walls');
  run(scene, REBUILD.end);
  assert.ok(Math.abs(body.scale.y - 1) < 1e-6 && roof.visible, 'and the house stands again');
  assert.equal(house.cinematic(), null, 'the next tap is its usual wobble');
  house.onTap({});
  run(scene, 3);
  assert.equal(house.cinematic(), REBUILD_CINEMATIC, 'then a build again');
  loader.unload();
});
