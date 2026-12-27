import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/little-mermaid/index.js';
import { UNDER_THE_SEA_FILM } from '../stories/little-mermaid/under-the-sea-watch.js';
import { MERMAIDS } from '../stories/little-mermaid/mermaids.js';
import { PLAY_CINEMATIC, PLAY_SWIM } from '../stories/little-mermaid/under-the-sea-scene.js';

// Scene 1 tells its story: in its film the Little Mermaid swims down from near
// the surface and her sisters swim in; a story tap makes her lead a swim round the
// coral garden with a camera moment, and she comes back home.
const FACTORIES = story.load().sceneFactories;
const build = () => {
  const loader = createSceneLoader(THREE, { services: { audio: { playCue() { return true; } } } });
  return { loader, scene: loader.load(FACTORIES[0], 0) };
};
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
const HERO = MERMAIDS.find(m => m.id === 'little-mermaid');

test('scene 1 film: she swims down from near the surface, the sisters swim in, all end at home', () => {
  const { loader, scene } = build();
  const hero = scene.scene.getObjectByName('Little Mermaid'), coral = scene.scene.getObjectByName('Big sister Coral');
  scene.watch.start();
  let t = 0;
  const until = when => { for (; t < when * 60; t++) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  until(.05);
  assert.ok(hero.position.y > 4.5, `high up at first (${hero.position.y.toFixed(1)})`);
  until(UNDER_THE_SEA_FILM.sisters + 1);
  assert.ok(Math.hypot(coral.position.x - MERMAIDS[1].x, coral.position.z - MERMAIDS[1].z) > 1, 'Coral swimming in');
  until(UNDER_THE_SEA_FILM.sisters + 9);
  assert.ok(Math.hypot(hero.position.x - HERO.x, hero.position.z - HERO.z) < .05 && Math.abs(hero.position.y - HERO.y) < .3, 'home again');
  loader.unload();
});

test('scene 1 story tap: a swim round the garden with a camera moment, every other tap', () => {
  const { loader, scene } = build();
  const target = scene.tapTargets.find(t => t.id === 'little-mermaid');
  const hero = scene.scene.getObjectByName('Little Mermaid');
  run(scene, 1);
  assert.equal(target.cinematic(), PLAY_CINEMATIC);
  assert.ok(PLAY_CINEMATIC.fromPose && PLAY_CINEMATIC.keys.every(k => k.t > 0 && k.t < PLAY_CINEMATIC.duration));
  target.onTap({});
  let farthest = 0;
  for (let i = 0; i < PLAY_SWIM.end * 60; i++) { scene.update(1 / 60); farthest = Math.max(farthest, Math.hypot(hero.position.x - HERO.x, hero.position.z - HERO.z)); }
  assert.ok(farthest > 3.5, `swims far round the garden (${farthest.toFixed(1)})`);
  run(scene, 1.2);
  assert.ok(Math.hypot(hero.position.x - HERO.x, hero.position.z - HERO.z) < .05, 'and back home');
  assert.equal(target.cinematic(), null, 'the next tap is her usual reaction');
  target.onTap({});
  run(scene, 3);
  assert.equal(target.cinematic(), PLAY_CINEMATIC, 'then a swim again');
  loader.unload();
});
