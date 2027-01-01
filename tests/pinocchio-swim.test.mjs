import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/pinocchio/index.js';
import { SOUNDS } from '../stories/pinocchio/audio.js';
import { PADDLE, PADDLE_CINEMATIC, SWIM_LAYOUT, SWIM_STEPS } from '../stories/pinocchio/swim-scene.js';
import { swimStoryAt } from '../stories/pinocchio/swim-watch.js';

// Scene 9, the brave swim: the boat breaks, Geppetto climbs on Pinocchio's back and
// they swim toward the shore, where the villagers light their lanterns.
const FACTORIES = story.load().sceneFactories;
const index = FACTORIES.findIndex(entry => entry.id === 'swim');
const build = () => {
  const played = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { played.push(cue); return true; } } } });
  return { loader, played, scene: loader.load(FACTORIES[index], index) };
};
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
// Plays the film up to `story` seconds of the story (SWIM_STEPS).
const filmAt = story => { let lo = 0, hi = 74; while (hi - lo > .001) { const mid = (lo + hi) / 2; if (swimStoryAt(mid) < story) lo = mid; else hi = mid; } return lo; };
const film = scene => { let now = 0; scene.watch.start(); return story => { const to = filmAt(story); for (; now < to; now += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); } }; };
const find = (scene, name) => { let found; scene.scene.traverse(n => { if (!found && n.name === name) found = n; }); return found; };
const where = node => { node.updateWorldMatrix(true, false); return node.getWorldPosition(new THREE.Vector3()); };
const joint = (scene, figure, id) => { let found; find(scene, figure).traverse(n => { if (!found && n.name.endsWith(id)) found = n; }); return found; };

test('Pinocchio has ten scenes; the swim comes between the whale and the last morning', () => {
  const ids = story.scenes.filter(scene => scene.kind !== 'reading').map(scene => scene.id);
  assert.equal(ids.length, 10);
  assert.deepEqual(ids.slice(-3), ['belly', 'swim', 'home']);
});

test('swim: the boat breaks, Pinocchio fetches Geppetto, and the lanterns are lit one after another', () => {
  const { loader, scene, played } = build();
  const bowHalf = find(scene, 'Bow half'), stern = find(scene, 'Stern half'), pair = find(scene, 'Swimmers'), geppetto = find(scene, 'Geppetto');
  const glass = []; scene.scene.traverse(n => { if (n.name === 'Lantern glass') glass.push(n); });
  const lit = () => glass.filter(n => n.material.color.r > .9).length;
  const to = film(scene);
  to(SWIM_STEPS.crack - .1);
  assert.ok(where(bowHalf).distanceTo(where(stern)) < .01, 'one whole boat at first');
  assert.ok(where(geppetto).distanceTo(where(pair)) > 1, 'Geppetto sits on his bench');
  to(SWIM_STEPS.crack + 1.9);
  assert.ok(where(bowHalf).distanceTo(where(stern)) > 2, 'broken in two');
  assert.ok(played.includes(SOUNDS.crack) && played.includes(SOUNDS.splash));
  assert.ok(where(geppetto).y < -.6, 'Geppetto in the water');
  to(SWIM_STEPS.lanterns[0]);
  assert.equal(lit(), 0, 'dark lanterns');
  to((SWIM_STEPS.lanterns[0] + SWIM_STEPS.lanterns[1]) / 2);
  assert.ok(lit() > 0 && lit() < glass.length, `some are lit (${lit()} of ${glass.length})`);
  to(SWIM_STEPS.settle);
  assert.equal(lit(), glass.length, 'all lit');
  const spot = where(pair);
  assert.ok(Math.hypot(spot.x - SWIM_LAYOUT.swimmers.x, spot.z - SWIM_LAYOUT.swimmers.z) < .01, 'in the middle for play');
  loader.unload();
});

test('swim: Geppetto lies on Pinocchio\'s back, both heads above the water', () => {
  const { loader, scene } = build();
  run(scene, SWIM_STEPS.settle + 1);
  for (let k = 0; k < 40; k++) {
    run(scene, .25);
    const pair = where(find(scene, 'Swimmers')), boy = where(find(scene, 'Pinocchio head')), father = where(joint(scene, 'Geppetto', 'head'));
    assert.ok(boy.y - pair.y > .1, `Pinocchio's face above the water (${(boy.y - pair.y).toFixed(2)})`);
    assert.ok(father.y > boy.y, 'Geppetto above him');
    assert.ok(father.distanceTo(boy) > .35 && father.distanceTo(boy) < 1.1, `close, not inside his hat (${father.distanceTo(boy).toFixed(2)})`);
  }
  loader.unload();
});

test('swim: every other Pinocchio tap is the big paddle with the cheering villagers', () => {
  const { loader, scene, played } = build();
  run(scene, SWIM_STEPS.settle + 1);
  const target = scene.tapTargets.find(t => t.id === 'pinocchio'), pair = find(scene, 'Swimmers');
  assert.equal(target.cinematic(), PADDLE_CINEMATIC);
  assert.ok(PADDLE_CINEMATIC.keys.every(key => key.t > 0 && key.t <= PADDLE_CINEMATIC.duration - 1.4));
  played.length = 0;
  target.onTap({});
  assert.equal(target.cinematic(), null, 'not again while it plays');
  run(scene, PADDLE.forward[1]);
  assert.ok(Math.hypot(pair.position.x, pair.position.z) > 1.5, 'ahead toward the shore');
  assert.ok(played.includes(SOUNDS.paddle) && played.includes(SOUNDS.hooray));
  run(scene, PADDLE.end - PADDLE.forward[1] + .2);
  assert.ok(Math.hypot(pair.position.x, pair.position.z) < .01, 'back in his place');
  assert.equal(target.cinematic(), null, 'the next tap is a plain one');
  target.onTap({});
  run(scene, 2.7);
  assert.equal(target.cinematic(), PADDLE_CINEMATIC, 'then the story again');
  loader.unload();
});

test('swim: at rest they are together, the boat broken and the lanterns lit', () => {
  const { loader, scene } = build();
  assert.equal(scene.config.intro, undefined);
  run(scene, .5);
  const pair = where(find(scene, 'Swimmers')), geppetto = where(find(scene, 'Geppetto'));
  assert.ok(Math.hypot(pair.x, pair.z) < .01 && pair.distanceTo(geppetto) < 2);
  assert.ok(where(find(scene, 'Bow half')).distanceTo(where(find(scene, 'Stern half'))) > 2);
  assert.ok(scene.tapTargets.find(t => t.id === 'pinocchio').cinematic(), 'ready to play');
  loader.unload();
});
