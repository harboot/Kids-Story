import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/pinocchio/index.js';
import { SOUNDS } from '../stories/pinocchio/audio.js';
import { PLAYTIME_STEPS } from '../stories/pinocchio/playtime-scene.js';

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
const shownEars = scene => {
  let count = 0;
  scene.scene.traverse(node => {
    if (node.name !== 'Donkey ear') return;
    for (let n = node; n; n = n.parent) if (!n.visible) return;
    count++;
  });
  return count;
};

test('playtime: donkey ears pop out on Pinocchio and Wick during the opening and stay', () => {
  const { loader, scene, played } = build();
  assert.equal(shownEars(scene), 0, 'no donkey ears at first');
  run(scene, PLAYTIME_STEPS.ears - .2);
  assert.equal(shownEars(scene), 0, 'still none just before the moment');
  run(scene, 1.2);
  assert.equal(shownEars(scene), 4, 'two ears each on Pinocchio and Wick');
  assert.ok(played.includes(SOUNDS.poing), 'poing!');
  run(scene, 20);
  assert.equal(shownEars(scene), 4, 'they stay');
  loader.unload();
});

test('playtime: tapping Pinocchio alternates a big trampoline bounce and a hee-haw', () => {
  const { loader, scene, played } = build();
  run(scene, 10);
  const pinocchio = scene.tapTargets.find(t => t.id === 'pinocchio');
  const body = (() => { let found; scene.scene.traverse(n => { if (n.name === 'Pinocchio') found = n; }); return found; })();
  pinocchio.onTap({});
  let highest = 0;
  for (let i = 0; i < 90; i++) { scene.update(1 / 60); highest = Math.max(highest, body.position.y); }
  assert.ok(played.includes(SOUNDS.boing), 'boing on the trampoline');
  assert.ok(highest > .9, `a big bounce (${highest.toFixed(2)})`);
  run(scene, 2);
  pinocchio.onTap({});
  assert.ok(played.includes(SOUNDS.heehaw), 'hee-haw!');
  assert.ok(!scene.tapTargets.some(t => t.id === 'pinocchio-nose'), 'no nose tap here');
  loader.unload();
});
