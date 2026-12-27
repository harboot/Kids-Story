import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/little-mermaid/index.js';
import { BIRTHDAY_FILM } from '../stories/little-mermaid/birthday-watch.js';
import { SOUNDS } from '../stories/little-mermaid/audio.js';
import { BIRTHDAY_LAYOUT, PRINCE_CINEMATIC, PRINCE_MOMENT } from '../stories/little-mermaid/birthday-scene.js';

// Scene 3 tells its story: in its film she rises through the water to the surface for
// the first time, the ship sails in and the prince laughs; a story tap on the prince shows him
// from her low point of view under the fireworks, then her face.
const FACTORIES = story.load().sceneFactories;
const index = FACTORIES.findIndex(entry => entry.id === 'birthday');
const build = () => {
  const played = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { played.push(cue); return true; } } } });
  return { loader, played, scene: loader.load(FACTORIES[index], index) };
};
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };

test('scene 3 film: she rises to the surface, the ship sails in, the prince laughs', () => {
  const { loader, scene, played } = build();
  const hero = scene.scene.getObjectByName('Little Mermaid'), ship = scene.scene.getObjectByName('Ship');
  scene.watch.start();
  let t = 0;
  const until = when => { for (; t < when * 60; t++) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  until(.1);
  assert.ok(hero.position.y < -1.5, 'under the water at first');
  assert.ok(ship.position.x < BIRTHDAY_LAYOUT.ship.x - 8, 'the ship is still far away');
  until(10);
  assert.ok(hero.position.y > -.3, 'at the surface');
  assert.ok(played.includes(SOUNDS.surface), 'with a flick of her tail');
  until(BIRTHDAY_FILM.prince + 3);
  assert.ok(Math.abs(ship.position.x - BIRTHDAY_LAYOUT.ship.x) < .01, 'the ship has sailed in');
  assert.ok(played.includes(SOUNDS.prince), 'the prince laughs');
  scene.reset();
  assert.equal(ship.position.x, BIRTHDAY_LAYOUT.ship.x, 'the ship stands in the scene');
  loader.unload();
});

test('scene 3 story tap: the prince under the fireworks from her point of view, then her face', () => {
  const { loader, scene, played } = build();
  const prince = scene.tapTargets.find(t => t.id === 'prince');
  run(scene, 1);
  assert.equal(prince.cinematic(), PRINCE_CINEMATIC);
  assert.ok(PRINCE_CINEMATIC.fromPose && PRINCE_CINEMATIC.keys.every(k => k.t > 0 && k.t < PRINCE_CINEMATIC.duration));
  played.length = 0;
  prince.onTap({});
  run(scene, PRINCE_MOMENT.wonder + .2);
  assert.ok(played.includes(SOUNDS.prince), 'he waves');
  assert.ok(played.includes(SOUNDS.surface), 'she is full of wonder');
  assert.equal(prince.cinematic(), null, 'no restart in the middle');
  run(scene, PRINCE_CINEMATIC.duration);
  assert.equal(prince.cinematic(), PRINCE_CINEMATIC);
  loader.unload();
});
