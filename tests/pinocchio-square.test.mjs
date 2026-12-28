import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/pinocchio/index.js';
import { SOUNDS } from '../stories/pinocchio/audio.js';
import { SKIP, SKIP_CINEMATIC, SQUARE_LAYOUT as L, SQUARE_STEPS as S, WAIT_SPOT } from '../stories/pinocchio/square-scene.js';
import { SQUARE_FILM_MAP } from '../stories/pinocchio/square-watch.js';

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
  // Story seconds `s` of the film (after its end the story runs on by itself).
  const storyTo = s => {
    const map = SQUARE_FILM_MAP, [end, last] = map.at(-1);
    let i = 1;
    while (i < map.length - 1 && s > map[i][1]) i++;
    const [a, from] = map[i - 1], [b, to] = map[i];
    until(s > last ? end + (s - last) : a + (b - a) * (s - from) / (to - from));
  };
  const find = name => { let found; scene.scene.traverse(n => { if (!found && n.name === name) found = n; }); return found; };
  const shown = node => { for (let n = node; n; n = n.parent) if (!n.visible) return false; return true; };
  return { loader, scene, played, until, storyTo, find, shown };
};
const flat = (node, x, z) => { const p = node.getWorldPosition(new THREE.Vector3()); return Math.hypot(p.x - x, p.z - z); };

test('square: the film shows the coat sold, the book given and Pinocchio skipping round the fountain up onto his step', () => {
  const { loader, scene, played, storyTo: until, find, shown } = build();
  scene.watch.start();
  const coat = find('Coat'), giftBook = find('Geppetto ABC book'), book = find('ABC book'), pinocchio = find('Pinocchio'), geppetto = find('Geppetto'), step = find('Stone step');
  until(.1);
  assert.ok(!shown(coat) && !shown(giftBook) && !shown(book), 'no coat on the stall yet, no book');
  until(S.book + .2);
  assert.ok(shown(coat) && shown(giftBook) && !shown(book), 'the coat hangs on the stall, Geppetto has the book');
  until(S.give + .2);
  assert.ok(flat(geppetto, L.geppetto.x, L.geppetto.z) < .05 && flat(pinocchio, WAIT_SPOT.x, WAIT_SPOT.z) < .05, 'Geppetto came over to Pinocchio');
  assert.ok(!shown(giftBook) && shown(book), 'the book is Pinocchio\'s now');
  assert.ok(played.includes(SOUNDS.pages));
  let closest = Infinity;
  for (let t = S.skip[0] + .5; t < S.skip[1] - .5; t += .25) { until(t); closest = Math.min(closest, flat(pinocchio, 0, 0)); assert.ok(flat(step, L.pinocchio.x, L.pinocchio.z) < 1e-3, `the stone step stays put (${flat(step, L.pinocchio.x, L.pinocchio.z)} at ${t})`); }
  assert.ok(closest > L.fountain.radius + .3, `round the fountain, not through it (${closest.toFixed(2)})`);
  until(S.settle + 1);
  assert.ok(flat(pinocchio, L.pinocchio.x, L.pinocchio.z) < 1e-6 && Math.abs(pinocchio.rotation.y - L.pinocchio.yaw) < 1e-6, 'on his step when play starts');
  assert.ok(pinocchio.children.find(c => c.name !== 'Stone step' && c.position.y > .9), 'up on the step');
  loader.unload();
});

test('square: every other tap on Pinocchio skips him round the fountain again with a camera moment', () => {
  const { loader, scene, until, find } = build();
  const target = scene.tapTargets.find(t => t.id === 'pinocchio'), pinocchio = find('Pinocchio');
  scene.watch.start();
  until(4);
  assert.equal(target.cinematic(), null, 'not during the film');
  scene.reset();
  until(S.settle + 1.5);
  assert.equal(target.cinematic(), SKIP_CINEMATIC);
  target.onTap({});
  until(S.settle + 1.5 + (SKIP.skip[0] + SKIP.skip[1]) / 2);
  assert.ok(flat(pinocchio, L.pinocchio.x, L.pinocchio.z) > 2, 'off round the fountain');
  assert.equal(target.cinematic(), null, 'not twice at once');
  until(S.settle + 1.5 + SKIP.end + 1);
  assert.ok(flat(pinocchio, L.pinocchio.x, L.pinocchio.z) < 1e-6, 'back on his step');
  assert.equal(target.cinematic(), null, 'the next tap is his book or a wave');
  target.onTap({});
  until(S.settle + 1.5 + SKIP.end + 4);
  assert.equal(target.cinematic(), SKIP_CINEMATIC, 'then the skip again');
  loader.unload();
});
