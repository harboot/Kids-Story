import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/pinocchio/index.js';
import { SOUNDS } from '../stories/pinocchio/audio.js';
import { BACK, CHANGE, CHANGE_CINEMATIC, HOME_LAYOUT, HOME_STEPS } from '../stories/pinocchio/home-scene.js';
import { homeStoryAt } from '../stories/pinocchio/home-watch.js';

// Scene 10, the last morning: Pinocchio becomes a real boy only when the child taps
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
// Plays the film on up to `story` seconds of the story (HOME_STEPS).
const film = scene => { let now = 0; scene.watch.start(); return story => { for (; homeStoryAt(now) < story; now += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); } }; };
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };

test('home: the last scene of the ten, turning only round the workshop front', () => {
  assert.equal(FACTORIES.length, 11);
  assert.equal(FACTORIES[9].id, 'home');
  const { loader, scene } = build();
  assert.ok(scene.config.turnLimit > 0 && scene.config.turnLimit < Math.PI / 2);
  loader.unload();
});

test('home: the first tap on Pinocchio turns him into a real boy; the cinematic does not', () => {
  const { loader, scene, played } = build();
  const pinocchio = scene.tapTargets.find(t => t.id === 'pinocchio');
  scene.watch.start();
  for (let i = 0; i < Math.round(scene.watch.duration * 60); i++) { scene.watch.update(1 / 60); scene.update(1 / 60); }
  assert.equal(isBoy(scene), false, 'still a wooden puppet after the film');
  scene.reset();
  run(scene, 1);
  let joints = 0; scene.scene.traverse(n => { if (n.name === 'Pinocchio') n.traverse(() => joints++); });
  pinocchio.onTap({});
  assert.ok(played.includes(SOUNDS.transform), 'starlight');
  run(scene, CHANGE.become + .1);
  assert.equal(isBoy(scene), true, 'a real boy');
  let after = 0; scene.scene.traverse(n => { if (n.name === 'Pinocchio') n.traverse(() => after++); });
  assert.equal(after, joints, 'the same model, only the look changes');
  run(scene, CHANGE.end);
  assert.ok(!scene.tapTargets.some(t => t.id === 'pinocchio-nose'), 'no nose tap');
  loader.unload();
});

test('home: the change plays a camera moment, Geppetto lifts him and everyone cheers; a tap turns him back to wood', () => {
  const { loader, scene, played } = build();
  const pinocchio = scene.tapTargets.find(t => t.id === 'pinocchio');
  run(scene, 1);
  assert.equal(pinocchio.cinematic(), CHANGE_CINEMATIC, 'a close-up for the change');
  assert.ok(CHANGE_CINEMATIC.fromPose && CHANGE_CINEMATIC.keys.every(key => key.t > 0 && key.t < CHANGE_CINEMATIC.duration));
  const body = (() => { let found; scene.scene.traverse(n => { if (!found && n.name === 'Pinocchio') found = n; }); return found; })();
  pinocchio.onTap({});
  run(scene, CHANGE.lift + 1.4);
  assert.ok(body.position.y > .5, `lifted up by Geppetto (${body.position.y.toFixed(2)})`);
  played.length = 0;
  run(scene, CHANGE.cheer - CHANGE.lift - 1.4 + .1);
  assert.ok(played.includes(SOUNDS.hooray) && played.includes(SOUNDS.tada), 'everyone cheers');
  run(scene, CHANGE.end);
  assert.equal(isBoy(scene), true);
  assert.equal(pinocchio.cinematic(), null, 'no camera moment to turn back');
  pinocchio.onTap({});
  run(scene, BACK.become + .1);
  assert.equal(isBoy(scene), false, 'a wooden puppet again');
  run(scene, BACK.end);
  assert.equal(pinocchio.cinematic(), CHANGE_CINEMATIC, 'and ready to change again');
  loader.unload();
});

test('home: the friends stand outside along both sides of the workshop', () => {
  const sides = Object.values(HOME_LAYOUT.friends).map(f => Math.sign(f.x));
  assert.ok(sides.filter(s => s < 0).length >= 4 && sides.filter(s => s > 0).length >= 4);
  assert.ok(Object.values(HOME_LAYOUT.friends).every(f => Math.abs(f.x) > 3.9), 'outside the walls');
});

test('home: the film walks Pinocchio in with the folded coat, gives it, the coat goes up, a hug', () => {
  const { loader, scene, played } = build();
  const find = name => { let found; scene.scene.traverse(n => { if (!found && n.name === name) found = n; }); return found; };
  const body = find('Pinocchio'), folded = find('Folded new coat');
  const holder = node => { for (let n = node.parent; n; n = n.parent) if (n.name === 'Pinocchio' || n.name === 'Geppetto') return n.name; return ''; };
  const to = film(scene);
  to(.05);
  assert.ok(body.position.z > 2.5, `outside at first (${body.position.z.toFixed(2)})`);
  assert.equal(holder(folded), 'Pinocchio', 'carrying the folded coat');
  to(HOME_STEPS.give + .1);
  assert.equal(holder(folded), 'Geppetto', 'given to Geppetto');
  assert.ok(Math.hypot(body.position.x - HOME_LAYOUT.pinocchio.x, body.position.z - HOME_LAYOUT.pinocchio.z) < .01, 'in his place');
  to(HOME_STEPS.coat + .4);
  assert.equal(folded.visible, false, 'the coat goes up on its peg');
  let highest = 0;
  for (let story = HOME_STEPS.coat + .4; story < HOME_STEPS.stella; story += .02) { to(story); highest = Math.max(highest, body.position.y); }
  assert.ok(highest > .5, `Geppetto lifts him in the hug (${highest.toFixed(2)})`);
  assert.ok(played.includes(SOUNDS.happyDance));
  loader.unload();
});
