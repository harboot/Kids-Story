import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/little-mermaid/index.js';
import { SOUNDS } from '../stories/little-mermaid/audio.js';
import { PALACE_CINEMATIC, PALACE_LAYOUT, PALACE_MOMENT } from '../stories/little-mermaid/palace-scene.js';
import { PALACE_FILM, PALACE_STEPS } from '../stories/little-mermaid/palace-watch.js';

// Scene 6 tells its story: the sisters bring her in from the sea to her rock, Pearl
// points to the palace, its lights come on, the prince steps out, she sighs; a story
// tap on the palace plays the lights and the prince again, with her sigh.
const FACTORIES = story.load().sceneFactories;
const index = FACTORIES.findIndex(entry => entry.id === 'palace');
const build = () => {
  const played = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { played.push(cue); return true; } } } });
  return { loader, played, scene: loader.load(FACTORIES[index], index) };
};
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
const L = PALACE_LAYOUT;
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

test('scene 6 film: the three swim in, she sighs, the palace lights up, the prince comes out', () => {
  const { loader, scene, played } = build();
  const hero = scene.scene.getObjectByName('Little Mermaid'), prince = scene.scene.getObjectByName('Prince on the balcony');
  scene.watch.start();
  let time = 0;
  const until = when => { for (; time < when / scene.watch.tempo - 1e-9; time += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  until(.1);
  assert.ok(hero.position.x > 9, 'out at sea at first');
  until(PALACE_STEPS.swim[1] + .1);
  assert.ok(flat(hero.position, L.hero) < .05, 'at her rock');
  for (const [i, spot] of L.sisters.entries()) assert.ok(flat(scene.scene.getObjectByName(['Big sister Coral', 'Big sister Pearl'][i]).position, spot) < .3, `sister ${i + 1} in her place`);
  until(PALACE_FILM.think + 8.2);
  assert.ok(played.includes(SOUNDS.sigh), 'she sighs');
  until(PALACE_FILM.palace + 3.2);
  assert.ok(played.includes(SOUNDS.palace), 'the windows light up');
  assert.equal(prince.visible, true, 'the prince is on the balcony');
  loader.unload();
});

test('scene 6 story tap: the palace lights, the prince and her sigh again', () => {
  const { loader, scene, played } = build();
  const prince = scene.scene.getObjectByName('Prince on the balcony');
  const target = scene.tapTargets.find(t => t.id === 'palace');
  run(scene, .2);
  assert.equal(target.cinematic(), PALACE_CINEMATIC);
  assert.ok(PALACE_CINEMATIC.fromPose && PALACE_CINEMATIC.keys.every(k => k.t > 0 && k.t < PALACE_CINEMATIC.duration));
  played.length = 0;
  target.onTap({});
  run(scene, 1.5);
  assert.ok(played.includes(SOUNDS.palace) && prince.visible, 'lights and the prince');
  assert.equal(target.cinematic(), null, 'no restart in the middle');
  run(scene, PALACE_MOMENT.sigh + .2 - 1.5);
  assert.ok(played.includes(SOUNDS.sigh), 'she sighs');
  run(scene, PALACE_CINEMATIC.duration);
  assert.equal(target.cinematic(), PALACE_CINEMATIC);
  loader.unload();
});
