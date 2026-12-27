import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/three-little-pigs/index.js';
import { REBUILD, REBUILD_CINEMATIC, STRAW_LAYOUT as L } from '../stories/three-little-pigs/straw-scene.js';
import { STRAW_FILM, STRAW_SPOTS as P, STRAW_STEPS as S } from '../stories/three-little-pigs/straw-watch.js';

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

test('scene 2 film: Pip at the cart, the house goes up walls first then roof, Pip ends on his spot', () => {
  const { loader, scene } = build();
  const { pip, body, roof } = parts(scene);
  scene.watch.start();
  let time = 0;
  const until = when => { for (; time < when - 1e-9; time += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  until(.1);
  assert.ok(near(pip, P.road, .3), 'Pip starts by the road');
  assert.equal(body.visible, false, 'no house yet');
  until(S.pat);
  assert.ok(near(pip, P.cart, .1), 'Pip at the cart');
  until((S.build[0] + S.build[1]) / 2);
  assert.ok(body.visible && body.scale.y > .5, 'the walls are going up');
  assert.ok(!roof.visible || roof.position.y > L.house.height + 1, 'the roof is not on yet');
  until(S.build[1] + .2);
  assert.ok(Math.abs(body.scale.y - 1) < 1e-6 && roof.visible && Math.abs(roof.position.y - L.house.height) < .1, 'the house is finished');
  until(STRAW_FILM.end - .1);
  assert.ok(near(pip, L.pip, .02) && Math.cos(pip.rotation.y - L.pip.yaw) > .999, 'Pip ends on his own spot');
  loader.unload();
});

test('scene 2 story tap: the house is built again with a camera moment, every other tap', () => {
  const { loader, scene } = build();
  const house = scene.tapTargets.find(t => t.id === 'straw-house');
  const { body, roof } = parts(scene);
  run(scene, .3);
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
