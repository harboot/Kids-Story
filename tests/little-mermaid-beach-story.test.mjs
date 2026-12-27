import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/little-mermaid/index.js';
import { SOUNDS } from '../stories/little-mermaid/audio.js';
import { BEACH_LAYOUT, SHORE_CINEMATIC, SHORE_MOMENT } from '../stories/little-mermaid/beach-scene.js';
import { BEACH_FILM, BEACH_STEPS } from '../stories/little-mermaid/beach-watch.js';

// Scene 5 tells its story: she pushes the prince ashore, the bell rings, she hides
// behind the rock, the girl runs to him and kneels, he wakes, she peeks; a story tap
// shows them from beside the rock, then her face, and she dives.
const FACTORIES = story.load().sceneFactories;
const index = FACTORIES.findIndex(entry => entry.id === 'beach');
const build = () => {
  const played = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { played.push(cue); return true; } } } });
  return { loader, played, scene: loader.load(FACTORIES[index], index) };
};
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
const L = BEACH_LAYOUT;
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

test('scene 5 film: pushed ashore, the bell, she hides, the girl runs to him, he wakes, she peeks', () => {
  const { loader, scene, played } = build();
  const hero = scene.scene.getObjectByName('Little Mermaid'), prince = scene.scene.getObjectByName('Prince on the sand'), girl = scene.scene.getObjectByName('Kind girl');
  scene.watch.start();
  let time = 0;
  const until = when => { for (; time < when / scene.watch.tempo - 1e-9; time += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  until(.1);
  assert.ok(prince.position.x > 4, 'he starts out in the shallows');
  assert.ok(flat(hero.position, prince.position) < 1.6, 'she is right behind him');
  assert.ok(flat(girl.position, L.girl) > 5, 'the girl is far away');
  until(BEACH_STEPS.push[1] + .1);
  assert.ok(Math.abs(prince.position.x - L.prince.x) < .02, 'he lies on the sand');
  until(BEACH_STEPS.bell + .2);
  assert.ok(played.includes(SOUNDS.bell), 'the chapel bell rings');
  until(BEACH_STEPS.hide[1]);
  assert.ok(flat(hero.position, L.hero) < .1, 'she hides behind the rock');
  until(BEACH_FILM.kneel + 2.2);
  assert.ok(flat(girl.position, L.girl) < .5, 'the girl has come to him');
  assert.ok(played.includes(SOUNDS.girl), 'and kneels');
  until(BEACH_FILM.face + 3.2);
  assert.ok(played.includes(SOUNDS.princeWake), 'he wakes');
  assert.ok(played.includes(SOUNDS.peek), 'she peeks out');
  loader.unload();
});

test('scene 5 story tap: beside the rock she watches them, then dives and comes back', () => {
  const { loader, scene, played } = build();
  const hero = scene.scene.getObjectByName('Little Mermaid');
  const target = scene.tapTargets.find(t => t.id === 'little-mermaid');
  run(scene, .2);
  assert.equal(target.cinematic(), SHORE_CINEMATIC);
  assert.ok(SHORE_CINEMATIC.fromPose && SHORE_CINEMATIC.keys.every(k => k.t > 0 && k.t < SHORE_CINEMATIC.duration));
  const restY = hero.position.y;
  played.length = 0;
  target.onTap({});
  run(scene, SHORE_MOMENT.wake + .2);
  assert.ok(hero.position.y > restY + .2, 'up beside the rock');
  assert.ok(played.includes(SOUNDS.girl) && played.includes(SOUNDS.princeWake), 'the girl kneels and he looks at her');
  assert.equal(target.cinematic(), null, 'no restart in the middle');
  run(scene, SHORE_MOMENT.down[1] - SHORE_MOMENT.wake - .2);
  assert.ok(hero.position.y < -.2, 'she dives under');
  run(scene, SHORE_CINEMATIC.duration + .1 - SHORE_MOMENT.down[1]);
  assert.ok(flat(hero.position, L.hero) < .05, 'back on her spot');
  assert.equal(target.cinematic(), SHORE_CINEMATIC);
  loader.unload();
});
