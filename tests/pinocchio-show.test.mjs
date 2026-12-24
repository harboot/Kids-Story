import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/pinocchio/index.js';
import { SOUNDS } from '../stories/pinocchio/audio.js';
import { ARRIVE, GIFT, GIFT_CINEMATIC, GIVE_SPOT, SHOW_INTRO, SHOW_LAYOUT as L, SHOW_STEPS as S } from '../stories/pinocchio/show-scene.js';

// Scene 4, v2 storytelling (stories/pinocchio/SCENES.md): Pinocchio walks up and joins
// the show, Bruno sneezes and cries with joy, then gives him the five gold coins.
const FACTORIES = story.load().sceneFactories;
const index = FACTORIES.findIndex(entry => entry.id === 'show');
const build = () => {
  const played = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { played.push(cue); return true; } } } });
  const scene = loader.load(FACTORIES[index], index);
  let now = 0;
  const until = t => { for (let i = 0; i < Math.round((t - now) * 60); i++) scene.update(1 / 60); now = t; };
  const find = name => { let found; scene.scene.traverse(n => { if (!found && n.name === name) found = n; }); return found; };
  const shown = node => { for (let n = node; n; n = n.parent) if (!n.visible) return false; return true; };
  return { loader, scene, played, until, find, shown };
};
const flat = (node, x, z) => Math.hypot(node.position.x - x, node.position.z - z);

test('show: Pinocchio walks up through the audience, hops on stage, dances, and Bruno gives him the coins', () => {
  const { loader, played, until, find, shown } = build();
  assert.ok(SHOW_INTRO.duration > 10 && SHOW_INTRO.duration <= 14);
  const pinocchio = find('Pinocchio'), bruno = find('Bruno'), pouch = find('Coin pouch'), book = find('Carried school book');
  until(.2);
  assert.ok(pinocchio.position.z > 4 && pinocchio.position.y === 0, 'he starts out in the square, on the ground');
  assert.ok(shown(book) && !shown(pouch), 'carrying his school book, no coins yet');
  until(S.walk[1]);
  assert.ok(flat(pinocchio, ARRIVE[2][0], ARRIVE[2][2]) < .05, 'at the front of the stage');
  until(S.book + .2);
  assert.ok(Math.abs(pinocchio.position.y - L.pinocchio.y) < 1e-6 && !shown(book), 'up on the stage, the book laid down');
  played.length = 0;
  until(S.sob + .2);
  assert.ok(played.includes(SOUNDS.sneeze) && played.includes(SOUNDS.sob), 'Bruno sneezes and cries with joy');
  until(S.gift + GIFT.offer[0] + .2);
  assert.ok(flat(bruno, GIVE_SPOT.x, GIVE_SPOT.z) < .05, 'Bruno came over to Pinocchio');
  until(S.gift + GIFT.take[0] + .5);
  assert.ok(shown(pouch) && played.includes(SOUNDS.cling), 'the coins are Pinocchio\'s');
  until(S.settle + 1);
  assert.ok(flat(bruno, L.bruno.x, L.bruno.z) < 1e-6 && Math.abs(bruno.rotation.y - L.bruno.yaw) < 1e-6, 'Bruno back in his place');
  assert.ok(flat(pinocchio, L.pinocchio.x, L.pinocchio.z) < 1e-6 && Math.abs(pinocchio.rotation.y - L.pinocchio.yaw) < 1e-6, 'Pinocchio dancing in the middle');
  loader.unload();
});

test('show: every other tap on Bruno gives the coins again with a camera moment', () => {
  const { loader, scene, until, find } = build();
  const target = scene.tapTargets.find(t => t.id === 'bruno'), bruno = find('Bruno');
  until(5);
  assert.equal(target.cinematic(), null, 'not during the opening');
  until(S.settle + 1.5);
  assert.equal(target.cinematic(), GIFT_CINEMATIC);
  target.onTap({});
  until(S.settle + 1.5 + 2.6 + GIFT.offer[0] + .3);
  assert.ok(flat(bruno, GIVE_SPOT.x, GIVE_SPOT.z) < .05, 'over to Pinocchio with the coins');
  assert.equal(target.cinematic(), null, 'not twice at once');
  until(S.settle + 1.5 + 2.6 + GIFT.end + 1);
  assert.ok(flat(bruno, L.bruno.x, L.bruno.z) < 1e-6, 'and back');
  assert.equal(target.cinematic(), null, 'the next tap is a sneeze or a sob');
  target.onTap({});
  until(S.settle + 1.5 + 2.6 + GIFT.end + 4);
  assert.equal(target.cinematic(), GIFT_CINEMATIC, 'then the gift again');
  loader.unload();
});
