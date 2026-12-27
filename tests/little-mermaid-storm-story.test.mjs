import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/little-mermaid/index.js';
import { SOUNDS } from '../stories/little-mermaid/audio.js';
import { DRIFT, RESCUE_CINEMATIC, RESCUE_MOMENT, SPLASH, STORM_LAYOUT } from '../stories/little-mermaid/storm-scene.js';
import { STORM_FILM, STORM_STEPS } from '../stories/little-mermaid/storm-watch.js';

// Scene 4 tells its story: the prince falls from the heeling ship into the sea, the
// Little Mermaid darts to him, holds him and swims him away; a story tap shows a
// wave washing him off and her catching him and carrying him back.
const FACTORIES = story.load().sceneFactories;
const index = FACTORIES.findIndex(entry => entry.id === 'storm');
const build = () => {
  const played = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { played.push(cue); return true; } } } });
  return { loader, played, scene: loader.load(FACTORIES[index], index) };
};
const L = STORM_LAYOUT;
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

test('scene 4 film: the prince falls from the ship, she darts to him, holds him and carries him through the night', () => {
  const { loader, scene, played } = build();
  const hero = scene.scene.getObjectByName('Little Mermaid'), prince = scene.scene.getObjectByName('Prince in the waves');
  const floor = { step: 0 };
  let last = null;
  const run = seconds => {
    for (let i = 0; i < Math.round(seconds * 60); i++) {
      scene.watch.update(1 / 60);
      scene.update(1 / 60);
      // The first frames are left out: the deck settles under him.
      if (seconds !== .1) floor.step = Math.max(floor.step, flat(last, prince.position));
      last = prince.position.clone();
    }
  };
  scene.watch.start();
  run(.1);
  assert.ok(prince.position.y > .4, 'he starts on the deck');
  assert.ok(flat(prince.position, { x: L.ship.x, z: L.ship.z }) < 2, 'on the ship');
  run(STORM_STEPS.fall[1]);
  assert.ok(flat(prince.position, SPLASH) < .1, 'he has fallen into the sea beside the ship');
  assert.ok(Math.abs(prince.position.y) < 1, 'in the water');
  assert.ok(played.includes(SOUNDS.plank), 'with a splash');
  run(STORM_STEPS.hug[0] + .5 - STORM_STEPS.fall[1] - .1);
  assert.ok(flat(hero.position, prince.position) < 1.6, 'she reaches him');
  assert.ok(played.includes(SOUNDS.hug), 'and holds him tight');
  const start = prince.position.clone();
  run(STORM_STEPS.carry[0] + 8 - STORM_STEPS.hug[0] - .5);
  assert.ok(flat(prince.position, start) > 1.5, 'she swims away with him');
  assert.ok(flat(hero.position, prince.position) < 1.6, 'still holding him');
  run(STORM_FILM.end - STORM_STEPS.carry[0] - 8);
  assert.ok(flat(prince.position, L.prince) < .05, 'he rests on his spot');
  assert.ok(flat(hero.position, prince.position) < 1.6, 'still holding him');
  assert.ok(floor.step < .2, 'he never jumps');
  loader.unload();
});

test('scene 4 story tap: a wave washes the prince away, she catches him and brings him back', () => {
  const { loader, scene, played } = build();
  const hero = scene.scene.getObjectByName('Little Mermaid'), prince = scene.scene.getObjectByName('Prince in the waves');
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const target = scene.tapTargets.find(t => t.id === 'little-mermaid');
  run(.2);
  assert.equal(target.cinematic(), RESCUE_CINEMATIC);
  assert.ok(RESCUE_CINEMATIC.fromPose && RESCUE_CINEMATIC.keys.every(k => k.t > 0 && k.t < RESCUE_CINEMATIC.duration));
  played.length = 0;
  target.onTap({});
  run(RESCUE_MOMENT.slip[1]);
  assert.ok(flat(prince.position, DRIFT) < .1, 'the wave has carried him off');
  assert.equal(target.cinematic(), null, 'no restart in the middle');
  run(RESCUE_MOMENT.hug[0] + .3 - RESCUE_MOMENT.slip[1]);
  assert.ok(flat(hero.position, prince.position) < 1.6, 'she catches him');
  assert.ok(played.includes(SOUNDS.hug));
  run(RESCUE_CINEMATIC.duration + .1 - RESCUE_MOMENT.hug[0] - .3);
  assert.ok(flat(prince.position, L.prince) < .05, 'he is back on his spot');
  assert.ok(flat(hero.position, L.hero) < .2, 'she is back on hers');
  assert.equal(target.cinematic(), RESCUE_CINEMATIC);
  loader.unload();
});
