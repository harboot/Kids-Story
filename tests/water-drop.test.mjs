import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/water-drop/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { WORKS_TIME } from '../stories/water-drop/waterworks-watch.js';
import { HOME_TIME } from '../stories/water-drop/home-watch.js';
import { RIVER_TIME } from '../stories/water-drop/river-watch.js';
import { VILLAGE_TIME } from '../stories/water-drop/village-watch.js';
import { RAIN_TIME } from '../stories/water-drop/rain-watch.js';
import { ROOTS_TIME } from '../stories/water-drop/roots-watch.js';
import { CLOUD_TIME } from '../stories/water-drop/cloud-watch.js';
import { WIND_TIME } from '../stories/water-drop/wind-watch.js';
import { SEA_TIME } from '../stories/water-drop/sea-watch.js';
import { RISING_TIME } from '../stories/water-drop/rising-watch.js';
import { MUSIC } from '../stories/water-drop/music.js';
import { dropGeometry } from '../stories/water-drop/drop.js';
import { PLACES } from '../stories/water-drop/sea-life.js';
import { SEA_INTRO, SEA_LAYOUT as L, SEA_POSE, SEA_STEPS as S, TRICKS, TRICK_CINEMATICS, seaGround } from '../stories/water-drop/sea-scene.js';
import { ALTITUDE, RISING_INTRO, RISING_LAYOUT as RL, RISING_POSE, RISING_STEPS as RS, TRICKS as RISING_TRICKS, TRICK_CINEMATICS as RISING_CINEMATICS, risingGround } from '../stories/water-drop/rising-scene.js';
import { FLIGHTS, SKY_PLACES } from '../stories/water-drop/sky-life.js';
import { CLOUD_INTRO, CLOUD_LAYOUT as CL, CLOUD_POSE, CLOUD_STEPS as CS, TRICKS as CLOUD_TRICKS, TRICK_CINEMATICS as CLOUD_CINEMATICS, cloudGround } from '../stories/water-drop/cloud-scene.js';
import { CLOUD } from '../stories/water-drop/cloud-friends.js';
import { HIGH_FLIGHTS, HIGH_PLACES } from '../stories/water-drop/cloud-land.js';
import { WIND_INTRO, WIND_LAYOUT as WL, WIND_POSE, WIND_STEPS as WS, TRICKS as WIND_TRICKS, TRICK_CINEMATICS as WIND_CINEMATICS, windGround } from '../stories/water-drop/wind-scene.js';
import { LAND, ROUND, STRIPS, WIDTH, stripAt, stripBelow } from '../stories/water-drop/land.js';
import { STORKS, WIND_PLACES } from '../stories/water-drop/wind-friends.js';
import { RAIN_INTRO, RAIN_LAYOUT as NL, RAIN_POSE, RAIN_STEPS as NS, TRICKS as RAIN_TRICKS, TRICK_CINEMATICS as RAIN_CINEMATICS, rainGround } from '../stories/water-drop/rain-scene.js';
import { RAIN_PLACES, RUMBLE, SWALLOWS, flashAt } from '../stories/water-drop/rain-friends.js';
import { ROOTS_INTRO, ROOTS_POSE, ROOTS_STEPS as TS, TRICKS as ROOTS_TRICKS, TRICK_CINEMATICS as ROOTS_CINEMATICS, rootsGround } from '../stories/water-drop/roots-scene.js';
import { SOIL_PLACES } from '../stories/water-drop/soil-friends.js';
import { DEPTH, WALL } from '../stories/water-drop/soil.js';
import { RIVER_INTRO, RIVER_POSE, RIVER_STEPS as VS, TRICKS as RIVER_TRICKS, TRICK_CINEMATICS as RIVER_CINEMATICS, courseAt, riverGround } from '../stories/water-drop/river-scene.js';
import { DRAGONFLIES, RIVER_PLACES } from '../stories/water-drop/river-friends.js';
import { EDGE, SPRING, TOP, lowAt, riverX, valleyAt } from '../stories/water-drop/river.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import { createStoryIntro } from '../core/story-intro.js';
import { VILLAGE_INTRO, VILLAGE_LAYOUT as GL, VILLAGE_POSE, VILLAGE_STEPS as GS, TRICKS as VILLAGE_TRICKS, TRICK_CINEMATICS as VILLAGE_CINEMATICS, villageGround } from '../stories/water-drop/village-scene.js';
import { VILLAGE_PLACES } from '../stories/water-drop/villagers.js';
import { riceMayGrow } from '../stories/water-drop/fields.js';
import { WORKS_INTRO, WORKS_POSE, WORKS_STEPS as KS, TRICKS as WORKS_TRICKS, TRICK_CINEMATICS as WORKS_CINEMATICS, courseAt as worksCourse, worksGround } from '../stories/water-drop/waterworks-scene.js';
import { BATH_PLACES } from '../stories/water-drop/bathroom-friends.js';
import { HIGH, SPOUT, STATIONS, WALL as ROOM_WALL } from '../stories/water-drop/waterworks.js';
import { HOME_INTRO, HOME_LAYOUT, HOME_POSE, HOME_STEPS as ES, TRICKS as HOME_TRICKS, TRICK_CINEMATICS as HOME_CINEMATICS, courseAt as homeCourse, homeGround } from '../stories/water-drop/home-scene.js';
import { EVENING_PLACES } from '../stories/water-drop/evening-friends.js';
import { GATE, HOME, coastAt } from '../stories/water-drop/coast.js';
import { CUT } from '../stories/water-drop/kitchen.js';
import { FRIEND } from '../stories/water-drop/friend.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkBandMusic, checkMergeSafety, checkScaleAndTempo } from './helpers/story-checks.mjs';

// "The Journey of a Water Drop" (stories/water-drop/SCENES.md).
checkScaleAndTempo(story, { retap: true, main: 'plip', scenery: /^(sun|turtle|fish|dolphins|octopus|crab|buoy|sailboat|whale|palms|lighthouse|balloon|kite|cloud|gulls|plane|friends|sheep|elephant|castle|snowflake|balloon|geese|jet|wind|glider|seed|frog|storks|beach|clock|windmills|rumble|rainbow|marmot|mushrooms|bluebells|goat|hedgehog|ducks|cabin|swallows|roots|acorn|worm|mole|glowworms|ants|crystals|mouse|ammonite|waterfall|salmon|otter|beaver|bear|kingfisher|heron|deer|raccoon|dragonflies|wheel|farmer|buffalo|gardener|laundry|scarecrow|chickens|tap|brushes|soap|duck|paste|sponge|cactus|bottle|mirror|window|child|shells|lanterns|seahorse|sandcastle|starfish)$/ });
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

test('no loose parts at the middle of a scene, and the land is seen from above', () => {
  const [a, b, c] = [0, 1, 2].map(() => new THREE.Vector3());
  FACTORIES.forEach((entry, index) => {
    if (story.scenes[index].kind === 'reading') return;
    const { scene: { scene }, loader } = open(index);
    // A part made without its parent lands on the scene itself (rock and windows in scene 5).
    for (const child of scene.children) assert.ok(!child.isMesh || child.name, `${entry.id}: a loose ${child.geometry?.type}`);
    // A grid wound the wrong way can only be seen from below (the coast of scene 10).
    scene.traverse(mesh => {
      if (!mesh.isMesh || mesh.isInstancedMesh || !/land|ground|valley|meadow|river|canal|puddle|pool|^sea$/i.test(mesh.name)) return;
      const flat = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry, at = flat.attributes.position; let up = 0;
      for (let i = 0; i < at.count; i += 3) { a.fromBufferAttribute(at, i); b.fromBufferAttribute(at, i + 1).sub(a); c.fromBufferAttribute(at, i + 2).sub(a); up += b.cross(c).y; }
      assert.ok(up > 0, `${entry.id}: ${mesh.name} faces down`);
    });
    loader.unload();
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
    b.scene.watch.start(); b.scene.update(0);
    let t = 0, elapsed = 0; const to = time => { const end = SEA_TIME(time); while (elapsed < end) { const dt = Math.min(1/60, end - elapsed); b.scene.watch.update(dt); b.scene.update(dt); elapsed += dt; } t = time; };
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

for (const [index, id, steps, tricks] of [[0, 'sea', S, TRICKS], [1, 'rising', RS, RISING_TRICKS], [2, 'cloud', CS, CLOUD_TRICKS], [3, 'wind', WS, WIND_TRICKS], [4, 'rain', NS, RAIN_TRICKS], [5, 'roots', TS, ROOTS_TRICKS], [6, 'river', VS, RIVER_TRICKS], [7, 'village', GS, VILLAGE_TRICKS], [8, 'waterworks', KS, WORKS_TRICKS], [9, 'home', ES, HOME_TRICKS]]) test(`${id}: nothing jumps between frames, from the opening through every trick of Plip and Plop`, () => {
  const b = open(index), things = ['Plip', 'Plop', 'Turtle body', 'Dolphin', 'Gull', 'World below', 'Kite body', 'Balloon ship', 'Gulls', 'Little plane', 'Cloud sheep body', 'Wild geese', 'Travelling cloud', 'Fox glider body', 'Storks', 'Swallows'].map(b.find).filter(Boolean), nodes = []; b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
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
    if (story.scenes[index].kind === 'reading') return;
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
  assert.ok(plip.cinematic(), 'Play is ready immediately');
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
    b.scene.watch.start(); b.scene.update(0);
    let t = 0, elapsed = 0; const to = time => { const end = RISING_TIME(time); while (elapsed < end) { const dt = Math.min(1/60, end - elapsed); b.scene.watch.update(dt); b.scene.update(dt); elapsed += dt; } t = time; };
    to(1.5); assert.ok(world.position.y === 0 && water.opacity > .9 && foot.visible && !b.find('Vapour').visible && b.find('Sunbeam').visible, 'a warm drop on the sea');
    to(4); assert.ok(water.opacity < .65 && !foot.visible && b.find('Vapour').visible, 'vapour');
    to(RS.settle + .2); assert.equal(world.position.y, -ALTITUDE); assert.ok(Math.hypot(b.find('Plip').position.x, b.find('Plip').position.z) < 1e-6);
    b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('rising: the whirl, the cool breeze and the pictures take turns', () => {
  const b = open(1), plip = b.target('plip'), body = b.find('Plip'), foot = b.find('Foot');
  assert.ok(plip.cinematic(), 'Play is ready immediately'); b.run(RS.settle + 1);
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

for (const scale of [1, PORTRAIT_SCALE]) test(`cloud: the cameras clear the cloud and the little drops (scale ${scale})`, () => {
  for (const plan of [CLOUD_INTRO, ...Object.values(CLOUD_CINEMATICS)]) assertCameraClear(plan, cloudGround, 30, scale, CLOUD_POSE);
});

test('cloud: everything up here keeps off the ring where the camera turns, and nothing hides the Sun', () => {
  const [ex, , ez] = CLOUD_POSE.position, toSun = Math.atan2(CL.sun[0] - ex, CL.sun[1] - ez);
  for (const [name, [x, , z]] of Object.entries(HIGH_PLACES)) { assert.ok(Math.hypot(x, z) > 7.9 + 2.3, name); assert.ok(Math.abs(Math.atan2(x - ex, z - ez) - toSun) > .16, `${name} and the Sun`); }
  for (const [name, { radius }] of Object.entries(HIGH_FLIGHTS)) assert.ok(radius > 7.9 + 4, name);
  assert.ok(CLOUD.outer.radius + .5 < 5.2, 'the rings stay inside the camera ring');
});

/** Where instance `i` of an instanced mesh is, and how big. */
const instance = (mesh, i) => { const m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); mesh.getMatrixAt(i, m); m.decompose(p, q, s); return { p, s, q }; };

test('cloud: Plip becomes a drop in the cold, Plop comes, and many friends hold hands on a cloud; twice', () => {
  const b = open(2), plip = b.find('Plip'), plop = b.find('Plop'), foot = b.find('Foot'), floor = b.find('Cloud floor'), little = b.find('Little drops'), hands = b.find('Little hands'), away = (x, z) => Math.hypot(plop.position.x - x, plop.position.z - z);
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let t = 0, elapsed = 0; const to = time => { const end = CLOUD_TIME(time); while (elapsed < end) { const dt = Math.min(1/60, end - elapsed); b.scene.watch.update(dt); b.scene.update(dt); elapsed += dt; } t = time; };
    to(.6); assert.ok(!foot.visible && !floor.visible && !little.visible && away(CL.from[0], CL.from[2]) < .1, 'vapour, alone');
    to(CS.drop[1] + .1); assert.ok(foot.visible && !b.find('Vapour').visible, 'a drop again');
    to(CS.come[1] + .1); assert.ok(away(CL.plop.x, CL.plop.z) < .01, 'Plop is here');
    to(CS.join[1] + .8); assert.ok(floor.visible && little.visible && b.find('Many drops').visible);
    assert.equal(little.count, CLOUD.inner.count + CLOUD.outer.count);
    for (const [first, count] of [[0, CLOUD.inner.count], [CLOUD.inner.count, CLOUD.outer.count]]) for (let i = 0; i < count; i++) { // a right hand meets the next left hand
      const mine = [0, 1].map(side => instance(hands, (first + i) * 2 + side).p), next = [0, 1].map(side => instance(hands, (first + (i + 1) % count) * 2 + side).p);
      assert.ok(Math.min(...mine.flatMap(a => next.map(c => a.distanceTo(c)))) < .02, `drop ${first + i} holds the next hand`);
    }
    to(CS.settle + .2); assert.ok(Math.abs(plip.position.y - CLOUD.floor) < .02 && plip.position.x === 0);
    b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('cloud: arms are as long as the way to the hand they hold', () => {
  const b = open(2); b.run(16); const arms = b.find('Little arms'), hands = b.find('Little hands'), z = new THREE.Vector3();
  for (let i = 0; i < arms.count; i++) { const { p, q, s } = instance(arms, i); assert.ok(s.z < .7, `arm ${i} is ${s.z.toFixed(2)} long`); assert.ok(z.set(0, 0, s.z).applyQuaternion(q).add(p).distanceTo(instance(hands, i).p) < .02, `arm ${i} ends in its hand`); }
  b.loader.unload();
});

test('cloud: bouncing, growing and the round dance take turns; the little drops do not jump back', () => {
  const b = open(2), plip = b.target('plip'), body = b.find('Plip'), little = b.find('Little drops');
  assert.ok(plip.cinematic(), 'Play is ready immediately'); b.run(CS.settle + 1);
  for (const name of [...CLOUD_TRICKS.order, ...CLOUD_TRICKS.order]) {
    const I = CLOUD_TRICKS[name]; assert.equal(plip.cinematic(), CLOUD_CINEMATICS[name]); plip.onTap({}); let high = 0, big = 0, last = instance(little, 0).p;
    for (let f = 0; f < I.end * 60 + 30; f++) { b.scene.update(1 / 60); high = Math.max(high, body.position.y); big = Math.max(big, body.scale.x); const { p } = instance(little, 0); assert.ok(p.distanceTo(last) < .12, `${name}: a little drop moves ${p.distanceTo(last).toFixed(2)}`); last = p; }
    if (name === 'bounce') assert.ok(high > 2.7); if (name === 'grow') assert.ok(big > 1.45 && big < 1.55, `big ${big}`);
    assert.ok(Math.abs(body.scale.x - 1) < 1e-6 && Math.abs(body.position.y - CLOUD.floor) < .02 && Math.hypot(body.position.x, body.position.z) < 1e-6, `${name}: home again`);
  }
  b.target('friends').onTap({}); b.run(1); assert.ok(Array.from({ length: 12 }, (_, i) => instance(little, i).p.y).some(y => y > .35), 'the little drops hop');
  b.loader.unload();
});

test('cloud: with reduced motion the scene opens on the finished cloud', () => {
  const scene = FACTORIES[2].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); for (const name of ['Cloud floor', 'Little drops', 'Many drops']) assert.ok(scene.scene.getObjectByName(name).visible, name);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`wind: the cameras clear the cloud, and its friends keep off the ring (scale ${scale})`, () => {
  for (const plan of [WIND_INTRO, ...Object.values(WIND_CINEMATICS)]) assertCameraClear(plan, windGround, 30, scale, WIND_POSE);
  for (const [name, [x, , z]] of Object.entries({ ...WIND_PLACES, balloon: WL.balloon })) assert.ok(Math.hypot(x, z) > 7.9 + 2.3, name);
  const [ex, ey, ez] = WIND_POSE.position, ring = Math.hypot(ex, ez) * scale, height = WIND_POSE.target[1] + (ey - WIND_POSE.target[1]) * scale;
  const b = open(3); b.run(WS.settle + 1); b.scene.scene.updateMatrixWorld(true); // the ring is wide here: it passes over the low flyers
  for (const { id, object } of b.scene.tapTargets) { const p = object.getWorldPosition(new THREE.Vector3()); if (!['plip', 'plop', 'friends'].includes(id)) assert.ok(Math.hypot(Math.hypot(p.x, p.z) - ring, p.y - height) > 2.9, `${id} ${p.toArray().map(v => v.toFixed(1))}`); }
  b.loader.unload();
});

test('wind: the camera turns round the whole cloud and always looks at its middle', () => {
  assert.deepEqual([WIND_POSE.target[0], WIND_POSE.target[2]], [0, 0]); assert.ok(Math.hypot(WIND_POSE.position[0], WIND_POSE.position[2]) > CLOUD.radius + 2);
  for (const plan of [WIND_INTRO, ...Object.values(WIND_CINEMATICS)]) for (const { look } of plan.keys) assert.deepEqual([look[0], look[2]], [0, 0]);
});

test('wind: the strips always cover the land without a gap, and only change ends far out in the haze', () => {
  for (let gone = -30; gone < ROUND * 2; gone += 3.7) { const xs = STRIPS.map((_, i) => stripAt(i, gone)).sort((a, b) => a - b); xs.slice(1).forEach((x, i) => assert.ok(Math.abs(x - xs[i] - WIDTH) < 1e-6)); assert.ok(xs[0] >= -ROUND / 2 && xs[0] - WIDTH / 2 < -84 && xs.at(-1) + WIDTH / 2 > 84); }
  for (let i = 0; i < STRIPS.length; i++) for (let gone = 0; gone < ROUND * 2; gone += .5) { const a = stripAt(i, gone), c = stripAt(i, gone + .5); if (Math.abs(a - c) > 1) assert.ok(Math.abs(a) > 84 && Math.abs(c) > 84, 'it wraps out of sight'); }
});

test('wind: the Wind blows the cloud from the sea over beach, fields and town towards the mountains; twice', () => {
  const b = open(3), town = b.find('Strip town'), wind = b.find('Wind body'), hills = b.find('Mountains');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let t = 0, elapsed = 0; const to = time => { const end = WIND_TIME(time); while (elapsed < end) { const dt = Math.min(1/60, end - elapsed); b.scene.watch.update(dt); b.scene.update(dt); elapsed += dt; } t = time; }, seen = new Set();
    to(.1); assert.ok(wind.position.z < -10 && !hills.visible, 'before the Wind comes'); const start = town.position.x;
    to(WS.travel[0]); assert.ok(Math.abs(wind.position.z) < .01 && Math.abs(town.position.x - start) < 1e-6, 'the cloud waits');
    while (t < WS.travel[1]) { to(t + .1); seen.add(['beach', 'fields', 'town', 'windmills'].find(kind => Math.abs(b.find(`Strip ${kind}`).position.x) <= WIDTH / 2)); }
    for (const kind of ['beach', 'fields', 'town', 'windmills']) assert.ok(seen.has(kind), `over the ${kind}`);
    to(WS.settle + .2); assert.ok(hills.visible && hills.position.y === 0); assert.equal(stripBelow(WL.end), 'windmills'); assert.ok(town.position.y === LAND);
    b.scene.reset(); const x = town.position.x; b.run(1); assert.ok(town.position.x < x - 1, 'it drifts on'); b.scene.reset();
  }
  b.loader.unload();
});

test('wind: the race, the leaf and the whale take turns', () => {
  const b = open(3), plip = b.target('plip'), body = b.find('Plip'); assert.ok(plip.cinematic(), 'Play is ready immediately'); b.run(WS.settle + 1);
  assert.ok(!b.find('Leaf sail').visible && !b.find('Leaf parachute').visible && !b.find('Cloud whale').visible);
  for (const name of [...WIND_TRICKS.order, 'race']) {
    const I = WIND_TRICKS[name]; assert.equal(plip.cinematic(), WIND_CINEMATICS[name]); plip.onTap({}); b.run(4);
    if (name === 'race') { const town = b.find('Strip town'), x = town.position.x; b.run(.1); const step = Math.abs(town.position.x - x); assert.ok(b.find('Leaf sail').visible && (step > 1.2), `fast: ${step}`); b.run(I.end - 4.1); }
    if (name === 'leaf') { assert.ok(b.find('Leaf parachute').visible && body.position.y > 2.8); b.run(I.end - 4); }
    if (name === 'whale') { assert.ok(b.find('Cloud whale').visible); b.run(I.end - 4); }
    b.run(.5); assert.ok(Math.hypot(body.position.x, body.position.z) < 1e-6 && Math.abs(body.position.y - CLOUD.floor) < .02, `${name}: home again`); assert.ok(!b.find('Leaf sail').visible && !b.find('Leaf parachute').visible && !b.find('Cloud whale').visible);
  }
  b.loader.unload();
});

test('wind: with reduced motion the scene opens with the mountains ahead', () => {
  const scene = FACTORIES[3].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.ok(scene.scene.getObjectByName('Mountains').visible && scene.scene.getObjectByName('Cloud floor').visible);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`rain: the cameras clear the cloud and the puddle, and the animals keep off the ring (scale ${scale})`, () => {
  for (const plan of [RAIN_INTRO, ...Object.values(RAIN_CINEMATICS)]) assertCameraClear(plan, rainGround, 30, scale, RAIN_POSE);
  for (const [name, [x, z]] of Object.entries({ ...RAIN_PLACES, rumble: [RUMBLE[0], RUMBLE[2]] })) assert.ok(Math.hypot(x, z) > 7.9 + 2.3, name);
  assert.ok(SWALLOWS.radius > 7.9 + 4);
});

test('rain: a dark cloud, a jump, a splash in the meadow and a rainbow opposite the Sun; twice', () => {
  const b = open(4), world = b.find('Mountain meadow'), cloud = b.find('Rain cloud'), plip = b.find('Plip'), bow = b.find('Big rainbow').children[0], sun = b.find('Sun'), friends = b.find('Puddle friends').getObjectByName('Little drops');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let t = 0, elapsed = 0; const to = time => { const end = RAIN_TIME(time); while (elapsed < end) { const dt = Math.min(1/60, end - elapsed); b.scene.watch.update(dt); b.scene.update(dt); elapsed += dt; } t = time; };
    to(1.5); assert.ok(world.position.y === -NL.depth && cloud.position.y === 0 && !bow.visible && !friends.visible && !b.find('Lightning').visible, 'on the cloud'); assert.ok(sun.position.y < 0);
    to(NS.flash + .3); assert.ok(b.find('Lightning').visible, 'a flash');
    to(NS.jump[1]); assert.ok(plip.position.y > 1.2, 'Plip is over the cloud before it leaves');
    to(NS.fall[0] + .7); assert.ok(cloud.position.z < -7, 'the cloud goes back first'); assert.ok(b.find('Rain').visible);
    to(NS.fall[1] + .2); assert.ok(world.position.y === 0 && cloud.position.y === NL.away[1] && plip.position.y < .2, 'down in the puddle');
    to(NS.settle + .2); assert.ok(bow.visible && friends.visible && Math.abs(sun.position.y - NL.sunHeight) < .01); assert.ok(sun.position.z * b.find('Big rainbow').position.z < 0, 'a rainbow stands opposite the Sun');
    b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('rain: the cloud never passes through Plip or Plop', () => {
  const b = open(4), cloud = b.find('Rain cloud'), drops = ['Plip', 'Plop'].map(b.find);
  for (let frame = 0; frame < NS.settle * 60; frame++) { b.scene.update(1 / 60); for (const { position: p, name } of drops) if (Math.hypot(p.x - cloud.position.x, p.z - cloud.position.z) < CLOUD.radius + .6) assert.ok(cloud.position.y < p.y + .02 || cloud.position.y > p.y + 6, `${name} at ${(frame / 60).toFixed(2)} s: cloud ${cloud.position.y.toFixed(2)}, drop ${p.y.toFixed(2)}`); }
  b.loader.unload();
});

test('rain: a flash is soft: it rises once and fades slowly', () => {
  let last = 0, peaks = 0, rising = false; for (let s = 0; s < 2; s += 1 / 60) { const v = flashAt(s); assert.ok(Math.abs(v - last) < .2); if (v > last + 1e-9) rising = true; else if (rising && v < last) { peaks++; rising = false; } last = v; }
  assert.equal(peaks, 1); assert.equal(flashAt(3), 0); const [one, two] = RAIN_TRICKS.thunder.flashes; assert.ok(two - one > 2, 'far apart');
  RAIN_TRICKS.thunder.flashes.forEach((at, i) => assert.ok(RAIN_TRICKS.thunder.claps[i] > at + .5, 'the light comes before the sound'));
});

test('rain: the splash, the rainbow slide and the thunder game take turns', () => {
  const b = open(4), plip = b.target('plip'), body = b.find('Plip'), slide = b.find('Rainbow slide').children[0]; assert.ok(plip.cinematic(), 'Play is ready immediately'); b.run(NS.settle + 1.5);
  for (const name of [...RAIN_TRICKS.order, 'splash']) {
    const I = RAIN_TRICKS[name]; assert.equal(plip.cinematic(), RAIN_CINEMATICS[name]); plip.onTap({}); let high = 0, right = 0, flashes = 0, lit = false;
    for (let f = 0; f < I.end * 60 + 30; f++) { b.scene.update(1 / 60); high = Math.max(high, body.position.y); right = Math.max(right, body.position.x); const on = b.find('Lightning').visible; if (on && !lit) flashes++; lit = on; if (name === 'slide' && f === 240) assert.ok(slide.visible); }
    if (name === 'splash') assert.ok(high > 3); if (name === 'slide') assert.ok(high > 3.3 && right > 3.4, `${high} ${right}`); assert.equal(flashes, name === 'thunder' ? 2 : 0);
    assert.ok(Math.hypot(body.position.x, body.position.z) < 1e-6 && body.position.y < .1 && !slide.visible, `${name}: home again`);
  }
  b.loader.unload();
});

test('rain: with reduced motion the scene opens on the meadow with the rainbow', () => {
  const scene = FACTORIES[4].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.equal(scene.scene.getObjectByName('Mountain meadow').position.y, 0); assert.ok(scene.scene.getObjectByName('Big rainbow').children[0].visible);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`roots: the cameras clear the ground water and stay inside the hollow, and the animals keep off the ring (scale ${scale})`, () => {
  for (const plan of [ROOTS_INTRO, ...Object.values(ROOTS_CINEMATICS)]) assertCameraClear(plan, rootsGround, WALL - 6, scale, ROOTS_POSE);
  for (const [name, [x, z]] of Object.entries(SOIL_PLACES)) assert.ok(Math.hypot(x, z) > 7.9 + 2.3, name);
});

test('roots: Plip lands on a leaf, soaks into the forest floor, and the tree and the acorn drink; twice', () => {
  const b = open(5), world = b.find('Soil and forest'), forest = b.find('Forest'), plip = b.find('Plip'), water = b.find('Plip water').material, beads = b.find('Climbing water'), shoot = b.find('Shoot'), friends = b.find('Little drops');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let t = 0, elapsed = 0; const to = time => { const end = ROOTS_TIME(time); while (elapsed < end) { const dt = Math.min(1/60, end - elapsed); b.scene.watch.update(dt); b.scene.update(dt); elapsed += dt; } t = time; };
    to(TS.drop[1] + .3); assert.ok(plip.position.y > 1.2 && plip.position.x > 1.8 && forest.visible && world.position.y === -DEPTH, 'on the leaf');
    to(TS.hop[1] + .1); assert.ok(plip.position.y < .2 && Math.abs(plip.position.x) < 1e-6, 'on the ground');
    to(4.6); assert.ok(water.opacity < .65 && world.position.y > -DEPTH && !friends.visible, 'soaking in');
    to(TS.sink[1] + .1); assert.ok(world.position.y === 0 && !forest.visible && !beads.visible); const small = shoot.scale.x;
    to(TS.drink[0] + 1.2); assert.ok(beads.visible, 'the roots drink'); to(TS.sprout[1] + .1); assert.ok(shoot.scale.x > small * 2, 'the acorn sprouts');
    to(TS.settle + .2); assert.ok(friends.visible && !beads.visible && water.opacity > .9 && plip.position.y < .1); b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('roots: the walls and the floor are seen from inside, the ceiling from below', () => {
  const b = open(5), normalOf = (name, keep) => { const { geometry } = b.find(name), at = geometry.attributes.position, [p, q, r] = [0, 1, 2].map(() => new THREE.Vector3()); let count = 0; for (let i = 0; i < at.count; i += 3) { [p, q, r].forEach((v, k) => v.fromBufferAttribute(at, i + k)); const middle = p.clone().add(q).add(r).divideScalar(3), n = q.sub(p).cross(r.sub(p)); if (n.length() < 1e-6) continue; assert.ok(keep(n, middle), `${name} triangle ${i / 3}`); count++; } assert.ok(count > 30); };
  normalOf('Soil layers', (n, m) => n.x * m.x + n.z * m.z < 0); normalOf('Hollow floor', n => n.y > 0); normalOf('Hollow ceiling', n => n.y < 0); normalOf('Forest floor', n => n.y > 0); b.loader.unload();
});

test('roots: the sip, the soaking and the glow take turns', () => {
  const b = open(5), plip = b.target('plip'), body = b.find('Plip'); assert.ok(plip.cinematic(), 'Play is ready immediately'); b.run(TS.settle + 1);
  for (const name of [...ROOTS_TRICKS.order, 'sip']) {
    const I = ROOTS_TRICKS[name]; assert.equal(plip.cinematic(), ROOTS_CINEMATICS[name]); plip.onTap({}); b.run(3.9 + (name === 'soak' ? .7 : 0));
    if (name === 'sip') assert.ok(!body.visible && b.find('Lump').visible && b.find('Sip root').visible, 'inside the root'); if (name === 'soak') assert.ok(body.position.y < -2.3, 'under the ground'); if (name === 'glow') assert.ok(b.find('Glow stars').visible && b.find('Plip water').material.emissive.r > .05);
    b.run(I.end - 3.4); assert.ok(body.visible && Math.hypot(body.position.x, body.position.z) < 1e-6 && Math.abs(body.position.y - .03) < .02 && Math.abs(body.scale.x - 1) < 1e-6, `${name}: home again`); for (const hidden of ['Lump', 'Sip root', 'Moving bump', 'Glow stars']) assert.ok(!b.find(hidden).visible, `${name}: ${hidden}`);
  }
  b.loader.unload();
});

test('roots: with reduced motion the scene opens in the hollow', () => {
  const scene = FACTORIES[5].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.equal(scene.scene.getObjectByName('Soil and forest').position.y, 0); assert.ok(!scene.scene.getObjectByName('Forest').visible);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`river: the cameras clear the pool, and the animals keep off the ring (scale ${scale})`, () => {
  for (const plan of [RIVER_INTRO, ...Object.values(RIVER_CINEMATICS)]) assertCameraClear(plan, riverGround, 30, scale, RIVER_POSE);
  for (const [name, [x, z]] of Object.entries(RIVER_PLACES)) assert.ok(Math.hypot(x, z) > 7.9 + 2.3, name);
  assert.ok(DRAGONFLIES.radius > 7.9 + 4);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`river: the camera that travels down the valley stays above the land (scale ${scale})`, () => {
  const orbit = createSceneOrbit(RIVER_POSE), intro = createStoryIntro(RIVER_INTRO); orbit.setDistanceScale(scale); intro.play();
  for (let frame = 0; frame < VS.settle * 60; frame++) {
    const { position } = intro.apply(orbit.pose(), scale), [x, y, z] = courseAt(frame / 60).map((v, i) => v + position[i]), land = z < EDGE ? valleyAt(x - riverX(z), z) : lowAt(x, z);
    assert.ok(y > land + .9, `${(frame / 60).toFixed(2)} s: camera ${y.toFixed(1)}, land ${land.toFixed(1)}`); if (z < EDGE) assert.ok(Math.abs(x - riverX(z)) < 7.2, `${(frame / 60).toFixed(2)} s: between the trees`); intro.update(1 / 60);
  }
});

test('river: from the spring down the river and over the waterfall into the pool; twice', () => {
  assert.equal(courseAt(0)[2], SPRING); assert.deepEqual(courseAt(VS.settle).map(v => Math.abs(v)), [0, 0, 0]);
  let last = courseAt(0); for (let t = 0; t < VS.settle; t += 1 / 60) { const at = courseAt(t); assert.ok(at[2] >= last[2] - 1e-9 && at[1] <= last[1] + 1e-9, 'always down'); assert.ok(Math.hypot(...at.map((v, i) => v - last[i])) < .5, `no jump at ${t.toFixed(2)}`); last = at; }
  const b = open(6), world = b.find('River valley'), plip = b.find('Plip'), friends = b.find('Little drops');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let t = 0, elapsed = 0; const to = time => { const end = RIVER_TIME(time); while (elapsed < end) { const dt = Math.min(1/60, end - elapsed); b.scene.watch.update(dt); b.scene.update(dt); elapsed += dt; } t = time; };
    to(.3); assert.ok(plip.position.y < -2 && !friends.visible, 'still in the spring'); to(VS.rise[1] + .1); assert.ok(plip.position.y > -.1);
    to(VS.teeter[0] + .4); assert.ok(Math.abs(world.position.y + TOP) < .1, 'at the edge'); to(VS.settle + .2); assert.ok(world.position.length() < 1e-9 && friends.visible && plip.position.y > -.1);
    b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('river: land and water face up, the cliff and the waterfall face the pool', () => {
  const b = open(6), check = (name, keep) => { const { geometry: g } = b.find(name), at = g.attributes.position, n = g.index ? g.index.count : at.count, [p, q, r] = [0, 1, 2].map(() => new THREE.Vector3()); for (let i = 0; i < n; i += 3) { [p, q, r].forEach((v, k) => v.fromBufferAttribute(at, g.index ? g.index.getX(i + k) : i + k)); const face = q.sub(p).cross(r.sub(p)); if (face.length() > 1e-5) assert.ok(keep(face.normalize()), `${name} triangle ${i / 3}`); } };
  for (const name of ['High valley', 'Low ground', 'River', 'Pool', 'Leaving river']) check(name, n => n.y > 0); check('Cliff', n => n.z > 0); check('Falling water', n => n.z > 0 || n.y > 0); b.loader.unload();
});

test('river: the boat, the fountain and the leaps take turns', () => {
  const b = open(6), plip = b.target('plip'), body = b.find('Plip'); assert.ok(plip.cinematic(), 'Play is ready immediately'); b.run(VS.settle + 1);
  for (const name of [...RIVER_TRICKS.order, 'boat']) {
    const I = RIVER_TRICKS[name]; assert.equal(plip.cinematic(), RIVER_CINEMATICS[name]); plip.onTap({}); let high = 0, low = 0, boat = false, jet = false;
    for (let f = 0; f < I.end * 60 + 30; f++) { b.scene.update(1 / 60); high = Math.max(high, body.position.y); low = Math.min(low, body.position.y); boat ||= b.find('Leaf boat').visible; jet ||= b.find('Fountain').visible; }
    assert.equal(boat, name === 'boat'); assert.equal(jet, name === 'fountain'); if (name === 'fountain') assert.ok(high > 4.4); if (name === 'leaps') assert.ok(high > 2.5 && low < -2.1, `${high} ${low}`);
    assert.ok(Math.hypot(body.position.x, body.position.z) < 1e-6 && Math.abs(body.position.y) < .1 && !b.find('Leaf boat').visible && !b.find('Fountain').visible, `${name}: home again`);
  }
  b.loader.unload();
});

test('river: with reduced motion the scene opens in the pool below the waterfall', () => {
  const scene = FACTORIES[6].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.ok(scene.scene.getObjectByName('River valley').position.length() < 1e-9);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`village: the cameras clear the pond and the rice, also on the way down the canal (scale ${scale})`, () => {
  for (const plan of [VILLAGE_INTRO, ...Object.values(VILLAGE_CINEMATICS)]) assertCameraClear(plan, villageGround, 30, scale, VILLAGE_POSE);
  for (const [name, [x, z]] of Object.entries(VILLAGE_PLACES)) assert.ok(Math.hypot(x, z) > 7.9 + 2.3 && !riceMayGrow(x, z), name);
  const orbit = createSceneOrbit(VILLAGE_POSE), intro = createStoryIntro(VILLAGE_INTRO), b = open(7), land = b.find('Village land'); orbit.setDistanceScale(scale); intro.play();
  for (let frame = 0; frame < GS.settle * 60; frame++) { b.scene.update(1 / 60); intro.update(1 / 60); const [x, , z] = intro.apply(orbit.pose(), scale).position; for (const [name, [px, pz]] of Object.entries(VILLAGE_PLACES)) assert.ok(Math.hypot(px + land.position.x - x, pz - z) > 3, `${name} at ${(frame / 60).toFixed(2)} s`); }
  b.loader.unload();
});

test('village: the canal brings water, the rice turns green and the wheel turns; twice', () => {
  const b = open(7), land = b.find('Village land'), rice = b.find('Rice'), skin = b.find('Rice plants').material.color, wheel = b.find('Turning wheel'), friends = b.find('Little drops');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let t = 0, elapsed = 0; const to = time => { const end = VILLAGE_TIME(time); while (elapsed < end) { const dt = Math.min(1/60, end - elapsed); b.scene.watch.update(dt); b.scene.update(dt); elapsed += dt; } t = time; };
    to(.1); assert.ok(Math.abs(land.position.x - GL.way) < .1 && !friends.visible); to(GS.drift[1] + .1); assert.equal(land.position.x, 0); assert.ok(skin.r > skin.g && rice.scale.y === .5, 'dry'); const still = wheel.rotation.z; to(t + .5); assert.equal(wheel.rotation.z, still, 'no water, no turning');
    to(GS.wet[1] + .2); assert.ok(skin.g > skin.r && rice.scale.y === 1, 'green'); const angle = wheel.rotation.z; to(t + 1); assert.ok(Math.abs(wheel.rotation.z - angle) > .5, 'it turns'); to(GS.settle + .2); assert.ok(friends.visible); b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('village: the bucket, the flowers and the bubble take turns', () => {
  const b = open(7), plip = b.target('plip'), body = b.find('Plip'), petals = b.find('Pond flowers'); assert.ok(plip.cinematic(), 'Play is ready immediately'); b.run(GS.settle + 1); const bud = instance(petals, 0).s.x;
  for (const name of [...VILLAGE_TRICKS.order, 'bucket']) {
    const I = VILLAGE_TRICKS[name]; assert.equal(plip.cinematic(), VILLAGE_CINEMATICS[name]); plip.onTap({}); b.run(4.5);
    if (name === 'bucket') { const { x, y, z } = b.find('Bucket').position; assert.ok(b.find('Bucket').visible && body.position.y > 3 && Math.hypot(body.position.x - x, body.position.z - z) < .05 && body.position.y - y < .5, 'in the bucket'); } if (name === 'bloom') assert.ok(!body.visible && instance(petals, 0).s.x > bud * 3, 'in flower'); if (name === 'bubble') assert.ok(b.find('Big bubble').visible && body.position.y > 2.4);
    b.run(I.end - 4); assert.ok(body.visible && Math.hypot(body.position.x, body.position.z) < 1e-6 && Math.abs(body.position.y) < .1 && Math.abs(body.scale.x - 1) < 1e-6, `${name}: home again`); for (const hidden of ['Bucket', 'Big bubble', 'Little bubbles']) assert.ok(!b.find(hidden).visible, `${name}: ${hidden}`); assert.ok(Math.abs(instance(petals, 0).s.x - bud) < 1e-6);
  }
  b.loader.unload();
});

test('village: with reduced motion the scene opens on green fields', () => {
  const scene = FACTORIES[7].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.equal(scene.scene.getObjectByName('Village land').position.x, 0); assert.equal(scene.scene.getObjectByName('Rice').scale.y, 1);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`waterworks: the cameras clear the basin, the tanks, the pipe and the tap (scale ${scale})`, () => {
  for (const plan of [WORKS_INTRO, ...Object.values(WORKS_CINEMATICS)]) assertCameraClear(plan, worksGround, 24, scale, WORKS_POSE);
  for (const [name, [x, z]] of Object.entries(BATH_PLACES)) assert.ok(Math.hypot(x, z) > 7.9 + 2.3, name);
  const orbit = createSceneOrbit(WORKS_POSE), intro = createStoryIntro(WORKS_INTRO); orbit.setDistanceScale(scale); intro.play();
  for (let frame = 0; frame < KS.settle * 60; frame++) {
    const { position } = intro.apply(orbit.pose(), scale), [x, y, z] = worksCourse(frame / 60).map((v, i) => v + position[i]), when = `${(frame / 60).toFixed(2)} s: ${[x, y, z].map(v => v.toFixed(1))}`; intro.update(1 / 60);
    if (z < STATIONS.channel + .4) assert.ok(y > 5.3, `over the tanks, ${when}`); else if (z < STATIONS.pipe) assert.ok(y > .9 && Math.abs(x) < 4.1, `over the channel, ${when}`); else if (z < ROOM_WALL) assert.ok(Math.hypot(x, y - 2.4) < 3.6 || Math.hypot(x, y - 2.4) > 4, `clear of the pipe wall, ${when}`); else { assert.ok(y > 1.9, `over the shelf, ${when}`); if (z < 1.3) assert.ok(Math.abs(x) > 1.6, `beside the tap, ${when}`); }
  }
});

test('waterworks: muddy Plip gets clean in the filter and comes out of the tap; twice', () => {
  let last = worksCourse(0); assert.deepEqual(last, [0, HIGH, STATIONS.start]); for (let t = 0; t < KS.settle; t += 1 / 60) { const at = worksCourse(t); assert.ok(Math.hypot(...at.map((v, i) => v - last[i])) < .5, `no jump at ${t.toFixed(2)}`); last = at; } assert.ok(Math.hypot(...last) < 1e-9);
  const b = open(8), plip = b.find('Plip'), plop = b.find('Plop'), skin = b.find('Plip water').material.color, world = b.find('Waterworks and bathroom'), stream = b.find('Tap stream');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let t = 0, elapsed = 0; const to = time => { const end = WORKS_TIME(time); while (elapsed < end) { const dt = Math.min(1/60, end - elapsed); b.scene.watch.update(dt); b.scene.update(dt); elapsed += dt; } t = time; };
    to(.5); assert.ok(skin.b < .4 && !stream.visible, 'brown'); to(KS.sink[1] + .1); assert.ok(skin.r === 1 && skin.b === 1, 'clean'); to(KS.climb[0] + .3); assert.ok(!plip.visible && !plop.visible, 'in the pipes');
    to(KS.fall[0]); assert.ok(plip.visible && stream.visible && Math.abs(world.position.y + SPOUT) < .05, 'out of the tap'); to(KS.settle + .2); assert.ok(world.position.length() < 1e-9 && plop.visible && !stream.visible); assert.ok(Math.abs(plop.position.y) < .1); b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('waterworks: the stream, the foam and the whirl take turns', () => {
  const b = open(8), plip = b.target('plip'), body = b.find('Plip'); assert.ok(plip.cinematic(), 'Play is ready immediately'); b.run(KS.settle + 1);
  for (const name of [...WORKS_TRICKS.order, 'stream']) {
    const I = WORKS_TRICKS[name]; assert.equal(plip.cinematic(), WORKS_CINEMATICS[name]); plip.onTap({}); b.run(4.4);
    if (name === 'stream') assert.ok(b.find('Tap stream').visible && body.position.y > 4); if (name === 'foam') assert.ok(b.find('Foam').visible); if (name === 'whirl') assert.ok(!body.visible, 'down the drain');
    b.run(I.end - 3.9); assert.ok(body.visible && Math.hypot(body.position.x, body.position.z) < 1e-6 && Math.abs(body.position.y) < .1 && Math.abs(body.scale.x - 1) < 1e-6, `${name}: home again`); for (const hidden of ['Tap stream', 'Foam', 'Whirl']) assert.ok(!b.find(hidden).visible, `${name}: ${hidden}`);
  }
  b.loader.unload();
});

test('waterworks: with reduced motion the scene opens in the washbasin', () => {
  const scene = FACTORIES[8].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.ok(scene.scene.getObjectByName('Waterworks and bathroom').position.length() < 1e-9 && scene.scene.getObjectByName('Plip').visible);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`home: the cameras clear the sink, the pipe, the hall, the river and the sea (scale ${scale})`, () => {
  for (const plan of [HOME_INTRO, ...Object.values(HOME_CINEMATICS)]) assertCameraClear(plan, plan === HOME_INTRO ? () => .45 : homeGround, 24, scale, HOME_POSE);
  for (const [name, [x, z]] of Object.entries({ ...EVENING_PLACES, ...HOME_LAYOUT.life })) assert.ok(Math.hypot(x, z) > 7.9 + 2.3 || homeGround(x, z) < 1.1, name);
  const orbit = createSceneOrbit(HOME_POSE), intro = createStoryIntro(HOME_INTRO); orbit.setDistanceScale(scale); intro.play();
  for (let frame = 0; frame < ES.settle * 60; frame++) {
    const t = frame / 60, at = homeCourse(t), { position } = intro.apply(orbit.pose(), scale), [x, y, z] = at.map((v, i) => v + position[i]), when = `${t.toFixed(2)} s: ${[x, y, z].map(v => v.toFixed(1))}`; intro.update(1 / 60);
    if (t < ES.fall[0]) assert.ok(y > HOME[1] + 1.6, `over the sink, ${when}`); else if (t < ES.ride[0]) assert.ok(z > HOME[2] + CUT + .4, `in front of the cut, ${when}`);
    else if (z > GATE - 1) { assert.ok(y > 3.1 && y < 11.4 && Math.abs(x) < 4.4, `over the tank, ${when}`); if (z < GATE + 1) assert.ok(y < 7.4 && Math.abs(x) < 3.8, `through the gate, ${when}`); } else assert.ok(y > coastAt(x, z) + .8, `over the land, ${when}`);
  }
});

test('home: from the kitchen through the cleaners to the sea, and the shell finds its family; twice', () => {
  let last = homeCourse(0); assert.deepEqual(last, [...HOME]); for (let t = 0; t < ES.settle; t += 1 / 60) { const at = homeCourse(t); assert.ok(Math.hypot(...at.map((v, i) => v - last[i])) < .5, `no jump at ${t.toFixed(2)}`); last = at; } assert.ok(Math.hypot(...last) < 1e-9);
  const b = open(9), world = b.find('Evening world'), kitchen = b.find('Kitchen'), hall = b.find('Cleaning hall'), clip = b.find('Shell clip'), small = b.find('Little shell'), skin = b.find('Plip water').material.color, glass = b.find('Water in the glass');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let t = 0, elapsed = 0; const to = time => { const end = HOME_TIME(time); while (elapsed < end) { const dt = Math.min(1/60, end - elapsed); b.scene.watch.update(dt); b.scene.update(dt); elapsed += dt; } t = time; };
    to(.1); assert.ok(kitchen.visible && clip.visible && !small.visible); const full = glass.scale.y; to(ES.lower[1]); assert.ok(glass.scale.y < full * .2, 'the child drank it'); to(3.5); assert.ok(b.find('Kitchen stream').visible && b.find('Soap bubbles').visible);
    to(ES.fall[1] + .1); assert.ok(skin.b < .85, 'washing water'); to(ES.clean[1] + .1); assert.ok(skin.r === 1 && skin.b === 1 && hall.visible && !kitchen.visible, 'clean'); to(ES.settle + .2); assert.ok(world.position.length() < 1e-9 && !hall.visible && !clip.visible && small.visible, 'home'); b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('home: the little journey, the dolphin and the fireworks take turns', () => {
  const b = open(9), plip = b.target('plip'), body = b.find('Plip'); assert.ok(plip.cinematic(), 'Play is ready immediately'); b.run(ES.settle + 1);
  for (const name of [...HOME_TRICKS.order, 'cycle']) {
    const I = HOME_TRICKS[name]; assert.equal(plip.cinematic(), HOME_CINEMATICS[name]); plip.onTap({}); b.run(4.3);
    if (name === 'cycle') assert.ok(b.find('Little cloud').visible && body.position.y > 3); if (name === 'ride') assert.ok(b.find('Ride dolphin').visible && Math.hypot(body.position.x, body.position.z) > 2); if (name === 'fireworks') assert.ok(!body.visible && b.scene.scene.getObjectsByProperty('name', 'Water firework').some(burst => burst.visible));
    b.run(I.end - 3.8); assert.ok(body.visible && Math.hypot(body.position.x, body.position.z) < 1e-6 && Math.abs(body.position.y) < .7 && Math.abs(body.scale.x - 1) < 1e-6, `${name}: home again`); for (const hidden of ['Little cloud', 'Little rain', 'Ride dolphin', 'Water firework']) assert.ok(!b.find(hidden).visible, `${name}: ${hidden}`);
  }
  b.loader.unload();
});

test('home: with reduced motion the scene opens at the sea', () => {
  const scene = FACTORIES[9].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); const find = name => scene.scene.getObjectByName(name); assert.ok(find('Evening world').position.length() < 1e-9 && !find('Kitchen').visible && find('Little shell').visible && find('Plip').visible);
});

test('Water sea and rising Watch integration', () => {
  for (const index of [0, 1]) {
    const b = open(index), film = b.scene.watch, plip = b.target('plip');
    assert.equal(b.scene.intro, undefined);
    assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(plip.cinematic(), 'Play is ready');
    film.start(); assert.equal(plip.cinematic(), null);
    b.scene.update(0); film.update(1); b.scene.update(1);
    b.scene.reset(); assert.equal(film.playing, false); assert.ok(plip.cinematic(), 'Play returns');
    b.loader.unload();
  }
});

test('Water cloud and wind Watch integration', () => {
  for (const index of [2, 3]) {
    const b = open(index), film = b.scene.watch, plip = b.target('plip');
    assert.equal(b.scene.intro, undefined);
    assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(plip.cinematic(), 'Play is ready');
    film.start(); assert.equal(plip.cinematic(), null);
    b.scene.update(0); film.update(1); b.scene.update(1);
    b.scene.reset(); assert.equal(film.playing, false); assert.ok(plip.cinematic(), 'Play returns');
    b.loader.unload();
  }
});

test('Water rain and roots Watch integration', () => {
  for (const index of [4, 5]) {
    const b = open(index), film = b.scene.watch, plip = b.target('plip');
    assert.equal(b.scene.intro, undefined);
    assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(plip.cinematic(), 'Play is ready');
    film.start(); assert.equal(plip.cinematic(), null);
    b.scene.update(0); film.update(1); b.scene.update(1);
    b.scene.reset(); assert.equal(film.playing, false); assert.ok(plip.cinematic(), 'Play returns');
    b.loader.unload();
  }
});

test('Water river and village Watch integration', () => {
  for (const index of [6, 7]) {
    const b = open(index), film = b.scene.watch, plip = b.target('plip');
    assert.equal(b.scene.intro, undefined);
    assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(plip.cinematic(), 'Play is ready');
    film.start(); assert.equal(plip.cinematic(), null);
    b.scene.update(0); film.update(1); b.scene.update(1);
    b.scene.reset(); assert.equal(film.playing, false); assert.ok(plip.cinematic(), 'Play returns');
    b.loader.unload();
  }
});

test('Water waterworks and home Watch integration', () => {
  for (const index of [8, 9]) {
    const b = open(index), film = b.scene.watch, plip = b.target('plip');
    assert.equal(b.scene.intro, undefined);
    assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(plip.cinematic(), 'Play is ready');
    film.start(); assert.equal(plip.cinematic(), null);
    b.scene.update(0); film.update(1); b.scene.update(1);
    b.scene.reset(); assert.equal(film.playing, false); assert.ok(plip.cinematic(), 'Play returns');
    b.loader.unload();
  }
});
