import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/pinocchio/index.js';
import { SOUNDS } from '../stories/pinocchio/audio.js';
import { SKIP, SKIP_CINEMATIC, SQUARE_LAYOUT as L, WAIT_SPOT } from '../stories/pinocchio/square-scene.js';
import { SQUARE_FILM, SQUARE_STEPS as S } from '../stories/pinocchio/square-watch.js';

// Scene 3, v2 storytelling (stories/pinocchio/SCENES.md): Geppetto hangs up his coat at
// the stall, gives Pinocchio the ABC book, and Pinocchio skips round the fountain.
const FACTORIES = story.load().sceneFactories;
const index = FACTORIES.findIndex(entry => entry.id === 'square');
const build = () => {
  const played = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { played.push(cue); return true; } } } });
  const scene = loader.load(FACTORIES[index], index);
  let now = 0;
  const until = t => { for (let i = 0; i < Math.round((t - now) * 60); i++) { scene.watch.update(1 / 60); scene.update(1 / 60); } now = t; };
  const find = name => { let found; scene.scene.traverse(n => { if (!found && n.name === name) found = n; }); return found; };
  const shown = node => { for (let n = node; n; n = n.parent) if (!n.visible) return false; return true; };
  return { loader, scene, played, until, find, shown };
};
const flat = (node, x, z) => { const p = node.getWorldPosition(new THREE.Vector3()); return Math.hypot(p.x - x, p.z - z); };

test('square: the film shows the coat sold, the book given and Pinocchio skipping round the fountain up onto his step', () => {
  const { loader, scene, played, until, find, shown } = build();
  scene.watch.start();
  const coat = find('Coat'), giftBook = find('Geppetto ABC book'), book = find('ABC book'), pinocchio = find('Pinocchio'), geppetto = find('Geppetto'), step = find('Stone step'), at = new THREE.Vector3(), other = new THREE.Vector3();
  const joint = (root, name) => { let found; root.traverse(n => { if (!found && n.name.endsWith(name)) found = n; }); scene.scene.updateMatrixWorld(true); return found; };
  const inHands = () => ['left', 'right'].map(side => joint(geppetto, `${side}Wrist`).getWorldPosition(at).distanceTo(coat.getWorldPosition(other)));
  until(4);
  assert.ok(!shown(giftBook) && !shown(book), 'no book yet');
  for (const gap of inHands()) assert.ok(gap < .4, `the coat is in his hands (${gap.toFixed(2)})`);
  const carried = coat.getWorldPosition(new THREE.Vector3());
  until(S.book + .2);
  assert.ok(coat.getWorldPosition(at).distanceTo(carried) > 1 && at.y > 2, 'the coat hangs on the rail of the stall');
  assert.ok(shown(giftBook) && !shown(book), 'Geppetto has the book');
  until(S.give - .05);
  assert.ok(flat(geppetto, L.geppetto.x, L.geppetto.z) < .05 && flat(pinocchio, WAIT_SPOT.x, WAIT_SPOT.z) < .05, 'Geppetto came over to Pinocchio');
  scene.scene.updateMatrixWorld(true);
  const given = giftBook.getWorldPosition(new THREE.Vector3());
  until(S.give + .2);
  scene.scene.updateMatrixWorld(true);
  assert.ok(!shown(giftBook) && shown(book), 'the book is Pinocchio\'s now');
  assert.ok(book.getWorldPosition(at).distanceTo(given) < .15, `it goes from hand to hand (${at.distanceTo(given).toFixed(2)})`);
  assert.ok(played.includes(SOUNDS.pages));
  let closest = Infinity;
  for (let t = S.skip[0] + 1; t < S.skip[1] - 1; t += .5) { until(t); closest = Math.min(closest, flat(pinocchio, 0, 0)); assert.ok(flat(step, L.pinocchio.x, L.pinocchio.z) < 1e-3, 'the stone step stays put'); }
  assert.ok(closest > L.fountain.radius + .3, `round the fountain, not through it (${closest.toFixed(2)})`);
  until(SQUARE_FILM.end - .5);
  assert.ok(flat(pinocchio, L.pinocchio.x, L.pinocchio.z) < .01 && pinocchio.children.find(c => c.name !== 'Stone step' && c.position.y > .9), 'up on his step');
  scene.reset(); scene.update(1 / 60);
  assert.ok(Math.abs(pinocchio.rotation.y - L.pinocchio.yaw) < 1e-6);
  loader.unload();
});

test('square: every other tap on Pinocchio skips him round the fountain again with a camera moment', () => {
  const { loader, scene, until, find } = build();
  const target = scene.tapTargets.find(t => t.id === 'pinocchio'), pinocchio = find('Pinocchio');
  scene.watch.start();
  until(4);
  assert.equal(target.cinematic(), null, 'not during the film');
  scene.reset();
  until(1.5);
  assert.equal(target.cinematic(), SKIP_CINEMATIC);
  target.onTap({});
  until(1.5 + (SKIP.skip[0] + SKIP.skip[1]) / 2);
  assert.ok(flat(pinocchio, L.pinocchio.x, L.pinocchio.z) > 2, 'off round the fountain');
  assert.equal(target.cinematic(), null, 'not twice at once');
  until(1.5 + SKIP.end + 1);
  assert.ok(flat(pinocchio, L.pinocchio.x, L.pinocchio.z) < 1e-6, 'back on his step');
  assert.equal(target.cinematic(), null, 'the next tap is his book or a wave');
  target.onTap({});
  until(1.5 + SKIP.end + 4);
  assert.equal(target.cinematic(), SKIP_CINEMATIC, 'then the skip again');
  loader.unload();
});
