import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/water-drop/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { MUSIC } from '../stories/water-drop/music.js';
import { dropGeometry } from '../stories/water-drop/drop.js';
import { PLACES } from '../stories/water-drop/sea-life.js';
import { SEA_INTRO, SEA_LAYOUT as L, SEA_POSE, SEA_STEPS as S, TRICKS, TRICK_CINEMATICS, seaGround } from '../stories/water-drop/sea-scene.js';
import { ALTITUDE, RISING_INTRO, RISING_LAYOUT as RL, RISING_POSE, RISING_STEPS as RS, TRICKS as RISING_TRICKS, TRICK_CINEMATICS as RISING_CINEMATICS, risingGround } from '../stories/water-drop/rising-scene.js';
import { FLIGHTS, SKY_PLACES } from '../stories/water-drop/sky-life.js';
import { FRIEND } from '../stories/water-drop/friend.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkBandMusic, checkMergeSafety, checkScaleAndTempo } from './helpers/story-checks.mjs';

// "The Journey of a Water Drop" (stories/water-drop/PLAN.md).
checkScaleAndTempo(story, { retap: true, main: 'plip', scenery: /^(sun|turtle|fish|dolphins|octopus|crab|buoy|sailboat|whale|palms|lighthouse|balloon|kite|cloud|gulls|plane)$/ });
checkMergeSafety(story);
test('every scene has its own music for several instruments, with changing sections', () => checkBandMusic(story, MUSIC, { beatsPerBar: 3 }));
for (const scale of [1, PORTRAIT_SCALE]) test(`sea: the cameras clear the waves and everything on them (scale ${scale})`, () => {
  for (const plan of [SEA_INTRO, ...Object.values(TRICK_CINEMATICS)]) assertCameraClear(plan, seaGround, 30, scale, SEA_POSE);
});

const FACTORIES = story.load().sceneFactories;
function open(index = 0) {
  const { loader, scene } = buildScene(FACTORIES, index), find = name => scene.scene.getObjectByName(name);
  return { loader, scene, find, target: id => scene.tapTargets.find(entry => entry.id === id), run(seconds) { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); } };
}

test('a Learning story: Plip and Plop are in every scene, and the camera turns round Plip', () => {
  assert.equal(storyMetadata['water-drop'].category, 'learning');
  FACTORIES.forEach((entry, index) => {
    if (story.scenes[index].kind === 'reading') return;
    const b = open(index), ids = b.scene.tapTargets.map(target => target.id);
    for (const id of ['plip', 'plop']) assert.ok(ids.includes(id), `${entry.id}: ${id}`);
    b.run(16); const hero = b.find('Plip').position;
    assert.ok(Math.hypot(hero.x - b.scene.target[0], hero.z - b.scene.target[2]) < .1);
    assert.equal(b.scene.humanView, undefined, 'a tap on Plop plays an animation and leaves the camera alone (user, 2026-12-24)');
    b.loader.unload();
  });
});

test('sea: tall things stay off the ring where the camera turns, and nothing hides the Sun from the start', () => {
  const start = new THREE.Vector3(...SEA_POSE.position), toSun = Math.atan2(L.sun[0] - start.x, L.sun[1] - start.z);
  for (const [name, [x, z]] of Object.entries(PLACES)) {
    const r = Math.hypot(x, z), away = Math.abs(Math.atan2(x - start.x, z - start.z) - toSun);
    if (!['turtle', 'fish'].includes(name)) assert.ok(r > 9, `${name} at ${r.toFixed(1)}`);
    if (z < 0) assert.ok(Math.min(away, Math.PI * 2 - away) > .12, `${name} stands in front of the Sun`);
  }
});

test('a drop is solid from outside, with smooth skin and its seam at the back', () => {
  const g = dropGeometry(THREE, { deep: 0x1c7fe0, light: 0xa8ecff }), at = g.attributes.position, normal = g.attributes.normal, p = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < at.count; i++) { p.fromBufferAttribute(at, i); n.fromBufferAttribute(normal, i); assert.ok(Math.abs(n.length() - 1) < 1e-3); if (p.y > .3 && p.y < 1.1) assert.ok(n.x * p.x + n.z * p.z > 0, `vertex ${i} faces out`); }
  assert.ok(at.getZ(4) < 0, 'the seam');
});

test('sea: the surface is closed and faces up, also over the big wave', () => {
  const b = open(), { geometry } = b.find('Sea'), at = geometry.attributes.position, index = geometry.index, [p, q, r] = [0, 1, 2].map(() => new THREE.Vector3());
  b.run(S.lift[1]); const uses = new Map();
  for (let i = 0; i < index.count; i += 3) {
    const n = [0, 1, 2].map(k => index.getX(i + k)); [p, q, r].forEach((v, k) => v.fromBufferAttribute(at, n[k]));
    assert.ok(q.sub(p).cross(r.sub(p)).y > 0, `triangle ${i / 3} faces up`);
    for (let k = 0; k < 3; k++) { const key = [n[k], n[(k + 1) % 3]].sort((a, c) => a - c).join(); uses.set(key, (uses.get(key) ?? 0) + 1); }
  }
  assert.equal([...uses.values()].filter(n => n === 1).length, 60, 'only the outer edge is open');
  b.loader.unload();
});

test('sea: Plip sleeps at dawn, wakes in the sunlight, rides the big wave and glows; twice', () => {
  const b = open(), plip = b.find('Plip'), eye = () => plip.getObjectByName('Eye').visible, sun = b.find('Sun');
  for (let play = 0; play < 2; play++) {
    let t = 0; const to = time => { b.run(time - t); t = time; };
    to(1); assert.ok(!eye(), 'asleep'); assert.ok(sun.position.y < 0, 'before sunrise');
    to(S.stretch[0]); assert.ok(eye(), 'awake'); assert.ok(b.find('Sunbeam').visible);
    to(S.lift[1] + .2); assert.ok(plip.position.y > 1.3 && b.find('Plop').position.y > 1, 'both are up on the wave');
    assert.ok(Math.abs(sun.position.y - L.sunHeight) < .01);
    to(S.warm[1]); assert.ok(b.find('Plip water').material.emissive.r > .05, 'warm');
    to(S.settle + .2); assert.ok(plip.position.y < .4 && !b.find('Sunbeam').visible && b.find('Plip water').material.emissive.r < .001);
    b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

for (const [index, id, steps, tricks] of [[0, 'sea', S, TRICKS], [1, 'rising', RS, RISING_TRICKS]]) test(`${id}: nothing jumps between frames, from the opening through every trick of Plip and Plop`, () => {
  const b = open(index), things = ['Plip', 'Plop', 'Turtle body', 'Dolphin', 'Gull', 'World below', 'Kite body', 'Balloon ship', 'Gulls', 'Little plane'].map(b.find).filter(Boolean), nodes = []; b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const last = things.map(node => node.position.clone()), turns = nodes.map(node => node.quaternion.clone());
  const watch = (seconds, label) => { for (let frame = 0; frame < seconds * 60; frame++) {
    b.scene.update(1 / 60); const when = `${label} ${(frame / 60).toFixed(2)} s`;
    things.forEach((node, i) => { const step = node.position.distanceTo(last[i]); assert.ok(step < .16, `${node.name} moves ${step.toFixed(2)} at ${when}`); last[i].copy(node.position); });
    nodes.forEach((node, i) => { const turn = node.quaternion.angleTo(turns[i]); assert.ok(turn < .14, `${node.name} turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); });
  } };
  watch(steps.settle + 2, 'opening');
  for (const name of tricks.order) { b.target('plip').onTap({}); watch(tricks[name].end + 1, name); }
  for (const name of FRIEND.order) { b.target('plop').onTap({}); watch(FRIEND.end + .5, name); }
  b.target('plop').onTap({}); watch(.7, 'Plop'); b.target('plop').onTap({}); watch(5, 'Plop, tapped twice');
  b.loader.unload();
});

test('a tap on Plop plays hops, a pirouette and a somersault by turns, and Plop is home again', () => {
  FACTORIES.forEach((entry, index) => {
    const b = open(index), plop = b.target('plop'), body = b.find('Plop'), inner = b.find('Plop body'); b.run(16); const home = body.position.clone();
    for (const name of FRIEND.order) {
      assert.equal(plop.cinematic, undefined); plop.onTap({}); let high = -9, lean = 0;
      for (let i = 0; i < FRIEND.end * 60; i++) { b.scene.update(1 / 60); high = Math.max(high, body.position.y); lean = Math.max(lean, inner.rotation.x); }
      assert.ok(high > home.y + .3, `${entry.id}: ${name} rises`); assert.equal(lean > 5, name === 'somersault', name);
      b.run(.1); assert.ok(Math.hypot(body.position.x - home.x, body.position.z - home.z) < 1e-6);
    }
    b.loader.unload();
  });
});

test('sea: surfing, the rainbow and the eight little drops take turns', () => {
  const b = open(), plip = b.target('plip'), body = b.find('Plip');
  assert.equal(plip.cinematic(), null, 'not during the opening');
  b.run(S.settle + 1); assert.ok(!b.find('Rainbow').visible && !b.find('Little drops').visible);
  for (const name of [...TRICKS.order, TRICKS.order[0]]) {
    const I = TRICKS[name]; assert.equal(plip.cinematic(), TRICK_CINEMATICS[name]); plip.onTap({});
    if (name === 'surf') { b.run(3.2); assert.ok(body.position.y > 1.1 && Math.hypot(body.position.x, body.position.z) > .1, 'on top of the wave'); b.run(I.end - 3.2); }
    if (name === 'rainbow') { b.run(5); assert.ok(b.find('Rainbow').visible && b.find('Sunbeam').visible && b.find('Plip water').material.opacity < .6); b.run(I.end - 5); }
    if (name === 'split') { b.run(3); assert.ok(b.find('Little drops').visible && !body.visible, 'eight instead of one'); b.run(I.end - 3); }
    b.run(.5); assert.ok(body.visible && Math.abs(body.scale.x - 1) < 1e-6 && Math.hypot(body.position.x, body.position.z) < .01, `${name}: whole and home again`);
    assert.ok(!b.find('Rainbow').visible && !b.find('Little drops').visible && !b.find('Sunbeam').visible);
  }
  b.loader.unload();
});

test('sea: the little drops keep clear of Plop, and Plip surfs clear of Plop and the turtle', () => {
  const I = TRICKS.split, half = .4 * .82, gap = Math.hypot(L.plop.x, L.plop.z) - I.ring - half - .76 * .82 * 1.12;
  assert.ok(gap > 0, `gap ${gap.toFixed(2)}`);
  for (let a = 0; a < 7; a += .05) { const x = TRICKS.surf.radius * (1 - Math.cos(a)), z = TRICKS.surf.radius * Math.sin(a);
    assert.ok(Math.hypot(x - L.plop.x, z - L.plop.z) > 1.7); assert.ok(Math.hypot(x - PLACES.turtle[0], z - PLACES.turtle[1]) > 1.8); }
});

test('sea: with reduced motion the scene opens on its settled pose, in full daylight', () => {
  const scene = FACTORIES[0].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60);
  assert.ok(scene.scene.getObjectByName('Plip').position.length() < .5 && scene.scene.getObjectByName('Eye').visible);
  assert.ok(Math.abs(scene.scene.getObjectByName('Sun').position.y - L.sunHeight) < .01);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`rising: the cameras clear the sea and the drops (scale ${scale})`, () => {
  for (const plan of [RISING_INTRO, ...Object.values(RISING_CINEMATICS)]) assertCameraClear(plan, risingGround, 30, scale, RISING_POSE);
});

test('rising: everything that flies keeps off the ring where the camera turns', () => {
  for (const [name, [x, , z]] of Object.entries(SKY_PLACES)) assert.ok(Math.hypot(x, z) > 7.9 + 2.3, name);
  for (const [name, { radius }] of Object.entries(FLIGHTS)) assert.ok(radius > 7.9 + 2.3, name);
});

test('rising: Plip turns into vapour on the sea and the world sinks far below; twice', () => {
  const b = open(1), world = b.find('World below'), water = b.find('Plip water').material, foot = b.find('Foot');
  for (let play = 0; play < 2; play++) {
    let t = 0; const to = time => { b.run(time - t); t = time; };
    to(1.5); assert.ok(world.position.y === 0 && water.opacity > .9 && foot.visible && !b.find('Vapour').visible && b.find('Sunbeam').visible, 'a warm drop on the sea');
    to(4); assert.ok(water.opacity < .65 && !foot.visible && b.find('Vapour').visible, 'vapour');
    to(RS.settle + .2); assert.equal(world.position.y, -ALTITUDE); assert.ok(Math.hypot(b.find('Plip').position.x, b.find('Plip').position.z) < 1e-6);
    b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('rising: the whirl, the cool breeze and the pictures take turns', () => {
  const b = open(1), plip = b.target('plip'), body = b.find('Plip'), foot = b.find('Foot');
  assert.equal(plip.cinematic(), null); b.run(RS.settle + 1);
  for (const name of [...RISING_TRICKS.order, 'whirl']) {
    const I = RISING_TRICKS[name]; assert.equal(plip.cinematic(), RISING_CINEMATICS[name]); plip.onTap({});
    if (name === 'whirl') { b.run(3); assert.ok(body.position.y > 1.4); b.run(I.end - 3); }
    if (name === 'breeze') { b.run(4.6); assert.ok(foot.visible && body.position.y < -.8, 'a drop again, and sinking'); b.run(3); assert.ok(!foot.visible && b.find('Sunbeam').visible, 'vapour again'); b.run(I.end - 7.6); }
    if (name === 'pictures') for (const [at, wait] of [[2, 2], [5, 3], [8, 3]]) { b.run(wait); assert.ok(b.find('Vapour').material.opacity > .8, `picture at ${at} s`); }
    b.run(name === 'pictures' ? I.end - 7.5 : .5); assert.ok(body.position.y > 0 && body.position.y < .6 && !foot.visible, `${name}: floating at home again`);
  }
  b.loader.unload();
});

test('rising: with reduced motion the scene opens high in the sky', () => {
  const scene = FACTORIES[1].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.equal(scene.scene.getObjectByName('World below').position.y, -ALTITUDE); assert.equal(RL.plip.x, 0);
});
