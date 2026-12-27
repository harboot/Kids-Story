import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/three-little-pigs/index.js';
import { SOUNDS } from '../stories/three-little-pigs/audio.js';
import { DOOR, STAND, STAND_CINEMATIC, STRONG_LAYOUT as L } from '../stories/three-little-pigs/strong-scene.js';
import { STRONG_FILM, STRONG_STEPS as S } from '../stories/three-little-pigs/strong-watch.js';

// Scene 8 tells its story (cinematic plan v2, user decision: the pigs are already
// inside, only seen at the windows): Wolfie walks up and knocks, steps back and huffs
// three times; the house does not move and he ends up out of breath. Every other tap
// on the house (once play starts) is the "it does not move" story moment.
const FACTORIES = story.load().sceneFactories;
const build = () => {
  let cues = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { cues.push(cue); return true; } } } });
  const index = FACTORIES.findIndex(entry => entry.id === 'strong');
  return { loader, scene: loader.load(FACTORIES[index], index), cues: () => cues, clear: () => { cues = []; } };
};
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
const near = (object, spot, limit) => Math.hypot(object.position.x - spot.x, object.position.z - spot.z) < limit;
const SILL = 1.11;
const parts = scene => {
  const find = id => scene.tapTargets.find(t => t.id === id);
  const headY = id => { let head; find(id).object.traverse(n => { if (n.name === 'Pig head') head = n; }); return head.getWorldPosition(new THREE.Vector3()).y; };
  return { wolfie: find('wolfie'), house: find('brick-house'), headY };
};

test('scene 8 film: pigs at the windows, Wolfie knocks and huffs, the house stands and he is out of breath', () => {
  const { loader, scene, cues, clear } = build();
  const { wolfie, house, headY } = parts(scene);
  scene.watch.start();
  let time = 0;
  const until = when => { for (; time < when - 1e-9; time += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  until(1);
  for (const id of ['pip', 'pod', 'penny']) assert.ok(headY(id) > SILL + .3, `${id} peeks out of a window`);
  assert.ok(!near(wolfie.object, L.wolfie, 3), 'Wolfie starts away down the hill');
  until(S.knock[0] + 2);
  assert.ok(near(wolfie.object, DOOR, .1), 'Wolfie knocks at the door');
  assert.ok(wolfie.object.getObjectByName('rightShoulder').rotation.x < -.8, 'his fist is up');
  assert.ok(cues().includes(SOUNDS.knock), 'tok tok tok');
  assert.ok(headY('pip') + .28 < SILL, 'the pigs duck at the knock');
  const before = house.object.position.clone();
  clear();
  until(S.huffs[0] + 1.2);
  assert.ok(near(wolfie.object, L.wolfie, .02), 'back on his spot to blow');
  assert.ok(cues().includes(SOUNDS.bigGust), 'huffing and puffing');
  until(STRONG_FILM.tired + 1);
  assert.ok(wolfie.object.children.some(child => child.position.y < -.05), 'Wolfie is bent over, out of breath');
  assert.ok(house.object.position.equals(before) && house.object.visible, 'the brick house stands');
  until(STRONG_FILM.end - 1);
  assert.ok(headY('pip') > SILL + .2 || headY('pod') > SILL + .2, 'the pigs peek out again');
  scene.reset();
  assert.ok(near(wolfie.object, L.wolfie, .02), 'after the film he is on his spot');
  loader.unload();
});

test('scene 8 story tap: every other tap on the house (in play) is Wolfie huffing at it, and it does not move', () => {
  const { loader, scene, cues, clear } = build();
  const { house } = parts(scene);
  run(scene, 4);
  assert.equal(house.cinematic(), STAND_CINEMATIC);
  assert.ok(STAND_CINEMATIC.fromPose && STAND_CINEMATIC.keys.every(k => k.t > 0 && k.t < STAND_CINEMATIC.duration));
  const before = house.object.position.clone();
  clear();
  house.onTap({});
  assert.equal(house.cinematic(), null, 'no new one while it plays');
  run(scene, 1.2);
  assert.ok(cues().includes(SOUNDS.bigGust), 'Wolfie huffs and puffs');
  run(scene, STAND.end);
  assert.ok(house.object.position.equals(before), 'the house does not move');
  assert.equal(house.cinematic(), null, 'the next tap is its usual shiver');
  house.onTap({});
  run(scene, 1);
  assert.equal(house.cinematic(), STAND_CINEMATIC, 'and then the story again');
  loader.unload();
});
