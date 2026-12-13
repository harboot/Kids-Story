import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/pinocchio/index.js';
import { SOUNDS } from '../stories/pinocchio/audio.js';
import { DIVE, SHORE_LAYOUT, SHORE_STEPS } from '../stories/pinocchio/shore-scene.js';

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
const find = (scene, name) => { let found; scene.scene.traverse(n => { if (!found && n.name === name) found = n; }); return found; };

test('shore: Big Blue rises out of the sea and spouts during the opening', () => {
  const { loader, scene, played } = build();
  const whale = find(scene, 'Big Blue');
  scene.update(1 / 60);
  assert.ok(whale.position.y < SHORE_LAYOUT.whale.float - 2, 'under the sea at first');
  run(scene, SHORE_STEPS.spout + .5);
  assert.ok(Math.abs(whale.position.y - SHORE_LAYOUT.whale.float) < .01, 'up, its belly under the water');
  assert.ok(SHORE_LAYOUT.whale.float < -.5, 'partly under the water');
  assert.ok(!find(scene, 'Old fisherman'), 'no fisherman: Pinocchio is out looking for Geppetto');
  assert.ok(played.includes(SOUNDS.spout), 'spout');
  loader.unload();
});

test('shore: Pinocchio dives in, swims in the sea and climbs back onto his rock', () => {
  const { loader, scene, played } = build();
  run(scene, 14);
  const pinocchio = scene.tapTargets.find(t => t.id === 'pinocchio');
  const body = find(scene, 'Pinocchio');
  assert.ok(Math.abs(body.position.y - SHORE_LAYOUT.pinocchio.rock) < .01, 'on the rock');
  pinocchio.onTap({}); // first tap: hat
  run(scene, 2.5);
  played.length = 0;
  pinocchio.onTap({}); // second tap: the dive
  run(scene, (DIVE.land + DIVE.climb) / 2);
  assert.ok(body.position.y < -.8 && body.position.z < -2, `swimming in the sea (${body.position.y.toFixed(2)}, ${body.position.z.toFixed(2)})`);
  assert.ok(played.includes(SOUNDS.splash), 'splash!');
  run(scene, 2);
  assert.ok(Math.abs(body.position.y - SHORE_LAYOUT.pinocchio.rock) < .01 && Math.abs(body.position.z) < .01, 'back on the rock');
  loader.unload();
});
