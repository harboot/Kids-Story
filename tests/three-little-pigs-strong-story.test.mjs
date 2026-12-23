import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/three-little-pigs/index.js';
import { SOUNDS } from '../stories/three-little-pigs/audio.js';
import { DOOR, STAND, STAND_CINEMATIC, STRONG_INTRO, STRONG_LAYOUT as L, STRONG_STEPS as S } from '../stories/three-little-pigs/strong-scene.js';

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

test('scene 8 opening: pigs at the windows, Wolfie knocks, huffs three times, the house stands and he is out of breath', () => {
  const { loader, scene, cues, clear } = build();
  const { wolfie, house, headY } = parts(scene);
  assert.ok(STRONG_INTRO.duration <= 14 && S.settle <= STRONG_INTRO.duration);
  run(scene, 1);
  for (const id of ['pip', 'pod', 'penny']) assert.ok(headY(id) > SILL + .3, `${id} peeks out of a window`);
  assert.ok(!near(wolfie.object, L.wolfie, 3), 'Wolfie starts away down the hill');
  run(scene, (S.knock[0] + S.knock[1]) / 2 - 1);
  assert.ok(near(wolfie.object, DOOR, .1), 'Wolfie knocks at the door');
  assert.ok(wolfie.object.getObjectByName('rightShoulder').rotation.x < -.8, 'his fist is up');
  assert.ok(cues().includes(SOUNDS.knock), 'tok tok tok');
  assert.ok(headY('pip') + .28 < SILL, 'the pigs duck at the knock');
  const before = house.object.position.clone();
  clear();
  run(scene, S.blow + 1.2 - (S.knock[0] + S.knock[1]) / 2);
  assert.ok(near(wolfie.object, L.wolfie, .02), 'back on his spot to blow');
  assert.ok(cues().includes(SOUNDS.bigGust), 'huffing and puffing');
  run(scene, S.settle - S.blow - 1.2);
  assert.ok(wolfie.object.children.some(child => child.position.y < -.05), 'Wolfie is bent over, out of breath');
  assert.ok(house.object.position.equals(before) && house.object.visible, 'the brick house stands');
  assert.ok(headY('pip') > SILL + .3, 'the pigs peek out again');
  const first = new Set(cues());
  scene.reset();
  clear();
  run(scene, .1);
  assert.ok(!near(wolfie.object, L.wolfie, 3), 'a reset (the replay button) plays the opening again');
  run(scene, S.settle + .5);
  for (const cue of first) assert.ok(cues().includes(cue), 'with the same sounds');
  loader.unload();
});

test('scene 8 opening is calm: no joint, and Wolfie himself, turns more than 0.13 rad a frame', () => {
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

test('scene 8 story tap: every other tap on the house (in play) is Wolfie huffing at it, and it does not move', () => {
  const { loader, scene, cues, clear } = build();
  const { house } = parts(scene);
  assert.equal(house.cinematic(), null, 'not during the opening');
  run(scene, S.settle + 4);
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
