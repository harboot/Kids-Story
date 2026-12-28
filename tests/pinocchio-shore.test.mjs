import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/pinocchio/index.js';
import { SOUNDS } from '../stories/pinocchio/audio.js';
import { SHORE_LAYOUT, SHORE_STEPS, SWIM, SWIM_CINEMATIC } from '../stories/pinocchio/shore-scene.js';
import { SHORE_FILM_MAP } from '../stories/pinocchio/shore-watch.js';

// Scene 7, the night shore: Big Blue rises and spouts in the opening, and Pinocchio
// dives into the sea, swims and climbs back onto his rock.
const FACTORIES = story.load().sceneFactories;
const index = FACTORIES.findIndex(entry => entry.id === 'shore');
const build = () => {
  const played = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { played.push(cue); return true; } } } });
  return { loader, played, scene: loader.load(FACTORIES[index], index) };
};
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
// Plays the film up to story second `s`; call again to go on.
const film = scene => {
  let now = 0;
  scene.watch.start();
  return s => {
    let i = 1;
    while (i < SHORE_FILM_MAP.length - 1 && s > SHORE_FILM_MAP[i][1]) i++;
    const [a, from] = SHORE_FILM_MAP[i - 1], [b, to] = SHORE_FILM_MAP[i], t = a + (b - a) * (s - from) / (to - from);
    for (; now < t; now += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); }
  };
};
const find = (scene, name) => { let found; scene.scene.traverse(n => { if (!found && n.name === name) found = n; }); return found; };

test('shore: Big Blue rises out of the sea and spouts during the film', () => {
  const { loader, scene, played } = build();
  const whale = find(scene, 'Big Blue'), to = film(scene);
  to(.02);
  assert.ok(whale.position.y < SHORE_LAYOUT.whale.float - 2, 'under the sea at first');
  to(SHORE_STEPS.spout + .5);
  assert.ok(Math.abs(whale.position.y - SHORE_LAYOUT.whale.float) < .01, 'up, its belly under the water');
  assert.ok(SHORE_LAYOUT.whale.float < -.5, 'partly under the water');
  assert.ok(!find(scene, 'Old fisherman'), 'no fisherman: Pinocchio is out looking for Geppetto');
  assert.ok(played.includes(SOUNDS.spout), 'spout');
  loader.unload();
});

test('shore: the film brings Chirp with the news, then Pinocchio swims far out; at rest he is back on his rock', () => {
  const { loader, scene, played } = build();
  const body = find(scene, 'Pinocchio'), chirp = find(scene, 'Chirp'), to = film(scene);
  const where = node => node.getWorldPosition(new THREE.Vector3());
  to(SHORE_STEPS.hop[0] - .1);
  assert.ok(where(chirp).z > 3, 'Chirp up on the village path at first');
  to(SHORE_STEPS.hop[1] + .3);
  assert.ok(Math.hypot(where(chirp).x - SHORE_LAYOUT.chirp.x, where(chirp).z - SHORE_LAYOUT.chirp.z) < .01, 'Chirp on his little rock');
  assert.ok(played.includes(SOUNDS.chirp), 'he chirps the news');
  to(12.9);
  assert.ok(where(body).z < SHORE_LAYOUT.pinocchio.z - 12, `far out toward Big Blue (${where(body).z.toFixed(1)})`);
  assert.ok(played.includes(SOUNDS.splash), 'splash!');
  scene.reset();
  run(scene, 1);
  assert.ok(Math.abs(body.position.y - SHORE_LAYOUT.pinocchio.rock) < .01 && Math.abs(body.position.z) < .01, 'back on the rock');
  loader.unload();
});

test('shore: every other Pinocchio tap is the long swim to Big Blue and back; the others tug his hat', () => {
  const { loader, scene, played } = build();
  run(scene, 1);
  const pinocchio = scene.tapTargets.find(t => t.id === 'pinocchio');
  const body = find(scene, 'Pinocchio');
  assert.equal(pinocchio.cinematic(), SWIM_CINEMATIC);
  assert.ok(SWIM_CINEMATIC.keys.every(key => key.t > 0 && key.t <= SWIM_CINEMATIC.duration - 1.4));
  played.length = 0;
  pinocchio.onTap({});
  assert.equal(pinocchio.cinematic(), null, 'not again while it plays');
  run(scene, SWIM.out[1]);
  assert.ok(body.position.y < -.8 && body.position.z < -SWIM.far, `far out in the sea (${body.position.y.toFixed(2)}, ${body.position.z.toFixed(2)})`);
  assert.ok(played.includes(SOUNDS.splash), 'splash!');
  run(scene, SWIM.back - SWIM.out[1] + .3);
  assert.ok(Math.abs(body.position.y - SHORE_LAYOUT.pinocchio.rock) < .01 && Math.abs(body.position.z) < .01, 'back on the rock');
  assert.equal(pinocchio.cinematic(), null, 'the next tap is the hat');
  pinocchio.onTap({});
  assert.ok(played.includes(SOUNDS.hatTug), 'hat tug');
  run(scene, 2.5);
  assert.equal(pinocchio.cinematic(), SWIM_CINEMATIC, 'then the swim again');
  loader.unload();
});
