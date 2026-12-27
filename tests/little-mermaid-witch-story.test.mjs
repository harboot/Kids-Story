import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/little-mermaid/index.js';
import { SOUNDS } from '../stories/little-mermaid/audio.js';
import { VOICE_CINEMATIC, WITCH_LAYOUT } from '../stories/little-mermaid/witch-scene.js';
import { WITCH_FILM, WITCH_STEPS } from '../stories/little-mermaid/witch-watch.js';

// Scene 7 tells its story: she swims in through the whirlpool, the witch turns from
// her cauldron and raises her staff, the cauldron bubbles, she sings and her voice
// flies into the bottle; a story tap sings again and follows the notes.
const FACTORIES = story.load().sceneFactories;
const index = FACTORIES.findIndex(entry => entry.id === 'cave');
const build = () => {
  const played = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { played.push(cue); return true; } } } });
  return { loader, played, scene: loader.load(FACTORIES[index], index) };
};
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
const L = WITCH_LAYOUT;
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const notesShown = scene => { let n = 0; scene.scene.traverse(o => { if (o.name === 'Voice note' && o.visible) n++; }); return n; };

test('scene 7 film: in through the whirlpool, the witch turns and raises her staff, she sings into the bottle', () => {
  const { loader, scene, played } = build();
  const hero = scene.scene.getObjectByName('Little Mermaid'), witch = scene.scene.getObjectByName('Sea witch');
  scene.watch.start();
  let time = 0;
  const until = when => { for (; time < when / scene.watch.tempo - 1e-9; time += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  until(.1);
  assert.ok(hero.position.z < -6, 'at the cave entrance');
  assert.ok(Math.abs(witch.rotation.y - L.witch.yaw) > .4, 'the witch is busy at her cauldron');
  until(WITCH_STEPS.pause[0] + .2);
  const paused = hero.position.clone();
  until(WITCH_STEPS.pause[1]);
  assert.ok(flat(hero.position, paused) < .05, 'she stops halfway, unsure');
  until(WITCH_STEPS.turn[1] + .2);
  assert.ok(flat(hero.position, L.hero) < .05, 'then comes to her place');
  until(WITCH_FILM.staff + 2.2);
  assert.ok(played.includes(SOUNDS.witch), 'the witch raises her staff');
  until(WITCH_FILM.sing + 3);
  assert.ok(played.includes(SOUNDS.voice), 'she sings');
  assert.ok(notesShown(scene) > 0, 'her voice flies as notes');
  loader.unload();
});

test('scene 7 story tap: she sings again and the notes fly into the bottle', () => {
  const { loader, scene, played } = build();
  const target = scene.tapTargets.find(t => t.id === 'little-mermaid');
  run(scene, .2);
  assert.equal(target.cinematic(), VOICE_CINEMATIC);
  assert.ok(VOICE_CINEMATIC.fromPose && VOICE_CINEMATIC.keys.every(k => k.t > 0 && k.t < VOICE_CINEMATIC.duration));
  played.length = 0;
  target.onTap({});
  run(scene, 1);
  assert.ok(played.includes(SOUNDS.voice) && notesShown(scene) > 0, 'she sings, notes fly');
  assert.equal(target.cinematic(), null, 'no restart in the middle');
  run(scene, VOICE_CINEMATIC.duration);
  assert.equal(notesShown(scene), 0, 'all notes reached the bottle');
  assert.equal(target.cinematic(), VOICE_CINEMATIC);
  loader.unload();
});
