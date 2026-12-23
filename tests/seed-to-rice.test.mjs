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
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkMergeSafety, checkScaleAndTempo } from './helpers/story-checks.mjs';

// "From Seed to Rice" (stories/seed-to-rice/PLAN.md): the cast and scenes 1 and 2.
checkScaleAndTempo(story, { retap: true, main: 'pak-tani', scenery: /^(rice-pot|seed-sacks|seedlings|scale|cart|bicycle|scarecrow|pinwheels|coconut-palm|hens|pickup|minibus|water-wheel|hut|kite|frogs|ducks)$/ });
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
    let t = 0; const to = time => { b.run(time - t); t = time; };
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
  assert.equal(hero.cinematic(), null, 'not during the opening');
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
function hill(b, n) { const matrix = new THREE.Matrix4(), at = new THREE.Vector3(), turn = new THREE.Quaternion(), size = new THREE.Vector3(); b.find('Rice hills').getMatrixAt(n, matrix); matrix.decompose(at, turn, size); return { at, size: size.x }; }
const BLOCK = PADDY.rows * PADDY.columns;

test('planting: Shania brings the tray, he sets the first row by hand, the other rows follow; twice', () => {
  const b = open(1), tray = b.scene.scene.children.find(node => node.name === 'Rice tray');
  for (let play = 0; play < 2; play++) {
    let t = 0; const to = time => { b.run(time - t); t = time; };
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
  const b = open(1), hero = b.target('pak-tani'); assert.equal(hero.cinematic(), null); b.run(FS.settle + 1);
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

test('planting: nothing jumps between frames, from the opening through the three tricks', () => {
  const b = open(1), things = [...['Pak Tani', 'Shania', 'Buffalo', 'Leveller', 'Ducks'].map(name => b.find(name)), b.scene.scene.children.find(node => node.name === 'Rice tray')], nodes = []; b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  let last = things.map(node => node.position.clone()), turns = nodes.map(node => node.quaternion.clone());
  const watch = (seconds, label) => { for (let frame = 0; frame < seconds * 60; frame++) {
    b.scene.update(1 / 60); const when = `${label} ${(frame / 60).toFixed(2)} s`;
    things.forEach((node, i) => { const step = node.position.distanceTo(last[i]); assert.ok(step < .1, `${node.name} moves ${step.toFixed(2)} at ${when}`); last[i].copy(node.position); });
    nodes.forEach((node, i) => { const turn = node.quaternion.angleTo(turns[i]); assert.ok(turn < .14, `${node.name} turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); });
  } };
  watch(FS.settle + 2, 'opening');
  for (const name of FIELD_TRICKS.order) { b.target('pak-tani').onTap({}); watch(FIELD_TRICKS[name].end + 1, name); }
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
