import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/pinocchio/index.js';
import { SQUARE_LAYOUT } from '../stories/pinocchio/square-scene.js';
import { SHOW_LAYOUT } from '../stories/pinocchio/show-scene.js';
import { SEAT } from '../stories/pinocchio/alive-scene.js';
import { buildScene } from './helpers/story-checks.mjs';
import { WORKSHOP_LAYOUT } from '../stories/pinocchio/workshop-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

const { room } = WORKSHOP_LAYOUT;
const ground = (x, z) => (Math.abs(x - room.x) < room.width / 2 + .6 && Math.abs(z - room.z) < room.depth / 2 + .2 ? room.height + room.rise + 1.6 : 0);
const houses = (x, z) => (Math.hypot(x, z) > SQUARE_LAYOUT.houses.inner - 2 ? 9 : 0);
const stage = SHOW_LAYOUT.stage;
const theatre = (x, z) => (Math.abs(x - stage.x) < stage.width / 2 + .6 && Math.abs(z - stage.z) < stage.depth / 2 + .4 ? stage.floor + stage.height + 1 : houses(x, z));
checkFilms(story, { workshop: { ground }, alive: { ground }, square: { ground: houses }, show: { ground: theatre, hero: 'Pinocchio' } }, { hero: 'Geppetto', characters: ['Geppetto', 'Pinocchio', 'Stella', 'Bruno'] });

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
  step(45);
  assert.ok(Math.abs(hips() - standing) < .08, 'up again');
  assert.ok(!shut(), 'eyes open');
});
