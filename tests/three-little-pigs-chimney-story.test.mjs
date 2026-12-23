import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/three-little-pigs/index.js';
import { SOUNDS } from '../stories/three-little-pigs/audio.js';
import { CHIMNEY_INTRO, CHIMNEY_LAYOUT as C, CHIMNEY_STEPS as S, CLIMB, CLIMB_CINEMATIC, SNEAK_FROM } from '../stories/three-little-pigs/chimney-scene.js';

// Scene 9 tells its story (cinematic plan v2, user decision: no ladder, Wolfie is
// already on the roof): he tiptoes to the chimney, peeks, slides down, Wheee, plop
// into the soap tub; the pigs laugh. Every other tap on him in the tub (in play) he
// climbs back up and slides down again, with a camera moment.
const FACTORIES = story.load().sceneFactories;
const build = () => {
  let cues = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { cues.push(cue); return true; } } } });
  const index = FACTORIES.findIndex(entry => entry.id === 'chimney');
  return { loader, scene: loader.load(FACTORIES[index], index), cues: () => cues, clear: () => { cues = []; } };
};
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
const parts = scene => {
  const find = id => scene.tapTargets.find(t => t.id === id);
  const wolfie = find('wolfie'), tub = find('soap-tub').object;
  const inTub = () => Math.hypot(wolfie.object.position.x - tub.position.x, wolfie.object.position.z - tub.position.z) < .05 && wolfie.object.position.y < 1;
  return { wolfie, inTub };
};
const at = (object, spot, limit) => Math.hypot(object.position.x - spot.x, object.position.z - spot.z) < limit;

test('scene 9 opening: Wolfie tiptoes along the roof, slides down the chimney into the tub, and play starts with him there', () => {
  const { loader, scene, cues, clear } = build();
  const { wolfie, inTub } = parts(scene);
  assert.ok(CHIMNEY_INTRO.duration <= 14 && S.settle <= CHIMNEY_INTRO.duration);
  run(scene, .2);
  assert.ok(at(wolfie.object, SNEAK_FROM, .1) && wolfie.object.position.y > 4, 'up on the roof, away from the chimney');
  run(scene, S.peek[0]);
  assert.ok(at(wolfie.object, C.wolfie, .05), 'by the chimney');
  run(scene, S.slide + 1 - S.peek[0] - .2);
  assert.ok(cues().includes(SOUNDS.whee), 'Wheee!');
  assert.ok(!inTub());
  run(scene, S.foam - S.slide - 1 + .5);
  assert.ok(inTub(), 'plop, into the soap tub');
  run(scene, S.settle - S.foam);
  assert.ok(inTub(), 'play starts with him in the tub');
  const first = new Set(cues());
  scene.reset();
  clear();
  run(scene, .2);
  assert.ok(at(wolfie.object, SNEAK_FROM, .1), 'a reset (the replay button) plays the opening again');
  run(scene, S.settle + .5);
  for (const cue of first) assert.ok(cues().includes(cue), 'with the same sounds');
  loader.unload();
});

test('scene 9 opening is calm: no joint, and Wolfie himself on the roof, turns more than 0.13 rad a frame', () => {
  const { loader, scene } = build();
  const { wolfie } = parts(scene);
  const joints = [];
  wolfie.object.traverse(node => { if (/Shoulder|Elbow|Hip|Knee|spine|chest|head/.test(node.name)) joints.push(node); });
  scene.update(1 / 60);
  const last = joints.map(j => j.quaternion.clone());
  let worst = 0;
  for (let i = 0; i < (S.settle + .5) * 60; i++) { scene.update(1 / 60); joints.forEach((j, k) => { worst = Math.max(worst, j.quaternion.angleTo(last[k])); last[k].copy(j.quaternion); }); }
  assert.ok(worst < .13, `worst step ${worst.toFixed(3)}`);
  loader.unload();
});

test('scene 9 story tap: every other tap on Wolfie in the tub he climbs up and slides down again, with a camera moment', () => {
  const { loader, scene, cues, clear } = build();
  const { wolfie, inTub } = parts(scene);
  assert.equal(wolfie.cinematic(), null, 'not during the opening');
  run(scene, S.settle + .5);
  assert.equal(wolfie.cinematic(), CLIMB_CINEMATIC);
  assert.ok(CLIMB_CINEMATIC.fromPose && CLIMB_CINEMATIC.keys.every(k => k.t > 0 && k.t < CLIMB_CINEMATIC.duration));
  wolfie.onTap({});
  assert.equal(wolfie.cinematic(), null, 'no new one while it plays');
  run(scene, 3.2);
  assert.ok(wolfie.object.position.y > 4, 'back up on the roof');
  clear();
  run(scene, CLIMB.end - 3.2);
  assert.ok(cues().includes(SOUNDS.whee) && inTub(), 'and Wheee, down again into the tub');
  assert.equal(wolfie.cinematic(), null, 'the next tap blows foam about');
  wolfie.onTap({});
  run(scene, 3);
  assert.ok(inTub());
  assert.equal(wolfie.cinematic(), CLIMB_CINEMATIC, 'and then the story again');
  loader.unload();
});
