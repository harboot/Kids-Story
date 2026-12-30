import { KITCHEN_TIME } from '../stories/seed-to-rice/kitchen-watch.js';
import { DINNER_TIME } from '../stories/seed-to-rice/dinner-watch.js';
import { HARBOUR_TIME } from '../stories/seed-to-rice/harbour-watch.js';
import { MARKET_TIME } from '../stories/seed-to-rice/market-watch.js';
import { WAREHOUSE_TIME } from '../stories/seed-to-rice/warehouse-watch.js';
import { ROAD_TIME } from '../stories/seed-to-rice/road-watch.js';
import { HARVEST_TIME } from '../stories/seed-to-rice/harvest-watch.js';
import { MILL_TIME } from '../stories/seed-to-rice/mill-watch.js';
import { SHOP_TIME } from '../stories/seed-to-rice/shop-watch.js';
import { PLANTING_TIME } from '../stories/seed-to-rice/planting-watch.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/seed-to-rice/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { SHOP_INTRO, SHOP_LAYOUT as L, SHOP_POSE, SHOP_STEPS as S, TOSS, TRICKS, TRICK_CINEMATICS, shopGround } from '../stories/seed-to-rice/shop-scene.js';
import { SHOP } from '../stories/seed-to-rice/seedshop.js';
import { BANANAS, FIELDS, HOUSES, PALMS, ROAD } from '../stories/seed-to-rice/village.js';
import { PLANTING_INTRO, PLANTING_LAYOUT as FL, PLANTING_POSE, PLANTING_STEPS as FS, TRICKS as FIELD_TRICKS, TRICK_CINEMATICS as FIELD_CINEMATICS, plantingGround } from '../stories/seed-to-rice/planting-scene.js';
import { DUCK_LANE, PADDY, extraAt, hillAt } from '../stories/seed-to-rice/paddy.js';
import { TRACK } from '../stories/seed-to-rice/buffalo.js';
import { HARVEST_INTRO, HARVEST_LAYOUT as HL, MACHINE, MACHINE_CINEMATIC, HARVEST_POSE, HARVEST_STEPS as HS, TRICKS as HARVEST_TRICKS, TRICK_CINEMATICS as HARVEST_CINEMATICS, harvestGround } from '../stories/seed-to-rice/harvest-scene.js';
import { FIELD } from '../stories/seed-to-rice/harvest.js';
import { MILL_INTRO, MILL_LAYOUT as ML, MILL_POSE, MILL_STEPS as MS, TRICKS as MILL_TRICKS, TRICK_CINEMATICS as MILL_CINEMATICS, millGround } from '../stories/seed-to-rice/mill-scene.js';
import { MILL } from '../stories/seed-to-rice/mill.js';
import { WAREHOUSE_INTRO, WAREHOUSE_LAYOUT as WL, WAREHOUSE_POSE, WAREHOUSE_STEPS as WS, TRICKS as STORE_TRICKS, TRICK_CINEMATICS as STORE_CINEMATICS, warehouseGround } from '../stories/seed-to-rice/warehouse-scene.js';
import { STORE } from '../stories/seed-to-rice/warehouse.js';
import { LYING, stackSpot } from '../stories/seed-to-rice/sacks.js';
import { DRIVE, ROAD_INTRO, ROAD_LAYOUT as RL, ROAD_POSE, ROAD_STEPS as RS, TRICKS as ROAD_TRICKS, TRICK_CINEMATICS as ROAD_CINEMATICS, drivenAt, roadGround } from '../stories/seed-to-rice/road-scene.js';
import { JOURNEY, heightAt, slopeAt } from '../stories/seed-to-rice/countryside.js';
import { DECK, LOAD, LOADED } from '../stories/seed-to-rice/ricetruck.js';
import { HARBOUR_INTRO, HARBOUR_LAYOUT as PL, HARBOUR_POSE, HARBOUR_STEPS as PS, MACHINE as CRANE_WORK, MACHINE_CINEMATIC as CRANE_CINEMATIC, TRICKS as HARBOUR_TRICKS, TRICK_CINEMATICS as HARBOUR_CINEMATICS, harbourGround } from '../stories/seed-to-rice/harbour-scene.js';
import { QUAY } from '../stories/seed-to-rice/harbour.js';
import { MACHINE as POPPER_WORK, MACHINE_CINEMATIC as POPPER_CINEMATIC, MARKET_INTRO, MARKET_LAYOUT as CL, MARKET_POSE, MARKET_STEPS as CS, TRICKS as MARKET_TRICKS, TRICK_CINEMATICS as MARKET_CINEMATICS, marketGround } from '../stories/seed-to-rice/market-scene.js';
import { MARKET } from '../stories/seed-to-rice/city.js';
import { KITCHEN_INTRO, KITCHEN_LAYOUT as TL, KITCHEN_POSE, KITCHEN_STEPS as TS, MACHINE as POT_WORK, MACHINE_CINEMATIC as POT_CINEMATIC, TRICKS as KITCHEN_TRICKS, TRICK_CINEMATICS as KITCHEN_CINEMATICS, kitchenGround } from '../stories/seed-to-rice/kitchen-scene.js';
import { KITCHEN } from '../stories/seed-to-rice/kitchen.js';
import { DINNER_INTRO, DINNER_LAYOUT as NL, DINNER_POSE, DINNER_STEPS as NS, MACHINE as STALL_WORK, MACHINE_CINEMATIC as STALL_CINEMATIC, TRICKS as DINNER_TRICKS, TRICK_CINEMATICS as DINNER_CINEMATICS, dinnerGround } from '../stories/seed-to-rice/dinner-scene.js';
import { BOWLS, PLATES, TERRACE } from '../stories/seed-to-rice/terrace.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import { createStoryIntro } from '../core/story-intro.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkMergeSafety, checkScaleAndTempo } from './helpers/story-checks.mjs';

// "From Seed to Rice" (stories/seed-to-rice/SCENES.md): the cast and all ten scenes.
checkScaleAndTempo(story, { retap: true, main: 'pak-tani', scenery: /^(rice-pot|seed-sacks|seedlings|scale|cart|bicycle|scarecrow|pinwheels|coconut-palm|hens|pickup|minibus|water-wheel|hut|kite|frogs|ducks|thresher|haystack|sparrows|grain-sacks|cat|controls|husk-pile|trolley|fan|doves|forklift|dial|shelf|hoist|dog|clock|truck|cab|sacks|chicks|kite|scooter|train|balloon|crane|ship|lighthouse|fishing-boat|buoy|containers|pelican|baskets|popper|rice-stall|fruit-stall|flower-cart|balloon-cart|pigeons|becak|metro|cooker|wash-basin|fridge|kettle|pans|jars|veggies|cuckoo|gecko|drinks|feast|grill|angklung|drum|owl)$/ });
checkMergeSafety(story);
for (const scale of [1, PORTRAIT_SCALE]) test(`seed shop: the cameras clear the yard (scale ${scale})`, () => {
  for (const plan of [SHOP_INTRO, ...Object.values(TRICK_CINEMATICS)]) assertCameraClear(plan, shopGround, 30, scale, SHOP_POSE);
});

const FACTORIES = story.load().sceneFactories;
function open(index = 0) {
  const { loader, scene } = buildScene(FACTORIES, index), find = name => scene.scene.getObjectByName(name);
  return { loader, scene, find, target: id => scene.tapTargets.find(entry => entry.id === id), run(seconds) { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); },
    at(name) { scene.scene.updateMatrixWorld(true); return find(name).getWorldPosition(new THREE.Vector3()); } };
}

test('a Learning story: Pak Tani and Shania are in every scene, and the camera turns round him', () => {
  assert.equal(storyMetadata['seed-to-rice'].category, 'learning');
  FACTORIES.forEach((entry, index) => {
    if (story.scenes[index].kind === 'reading') return;
    const b = open(index), ids = b.scene.tapTargets.map(target => target.id);
    for (const id of ['pak-tani', 'shania']) assert.ok(ids.includes(id), `${entry.id}: ${id}`);
    b.run(16); const hero = b.at('Pak Tani');
    assert.ok(Math.hypot(hero.x - b.scene.target[0], hero.z - b.scene.target[2]) < .1);
    assert.deepEqual(b.scene.humanView.targetIds, ['shania']);
    b.loader.unload();
  });
});

test('the village road is clear of houses, trees and fields all the way', () => {
  for (const [, z, , w, d] of HOUSES) assert.ok(Math.abs(z - ROAD.z) > ROAD.half + Math.hypot(w, d) / 2 + .8, `house at z ${z}`);
  for (const [, z] of [...PALMS, ...BANANAS]) assert.ok(Math.abs(z - ROAD.z) > ROAD.half + 1.2, `tree at z ${z}`);
  for (const [, z, , d] of FIELDS) assert.ok(Math.abs(z - ROAD.z) > ROAD.half + d / 2 + .4, `field at z ${z}`);
  for (const [x, z] of [...PALMS, ...BANANAS]) assert.ok(!FIELDS.some(([fx, fz, w, d]) => Math.abs(x - fx) < w / 2 && Math.abs(z - fz) < d / 2), `tree ${x}, ${z} stands in a field`);
});

test('seed shop: he scoops seeds, buys the tray, carries it to the cart; twice', () => {
  const b = open(), away = (p, x, z) => Math.hypot(p.x - x, p.z - z);
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { const end = SHOP_TIME(time); for (let i = 0; i < Math.round((end - t) * 60); i++) { b.scene.watch.update(1 / 60); b.scene.update(1 / 60); } t = end; };
    to(.1); assert.ok(b.at('Pak Tani').x < -4.5, 'he comes from the road');
    to(S.scoop[0] + .6); assert.ok(away(b.at('Pak Tani'), ...L.visit) < .05);
    const hand = b.target('pak-tani').object.getObjectByName('rightWrist').getWorldPosition(new THREE.Vector3());
    assert.ok(Math.hypot(hand.x - SHOP.sack[0], hand.z - SHOP.sack[1]) < .46, `his hand is in the sack (${hand.toArray().map(n => n.toFixed(2))})`);
    to((S.pour[0] + S.pour[1]) / 2); assert.ok(b.find('Golden seeds').visible, 'the seeds trickle');
    to((S.go[0] + S.go[1]) / 2); const tray = b.scene.scene.children.find(node => node.name === 'Rice tray');
    assert.ok(tray.position.distanceTo(b.at('Pak Tani')) < 1.6 && tray.position.y > 1.1, 'the tray is in his arms');
    to(S.put[1] + .1); assert.ok(away(tray.position, ...SHOP.cart) < .5 && Math.abs(tray.position.y - SHOP.bed) < .05, 'on the cart');
    to(S.settle + .2); assert.ok(away(b.at('Pak Tani'), L.hero.x, L.hero.z) < .02 && !b.find('Golden seeds').visible);
    b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('seed shop: nothing jumps between frames, from the opening through the three tricks', () => {
  const b = open(), tray = b.scene.scene.children.find(node => node.name === 'Rice tray'), people = ['Pak Tani', 'Shania'].map(name => b.find(name));
  const nodes = []; b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const thing = [...people, tray]; let last = thing.map(node => node.position.clone()), turns = nodes.map(node => node.quaternion.clone());
  const watch = (seconds, label) => {
    for (let frame = 0; frame < seconds * 60; frame++) {
      b.scene.update(1 / 60); const when = `${label} ${(frame / 60).toFixed(2)} s`;
      thing.forEach((node, i) => { const step = node.position.distanceTo(last[i]); assert.ok(step < .1, `${node.name} moves ${step.toFixed(2)} at ${when}`); last[i].copy(node.position); });
      nodes.forEach((node, i) => { const turn = node.quaternion.angleTo(turns[i]); assert.ok(turn < .14, `${node.name} turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); });
    }
  };
  watch(S.settle + 2, 'opening');
  for (const name of TRICKS.order) { b.target('pak-tani').onTap({}); watch(TRICKS[name].end + 1, name); }
  b.loader.unload();
});

test('seed shop: the ribbon of seeds, the growing rice and the tossed hat take turns', () => {
  const b = open(), hero = b.target('pak-tani');
  b.scene.watch.start(); assert.equal(hero.cinematic(), null, 'not during the film'); b.scene.reset();
  b.run(S.settle + 1);
  for (const name of [...TRICKS.order, TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), TRICK_CINEMATICS[name]); hero.onTap({});
    if (name === 'ribbon') { b.run(TRICKS.ribbon.out[1] + .5); assert.ok(b.find('Golden seeds').visible); b.run(TRICKS.ribbon.end - TRICKS.ribbon.out[1]); }
    if (name === 'grow') { b.run(TRICKS.grow.ripe[1] + .3); assert.ok(b.find('Rice plant').scale.y > .95 && b.find('Rice ear bow').visible, 'ripe'); b.run(TRICKS.grow.end - TRICKS.grow.ripe[1]); assert.ok(!b.find('Rice plant').visible); }
    if (name === 'hat') { const home = b.find('Caping').position.y; b.run((TRICKS.hat.air[0] + TRICKS.hat.air[1]) / 2); assert.ok(b.find('Caping').position.y > home + TOSS * .95); b.run(TRICKS.hat.end); assert.ok(Math.abs(b.find('Caping').position.y - home) < 1e-6); }
    b.run(1); assert.ok(!b.find('Golden seeds').visible);
  }
  b.loader.unload();
});

test('seed shop: with reduced motion the scene opens on its settled pose', () => {
  const scene = FACTORIES[0].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60);
  const hero = scene.scene.getObjectByName('Pak Tani').position;
  assert.ok(Math.hypot(hero.x - L.hero.x, hero.z - L.hero.z) < .01);
});

test('the rice pot: no two level faces share a height, so the soil never flickers', () => {
  const b = open(); b.scene.scene.updateMatrixWorld(true);
  const levels = []; // [height, colour, area] of every upward face near the middle of the pot
  const pot = b.find('Rice pot'), p = new THREE.Vector3(), q = new THREE.Vector3(), r = new THREE.Vector3();
  pot.traverse(mesh => {
    if (!mesh.isMesh || mesh.material.visible === false || mesh.parent !== pot) return;
    const at = mesh.geometry.attributes.position, index = mesh.geometry.index;
    for (let i = 0; i < (index ?? at).count; i += 3) {
      const corners = [p, q, r].map((v, n) => v.fromBufferAttribute(at, index ? index.getX(i + n) : i + n).applyMatrix4(mesh.matrixWorld));
      if (Math.max(...corners.map(c => c.y)) - Math.min(...corners.map(c => c.y)) > 1e-4) continue;
      const area = q.clone().sub(p).cross(r.clone().sub(p)).length() / 2; if (area > .005) levels.push([p.y, mesh.material.color.getHex()]);
    }
  });
  assert.ok(levels.length > 0);
  for (const [y, color] of levels) assert.ok(!levels.some(([other, tint]) => tint !== color && Math.abs(other - y) < .008), `two faces at height ${y.toFixed(3)}`);
  b.loader.unload();
});

test('Shania blinks, holds the straps of her backpack while she waits, and lets go to cheer', () => {
  const b = open(), eye = b.find('Shania eye'), hand = () => { b.scene.scene.updateMatrixWorld(true); const wrist = b.find('Shania').getObjectByName('leftWrist'), chest = b.find('Shania').getObjectByName('chest'); return chest.worldToLocal(wrist.getWorldPosition(new THREE.Vector3())); };
  b.run(S.settle + .5); let blinks = false, held = false;
  for (let i = 0; i < 60 * 10; i++) { b.scene.update(1 / 60); if (eye.scale.y < .3) blinks = true; const h = hand(); if (Math.abs(h.x) < .19 && h.z > .12 && Math.abs(h.y) < .12) held = true; }
  assert.ok(blinks && held, `blinks ${blinks}, holds ${held}`);
  b.target('shania').onTap({}); b.run(1.2); assert.ok(hand().y > .3, 'arms up');
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`planting: the cameras clear the field (scale ${scale})`, () => {
  for (const plan of [PLANTING_INTRO, ...Object.values(FIELD_CINEMATICS)]) assertCameraClear(plan, plantingGround, 30, scale, PLANTING_POSE);
});

/** Where rice hill `n` stands now, and how large it is. */
function hill(b, n, name = 'Rice hills') { const matrix = new THREE.Matrix4(), at = new THREE.Vector3(), turn = new THREE.Quaternion(), size = new THREE.Vector3(); b.find(name).getMatrixAt(n, matrix); matrix.decompose(at, turn, size); return { at, size: size.x, tall: size.y }; }
const BLOCK = PADDY.rows * PADDY.columns;

test('planting: Shania brings the tray, he sets the first row by hand, the other rows follow; twice', () => {
  const b = open(1), tray = b.scene.scene.children.find(node => node.name === 'Rice tray');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { const end = PLANTING_TIME(time); for (let i = 0; i < Math.round((end - t) * 60); i++) { b.scene.watch.update(1 / 60); b.scene.update(1 / 60); } t = end; };
    to(FS.carry[1] - .4); assert.ok(tray.position.distanceTo(b.at('Shania')) < 1.3 && tray.position.y > 1, 'she carries the tray');
    to(FS.set[1] + .1); assert.ok(Math.abs(tray.position.y - PADDY.bank) < .05, 'it stands on the bank');
    assert.ok(hill(b, 0).size < .01, 'nothing is planted yet');
    for (let dip = 0; dip < 4; dip++) {
      to(FS.dips + dip * FS.dip + .1); const hand = b.target('pak-tani').object.getObjectByName('rightWrist').getWorldPosition(new THREE.Vector3());
      const [x, z] = hillAt(0, dip * 2); assert.ok(Math.hypot(hand.x - x, hand.z - z) < .55 && hand.y < .8, `dip ${dip}: his hand is at the water (${hand.toArray().map(n => n.toFixed(2))})`);
      to(FS.dips + dip * FS.dip + .65); assert.ok(hill(b, dip * 2 + 1).size > .7, `dip ${dip} planted`);
    }
    assert.ok(hill(b, BLOCK - 1).size < .01); to(FS.rows[1] + .1);
    for (let n = 0; n < BLOCK; n++) assert.ok(hill(b, n).size > .8, `hill ${n}`);
    to(FS.settle + .2); const hero = b.at('Pak Tani'); assert.ok(Math.hypot(hero.x - FL.hero.x, hero.z - FL.hero.z) < .02 && !b.find('Rice bundle').visible);
    b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('planting: the thrown bundle plants a row, the buffalo goes round him, the shower makes the rice grow', () => {
  const b = open(1), hero = b.target('pak-tani'); b.scene.watch.start(); assert.equal(hero.cinematic(), null); b.scene.reset(); b.run(FS.settle + 1);
  const extra = (row, i) => hill(b, BLOCK + row * PADDY.extra.hills + i);
  for (let round = 0; round < 4; round++) for (const name of FIELD_TRICKS.order) {
    assert.equal(hero.cinematic(), FIELD_CINEMATICS[name], `${name}, round ${round}`); hero.onTap({}); const I = FIELD_TRICKS[name];
    if (name === 'toss') {
      b.run(I.end + .1); const rows = round % PADDY.extra.rows + 1;
      for (let row = 0; row < PADDY.extra.rows; row++) for (let i = 0; i < PADDY.extra.hills; i++) { const { at, size } = extra(row, i), [x, z] = extraAt(row, i); assert.equal(size > .7, row < rows, `round ${round}, row ${row}`); if (row < rows) assert.ok(Math.hypot(at.x - x, at.z - z) < .01); }
    } else if (name === 'buffalo') {
      const start = b.at('Buffalo'); let around = 0, last = null, near = 9;
      for (let i = 0; i < I.end * 60 + 6; i++) { b.scene.update(1 / 60); const p = b.at('Buffalo'), h = b.at('Leveller'), a = Math.atan2(p.x, p.z); if (last !== null) around += Math.atan2(Math.sin(a - last), Math.cos(a - last)); last = a; near = Math.min(near, Math.hypot(p.x, p.z), Math.hypot(h.x, h.z)); }
      assert.ok(Math.abs(around) > 6.2, `it goes all the way round him (${around.toFixed(2)})`); assert.ok(near > .95, `and keeps clear of him (${near.toFixed(2)})`); assert.ok(b.at('Buffalo').distanceTo(start) < .01, 'and is back in its place');
    } else {
      b.run(2.5); assert.ok(b.find('Rain drops').visible && b.find('Rain cloud').visible); b.run(4); assert.ok(b.find('Rainbow band').visible && !b.find('Rain drops').visible); b.run(I.end - 6.4); assert.ok(!b.find('Rain cloud').visible && !b.find('Rainbow band').visible);
    }
    b.run(1);
  }
  b.loader.unload();
});

for (const [index, label, settle, tricks, names] of [[1, 'planting', FS.settle, FIELD_TRICKS, ['Buffalo', 'Leveller', 'Ducks', 'Rice tray']], [2, 'harvest', HS.settle, HARVEST_TRICKS, []], [3, 'mill', MS.settle, MILL_TRICKS, []], [4, 'warehouse', WS.settle, STORE_TRICKS, ['Forklift']], [5, 'road', RS.settle, ROAD_TRICKS, ['Rice truck']], [6, 'harbour', PS.settle, HARBOUR_TRICKS, ['Rice ship']], [7, 'market', CS.settle, MARKET_TRICKS, ['Mum', 'Shopping trolley']], [8, 'kitchen', TS.settle, KITCHEN_TRICKS, ['Rice basket', 'Pot lid']], [9, 'dinner', NS.settle, DINNER_TRICKS, ['Miller', 'Sailor', 'Big rice bowl']]]) test(`${label}: nothing jumps between frames, from the opening through the three tricks`, () => {
  const b = open(index), things = ['Pak Tani', 'Shania', ...names].map(name => b.find(name)), nodes = []; b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const last = things.map(node => node.position.clone()), turns = nodes.map(node => node.quaternion.clone()), shown = node => { for (let n = node; n; n = n.parent) if (!n.visible) return false; return true; }, visible = nodes.map(shown); // a hidden part may go back to its start
  const watch = (seconds, part) => { for (let frame = 0; frame < seconds * 60; frame++) {
    b.scene.update(1 / 60); const when = `${part} ${(frame / 60).toFixed(2)} s`;
    things.forEach((node, i) => { const step = node.position.distanceTo(last[i]); assert.ok(step < .1, `${node.name} moves ${step.toFixed(2)} at ${when}`); last[i].copy(node.position); });
    nodes.forEach((node, i) => { const turn = node.quaternion.angleTo(turns[i]), seen = shown(node), was = visible[i]; visible[i] = seen; assert.ok(turn < .14 || !seen || !was, `${node.name} turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); });
  } };
  watch(settle + 2, 'opening');
  for (const name of tricks.order) { b.target('pak-tani').onTap({}); watch(tricks[name].end + 1, name); }
  b.loader.unload();
});

test('planting: the ducks and the buffalo keep out of the rice, off the banks and out of each other\'s way', () => {
  const hills = []; for (let row = 0; row < PADDY.rows; row++) for (let i = 0; i < PADDY.columns; i++) hills.push(hillAt(row, i));
  for (let row = 0; row < PADDY.extra.rows; row++) for (let i = 0; i < PADDY.extra.hills; i++) hills.push(extraAt(row, i));
  const gap = (lane, [x, z]) => Math.min(...lane.map(([ax, , az], i) => { const [bx, , bz] = lane[(i + 1) % lane.length], u = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2))); return Math.hypot(ax + (bx - ax) * u - x, az + (bz - az) * u - z); }));
  for (const spot of hills) { assert.ok(gap(DUCK_LANE, spot) > .4, `ducks at ${spot}`); assert.ok(gap(TRACK, spot) > .5, `buffalo at ${spot}`); }
  for (const [x, , z] of DUCK_LANE) assert.ok(x - .3 > PADDY.path + .5 && x < PADDY.right - .4 && z > PADDY.back && z < PADDY.front - .4);
  for (const [x, , z] of TRACK) assert.ok(gap(DUCK_LANE, [x, z]) > .7, `track ${x}, ${z}`);
});

test('planting: with reduced motion the scene opens with the field planted', () => {
  const scene = FACTORIES[1].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.ok(hill({ find: name => scene.scene.getObjectByName(name) }, BLOCK - 1).size > .8);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`harvest: the cameras clear the field (scale ${scale})`, () => {
  for (const plan of [HARVEST_INTRO, ...Object.values(HARVEST_CINEMATICS), MACHINE_CINEMATIC]) assertCameraClear(plan, harvestGround, 30, scale, HARVEST_POSE);
});

const goldHill = (b, n) => hill(b, n, 'Golden rice'), sheaf = (b, n) => hill(b, n, 'Sheaf stalks'), CORN = FIELD.columns;
test('harvest: the field ripens, he cuts the front row, the sheaves are stacked and the sack fills; twice', () => {
  const b = open(2), color = new THREE.Color(), redness = () => { b.find('Golden rice').getColorAt(40, color); return color.r - color.g; };
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { const end = HARVEST_TIME(time); for (let i = 0; i < Math.round((end - t) * 60); i++) { b.scene.watch.update(1 / 60); b.scene.update(1 / 60); } t = end; };
    to(.1); const green = redness(); assert.ok(green < 0, 'green at first'); to(HS.ripen[1] + .1); assert.ok(redness() > 0, 'then gold');
    for (let i = 0; i < FIELD.sheaves; i++) {
      const start = HS.cuts + i * HS.cut; to(start + .12); assert.ok(goldHill(b, i * 3 + 1).tall > .7, `stroke ${i}: still standing`);
      const hand = b.target('pak-tani').object.getObjectByName('rightWrist').getWorldPosition(new THREE.Vector3()), rice = goldHill(b, i * 3 + 1).at; assert.ok(Math.hypot(hand.x - rice.x, hand.z - rice.z) < .6 && hand.y < .9, `stroke ${i}: his hand is at the rice`);
      to(start + .83); assert.ok(goldHill(b, i * 3 + 1).tall < .01 && sheaf(b, i).size > .9, `stroke ${i}: cut and bound`);
    }
    to(HS.bring[0] + .5); assert.ok(sheaf(b, 0).at.distanceTo(b.at('Shania')) < 1.2 && sheaf(b, 0).at.y > .8, 'Shania carries a sheaf');
    to(HS.go[1]); assert.ok(sheaf(b, FIELD.sheaves - 1).at.distanceTo(b.at('Pak Tani')) < 1.6);
    to((HS.pour[0] + HS.pour[1]) / 2); assert.ok(b.find('Golden seeds').visible, 'grain pours');
    to(HS.settle + .2); for (let i = 0; i < 3; i++) { const { at } = sheaf(b, i); assert.ok(Math.hypot(at.x - FIELD.stook[0], at.z - FIELD.stook[1]) < .4); }
    assert.ok(sheaf(b, FIELD.sheaves - 1).size < .01); const hero = b.at('Pak Tani'); assert.ok(Math.hypot(hero.x - HL.hero.x, hero.z - HL.hero.z) < .02 && !b.find('Sickle').visible && !b.find('Golden seeds').visible);
    b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('harvest: winnowing, cutting a row and filling a sack take turns, and start afresh when all is full', () => {
  const b = open(2), hero = b.target('pak-tani'), sacks = b.scene.scene.children.filter(node => node.name === 'Grain sack'); b.scene.watch.start(); assert.equal(hero.cinematic(), null); b.scene.reset(); b.run(HS.settle + 1);
  const cut = row => { for (let i = 0; i < CORN; i++) if (goldHill(b, row * CORN + i).tall > .01) return false; return true; }, tied = () => sacks.filter(sack => sack.visible && sack.getObjectByName('Sack knot').visible);
  for (let round = 0; round < 5; round++) for (const name of HARVEST_TRICKS.order) {
    assert.equal(hero.cinematic(), HARVEST_CINEMATICS[name], `${name}, round ${round}`); hero.onTap({}); const I = HARVEST_TRICKS[name], full = round % 3 + 1;
    if (name === 'winnow') { b.run(I.first + 1); assert.ok(b.find('Winnowing tray').visible); b.run(I.end - I.first); assert.ok(!b.find('Winnowing tray').visible); }
    else if (name === 'row') { b.run(I.end + .1); for (let row = 1; row < FIELD.rows; row++) assert.equal(cut(row), row <= full, `round ${round}, row ${row}`); for (let row = 1; row <= 3; row++) for (let j = 0; j < 4; j++) assert.equal(sheaf(b, row * 4 + j).size > .9, row <= full, `round ${round}, sheaf ${row}/${j}`); }
    else { b.run(I.end + .1); assert.equal(tied().length, full, `round ${round}: tied sacks`); const spots = tied().map(sack => sack.position.toArray().map(v => v.toFixed(2)).join()).sort(); assert.deepEqual(spots, FIELD.slots.slice(0, full).map(([x, z]) => [x, 0, z].map(v => v.toFixed(2)).join()).sort()); assert.equal(sacks.filter(sack => sack.visible).length, full + 1, 'and an empty one is ready'); }
    b.run(1);
  }
  b.loader.unload();
});

test('harvest: a tap on the thresher shows it at work, and the tricks go on where they were', () => {
  const b = open(2), machine = b.target('thresher'), hero = b.target('pak-tani'), held = FIELD.sheaves * 4, spin = () => b.find('Thresher drum').quaternion.clone(); b.scene.watch.start(); assert.equal(machine.cinematic(), null, 'not during the film'); b.scene.reset(); b.run(HS.settle + 1);
  for (let round = 0; round < 3; round++) {
    assert.equal(machine.cinematic(), MACHINE_CINEMATIC); machine.onTap({}); assert.equal(hero.cinematic(), null); let last = null, flights = 0, turned = 0, before = spin();
    for (let i = 0; i < MACHINE.end * 60 + 6; i++) {
      b.scene.update(1 / 60); const { at, size } = sheaf(b, held), now = spin(); turned += now.angleTo(before); before = now;
      if (size > .02) { if (last) assert.ok(at.distanceTo(last) < .12, `the sheaf jumps at ${(i / 60).toFixed(2)} s`); else flights++; last = at; } else last = null;
      if (i === 180) assert.ok(b.find('Golden seeds').visible, 'grain pours');
    }
    assert.equal(flights, MACHINE.sheaves.length); assert.ok(turned > 20, `the drum turns (${turned.toFixed(1)})`); assert.ok(!b.find('Golden seeds').visible && sheaf(b, held).size < .03);
  }
  assert.equal(hero.cinematic(), HARVEST_CINEMATICS.winnow); b.loader.unload();
});

test('harvest: with reduced motion the scene opens on the golden field', () => {
  const scene = FACTORIES[2].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true }), b = { find: name => scene.scene.getObjectByName(name) };
  scene.update(1 / 60); assert.ok(goldHill(b, 0).tall < .01 && goldHill(b, CORN).tall > .7 && sheaf(b, 0).size > .9);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`mill: the cameras come in below the sign and stay between the walls (scale ${scale})`, () => {
  for (const plan of [MILL_INTRO, ...Object.values(MILL_CINEMATICS)]) {
    assertCameraClear(plan, millGround, 30, scale, MILL_POSE);
    const orbit = createSceneOrbit(MILL_POSE), intro = createStoryIntro(plan); orbit.setDistanceScale(scale); intro.play();
    for (let frame = 0; frame <= plan.duration * 60; frame++) { const [, y, z] = intro.apply(orbit.pose(), scale).position; if (z < MILL.front + 1) assert.ok(y < MILL.lintel - .5, `under the lintel at frame ${frame} (${y.toFixed(2)}, ${z.toFixed(2)})`); intro.update(1 / 60); }
  }
});

test('mill: he empties the sack into the hopper, the machine starts, husks fly and white rice fills the tub; twice', () => {
  const b = open(3), sack = b.scene.scene.children.find(node => node.name === 'Grain sack'), spin = () => b.find('Mill wheel').rotation.z;
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { const end = MILL_TIME(time); for (let i = 0; i < Math.round((end - t) * 60); i++) { b.scene.watch.update(1 / 60); b.scene.update(1 / 60); } t = end; };
    to(1.5); assert.ok(sack.visible && Math.hypot(sack.position.x - b.at('Pak Tani').x, sack.position.z - b.at('Pak Tani').z) < .7, 'the sack is in his arms');
    const still = spin(); to(MS.pour[0] + .6); assert.equal(spin(), still, 'the wheels wait'); assert.ok(b.find('Golden seeds').visible);
    b.scene.scene.updateMatrixWorld(true); const mouth = new THREE.Vector3(0, .62, 0).applyMatrix4(sack.matrixWorld); assert.ok(Math.hypot(mouth.x - MILL.hopper[0], mouth.z - MILL.hopper[1]) < .3 && mouth.y > MILL.top, `the sack's mouth is over the hopper (${mouth.toArray().map(n => n.toFixed(2))})`);
    to(MS.husk - .5); assert.ok(spin() < still - 1, 'the wheels turn'); assert.ok(!sack.visible && !b.find('White rice heap').visible);
    to(MS.settle + .2); assert.ok(b.find('White rice heap').visible && b.find('White rice heap').position.y > .4); const hero = b.at('Pak Tani'); assert.ok(Math.hypot(hero.x - ML.hero.x, hero.z - ML.hero.z) < .02);
    b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('mill: the giant grain, the storm of husks and the dancing mill take turns', () => {
  const b = open(3), hero = b.target('pak-tani'); b.scene.watch.start(); assert.equal(hero.cinematic(), null); b.scene.reset(); b.run(MS.settle + 1);
  for (const name of [...MILL_TRICKS.order, MILL_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), MILL_CINEMATICS[name]); hero.onTap({}); const I = MILL_TRICKS[name];
    if (name === 'peel') { b.run(I.grow[1] + .2); assert.ok(b.find('Giant grain').visible && b.find('Husk half').visible); b.run(I.drop[1] - I.grow[1] + .2); assert.ok(b.find('White grain').visible && !b.find('Husk half').visible, 'the husk is off'); b.run(I.end - I.drop[1]); assert.ok(!b.find('Giant grain').visible); }
    if (name === 'storm') { b.run(I.out[1] + .8); assert.ok(b.find('Husk storm').visible); for (const n of [5, 120, 225]) { const { at } = hill(b, n, 'Husk storm'); assert.ok(Math.hypot(at.x - ML.hero.x, at.z - ML.hero.z) < 2, 'round him'); } b.run(I.end - I.out[1]); assert.ok(!b.find('Husk storm').visible); }
    if (name === 'dance') { let low = 1; for (let i = 0; i < I.end * 60 + 6; i++) { b.scene.update(1 / 60); low = Math.min(low, b.find('Huller').scale.y); } assert.ok(low < .95); assert.ok(Math.abs(b.find('Huller').scale.y - 1) < 1e-6); }
    b.run(1);
  }
  b.loader.unload();
});

test('mill: with reduced motion the scene opens on the running mill', () => {
  const scene = FACTORIES[3].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.ok(scene.scene.getObjectByName('White rice heap').visible);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`warehouse: the cameras come in below the sign and stay between the walls (scale ${scale})`, () => {
  for (const plan of [WAREHOUSE_INTRO, ...Object.values(STORE_CINEMATICS)]) {
    assertCameraClear(plan, warehouseGround, 30, scale, WAREHOUSE_POSE);
    const orbit = createSceneOrbit(WAREHOUSE_POSE), intro = createStoryIntro(plan); orbit.setDistanceScale(scale); intro.play();
    for (let frame = 0; frame <= plan.duration * 60; frame++) { const [, y, z] = intro.apply(orbit.pose(), scale).position; if (z < STORE.front + 1) assert.ok(y < STORE.lintel - .5, `under the lintel at frame ${frame} (${y.toFixed(2)}, ${z.toFixed(2)})`); intro.update(1 / 60); }
  }
});

const inStack = b => { let n = 0; for (let i = 0; i < STORE.room; i++) if (hill(b, i, 'Stacked sacks').size > .9) n++; return n; };
test('warehouse: the sack is filled, weighed, sewn shut and laid on the stack by the forklift; twice', () => {
  const b = open(4), sack = b.scene.scene.children.find(node => node.name === 'Rice sack'), part = name => sack.getObjectByName(name), hand = () => b.find('Dial hand').rotation.z;
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0, last = null; const to = time => { while (t < time - 1e-6) { const next = t + 1 / 60, dt = WAREHOUSE_TIME(next) - WAREHOUSE_TIME(t); b.scene.watch.update(dt); b.scene.update(dt); t = next; if (sack.visible) { if (last) assert.ok(sack.position.distanceTo(last) < .13, `the sack moves ${sack.position.distanceTo(last).toFixed(2)} at ${t.toFixed(2)} s`); last = sack.position.clone(); } } };
    to(1); assert.ok(sack.visible && !part('Rice in the sack').visible, 'empty'); const empty = hand(); assert.equal(inStack(b), STORE.stacked);
    b.scene.scene.updateMatrixWorld(true); for (const wrist of ['leftWrist', 'rightWrist']) { const p = b.target('pak-tani').object.getObjectByName(wrist).getWorldPosition(new THREE.Vector3()); assert.ok(Math.hypot(p.x - STORE.fill[0], p.z - STORE.fill[2]) < .75, `his hands hold it (${p.toArray().map(n => n.toFixed(2))})`); }
    to(3); assert.ok(b.find('Golden seeds').visible, 'rice pours'); to(WS.ding + .1); assert.ok(hand() < empty - 3, 'the dial has turned');
    to(WS.sew[0] + .1); assert.ok(!part('Rice sack seam').visible && Math.abs(sack.position.x - STORE.sew) < .05); to(WS.sew[1] - .1); assert.ok(part('Rice sack seam').visible, 'sewn');
    to(WS.carry[1] - .4); assert.ok(sack.position.distanceTo(b.at('Forklift')) < 2.2 && sack.position.y > 1, 'the forklift has it');
    to(WS.settle + .2); assert.ok(!sack.visible); assert.equal(inStack(b), STORE.stacked + 1); const hero = b.at('Pak Tani'), lift = b.at('Forklift'); assert.ok(Math.hypot(hero.x - WL.hero.x, hero.z - WL.hero.z) < .02 && Math.hypot(lift.x - WL.park[0], lift.z - WL.park[1]) < .02);
    b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('warehouse: the sack tower, the juggling and the busy line take turns, and the stack starts afresh when it is full', () => {
  const b = open(4), hero = b.target('pak-tani'); b.scene.watch.start(); assert.equal(hero.cinematic(), null); b.scene.reset(); b.run(WS.settle + 1); let stacked = STORE.stacked + 1;
  for (let round = 0; round < 3; round++) for (const name of STORE_TRICKS.order) {
    assert.equal(hero.cinematic(), STORE_CINEMATICS[name], `${name}, round ${round}`); hero.onTap({}); const I = STORE_TRICKS[name];
    if (name === 'tower') { b.run(4.2); assert.ok(Math.abs(b.at('Pak Tani').y - I.sacks * LYING.height) < .02, 'he stands on the tower'); for (let i = 0; i < I.sacks; i++) { const { at, size } = hill(b, i, 'Lifting sacks'); assert.ok(size > .9 && Math.hypot(at.x - WL.hero.x, at.z - WL.hero.z) < .15); } b.run(I.end - 4.1); assert.ok(Math.abs(b.at('Pak Tani').y) < .001 && hill(b, 0, 'Lifting sacks').size < .01); }
    else if (name === 'juggle') { b.run(2.5); assert.equal(b.scene.scene.children.filter(node => node.name === 'Rice sack' && node.visible && node.position.y > 1.2).length, 3); b.run(I.end - 2.4); }
    else { b.run(I.end + .1); stacked = stacked === STORE.room ? STORE.room : stacked + 3; assert.equal(inStack(b), stacked, `round ${round}`); }
    b.run(1); assert.equal(b.scene.scene.children.filter(node => node.name === 'Rice sack' && node.visible).length, 0); assert.ok(!b.find('Golden seeds').visible);
  }
  b.loader.unload();
});

test('warehouse: sacks in the stack lie on the pallet and on each other, and reduced motion opens on the finished stack', () => {
  for (let n = 4; n < STORE.room; n++) assert.ok(Math.abs(stackSpot(STORE.stack, n)[1] - stackSpot(STORE.stack, n - 4)[1] - LYING.height) < 1e-9);
  const scene = FACTORIES[4].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.equal(inStack({ find: name => scene.scene.getObjectByName(name) }), STORE.stacked + 1);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`road: the cameras clear the truck and the hill, and nothing tall ever comes near them (scale ${scale})`, () => {
  for (const plan of [ROAD_INTRO, ...Object.values(ROAD_CINEMATICS)]) {
    assertCameraClear(plan, roadGround, 30, scale, ROAD_POSE);
    const orbit = createSceneOrbit(ROAD_POSE), intro = createStoryIntro(plan); orbit.setDistanceScale(scale); intro.play();
    for (let frame = 0; frame <= plan.duration * 60; frame++) { const [, , z] = intro.apply(orbit.pose(), scale).position; assert.ok(z > JOURNEY.road.near && z < JOURNEY.clearNear + 6, `z ${z.toFixed(2)} at frame ${frame}`); intro.update(1 / 60); }
  }
});

test('road: the last sacks hop on, they sit down, and the truck drives over the hill and the bridge and waits for the ducks; twice', () => {
  const b = open(5), load = n => hill(b, n, 'Truck load'), ducks = () => { b.scene.scene.updateMatrixWorld(true); const list = []; b.find('Duck crossing').traverse(node => { if (node.name === 'Duck') list.push(node.getWorldPosition(new THREE.Vector3())); }); return list; };
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const tick = () => { const next = t + 1 / 60, dt = ROAD_TIME(next) - ROAD_TIME(t); b.scene.watch.update(dt); b.scene.update(dt); t = next; }; const to = time => { while (t < time - 1e-6) tick(); };
    to(.3); assert.ok(load(0).at.y < 1 && load(LOAD.length - 1).at.z > 2, 'the last sacks wait beside the truck');
    to(RS.sit[1] + .1); LOAD.forEach(([x, y, z], n) => { const { at } = load(n); assert.ok(Math.hypot(at.x - x, at.y - y, at.z - z) < .01, `sack ${n}`); });
    for (const name of ['Pak Tani', 'Shania']) { b.scene.scene.updateMatrixWorld(true); const hips = b.find(name).getObjectByName('hips').getWorldPosition(new THREE.Vector3()); assert.ok(hips.y > DECK.seat - .02 && hips.y < DECK.seat + .25, `${name} sits on the sacks (${hips.y.toFixed(2)})`); }
    let high = 0, fast = 0, last = drivenAt(t), river = 9; while (t < RS.ducks[1]) { tick(); const now = drivenAt(t); fast = Math.max(fast, now - last); last = now; high = Math.max(high, -b.find('Countryside').position.y); river = Math.min(river, Math.abs(b.find('River').getWorldPosition(new THREE.Vector3()).x)); if (Math.abs(t - 10.95) < .009) for (const p of ducks()) assert.ok(p.x < DECK.bumper - .8, `a duck in front of the truck (${p.x.toFixed(2)})`); }
    assert.ok(Math.abs(high - JOURNEY.hill.high) < .02, 'over the hill'); assert.ok(river < .2, 'across the river'); assert.ok(fast < .2, 'never too fast');
    for (const p of ducks()) assert.ok(p.z < JOURNEY.road.far + .2, `the ducks are across (${p.z.toFixed(2)})`);
    to(RS.settle + .5); assert.ok(b.find('Rolling meadow')); b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('road: the way is smooth and closed: the drive and the hill have no steps, and the loop has no gap in sight', () => {
  for (let t = .02; t < RS.settle; t += .02) assert.ok(drivenAt(t) >= drivenAt(t - .02) - 1e-9 && drivenAt(t) - drivenAt(t - .02) < .3); assert.ok(Math.abs((drivenAt(RS.settle) - drivenAt(RS.settle - .01)) / .01 - DRIVE.cruise) < .1);
  for (let s = -200; s < 400; s += .5) { assert.ok(Math.abs(heightAt(s) - heightAt(s + JOURNEY.loop)) < 1e-9); assert.ok(Math.abs(slopeAt(s)) < .2); }
  const b = open(5); b.run(RS.settle);
  for (let i = 0; i < 12; i++) { b.run(4); const at = b.find('Countryside').children.filter(node => node.name === 'Road piece').map(node => node.position.x).sort((p, q) => p - q); assert.ok(at[0] - JOURNEY.piece / 2 < -58 && at.at(-1) + JOURNEY.piece / 2 > 58); for (let n = 1; n < at.length; n++) assert.ok(Math.abs(at[n] - at[n - 1] - JOURNEY.piece) < 1e-6); }
  b.loader.unload();
});

test('road: the balloons lift the truck, flowers spring up and the load dances, in turn', () => {
  const b = open(5), hero = b.target('pak-tani'), land = () => b.find('Countryside').position.y; b.scene.watch.start(); assert.equal(hero.cinematic(), null); b.scene.reset(); b.run(RS.settle + 1);
  for (const name of [...ROAD_TRICKS.order, ...ROAD_TRICKS.order]) {
    assert.equal(hero.cinematic(), ROAD_CINEMATICS[name]); hero.onTap({}); const I = ROAD_TRICKS[name];
    if (name === 'fly') { b.run(5); assert.ok(b.find('Balloon bunch').visible && land() < -I.high + .5, 'up in the air'); b.run(I.end - 4.9); assert.ok(!b.find('Balloon bunch').visible && land() > -JOURNEY.hill.high - .01); }
    else if (name === 'bloom') { b.run(5.6); assert.ok(b.find('Road flowers').visible); let tall = 0; for (let i = 0; i < 84; i++) { const { at, size } = hill(b, i, 'Road flowers'); if (size > .8) tall++; assert.ok(at.z > JOURNEY.road.near + 1 || at.z < JOURNEY.road.far - 1, 'beside the road'); } assert.ok(tall > 50, `${tall} flowers`); b.run(I.end - 5.5); assert.ok(!b.find('Road flowers').visible && !b.find('Golden seeds').visible); }
    else { let high = 0; for (let i = 0; i < I.end * 60 + 6; i++) { b.scene.update(1 / 60); high = Math.max(high, hill(b, 0, 'Truck load').at.y - LOAD[0][1]); } assert.ok(high > .25, 'the sacks hop'); assert.ok(Math.abs(hill(b, 0, 'Truck load').at.y - LOAD[0][1]) < .01); }
    b.run(1);
  }
  b.loader.unload();
});

test('road: with reduced motion they sit on the full truck at once', () => {
  const scene = FACTORIES[5].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true }), b = { find: name => scene.scene.getObjectByName(name) };
  scene.update(1 / 60); assert.ok(LOADED < LOAD.length && hill(b, LOAD.length - 1, 'Truck load').at.z < 0); assert.ok(Math.abs(b.find('Pak Tani').position.z - RL.hero.z) < .01);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`harbour: the cameras clear the quay (scale ${scale})`, () => {
  for (const plan of [HARBOUR_INTRO, ...Object.values(HARBOUR_CINEMATICS), CRANE_CINEMATIC]) assertCameraClear(plan, harbourGround, 30, scale, HARBOUR_POSE);
});

/** Runs the harbour and checks that nothing on the crane's hook ever jumps. */
function watchCrane(b, seconds, each = () => {}) {
  const things = ['Rice net', 'Second net', 'Crane swing'].map(b.find), last = things.map(() => null);
  for (let i = 0; i < Math.round(seconds * 60); i++) { const dt = b.scene.watch.playing ? HARBOUR_TIME((b.storyAt ?? 0) + 1 / 60) - HARBOUR_TIME(b.storyAt ?? 0) : 1 / 60; if (b.scene.watch.playing) { b.scene.watch.update(dt); b.storyAt = (b.storyAt ?? 0) + 1 / 60; } b.scene.update(dt); things.forEach((thing, n) => { if (thing.visible && last[n]) assert.ok(thing.position.distanceTo(last[n]) < .3, `${thing.name} moves ${thing.position.distanceTo(last[n]).toFixed(2)} at ${(i / 60).toFixed(2)} s`); last[n] = thing.visible ? thing.position.clone() : null; }); each(i / 60); }
}

test('harbour: the net goes up from the quay into the ship, and the ship sails out to sea; twice', () => {
  const b = open(6), net = b.find('Rice net');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.storyAt = 0; let high = 0; watchCrane(b, 1); assert.ok(Math.hypot(net.position.x - QUAY.pickup[0], net.position.z - QUAY.pickup[1]) < .02 && net.position.y < .05); assert.ok(b.at('Rice ship').z > -8, 'the ship waits at the quay');
    watchCrane(b, PS.lift[1] - 1 + .05, () => { high = Math.max(high, net.position.y); }); assert.ok(high > 5, `high in the air (${high.toFixed(1)})`); assert.ok(Math.hypot(net.position.x - PL.hold[0], net.position.z - PL.hold[1]) < .1, 'over the hold');
    watchCrane(b, PS.settle - PS.lift[1] + .2); assert.ok(!net.visible); const ship = b.at('Rice ship'), hero = b.at('Pak Tani'); assert.ok(Math.hypot(ship.x - PL.sailed[0], ship.z - PL.sailed[1]) < .05, 'the ship is out at sea'); assert.ok(Math.hypot(hero.x, hero.z) < .02);
    b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('harbour: the dolphins, the ride on the crane and the lanterns take turns', () => {
  const b = open(6), hero = b.target('pak-tani'); b.scene.watch.start(); assert.equal(hero.cinematic(), null); b.scene.reset(); b.run(PS.settle + 1);
  for (const name of [...HARBOUR_TRICKS.order, ...HARBOUR_TRICKS.order]) {
    assert.equal(hero.cinematic(), HARBOUR_CINEMATICS[name]); hero.onTap({}); const I = HARBOUR_TRICKS[name]; let high = 0, far = 0;
    watchCrane(b, I.end + .1, n => { const at = b.at('Pak Tani'); high = Math.max(high, name === 'dolphins' ? b.find('Dolphin').position.y : at.y); if (name === 'ride' && at.y > .05) { far = Math.min(far, at.z); const seat = b.find('Crane swing').position, hips = b.find('Pak Tani').getObjectByName('hips').getWorldPosition(new THREE.Vector3()); assert.ok(Math.hypot(hips.x - seat.x, hips.z - seat.z) < .1 && seat.y - hips.y > 1 && seat.y - hips.y < 2.5, `he sits on the swing at ${n.toFixed(2)} s`); } if (name === 'lanterns' && Math.abs(n - 4) < .009) assert.ok(b.find('Paper lanterns').visible && hill(b, 0, 'Paper lanterns').at.y > 2); });
    if (name === 'dolphins') assert.ok(high > 1.2 && !b.find('Dolphin').visible); if (name === 'ride') assert.ok(high > 2.4 && far < -4.5 && !b.find('Crane swing').visible, `${high.toFixed(1)} high, ${far.toFixed(1)} out`); if (name === 'lanterns') assert.ok(!b.find('Paper lanterns').visible);
    b.run(1); assert.ok(b.at('Pak Tani').length() < .01);
  }
  b.loader.unload();
});

test('harbour: a tap on the crane shows it at work: a net to the quay, and back to the truck', () => {
  const b = open(6), crane = b.target('crane'), net = b.find('Second net'); b.scene.watch.start(); assert.equal(crane.cinematic(), null, 'not during the film'); b.scene.reset(); b.run(PS.settle + 1);
  for (let round = 0; round < 4; round++) {
    assert.equal(crane.cinematic(), CRANE_CINEMATIC); crane.onTap({}); let high = 0; watchCrane(b, CRANE_WORK.end + .1, () => { high = Math.max(high, net.position.y); assert.ok(net.visible); }); assert.ok(high > 3.5);
    assert.equal(Math.hypot(net.position.x - QUAY.pickup[0], net.position.z - QUAY.pickup[1]) < .02, round % 2 === 0, `round ${round}`); assert.ok(Math.abs(net.position.y - (round % 2 ? .72 : 0)) < .01);
  }
  assert.equal(b.target('pak-tani').cinematic(), HARBOUR_CINEMATICS.dolphins); b.loader.unload();
});

test('harbour: with reduced motion the ship is already at sea', () => {
  const scene = FACTORIES[6].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.ok(scene.scene.getObjectByName('Rice ship').position.z < -16 && !scene.scene.getObjectByName('Rice net').visible);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`market: the cameras clear the stalls (scale ${scale})`, () => {
  for (const plan of [MARKET_INTRO, ...Object.values(MARKET_CINEMATICS), POPPER_CINEMATIC]) assertCameraClear(plan, marketGround, 30, scale, MARKET_POSE);
});

test('market: the sack flies from the truck to him, he fills the box, and Mum gets her bag; twice', () => {
  const b = open(7), sack = b.scene.scene.children.find(node => node.name === 'Rice sack'), bag = b.scene.scene.children.filter(node => node.name === 'Rice sack')[1], heap = () => b.find('White rice').position.y;
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0, last = null; const to = time => { while (t < time - 1e-6) { const next = t + 1 / 60, dt = MARKET_TIME(next) - MARKET_TIME(t); b.scene.watch.update(dt); b.scene.update(dt); t = next; for (const one of [sack]) if (one.visible) { if (last) assert.ok(one.position.distanceTo(last) < .25, `the sack moves ${one.position.distanceTo(last).toFixed(2)} at ${t.toFixed(2)} s`); last = one.position.clone(); } } };
    const low = (to(.1), heap()); assert.ok(b.at('Truck').x > 15); to(CS.arrive[1] + .05); assert.ok(Math.abs(b.at('Truck').x - MARKET.truck[0]) < .05); to(CS.walk[0]); assert.ok(sack.visible && Math.hypot(sack.position.x - b.at('Pak Tani').x, sack.position.z - b.at('Pak Tani').z) < .7, 'in his arms');
    to(CS.pour[0] + .6); assert.ok(b.find('Golden seeds').visible); b.scene.scene.updateMatrixWorld(true); const mouth = new THREE.Vector3(0, .72, 0).applyMatrix4(sack.matrixWorld); assert.ok(Math.abs(mouth.x - MARKET.boxes[1][0]) < .4 && Math.abs(mouth.z - MARKET.boxes[1][1]) < .4 && mouth.y > MARKET.rim, `over the box (${mouth.toArray().map(n => n.toFixed(2))})`);
    to(CS.away[1] + .1); assert.ok(!sack.visible && heap() > low + .2, 'the box is full'); assert.ok(Math.hypot(b.at('Mum').x - CL.choose[0], b.at('Mum').z - CL.choose[1]) < .1, 'Mum is at the stall');
    to(CS.settle + .3); const cart = b.at('Shopping trolley'); assert.ok(bag.visible && Math.hypot(bag.position.x - cart.x, bag.position.z - cart.z) < .01, 'her bag is in the trolley'); assert.ok(Math.hypot(b.at('Pak Tani').x, b.at('Pak Tani').z) < .02); b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('market: the arcs of rice, the dishes and the thrown bags take turns', () => {
  const b = open(7), hero = b.target('pak-tani'), bags = () => b.scene.scene.children.filter(node => node.name === 'Rice sack' && node.visible); b.scene.watch.start(); assert.equal(hero.cinematic(), null); b.scene.reset(); b.run(CS.settle + 1);
  for (const name of [...MARKET_TRICKS.order, ...MARKET_TRICKS.order]) {
    assert.equal(hero.cinematic(), MARKET_CINEMATICS[name]); hero.onTap({}); const I = MARKET_TRICKS[name];
    if (name === 'arcs') { b.run(3); let high = 0; for (let i = 0; i < 270; i++) { const { at, size } = hill(b, i, 'Rice arcs'); if (size > .5) high = Math.max(high, at.y); } assert.ok(b.find('Rice arcs').visible && high > 3.5); b.run(I.end - 2.9); assert.ok(!b.find('Rice arcs').visible); }
    else if (name === 'dishes') { b.run(3.5); b.scene.scene.updateMatrixWorld(true); assert.equal(b.find('Rice dishes').children.length, 6); for (const dish of b.find('Rice dishes').children) assert.ok(dish.scale.x > 1 && Math.hypot(dish.position.x, dish.position.z) > 1.4); b.run(I.end - 3.4); assert.ok(!b.find('Rice dishes').visible); }
    else { b.run(I.first + 2 * I.gap + I.fly + .1); assert.equal(bags().length, 4, 'three thrown and the one of Mum'); assert.equal(bags().filter(node => node.position.y < .05).length, 3); b.run(I.end - (I.first + 2 * I.gap + I.fly)); assert.equal(bags().length, 1); }
    b.run(1);
  }
  b.loader.unload();
});

test('market: a tap on the puffed-rice machine shows it at work, and the tricks go on where they were', () => {
  const b = open(7), machine = b.target('popper'); b.scene.watch.start(); assert.equal(machine.cinematic(), null, 'not during the film'); b.scene.reset(); b.run(CS.settle + 1);
  for (let round = 0; round < 2; round++) {
    assert.equal(machine.cinematic(), POPPER_CINEMATIC); machine.onTap({}); const start = b.find('Popper drum').rotation.x; b.run(POPPER_WORK.bang - .2); assert.ok(b.find('Popper drum').rotation.x > start + 8, 'the drum turns'); b.run(.9); let flying = 0; for (let i = 0; i < 110; i++) { const { at, size } = hill(b, i, 'Puffed rice'); if (size > .5 && at.y > 1.2) flying++; } assert.ok(flying > 25, `${flying} puffs fly`); b.run(POPPER_WORK.end - POPPER_WORK.bang); b.run(.6);
  }
  assert.equal(b.target('pak-tani').cinematic(), MARKET_CINEMATICS.arcs); b.loader.unload();
});

test('market: with reduced motion the box is full and Mum has her bag', () => {
  const scene = FACTORIES[7].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.ok(scene.scene.getObjectByName('White rice').position.y > .7 && scene.scene.children.filter(node => node.name === 'Rice sack' && node.visible).length === 1);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`kitchen: the cameras come in below the lintel and stay between the walls (scale ${scale})`, () => {
  for (const plan of [KITCHEN_INTRO, ...Object.values(KITCHEN_CINEMATICS), POT_CINEMATIC]) {
    assertCameraClear(plan, kitchenGround, 30, scale, KITCHEN_POSE);
    const orbit = createSceneOrbit(KITCHEN_POSE), intro = createStoryIntro(plan); orbit.setDistanceScale(scale); intro.play();
    for (let frame = 0; frame <= plan.duration * 60; frame++) { const [, y, z] = intro.apply(orbit.pose(), scale).position; if (z < KITCHEN.front + 1) assert.ok(y < KITCHEN.lintel - .5, `under the lintel at frame ${frame} (${y.toFixed(2)}, ${z.toFixed(2)})`); intro.update(1 / 60); }
  }
});

test('kitchen: the rice is washed, goes into the pot, gets its water, and the lid dances and jumps off; twice', () => {
  const b = open(8), wrist = name => b.scene.tapTargets.find(entry => entry.id === name).object.getObjectByName('rightWrist').getWorldPosition(new THREE.Vector3()), lid = () => b.find('Pot lid').position, [px, pz] = KITCHEN.stove;
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { while (t < time - 1e-6) { const next = Math.min(time, t + 1 / 60), dt = KITCHEN_TIME(next) - KITCHEN_TIME(t); b.scene.watch.update(dt); b.scene.update(dt); t = next; } };
    to(2.5); b.scene.scene.updateMatrixWorld(true); for (const name of ['mum', 'shania']) { const hand = wrist(name); assert.ok(Math.hypot(hand.x - KITCHEN.basin[0], hand.z - KITCHEN.basin[1]) < .6 && hand.y > KITCHEN.top, `${name}'s hand is at the basin (${hand.toArray().map(n => n.toFixed(2))})`); }
    to(TS.rice[0] + .4); const basket = b.find('Rice basket'); assert.ok(b.find('Golden seeds').visible && Math.hypot(basket.position.x - px, basket.position.z - pz) < .6 && basket.position.y > KITCHEN.rim, 'the basket is over the pot');
    to(TS.pour[0] + .5); b.scene.scene.updateMatrixWorld(true); const mouth = new THREE.Vector3(0, .54, 0).applyMatrix4(b.find('Water jug').matrixWorld); assert.ok(b.find('Poured water').visible && Math.hypot(mouth.x - px, mouth.z - pz) < .45 && mouth.y > KITCHEN.rim, `the jug is over the pot (${mouth.toArray().map(n => n.toFixed(2))})`);
    to(TS.dance[0] + .1); assert.ok(Math.hypot(lid().x - px, lid().z - pz) < .02 && lid().y < KITCHEN.rim + .3, 'the lid is on'); let low = 9, high = 0; while (t < TS.dance[1]) { to(t + 1 / 60); low = Math.min(low, lid().y); high = Math.max(high, lid().y); } assert.ok(high - low > .12, 'it dances');
    to(TS.puff + .45); assert.ok(lid().y > KITCHEN.rim + .8, 'it jumps'); to(TS.settle + .2); assert.ok(Math.abs(lid().x - KITCHEN.lid[0]) < .01 && b.find('Cooked rice').position.y > .95, 'white rice at the rim'); const hero = b.at('Pak Tani'), girl = b.at('Shania'); assert.ok(Math.hypot(hero.x, hero.z) < .02 && Math.hypot(girl.x - TL.shania.x, girl.z - TL.shania.z) < .02 && !b.find('Water jug').visible);
    b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('kitchen: the steam pictures, the fried rice and the bubble ride take turns', () => {
  const b = open(8), hero = b.target('pak-tani'); b.scene.watch.start(); assert.equal(hero.cinematic(), null); b.scene.reset(); b.run(TS.settle + 1);
  for (const name of [...KITCHEN_TRICKS.order, ...KITCHEN_TRICKS.order]) {
    assert.equal(hero.cinematic(), KITCHEN_CINEMATICS[name]); hero.onTap({}); const I = KITCHEN_TRICKS[name];
    if (name === 'steam') { b.run(I.out[1] + .4); for (const n of [0, 60, 129]) { const { at } = hill(b, n, 'Steam picture'); assert.ok(Math.abs(at.x) < 1.6 && at.y > 2.4 && at.y < 5.4, `puff ${n} at ${at.toArray().map(v => v.toFixed(2))}`); } b.run(I.end - I.out[1]); assert.ok(!b.find('Steam picture').visible); }
    else if (name === 'toss') { b.run(I.throws[2][0] + .75); let high = 0; for (let i = 0; i < 170; i++) high = Math.max(high, hill(b, i, 'Fried rice').at.y); assert.ok(high > 3, `up to ${high.toFixed(2)}`); b.run(I.end - I.throws[2][0]); assert.ok(!b.find('Fried rice').visible && !b.find('Frying pan').visible); }
    else { b.run(4.5); assert.ok(b.at('Pak Tani').y > 1.3 && b.find('Big bubble').visible); b.run(I.end - 4); assert.ok(b.at('Pak Tani').y === 0 && !b.find('Big bubble').visible); }
    b.run(1);
  }
  b.loader.unload();
});

test('kitchen: a tap on the pot cooks once more, and the tricks go on where they were', () => {
  const b = open(8), pot = b.target('cooker'), lid = b.find('Pot lid'); b.scene.watch.start(); assert.equal(pot.cinematic(), null, 'not during the film'); b.scene.reset(); b.run(TS.settle + 1);
  for (let round = 0; round < 2; round++) { assert.equal(pot.cinematic(), POT_CINEMATIC); pot.onTap({}); let last = lid.position.clone(); for (let i = 0; i < POT_WORK.end * 60 + 40; i++) { b.scene.update(1 / 60); const step = lid.position.distanceTo(last); assert.ok(step < .13, `the lid moves ${step.toFixed(2)} at ${(i / 60).toFixed(2)} s`); last.copy(lid.position); if (i === 120) assert.ok(Math.abs(lid.position.x - KITCHEN.stove[0]) < .02 && b.find('Cooked rice').position.y < .6); } assert.ok(Math.abs(lid.position.x - KITCHEN.lid[0]) < .01 && b.find('Cooked rice').position.y > .95); }
  assert.equal(b.target('pak-tani').cinematic(), KITCHEN_CINEMATICS.steam); b.loader.unload();
});

test('kitchen: with reduced motion the rice is ready', () => {
  const scene = FACTORIES[8].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.ok(scene.scene.getObjectByName('Cooked rice').position.y > .9 && !scene.scene.getObjectByName('Water jug').visible);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`dinner: the cameras clear the table and the guests (scale ${scale})`, () => {
  for (const plan of [DINNER_INTRO, ...Object.values(DINNER_CINEMATICS), STALL_CINEMATIC]) assertCameraClear(plan, dinnerGround, 30, scale, DINNER_POSE);
});

const onTable = (b, name, n, [x, z], local = false) => { const { at, size } = hill(b, n, name), dz = local ? at.z + TERRACE.table[1] : at.z; return size > .5 && Math.hypot(at.x - x, dz - z) < .03 && at.y > TERRACE.top && at.y < TERRACE.top + .3; };
test('dinner: the lanterns light up, the guests sit down, and rice reaches every plate; twice', () => {
  const b = open(9), color = new THREE.Color(), light = () => { b.find('Lanterns').getColorAt(0, color); return color.r; };
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { while (t < time - 1e-6) { const next = Math.min(time, t + 1 / 60), dt = DINNER_TIME(next) - DINNER_TIME(t); b.scene.watch.update(dt); b.scene.update(dt); t = next; } };
    to(.1); const dark = light(); assert.ok(b.at('Miller').x < -7 && b.at('Sailor').x > 7); to(NS.light[1] + .1); assert.ok(light() > dark + .3, 'lit');
    to(NS.put[0]); const bowl = b.find('Big rice bowl'), hero = b.at('Pak Tani'); assert.ok(Math.hypot(bowl.position.x - hero.x, bowl.position.z - hero.z) < .7 && bowl.position.y > .95, 'the bowl is in his arms');
    for (const [name, seat] of [['Miller', NL.miller], ['Sailor', NL.sailor]]) { const at = b.at(name); assert.ok(Math.hypot(at.x - seat.x, at.z - seat.z) < .03 && Math.abs(at.y - NL.sit) < .01, `${name} sits`); }
    to(NS.serve[0] - .05); assert.ok(Math.hypot(bowl.position.x, bowl.position.z - TERRACE.table[1]) < .02); assert.ok(!PLATES.some((spot, i) => onTable(b, 'Served rice', i, spot, true)), 'empty plates');
    to(NS.settle + .2); PLATES.forEach((spot, i) => assert.ok(onTable(b, 'Served rice', i, spot, true), `plate ${i}`)); BOWLS.forEach((spot, i) => assert.ok(onTable(b, 'Stall bowls', i, spot), `bowl ${i}`)); const at = b.at('Pak Tani'); assert.ok(Math.hypot(at.x, at.z) < .02);
    b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('dinner: the fireworks, the mountain of rice and the shadow play take turns', () => {
  const b = open(9), hero = b.target('pak-tani'); b.scene.watch.start(); assert.equal(hero.cinematic(), null); b.scene.reset(); b.run(NS.settle + 1);
  for (const name of [...DINNER_TRICKS.order, ...DINNER_TRICKS.order]) {
    assert.equal(hero.cinematic(), DINNER_CINEMATICS[name]); hero.onTap({}); const I = DINNER_TRICKS[name];
    if (name === 'fireworks') { b.run(I.first + 1.6); assert.ok(b.find('Fireworks').visible && hill(b, 10, 'Fireworks').size > .5 && hill(b, 10, 'Fireworks').at.y > 4); b.run(I.end - I.first - 1.5); assert.ok(!b.find('Fireworks').visible); }
    else if (name === 'tumpeng') { b.run(I.grow[1] + .1); assert.ok(b.find('Tumpeng').visible && b.find('Tumpeng').scale.y > .98); b.run(I.end - I.grow[1]); assert.ok(!b.find('Tumpeng').visible); }
    else { const seen = new Set(), figures = b.find('Shadow screen').children.filter(node => node.name === 'Shadow figure'); assert.equal(figures.length, 6); for (let i = 0; i < I.gone[0] * 60; i++) { b.scene.update(1 / 60); figures.forEach((one, n) => { if (one.visible && Math.abs(one.position.x) < 1 && one.scale.x > 1.3) seen.add(n); }); } assert.equal(seen.size, 6, 'the whole journey walks by'); b.run(I.end - I.gone[0] + .1); assert.ok(!b.find('Shadow screen').visible); }
    b.run(1);
  }
  b.loader.unload();
});

test('dinner: a tap on the rice stall sends three bowls, and the tricks go on where they were', () => {
  const b = open(9), stall = b.target('rice-stall'); b.scene.watch.start(); assert.equal(stall.cinematic(), null, 'not during the film'); b.scene.reset(); b.run(NS.settle + 1);
  for (let round = 0; round < 2; round++) { assert.equal(stall.cinematic(), STALL_CINEMATIC); stall.onTap({}); b.run(STALL_WORK.out + 1.2); assert.ok(b.find('Steamer lid').rotation.x < -1 && !onTable(b, 'Stall bowls', 0, BOWLS[0])); b.run(STALL_WORK.end - STALL_WORK.out - 1.1); BOWLS.forEach((spot, i) => assert.ok(onTable(b, 'Stall bowls', i, spot))); b.run(.8); }
  assert.equal(b.target('pak-tani').cinematic(), DINNER_CINEMATICS.fireworks); b.loader.unload();
});

test('dinner: with reduced motion everybody has rice', () => {
  const scene = FACTORIES[9].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true }), b = { find: name => scene.scene.getObjectByName(name) };
  scene.update(1 / 60); PLATES.forEach((spot, i) => assert.ok(onTable(b, 'Served rice', i, spot, true)));
});

 test('Rice shop and planting Watch integration', () => {
  for (const index of [0, 1]) {
    const b = open(index), hero = b.target('pak-tani');
    assert.equal(b.scene.intro, undefined); assert.equal(b.scene.watch.duration, 70);
    assert.equal(b.scene.watch.shots.length, 7); assert.ok(hero.cinematic());
    assert.deepEqual(b.scene.humanView.targetIds, ['shania']);
    b.scene.watch.start(); assert.equal(hero.cinematic(), null);
    b.scene.reset(); assert.ok(hero.cinematic());
    b.loader.unload();
  }
});

 test('Rice harvest and mill Watch integration', () => {
  for (const index of [2, 3]) {
    const b = open(index), hero = b.target('pak-tani');
    assert.equal(b.scene.intro, undefined); assert.equal(b.scene.watch.duration, 70);
    assert.equal(b.scene.watch.shots.length, 7); assert.ok(hero.cinematic());
    assert.deepEqual(b.scene.humanView.targetIds, ['shania']);
    b.scene.watch.start(); assert.equal(hero.cinematic(), null);
    b.scene.reset(); assert.ok(hero.cinematic());
    b.loader.unload();
  }
});

 test('Rice warehouse and road Watch integration', () => {
  for (const index of [4, 5]) {
    const b = open(index), hero = b.target('pak-tani');
    assert.equal(b.scene.intro, undefined); assert.equal(b.scene.watch.duration, 70);
    assert.equal(b.scene.watch.shots.length, 7); assert.ok(hero.cinematic());
    assert.deepEqual(b.scene.humanView.targetIds, ['shania']);
    b.scene.watch.start(); assert.equal(hero.cinematic(), null);
    b.scene.reset(); assert.ok(hero.cinematic());
    b.loader.unload();
  }
});

 test('Rice harbour and market Watch integration', () => {
  for (const index of [6, 7]) {
    const b = open(index), hero = b.target('pak-tani'), machine = b.target(index === 6 ? 'crane' : 'popper');
    assert.equal(b.scene.intro, undefined); assert.equal(b.scene.watch.duration, 70);
    assert.equal(b.scene.watch.shots.length, 7); assert.ok(hero.cinematic()); assert.ok(machine.cinematic());
    assert.deepEqual(b.scene.humanView.targetIds, ['shania']);
    b.scene.watch.start(); assert.equal(hero.cinematic(), null); assert.equal(machine.cinematic(), null);
    b.scene.reset(); assert.ok(hero.cinematic()); assert.ok(machine.cinematic());
    b.loader.unload();
  }
});

 test('Rice kitchen and dinner Watch integration', () => {
  for (const index of [8, 9]) {
    const b = open(index), hero = b.target('pak-tani'), machine = b.target(index === 8 ? 'cooker' : 'rice-stall');
    assert.equal(b.scene.intro, undefined); assert.equal(b.scene.watch.duration, 70);
    assert.equal(b.scene.watch.shots.length, 7); assert.ok(hero.cinematic()); assert.ok(machine.cinematic());
    assert.deepEqual(b.scene.humanView.targetIds, ['shania']);
    b.scene.watch.start(); assert.equal(hero.cinematic(), null); assert.equal(machine.cinematic(), null);
    b.scene.reset(); assert.ok(hero.cinematic()); assert.ok(machine.cinematic());
    b.loader.unload();
  }
});
