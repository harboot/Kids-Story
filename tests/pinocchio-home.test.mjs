import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/pinocchio/index.js';
import { SOUNDS } from '../stories/pinocchio/audio.js';
import { CHANGE, HOME_INTRO } from '../stories/pinocchio/home-scene.js';

// Scene 9, the last morning: Pinocchio becomes a real boy only when the child taps
// him (never in the cinematic), with the same rig; the friends cheer.
const FACTORIES = story.load().sceneFactories;
const index = FACTORIES.findIndex(entry => entry.id === 'home');
const build = () => {
  const played = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { played.push(cue); return true; } } } });
  return { loader, played, scene: loader.load(FACTORIES[index], index) };
};
// A real boy has no white puppet gloves.
const isBoy = scene => { let gloves = 0, shown = 0; scene.scene.traverse(n => { if (n.name === 'Glove') { gloves++; let v = true; for (let m = n; m; m = m.parent) if (!m.visible) v = false; if (v) shown++; } }); assert.ok(gloves > 0); return shown === 0; };
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };

test('home: the last scene of the nine, turning only round the workshop front', () => {
  assert.equal(FACTORIES.length, 9);
  assert.equal(FACTORIES[8].id, 'home');
  const { loader, scene } = build();
  assert.ok(scene.config.turnLimit > 0 && scene.config.turnLimit < Math.PI / 2);
  loader.unload();
});

test('home: the first tap on Pinocchio turns him into a real boy; the cinematic does not', () => {
  const { loader, scene, played } = build();
  const pinocchio = scene.tapTargets.find(t => t.id === 'pinocchio');
  run(scene, HOME_INTRO.duration + 2);
  assert.equal(isBoy(scene), false, 'still a wooden puppet after the cinematic');
  let joints = 0; scene.scene.traverse(n => { if (n.name === 'Pinocchio') n.traverse(() => joints++); });
  pinocchio.onTap({});
  assert.ok(played.includes(SOUNDS.transform), 'starlight');
  run(scene, CHANGE.become + .1);
  assert.equal(isBoy(scene), true, 'a real boy');
  let after = 0; scene.scene.traverse(n => { if (n.name === 'Pinocchio') n.traverse(() => after++); });
  assert.equal(after, joints, 'the same model, only the look changes');
  run(scene, CHANGE.end);
  played.length = 0;
  pinocchio.onTap({});
  assert.equal(isBoy(scene), true, 'stays a real boy');
  assert.ok(played.includes(SOUNDS.giggle), 'laughs');
  assert.ok(!scene.tapTargets.some(t => t.id === 'pinocchio-nose'), 'no nose tap');
  loader.unload();
});
