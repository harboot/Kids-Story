import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/three-little-pigs/index.js';
import { SOUNDS } from '../stories/three-little-pigs/audio.js';
import { CHIMNEY_LAYOUT as C, CLIMB, CLIMB_CINEMATIC, SNEAK_FROM } from '../stories/three-little-pigs/chimney-scene.js';
import { CHIMNEY_FILM, CHIMNEY_STEPS as S } from '../stories/three-little-pigs/chimney-watch.js';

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

test('scene 9 film: Wolfie tiptoes along the roof and slides down the chimney into the tub', () => {
  const { loader, scene, cues } = build();
  const { wolfie, inTub } = parts(scene);
  scene.watch.start();
  let time = 0;
  const until = when => { for (; time < when - 1e-9; time += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  until(.2);
  assert.ok(at(wolfie.object, SNEAK_FROM, .1) && wolfie.object.position.y > 4, 'up on the roof, away from the chimney');
  until(CHIMNEY_FILM.peek + 2);
  assert.ok(at(wolfie.object, C.wolfie, .05), 'by the chimney');
  until(S.slide + .8);
  assert.ok(cues().includes(SOUNDS.whee), 'Wheee!');
  assert.ok(!inTub());
  until(S.slide + 4);
  assert.ok(inTub(), 'plop, into the soap tub');
  scene.reset();
  assert.ok(at(wolfie.object, C.wolfie, .05) && wolfie.object.position.y > 4, 'after the film he is up on the roof, ready to be tapped');
  wolfie.onTap({});
  run(scene, 4);
  assert.ok(inTub(), 'a tap and down he goes');
  loader.unload();
});

test('scene 9 story tap: every other tap on Wolfie in the tub he climbs up and slides down again, with a camera moment', () => {
  const { loader, scene, cues, clear } = build();
  const { wolfie, inTub } = parts(scene);
  assert.equal(wolfie.cinematic(), null, 'on the roof a tap just sends him down');
  wolfie.onTap({});
  run(scene, 4);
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
