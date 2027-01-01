import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/pinocchio/index.js';
import { SQUARE_LAYOUT } from '../stories/pinocchio/square-scene.js';
import { SHOW_LAYOUT } from '../stories/pinocchio/show-scene.js';
import { TREEHOUSE_LAYOUT } from '../stories/pinocchio/treehouse-scene.js';
import { FILM_LEAP, PLAYTIME_LAYOUT } from '../stories/pinocchio/playtime-scene.js';
import { FILM_LEAPS } from '../stories/pinocchio/playtime-watch.js';
import { SHORE_LAYOUT } from '../stories/pinocchio/shore-scene.js';
import { SHORE_FILM_SPLASH } from '../stories/pinocchio/shore-watch.js';
import { swimGround } from '../stories/pinocchio/swim-scene.js';
import { SEAT } from '../stories/pinocchio/alive-scene.js';
import { buildScene } from './helpers/story-checks.mjs';
import { WORKSHOP_LAYOUT } from '../stories/pinocchio/workshop-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

const { room } = WORKSHOP_LAYOUT;
const ground = (x, z) => (Math.abs(x - room.x) < room.width / 2 + .6 && Math.abs(z - room.z) < room.depth / 2 + .2 ? room.height + room.rise + 1.6 : 0);
// Scene 1's film comes in through the open front (the wall that is only lines): inside the room the camera clears the floor and the workbench.
const openRoom = (x, z) => (Math.abs(x - room.x) < room.width / 2 - .25 && z > room.z - room.depth / 2 + .6 ? (z < -1.5 ? .95 : .1) : ground(x, z));
const houses = (x, z) => (Math.hypot(x, z) > SQUARE_LAYOUT.houses.inner - 2 ? 9 : 0);
const stage = SHOW_LAYOUT.stage;
const theatre = (x, z) => (Math.abs(x - stage.x) < stage.width / 2 + .6 && Math.abs(z - stage.z) < stage.depth / 2 + .4 ? stage.floor + stage.height + 1 : houses(x, z));
const T = TREEHOUSE_LAYOUT, near = (x, z, p, r) => Math.hypot(x - p.x, z - p.z) < r;
const woods = (x, z) => (near(x, z, T.tree, 4) ? 14 : near(x, z, T.tree.second, 2.6) || near(x, z, T.oak, 3) ? 8 : Math.hypot(x, z) > 15.5 ? 10 : 0);
const F = PLAYTIME_LAYOUT;
const fair = (x, z) => (near(x, z, F.carousel, 2.8) ? 5.2 : near(x, z, F.castle, 2) ? 3.2 : near(x, z, F.maypole, 1.6) ? 3.8 : near(x, z, F.seesaw, 1.8) ? 1.6 : near(x, z, F.lollipops, 1.6) ? 4 : F.stalls.some(s => near(x, z, s, 1.6)) ? 2.6 : Math.abs(Math.hypot(x, z) - 8.4) < .5 ? 3 : 0);
const S = SHORE_LAYOUT;
const coast = (x, z) => (near(x, z, S.lighthouse, 3.4) ? 10 : Math.abs(x - S.whale.x) < 11 && Math.abs(z - S.whale.z) < 4 ? 4 : [...S.moored, S.rowboat].some(b => near(x, z, b, 1.8)) ? 2.6 : near(x, z, S.pinocchio, 1) ? 1 : z > 0 && Math.hypot(x, z) > 17.5 ? 6 : 0);
checkFilms(story, { workshop: { ground: openRoom }, alive: { ground: openRoom, travel: 1.5 }, square: { ground: houses }, show: { ground: theatre, hero: 'Pinocchio' }, treehouse: { ground: woods, hero: 'Pinocchio' }, playtime: { ground: fair, hero: 'Pinocchio' }, shore: { ground: coast, hero: 'Pinocchio' }, belly: { ground: () => 0, hero: 'Pinocchio' }, swim: { ground: swimGround, hero: 'Swimmers' }, home: { ground: openRoom, hero: 'Pinocchio' } }, { hero: 'Geppetto', characters: ['Geppetto', 'Pinocchio', 'Stella', 'Bruno'],
  // (scene 9: he is thrown off the boat; and his place is measured from his boy's, who leaps and turns)
  // (scene 6: the trampoline throws him up at a real leap's speed, and he lands on it again)
  splashes: { playtime: [40.2, ...FILM_LEAPS].flatMap(at => [at, at + FILM_LEAP]).map(at => ({ name: 'Pinocchio', at })), swim: [17, 17.1, 18, 18.1].map(at => ({ name: 'Geppetto', at })), shore: SHORE_FILM_SPLASH.map(at => ({ name: 'Pinocchio', at })) } }); // he springs off the rock and hits the water

test('alive: Geppetto sleeps sitting on the barrel, then stands; the puppet\'s eyes stay shut until he lives', () => {
  const factories = story.load().sceneFactories;
  const { scene } = buildScene(factories, factories.findIndex(entry => entry.id === 'alive'));
  const find = name => scene.scene.getObjectByName(name);
  const step = seconds => { for (let k = 0; k < seconds * 30; k++) { scene.watch.update(1 / 30); scene.update(1 / 30); } scene.scene.updateMatrixWorld(true); };
  const hips = () => { let hip; find('Geppetto').traverse(node => { if (!hip && node.name.endsWith('leftHip')) hip = node; }); return hip.getWorldPosition(new THREE.Vector3()).y; };
  const shut = () => { let line; find('Pinocchio').traverse(node => { if (node.name === 'Closed eye') line ??= node; }); return line.visible; };
  const standing = hips();
  scene.watch.start();
  step(5);
  assert.ok(Math.abs(hips() - (.72 * SEAT.h + .07)) < .05, 'sitting on the barrel');
  assert.ok(Math.hypot(find('Geppetto').position.x - SEAT.x, find('Geppetto').position.z - SEAT.z) < .15);
  assert.ok(shut(), 'eyes shut');
  step(39);
  assert.ok(Math.abs(hips() - standing) < .08, 'up again');
  assert.ok(!shut(), 'eyes open');
});

test('the sea of scenes 6, 7 and 9 is there to be seen, and the same blue', () => {
  const factories = story.load().sceneFactories;
  const colors = ['playtime', 'shore', 'swim'].map(id => {
    const sea = buildScene(factories, factories.findIndex(entry => entry.id === id)).scene.scene.getObjectByName('Sea');
    assert.ok(sea.scale.toArray().every(Number.isFinite), `${id}: a sea with no size hides nothing (brown water, walking on it)`);
    return sea.material.color.getHex();
  });
  assert.equal(new Set(colors).size, 1);
});
