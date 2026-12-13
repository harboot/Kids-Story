import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/little-mermaid/index.js';
import { SOUNDS } from '../stories/little-mermaid/audio.js';
import { DANCE_CINEMATIC, DANCE_MOMENT, GARDEN_LAYOUT, GARDEN_STEPS, WAKE } from '../stories/little-mermaid/garden-scene.js';

// Scene 8 tells its story: she wakes lying on the path, stands on her new legs,
// the prince comes and holds out his hand, they walk into the garden and she
// dances; a story tap is a twirl and an arabesque with the camera all round her.
const FACTORIES = story.load().sceneFactories;
const index = FACTORIES.findIndex(entry => entry.id === 'garden');
const build = () => {
  const played = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { played.push(cue); return true; } } } });
  return { loader, played, scene: loader.load(FACTORIES[index], index) };
};
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
const L = GARDEN_LAYOUT;
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

test('scene 8 opening: she wakes lying down, stands, the prince comes, they walk into the garden, she dances', () => {
  const { loader, scene, played } = build();
  const hero = scene.scene.getObjectByName('Little Mermaid dancing'), prince = scene.scene.getObjectByName('Prince in the garden');
  run(scene, .1);
  assert.ok(flat(hero.position, WAKE) < .05 && Math.abs(hero.rotation.x) > 1.2, 'lying on the path');
  run(scene, GARDEN_STEPS.rise[1]);
  assert.ok(Math.abs(hero.rotation.x) < .05, 'standing on her new legs');
  run(scene, GARDEN_STEPS.offer[0] + .4 - GARDEN_STEPS.rise[1] - .1);
  assert.ok(flat(prince.position, hero.position) < 1.6, 'the prince has come to her');
  run(scene, GARDEN_STEPS.walk[1] + .1 - GARDEN_STEPS.offer[0] - .4);
  assert.ok(flat(hero.position, L.hero) < .05 && flat(prince.position, L.prince) < .05, 'both at their places in the garden');
  run(scene, GARDEN_STEPS.dance + .2 - GARDEN_STEPS.walk[1] - .1);
  assert.ok(played.includes(SOUNDS.dance) && played.includes(SOUNDS.clap), 'she dances and the guests clap');
  loader.unload();
});

test('scene 8 story tap: a twirl and an arabesque, the camera all round her, then claps', () => {
  const { loader, scene, played } = build();
  const target = scene.tapTargets.find(t => t.id === 'little-mermaid');
  assert.equal(target.cinematic(), null, 'not during the opening');
  run(scene, GARDEN_STEPS.settle + .2);
  assert.equal(target.cinematic(), DANCE_CINEMATIC);
  const angles = DANCE_CINEMATIC.keys.map(k => k.angle);
  assert.ok(angles[angles.length - 1] - angles[0] > 5.5, 'the camera goes all the way round');
  played.length = 0;
  target.onTap({});
  run(scene, DANCE_MOMENT.clap + .2);
  assert.ok(played.includes(SOUNDS.dance) && played.includes(SOUNDS.curtsy) && played.includes(SOUNDS.clap), 'twirl, arabesque, claps');
  assert.equal(target.cinematic(), null, 'no restart in the middle');
  run(scene, DANCE_CINEMATIC.duration);
  assert.equal(target.cinematic(), DANCE_CINEMATIC);
  loader.unload();
});
