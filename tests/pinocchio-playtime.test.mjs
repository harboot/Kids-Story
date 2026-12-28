import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/pinocchio/index.js';
import { SOUNDS } from '../stories/pinocchio/audio.js';
import { FERRIS_CINEMATIC, HOME, HOME_CINEMATIC, LEAP, LEAP_CINEMATIC, PLAYTIME_LAYOUT, PLAYTIME_STEPS } from '../stories/pinocchio/playtime-scene.js';
import { PLAYTIME_FILM_MAP } from '../stories/pinocchio/playtime-watch.js';

// Scene 6, Playtime Island: the donkey ears pop out during the opening; then a tap
// on Pinocchio bounces him on the trampoline or makes him "hee-haw".
const FACTORIES = story.load().sceneFactories;
const index = FACTORIES.findIndex(entry => entry.id === 'playtime');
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
    while (i < PLAYTIME_FILM_MAP.length - 1 && s > PLAYTIME_FILM_MAP[i][1]) i++;
    const [a, from] = PLAYTIME_FILM_MAP[i - 1], [b, to] = PLAYTIME_FILM_MAP[i], t = a + (b - a) * (s - from) / (to - from);
    for (; now < t; now += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); }
  };
};
const shownEars = scene => {
  let count = 0;
  scene.scene.traverse(node => {
    if (node.name !== 'Donkey ear') return;
    for (let n = node; n; n = n.parent) if (!n.visible) return;
    count++;
  });
  return count;
};

test('playtime: donkey ears pop out on Pinocchio and Wick during the film and stay', () => {
  const { loader, scene, played } = build();
  const to = film(scene);
  to(.1);
  assert.equal(shownEars(scene), 0, 'no donkey ears at first');
  to(PLAYTIME_STEPS.ears - .2);
  assert.equal(shownEars(scene), 0, 'still none just before the moment');
  to(PLAYTIME_STEPS.ears + 1);
  assert.equal(shownEars(scene), 4, 'two ears each on Pinocchio and Wick');
  assert.ok(played.includes(SOUNDS.poing), 'poing!');
  run(scene, 20);
  assert.equal(shownEars(scene), 4, 'they stay');
  loader.unload();
});

test('playtime: the film brings Pinocchio and Wick by boat, over the dock, to the trampoline', () => {
  const { loader, scene, played } = build();
  const find = name => { let found; scene.scene.traverse(n => { if (n.name === name) found = n; }); return found; };
  const body = find('Pinocchio'), boat = find('Party boat'), wick = scene.tapTargets.find(t => t.id === 'wick').object;
  const where = node => node.getWorldPosition(new THREE.Vector3());
  const to = film(scene);
  to(2);
  assert.ok(where(body).distanceTo(where(boat)) < 2.6, 'Pinocchio is on the boat');
  assert.ok(where(wick).distanceTo(where(boat)) < 2.6, 'Wick is on the boat');
  to(PLAYTIME_STEPS.dock[1] - .1);
  assert.ok(Math.hypot(where(body).x, where(body).z) > 15, 'on the dock, far from the plaza');
  assert.ok(played.includes(SOUNDS.boing), 'a hop off the boat');
  to(PLAYTIME_STEPS.settle + .1);
  const P = PLAYTIME_LAYOUT.pinocchio, W = PLAYTIME_LAYOUT.wick;
  assert.ok(Math.hypot(where(body).x - P.x, where(body).z - P.z) < .05, 'Pinocchio on his trampoline');
  assert.ok(Math.hypot(where(wick).x - W.x, where(wick).z - W.z) < .05, 'Wick at his spot');
  assert.ok(played.includes(SOUNDS.heehaw), 'hee-haw in the opening');
  loader.unload();
});

test('playtime: every other Pinocchio tap is "time to go home"; the others bounce or hee-haw', () => {
  const { loader, scene, played } = build();
  run(scene, PLAYTIME_STEPS.settle + 1);
  const pinocchio = scene.tapTargets.find(t => t.id === 'pinocchio');
  const body = (() => { let found; scene.scene.traverse(n => { if (n.name === 'Pinocchio') found = n; }); return found; })();
  const jumper = pinocchio.object, still = jumper.rotation.y;
  assert.equal(pinocchio.cinematic(), HOME_CINEMATIC);
  played.length = 0;
  pinocchio.onTap({});
  assert.equal(pinocchio.cinematic(), null, 'not again while it plays');
  let turned = 0;
  for (let i = 0; i < Math.round(HOME.end * 60); i++) { scene.update(1 / 60); turned = Math.max(turned, Math.abs(jumper.rotation.y - still)); }
  assert.ok(played.includes(SOUNDS.heehaw), 'hee-haw!');
  assert.ok(turned > .8, `he turns toward the village (${turned.toFixed(2)})`);
  run(scene, .5);
  assert.ok(Math.abs(jumper.rotation.y - still) < 1e-6, 'and back');
  assert.ok(HOME_CINEMATIC.keys.every(key => key.t > 0 && key.t <= HOME_CINEMATIC.duration - 1.4));
  assert.equal(pinocchio.cinematic(), LEAP_CINEMATIC, 'the next tap is the leap, and the camera looks up after him');
  assert.ok(LEAP_CINEMATIC.keys[0].height < 0, 'from below');
  played.length = 0;
  pinocchio.onTap({});
  let highest = 0;
  for (let i = 0; i < 90; i++) { scene.update(1 / 60); highest = Math.max(highest, body.position.y); }
  assert.ok(played.includes(SOUNDS.boing), 'boing on the trampoline');
  assert.ok(highest > LEAP.height * .9, `a very high leap (${highest.toFixed(2)})`);
  run(scene, 2);
  assert.equal(pinocchio.cinematic(), HOME_CINEMATIC, 'then the story tap again');
  pinocchio.onTap({});
  run(scene, HOME.end + .5);
  played.length = 0;
  pinocchio.onTap({});
  assert.ok(played.includes(SOUNDS.heehaw), 'hee-haw!');
  assert.ok(!scene.tapTargets.some(t => t.id === 'pinocchio-nose'), 'no nose tap here');
  loader.unload();
});

test('playtime: tapping the Ferris wheel turns it faster and flies the camera round it and the bridge', () => {
  const { loader, scene } = build();
  run(scene, PLAYTIME_STEPS.settle + 1);
  const ferris = scene.tapTargets.find(t => t.id === 'ferris');
  assert.equal(ferris.cinematic(), FERRIS_CINEMATIC);
  assert.ok(FERRIS_CINEMATIC.fromPose && FERRIS_CINEMATIC.keys.every(key => key.t > 0 && key.t < FERRIS_CINEMATIC.duration));
  const spin = scene.scene.getObjectByName('Ferris wheel spin');
  const turned = seconds => { const a = spin.rotation.z; run(scene, seconds); return spin.rotation.z - a; };
  const calm = turned(1);
  ferris.onTap({});
  run(scene, 1.5);
  assert.ok(turned(1) > calm * 2, 'turns faster after a tap');
  loader.unload();
});
