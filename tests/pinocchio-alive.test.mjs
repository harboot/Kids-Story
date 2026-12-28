import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/pinocchio/index.js';
import { SOUNDS } from '../stories/pinocchio/audio.js';
import { ALIVE_LAYOUT as A, ALIVE_STEPS as S, DANCE_CINEMATIC, MAGIC, MAGIC_CINEMATIC, MEET_SPOT } from '../stories/pinocchio/alive-scene.js';
import { ALIVE_FILM, ALIVE_FILM_MAP, storyAt } from '../stories/pinocchio/alive-watch.js';

// Scene 2, v2 storytelling (stories/pinocchio/SCENES.md): Stella brings Pinocchio to life,
// Geppetto wakes, comes over to his dancing boy and wipes happy tears; Stella's story tap.
const FACTORIES = story.load().sceneFactories;
const index = FACTORIES.findIndex(entry => entry.id === 'alive');
const build = () => {
  const played = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { played.push(cue); return true; } } } });
  const scene = loader.load(FACTORIES[index], index);
  let now = 0;
  const until = t => { for (let i = 0; i < Math.round((t - now) * 60); i++) scene.update(1 / 60); now = t; };
  const find = name => { let found; scene.scene.traverse(n => { if (!found && n.name === name) found = n; }); return found; };
  return { loader, scene, played, until, find };
};

test('alive film: Geppetto comes over to his dancing boy and wipes happy tears, then everyone is back in place', () => {
  const { loader, scene, played, find } = build();
  const geppetto = find('Geppetto'), pinocchio = find('Pinocchio');
  scene.watch.start();
  let now = 0;
  const until = t => { for (; now < t - 1e-9; now += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  const filmAt = step => { let t = 0; while (storyAt(t) < step) t += .1; return t; };
  until(filmAt((S.walk[1] + S.dance) / 2));
  assert.ok(Math.hypot(geppetto.position.x - MEET_SPOT.x, geppetto.position.z - MEET_SPOT.z) < .05, 'Geppetto came over to Pinocchio');
  const face = Math.atan2(MEET_SPOT.x - A.pinocchio.x, MEET_SPOT.z - A.pinocchio.z);
  assert.ok(Math.cos(pinocchio.rotation.y - face) > .95, 'Pinocchio turned to him');
  played.length = 0;
  until(filmAt(S.tears[0] + .7));
  assert.ok(played.includes(SOUNDS.heart), 'happy tears');
  until(ALIVE_FILM.end - .5);
  assert.ok(Math.hypot(geppetto.position.x - A.geppetto.x, geppetto.position.z - A.geppetto.z) < .01, 'Geppetto back in place');
  assert.ok(ALIVE_FILM_MAP.at(-1)[1] >= S.settle);
  scene.reset();
  scene.update(1 / 60);
  assert.ok(Math.abs(pinocchio.rotation.y - A.pinocchio.yaw) < 1e-6, 'Pinocchio faces the front again');
  loader.unload();
});

test('alive: every other tap on Stella flies her round Pinocchio and her wand touches him again; his dance close-up stays', () => {
  const { loader, scene, played, until, find } = build();
  const stella = scene.tapTargets.find(t => t.id === 'stella'), pinocchio = scene.tapTargets.find(t => t.id === 'pinocchio');
  until(1.5);
  assert.equal(stella.cinematic(), MAGIC_CINEMATIC);
  assert.equal(pinocchio.cinematic(), DANCE_CINEMATIC, 'the dance close-up is still there');
  const body = find('Stella');
  stella.onTap({});
  until(1.5 + MAGIC.touch - .4);
  const near = Math.hypot(body.position.x - A.pinocchio.x, body.position.z - A.pinocchio.z);
  assert.ok(near < 1.3, `she flies round Pinocchio (${near.toFixed(2)})`);
  assert.equal(stella.cinematic(), null, 'not twice at once');
  played.length = 0;
  until(1.5 + MAGIC.touch + .1);
  assert.ok(played.includes(SOUNDS.awaken), 'the wand touches him again');
  until(1.5 + MAGIC.end + .2);
  assert.ok(Math.hypot(body.position.x - A.stella.x, body.position.z - A.stella.z) < 1e-6, 'back at her spot');
  assert.equal(stella.cinematic(), null, 'the next tap is her usual twirl');
  stella.onTap({});
  until(1.5 + MAGIC.end + 3);
  assert.equal(stella.cinematic(), MAGIC_CINEMATIC, 'and then the magic again');
  loader.unload();
});
