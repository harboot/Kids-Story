import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/egg-to-butterfly/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { MUSIC } from '../stories/egg-to-butterfly/music.js';
import { FLIGHT_TIME } from '../stories/egg-to-butterfly/flight-watch.js';
import { CIRCLE_TIME } from '../stories/egg-to-butterfly/circle-watch.js';
import { CHRYSALIS_TIME } from '../stories/egg-to-butterfly/chrysalis-watch.js';
import { EMERGE_TIME } from '../stories/egg-to-butterfly/emerge-watch.js';
import { RAIN_TIME } from '../stories/egg-to-butterfly/rain-watch.js';
import { HANGING_TIME } from '../stories/egg-to-butterfly/hanging-watch.js';
import { FEAST_TIME } from '../stories/egg-to-butterfly/feast-watch.js';
import { GROWING_TIME } from '../stories/egg-to-butterfly/growing-watch.js';
import { EGG_TIME } from '../stories/egg-to-butterfly/egg-watch.js';
import { HATCH_TIME } from '../stories/egg-to-butterfly/hatch-watch.js';
import { EGG_INTRO, EGG_LAYOUT as L, EGG_POSE, EGG_STEPS as S, TINY, WONDERS, WONDER_CINEMATICS, eggGround } from '../stories/egg-to-butterfly/egg-scene.js';
import { BITTEN, HATCH_INTRO, HATCH_LAYOUT as HL, HATCH_POSE, HATCH_STEPS as HS, TRACK, WONDERS as HATCH_WONDERS, WONDER_CINEMATICS as HATCH_CINEMATICS, hatchGround } from '../stories/egg-to-butterfly/hatch-scene.js';
import { FEAST_INTRO, FEAST_LAYOUT as FL, FEAST_POSE, FEAST_STEPS as FS, ROUND, WONDERS as FEAST_WONDERS, WONDER_CINEMATICS as FEAST_CINEMATICS, feastGround } from '../stories/egg-to-butterfly/feast-scene.js';
import { GROWING_INTRO, GROWING_LAYOUT as GL, GROWING_POSE, GROWING_STEPS as GS, SIZE, WONDERS as GROWING_WONDERS, WONDER_CINEMATICS as GROWING_CINEMATICS, growingGround } from '../stories/egg-to-butterfly/growing-scene.js';
import { RAIN_INTRO, RAIN_LAYOUT as RL, RAIN_POSE, RAIN_STEPS as RS, WONDERS as RAIN_WONDERS, WONDER_CINEMATICS as RAIN_CINEMATICS, rainGround } from '../stories/egg-to-butterfly/rain-scene.js';
import { HANGING_INTRO, HANGING_LAYOUT as JL, HANGING_POSE, HANGING_STEPS as JS, PAD_X, UNDER, WONDERS as HANGING_WONDERS, WONDER_CINEMATICS as HANGING_CINEMATICS, orchardGround } from '../stories/egg-to-butterfly/hanging-scene.js';
import { CHRYSALIS_INTRO, CHRYSALIS_LAYOUT as CL, CHRYSALIS_POSE, CHRYSALIS_STEPS as CS, WONDERS as CHRYSALIS_WONDERS, WONDER_CINEMATICS as CHRYSALIS_CINEMATICS } from '../stories/egg-to-butterfly/chrysalis-scene.js';
import { COSTUMES, EMERGE_INTRO, EMERGE_LAYOUT as OL, EMERGE_POSE, EMERGE_STEPS as OS, WONDERS as EMERGE_WONDERS, WONDER_CINEMATICS as EMERGE_CINEMATICS } from '../stories/egg-to-butterfly/emerge-scene.js';
import { FLIGHT_INTRO, FLIGHT_LAYOUT as WL, FLIGHT_POSE, FLIGHT_STEPS as WS, WONDERS as FLIGHT_WONDERS, WONDER_CINEMATICS as FLIGHT_CINEMATICS, meadowGround } from '../stories/egg-to-butterfly/flight-scene.js';
import { CIRCLE_INTRO, CIRCLE_LAYOUT as KL, CIRCLE_POSE, CIRCLE_STEPS as KS, TINY as NEW_TINY, WONDERS as CIRCLE_WONDERS, WONDER_CINEMATICS as CIRCLE_CINEMATICS } from '../stories/egg-to-butterfly/circle-scene.js';
import { beakAt } from '../stories/egg-to-butterfly/bird.js';
import { LEAF } from '../stories/egg-to-butterfly/puddle.js';
import { VIEW_KEEP } from '../stories/egg-to-butterfly/overlook.js';
import { EGG } from '../stories/egg-to-butterfly/egg.js';
import { KEEP } from '../stories/egg-to-butterfly/picnic.js';
import { CLEAR, FLOWERS } from '../stories/egg-to-butterfly/garden.js';
import { MILKWEEDS, underAt } from '../stories/egg-to-butterfly/milkweed.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import { createStoryIntro } from '../core/story-intro.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkBandMusic, checkMergeSafety, checkScaleAndTempo } from './helpers/story-checks.mjs';

// "From Egg to Butterfly" (stories/egg-to-butterfly/SCENES.md). Mila's mother is a grown
// butterfly and larger than the egg, so she does not count for "the main character is the largest".
checkScaleAndTempo(story, { retap: true, main: 'mila', scenery: /^(mother|dew|ants|mushrooms|dandelion|bluebells|watering-can|picnic|ball|sprinkler|hummingbird|blossom|pond|vegetables|washing|kite|balloon|pumpkin|scarecrow|gnome|wheelbarrow|sunflowers|carrots|bird|boots|umbrella|nasturtiums|owl|squirrel|swing|chime|blossoms|nest|basket|lantern|web|dewleaf|apples|friends|otter|poppies|rabbit|windmill|garland|frog|duck)$/ });
checkMergeSafety(story);
for (const scale of [1, PORTRAIT_SCALE]) test(`egg: the cameras clear the garden (scale ${scale})`, () => {
  for (const plan of [EGG_INTRO, ...Object.values(WONDER_CINEMATICS)]) assertCameraClear(plan, eggGround, 30, scale, EGG_POSE);
  for (const plan of [HATCH_INTRO, ...Object.values(HATCH_CINEMATICS)]) assertCameraClear(plan, hatchGround, 30, scale, HATCH_POSE);
  for (const plan of [FEAST_INTRO, ...Object.values(FEAST_CINEMATICS)]) assertCameraClear(plan, feastGround, 30, scale, FEAST_POSE);
  for (const plan of [GROWING_INTRO, ...Object.values(GROWING_CINEMATICS)]) assertCameraClear(plan, growingGround, 30, scale, GROWING_POSE);
  for (const plan of [RAIN_INTRO, ...Object.values(RAIN_CINEMATICS)]) assertCameraClear(plan, rainGround, 30, scale, RAIN_POSE);
  for (const plan of [HANGING_INTRO, ...Object.values(HANGING_CINEMATICS)]) assertCameraClear(plan, orchardGround, 30, scale, HANGING_POSE);
  for (const plan of [CHRYSALIS_INTRO, ...Object.values(CHRYSALIS_CINEMATICS)]) assertCameraClear(plan, orchardGround, 30, scale, CHRYSALIS_POSE);
  for (const plan of [EMERGE_INTRO, ...Object.values(EMERGE_CINEMATICS)]) assertCameraClear(plan, orchardGround, 30, scale, EMERGE_POSE);
  for (const plan of [FLIGHT_INTRO, ...Object.values(FLIGHT_CINEMATICS)]) assertCameraClear(plan, meadowGround, 30, scale, FLIGHT_POSE);
  for (const plan of [CIRCLE_INTRO, ...Object.values(CIRCLE_CINEMATICS)]) assertCameraClear(plan, eggGround, 30, scale, CIRCLE_POSE);
});
test('every scene has its own music for several instruments', () => checkBandMusic(story, MUSIC, { beatsPerBar: 3 }));

const FACTORIES = story.load().sceneFactories;
function open(index = 0) {
  const { loader, scene } = buildScene(FACTORIES, index), find = name => scene.scene.getObjectByName(name);
  return { loader, scene, find, target: id => scene.tapTargets.find(entry => entry.id === id), run(seconds) { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); },
    at(name) { scene.scene.updateMatrixWorld(true); return find(name).getWorldPosition(new THREE.Vector3()); } };
}

test('a Learning story: Mila and Otto are in every scene, and the camera turns round her', () => {
  assert.equal(storyMetadata['egg-to-butterfly'].category, 'learning');
  FACTORIES.forEach((entry, index) => {
    if (story.scenes[index].kind === 'reading') return;
    const b = open(index), ids = b.scene.tapTargets.map(target => target.id);
    for (const id of ['mila', 'otto']) assert.ok(ids.includes(id), `${entry.id}: ${id}`);
    assert.equal(b.scene.humanView, undefined, 'a tap on Otto only plays his animation (user, 2026-12-24)');
    b.loader.unload();
  });
  assert.deepEqual(EGG_POSE.target, [...L.middle]); assert.deepEqual(HATCH_POSE.target, [...HL.middle]); assert.deepEqual(FEAST_POSE.target, [...FL.middle]); assert.deepEqual(GROWING_POSE.target, [...GL.middle]); assert.deepEqual(RAIN_POSE.target, [...RL.middle]); assert.deepEqual(HANGING_POSE.target, [...JL.middle]); assert.deepEqual(CHRYSALIS_POSE.target, [...CL.middle]); assert.deepEqual(EMERGE_POSE.target, [...OL.middle]); assert.deepEqual(FLIGHT_POSE.target, [...WL.middle]); assert.deepEqual(CIRCLE_POSE.target, [...KL.middle]);
});

for (const [index, pose, settle] of [[0, EGG_POSE, S.settle], [1, HATCH_POSE, HS.settle], [2, FEAST_POSE, FS.settle], [3, GROWING_POSE, GS.settle], [4, RAIN_POSE, RS.settle], [5, HANGING_POSE, JS.settle], [6, CHRYSALIS_POSE, CS.settle], [7, EMERGE_POSE, OS.settle], [8, FLIGHT_POSE, WS.settle], [9, CIRCLE_POSE, KS.settle]]) test(`scene ${index + 1}: the play camera keeps clear of everything tall, at every turn and tilt`, () => {
  for (const [x, z, , size] of FLOWERS) assert.ok(Math.hypot(x, z) - size * 1.1 > PORTRAIT_SCALE * 5.04 + .4, `flower at ${x}, ${z}`);
  for (const [x, z] of MILKWEEDS) assert.ok(Math.hypot(x, z) > CLEAR + 3);
  const b = open(index); b.run(settle + 1); b.scene.scene.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(), solid = [];
  b.scene.scene.traverse(node => { if (node.isMesh && node.material.visible !== false && !/Ray of sun|Sky dome|Sparkles|Drifting/.test(node.name)) { solid.push(node); node.material.side = THREE.DoubleSide; } });
  for (const scale of [1, PORTRAIT_SCALE]) for (const tilt of [-1, 0, 1]) for (let i = 0; i < 24; i++) {
    const orbit = createSceneOrbit(pose); orbit.setDistanceScale(scale); orbit.nudge(i / 24 * Math.PI * 2); orbit.drag(0, 100, tilt * 100, 100);
    const { position } = orbit.pose(), eye = new THREE.Vector3(...position);
    // The milkweed's stem passes behind the camera's ring or close by; nothing may touch the lens.
    for (let n = 0; n < 6; n++) { ray.set(eye, new THREE.Vector3(Math.sin(n), [0, .6, -.6][n % 3], Math.cos(n)).normalize()); ray.far = .35; const [hit] = ray.intersectObjects(solid, false); assert.ok(!hit, `${hit?.object.name || hit?.object.parent.name} is at the lens (scale ${scale}, tilt ${tilt}, turn ${i})`); }
  }
  b.loader.unload();
});

test('egg: the mother holds on under the leaf, lays one tiny egg and rests on a flower; twice', () => {
  const b = open(), tail = new THREE.Vector3();
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let t = 0; const to = time => { const next = EGG_TIME(time), delta = next - t; b.scene.watch.update(delta); b.scene.update(delta); t = next; };
    assert.equal(b.find('Mila the egg').visible, false);
    to(.1); assert.ok(b.at('Mother Monarch').length() > 12, 'she comes from far away');
    to(S.lay[0]); b.scene.scene.updateMatrixWorld(true);
    let tip = b.find('Mother Monarch'); tip.traverse(node => { if (node.name === 'Butterfly abdomen') tip = node; }); tip.getWorldPosition(tail);
    assert.ok(tail.distanceTo(new THREE.Vector3(...L.hang)) < .3, `her abdomen touches the leaf (${tail.toArray().map(n => n.toFixed(2))} and ${L.hang.map(n => n.toFixed(2))})`);
    to(S.lay[1] + .2); assert.ok(Math.abs(b.find('Mila the egg').scale.y - TINY) < .01, 'a tiny egg');
    to((S.peek[0] + S.peek[1]) / 2); assert.ok(b.find('Baby Mila').visible, 'somebody is inside');
    to(S.settle + .2); assert.equal(b.find('Mila the egg').scale.y, 1); assert.ok(!b.find('Baby Mila').visible);
    assert.ok(b.at('Mother Monarch').distanceTo(new THREE.Vector3(...L.perch)) < .1);
    b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('egg: the mother never flies through the leaf', () => {
  const b = open(), ray = new THREE.Raycaster(), leaf = b.find('Egg leaf').getObjectByName('Leaf blade'), p = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), down = new THREE.Vector3(0, -1, 0);
  const wings = []; b.find('Mother Monarch').traverse(node => { if (node.name === 'Butterfly wing') wings.push(node); });
  leaf.traverse(node => { if (node.isMesh) node.material.side = THREE.DoubleSide; });
  // Over the leaf or under it, a wing never changes sides except round the edge.
  const sides = new Map();
  for (let frame = 0; frame < S.settle * 60; frame++) {
    b.scene.update(1 / 60); b.scene.scene.updateMatrixWorld(true);
    for (const [i, wing] of wings.entries()) for (const [x, z] of [[1.6, .9], [1.2, .3], [.8, -.8]]) {
      p.set((i ? 1 : -1) * x, 0, z); wing.localToWorld(p);
      const key = `${i}/${x}`, inside = Math.abs(p.z) < 2.3 && Math.abs(p.x) < 3.5, hits = dir => { ray.set(p, dir); ray.far = 9; return ray.intersectObject(leaf, true).length > 0; };
      const side = !inside ? null : hits(up) ? 'under' : hits(down) ? 'over' : null, last = sides.get(key);
      assert.ok(!side || !last || side === last, `a wing goes through the leaf at ${(frame / 60).toFixed(2)} s`); sides.set(key, side);
    }
  }
  b.loader.unload();
});

test('egg: the mother never flies into the camera of the opening', () => {
  for (const scale of [1, PORTRAIT_SCALE]) {
    const b = open(), orbit = createSceneOrbit(EGG_POSE), intro = createStoryIntro(EGG_INTRO), mother = b.find('Mother Monarch'); orbit.setDistanceScale(scale); intro.play();
    for (let frame = 0; frame < S.settle * 60; frame++) {
      b.scene.update(1 / 60); intro.update(1 / 60);
      const near = mother.position.distanceTo(new THREE.Vector3(...intro.apply(orbit.pose(), scale).position));
      assert.ok(near > 2.1, `${near.toFixed(2)} from the camera at ${(frame / 60).toFixed(2)} s (scale ${scale})`);
    }
    b.loader.unload();
  }
});

test('egg: nothing jumps between frames, from the opening through the three wonders', () => {
  const b = open(), nodes = []; b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const mother = b.find('Mother Monarch'), mila = b.find('Mila the egg'), from = mother.position.clone(); let grown = mila.visible ? mila.scale.y : 0, turns = nodes.map(node => node.quaternion.clone());
  const watch = (seconds, label) => { for (let frame = 0; frame < seconds * 60; frame++) {
    b.scene.update(1 / 60); const when = `${label} ${(frame / 60).toFixed(2)} s`, step = mother.position.distanceTo(from), size = mila.visible ? mila.scale.y : 0;
    assert.ok(step < .16, `the mother moves ${step.toFixed(2)} at ${when}`); from.copy(mother.position); assert.ok(Math.abs(size - grown) < .03, `the egg jumps at ${when}`); grown = size;
    nodes.forEach((node, i) => { const turn = node.quaternion.angleTo(turns[i]); assert.ok(turn < .14, `${node.name} turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); });
  } };
  watch(S.settle + 2, 'opening');
  for (const name of WONDERS.order) { b.target('mila').onTap({}); watch(WONDERS[name].end + 1, name); }
  b.target('mother').onTap({}); watch(4, 'mother');
  b.loader.unload();
});

test('egg: the clear shell, the rainbow rings and the swinging bell take turns', () => {
  const b = open(), mila = b.target('mila');
  assert.ok(mila.cinematic(), 'Play is ready immediately');
  b.run(S.settle + 1);
  for (const name of [...WONDERS.order, WONDERS.order[0]]) {
    assert.equal(mila.cinematic(), WONDER_CINEMATICS[name]); mila.onTap({}); b.run(3);
    assert.equal(b.find('Baby Mila').visible, name === 'peek'); assert.equal(b.find('Rainbow ring').visible, name === 'rainbow'); assert.equal(b.find('Swirling petals').visible, name === 'bell');
    assert.equal(mila.cinematic(), null); mila.onTap({}); // a tap in the middle only rocks the egg
    b.run(WONDERS[name].end - 2);
    for (const hidden of ['Baby Mila', 'Rainbow ring', 'Swirling petals', 'Big dewdrop']) assert.equal(b.find(hidden).visible, false, hidden);
  }
  b.loader.unload();
});

test('egg: with reduced motion the scene opens on its settled pose', () => {
  const scene = FACTORIES[0].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60);
  assert.equal(scene.scene.getObjectByName('Mila the egg').scale.y, 1);
  assert.ok(scene.scene.getObjectByName('Mother Monarch').position.distanceTo(new THREE.Vector3(...L.perch)) < .1);
});

test('hatch: the things in the garden stand clear of the flowers', () => {
  for (const [x, z, near] of [...KEEP, ...VIEW_KEEP]) { for (const [fx, fz] of FLOWERS) assert.ok(Math.hypot(x - fx, z - fz) > near * .75, `${x}, ${z} and the flower at ${fx}, ${fz}`); assert.ok(Math.hypot(x, z) - near > CLEAR + .5 || near > 7); }
});

test('hatch: she nibbles a hole, looks out, eats her shell and creeps along the leaf; twice', () => {
  const b = open(1), left = () => b.find('Shell left').geometry.drawRange.count, p = new THREE.Vector3();
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let t = 0; const to = time => { const next = HATCH_TIME(time), delta = next - t; b.scene.watch.update(delta); b.scene.update(delta); t = next; }, whole = left();
    assert.equal(b.find('Mila').visible, false, 'the shell is closed');
    to(HS.peek[0] - .1); assert.ok(left() < whole);
    for (const part of [...b.find('Mila').children.filter(node => node.name === 'Mila part'), b.find('Mila head')]) { b.scene.scene.updateMatrixWorld(true); part.getWorldPosition(p); assert.ok(Math.hypot(p.x, p.z) < EGG.radius && p.y < HL.hang[1] - .3 && p.y > HL.hang[1] - EGG.height, `${part.name} is in the shell (${p.toArray().map(n => n.toFixed(2))})`); }
    to(HS.hello[0] + .3); assert.ok(b.at('Mila head').z > .75, 'she looks out');
    to(HS.creep[0]); assert.ok(left() < whole * .6, 'the shell tastes good');
    to(HS.settle + .5); const head = b.at('Mila head'); assert.ok(Math.hypot(head.x - HL.middle[0], head.y - HL.middle[1], head.z - HL.middle[2]) < 1, `she is in the middle of the picture (${head.toArray().map(n => n.toFixed(2))})`);
    b.run(1); b.scene.reset();
  }
  assert.ok(BITTEN.left < 1 && TRACK.length > 10);
  b.loader.unload();
});

test('hatch: she stays under the leaf, and nothing jumps between frames', () => {
  const b = open(1), nodes = [], mila = b.find('Mila'), p = new THREE.Vector3(); b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const parts = mila.children.filter(node => /^Mila (part|head)$/.test(node.name)); let last = parts.map(node => node.position.clone()), turns = nodes.map(node => node.quaternion.clone()), shown = mila.visible, was = nodes.map(() => false);
  const watch = (seconds, label) => { for (let frame = 0; frame < seconds * 60; frame++) {
    b.scene.update(1 / 60); const when = `${label} ${(frame / 60).toFixed(2)} s`;
    parts.forEach((node, i) => { const step = node.position.distanceTo(last[i]); assert.ok(!shown || step < .1, `${node.name} ${i} moves ${step.toFixed(2)} at ${when}`); last[i].copy(node.position); p.copy(node.position); if (mila.visible) assert.ok(p.y < underAt(p.x, p.z) - .1, `${node.name} ${i} is in the leaf at ${when}`); });
    nodes.forEach((node, i) => { const turn = node.quaternion.angleTo(turns[i]); let seen = true; for (let n = node; n; n = n.parent) if (!n.visible) seen = false; assert.ok(!seen || !was[i] || turn < .14, `${node.name} turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); was[i] = seen; });
    shown = mila.visible;
  } };
  watch(HS.settle + 2, 'opening');
  for (const name of HATCH_WONDERS.order) { b.target('mila').onTap({}); watch(HATCH_WONDERS[name].end + 1, name); }
  b.loader.unload();
});

test('hatch: the snack, the silk thread and the song take turns', () => {
  const b = open(1), mila = b.target('mila');
  assert.equal(mila.cinematic(), HATCH_CINEMATICS.snack, 'Play opens ready without an automatic film');
  b.scene.watch.start();
  assert.equal(mila.cinematic(), null, 'taps are locked during Watch');
  mila.onTap({});
  const half = b.scene.watch.duration / 2;
  b.scene.watch.update(half); b.scene.update(half);
  assert.equal(mila.cinematic(), null, 'taps stay locked as Watch advances');
  b.scene.watch.update(b.scene.watch.duration - half); b.scene.update(b.scene.watch.duration - half);
  assert.equal(mila.cinematic(), null, 'Watch remains locked until reset');
  b.scene.reset();
  assert.equal(mila.cinematic(), HATCH_CINEMATICS.snack, 'reset restores the first Play reaction');
  const home = b.at('Mila head').y;
  for (const name of [...HATCH_WONDERS.order, HATCH_WONDERS.order[0]]) {
    assert.equal(mila.cinematic(), HATCH_CINEMATICS[name]); mila.onTap({}); b.run(3);
    for (const [thing, when] of [['Snack', 'snack'], ['Silk thread', 'thread'], ['Notes', 'song']]) assert.equal(b.find(thing).visible, name === when, `${thing} in ${name}`);
    if (name === 'thread') assert.ok(b.find('Mila part').position.y < home - .9, 'she hangs far below the leaf');
    b.run(HATCH_WONDERS[name].end - 2);
    for (const hidden of ['Snack', 'Silk thread', 'Notes']) assert.equal(b.find(hidden).visible, false, hidden);
  }
  b.loader.unload();
});

test('hatch: with reduced motion she is already out of her shell', () => {
  const scene = FACTORIES[1].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.ok(scene.scene.getObjectByName('Mila').visible);
});

test('feast: she takes one bite, eats the leaf row by row and gets round; twice', () => {
  const b = open(2), left = () => b.find('Leaf left').geometry.drawRange.count;
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let t = 0; const to = time => { const end = FEAST_TIME(time); while (t < end) { const dt = Math.min(1/60, end - t); b.scene.watch.update(dt); b.scene.update(dt); t += dt; } };
    to(FS.first[0]); const whole = left(); to(FS.yum[0]); assert.ok(left() < whole && left() > whole * .95, 'one bite');
    const before = b.find('Mila part').scale.x;
    let last = left(); for (const time of [5.5, 7, 8.5, 9.5]) { to(time); assert.ok(left() < last, `she eats on at ${time} s`); last = left(); }
    assert.ok(last < whole * .76 && last > whole * .4, `${(last / whole).toFixed(2)} of the leaf is left`);
    to(FS.settle + .5); const head = b.at('Mila head'); assert.ok(Math.hypot(...head.toArray().map((n, i) => n - FL.middle[i])) < 1.1, `she is in the middle of the picture (${head.toArray().map(n => n.toFixed(2))})`);
    assert.ok(ROUND > 1.2 && b.find('Mila part').scale.x > before, 'she is round');
    b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('feast: her mouth is where the leaf disappears', () => {
  const b = open(2), p = new THREE.Vector3(); let t = 0; b.scene.watch.start(); b.scene.update(0);
  for (let time = FS.rows[0] + .3; time < FS.rows[1] - .2; time += .1) {
    const leaf = b.find('Leaf left'), before = leaf.geometry.drawRange.count; const end = FEAST_TIME(time); while (t < end) { const dt = Math.min(1/60, end - t); b.scene.watch.update(dt); b.scene.update(dt); t += dt; } b.scene.scene.updateMatrixWorld(true);
    const after = leaf.geometry.drawRange.count; if (after >= before || before === Infinity) continue;
    const at = leaf.geometry.attributes.position, middle = new THREE.Vector3(); for (let i = after; i < before; i++) middle.add(p.fromBufferAttribute(at, i)); middle.divideScalar(before - after); leaf.localToWorld(middle);
    const head = b.at('Mila head'); assert.ok(Math.hypot(head.x - middle.x, head.z - middle.z) < 1, `${Math.hypot(head.x - middle.x, head.z - middle.z).toFixed(2)} from her head at ${time.toFixed(1)} s`);
  }
  b.loader.unload();
});

for (const [scene, index, steps, wonders] of [['feast', 2, FS, FEAST_WONDERS], ['growing', 3, GS, GROWING_WONDERS], ['rain', 4, RS, RAIN_WONDERS], ['hanging', 5, JS, HANGING_WONDERS], ['chrysalis', 6, CS, CHRYSALIS_WONDERS], ['emerge', 7, OS, EMERGE_WONDERS], ['flight', 8, WS, FLIGHT_WONDERS], ['circle', 9, KS, CIRCLE_WONDERS]]) test(`${scene}: nothing jumps between frames, from the opening through the three wonders`, () => {
  const b = open(index), nodes = [], mila = b.find('Mila'), p = new THREE.Vector3(); b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const parts = mila.children.filter(node => /^Mila (part|head)$/.test(node.name)), place = node => { mila.updateWorldMatrix(true, true); return node.getWorldPosition(new THREE.Vector3()); };
  let last = parts.map(place), turns = nodes.map(node => node.quaternion.clone()), was = nodes.map(() => false), shown = false;
  const watch = (seconds, label) => { for (let frame = 0; frame < seconds * 60; frame++) {
    b.scene.update(1 / 60); const when = `${label} ${(frame / 60).toFixed(2)} s`;
    parts.forEach((node, i) => { p.copy(place(node)); const step = p.distanceTo(last[i]); assert.ok(!shown || step < .13, `${node.name} ${i} moves ${step.toFixed(2)} at ${when}`); last[i].copy(p); });
    nodes.forEach((node, i) => { const turn = node.quaternion.angleTo(turns[i]); let seen = true; for (let n = node; n; n = n.parent) if (!n.visible) seen = false; assert.ok(!seen || !was[i] || turn < .14, `${node.name} turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); was[i] = seen; }); shown = mila.visible;
  } };
  watch(steps.settle + 2, 'opening');
  for (const name of wonders.order) { b.target('mila').onTap({}); watch(wonders[name].end + 1, name); }
  b.loader.unload();
});

test('feast: eating again, floating and the heart take turns', () => {
  const b = open(2), mila = b.target('mila'), left = () => b.find('Leaf left').geometry.drawRange.count;
  assert.ok(mila.cinematic(), 'Play is ready immediately');
  b.run(FS.settle + 1); const eaten = left(), home = b.at('Mila head').y;
  for (const name of [...FEAST_WONDERS.order, FEAST_WONDERS.order[0]]) {
    assert.equal(mila.cinematic(), FEAST_CINEMATICS[name]); mila.onTap({}); b.run(1.6);
    if (name === 'type') assert.ok(left() > eaten * 1.3, 'the leaf has grown back');
    b.run(2); if (name === 'float') assert.ok(b.at('Mila head').y > home + 1, 'she floats');
    assert.equal(b.find('Heart leaf').visible, name === 'heart');
    b.run(FEAST_WONDERS[name].end - 2.6); assert.equal(left(), eaten); assert.equal(b.find('Heart leaf').visible, false); assert.ok(Math.abs(b.at('Mila head').y - home) < .2);
  }
  b.loader.unload();
});

test('feast: with reduced motion the leaf is already eaten', () => {
  const scene = FACTORIES[2].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true }), leaf = scene.scene.getObjectByName('Leaf left').geometry;
  scene.update(1 / 60); assert.ok(leaf.drawRange.count < leaf.attributes.position.count * .76);
});

test('growing: she gets out of her old skin, bigger than before; twice', () => {
  const b = open(3), eyes = () => b.find('Old skin').getObjectByName('Mila eyes');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let t = 0; const to = time => { const end = GROWING_TIME(time); while (t < end) { const dt = Math.min(1/60, end - t); b.scene.watch.update(dt); b.scene.update(dt); t += dt; } };
    assert.equal(b.find('Mila').visible, false); assert.ok(eyes().visible);
    to(GS.still[1] - .1); assert.ok(eyes().scale.y < .2, 'she sits still with closed eyes'); assert.equal(b.find('Mila').visible, false);
    to(GS.head[0]); assert.ok(b.find('Mila').visible);
    const out = b.at('Mila head').x; to(GS.out[1]); assert.ok(b.at('Mila head').x > out + 1.5, 'she wriggles out');
    to(GS.settle + .5); assert.equal(eyes().visible, false, 'the old skin is empty');
    const big = b.find('Mila').getObjectByName('Mila part').scale.x, small = b.find('Old skin').getObjectByName('Mila part').scale.x; assert.ok(big > SIZE * .9 && big > small * 1.3);
    const head = b.find('Mila').getObjectByName('Mila head').position; assert.ok(Math.hypot(...head.toArray().map((n, i) => n - GL.middle[i])) < 1.2, `she is in the middle of the picture (${head.toArray().map(n => n.toFixed(2))})`);
    b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('growing: the colours, the hat and the wheel take turns', () => {
  const b = open(3), mila = b.target('mila'), band = () => { const seen = new Set(); b.find('Mila').traverse(node => { if (node.isMesh && node.parent.name === 'Mila part') seen.add(node.material.color.getHex()); }); return seen.size; };
  assert.ok(mila.cinematic(), 'Play is ready immediately');
  b.run(GS.settle + 1); const plain = band();
  for (const name of [...GROWING_WONDERS.order, GROWING_WONDERS.order[0]]) {
    assert.equal(mila.cinematic(), GROWING_CINEMATICS[name]); mila.onTap({}); b.run(3);
    assert.equal(band() > plain + 5, name === 'colours'); assert.equal(b.find('Blossom hat').visible, name === 'hat');
    if (name === 'hat') assert.ok(b.at('Blossom hat').distanceTo(b.find('Mila').getObjectByName('Mila head').position) < .6, 'on her head');
    b.run(GROWING_WONDERS[name].end - 2); assert.equal(band(), plain); assert.equal(b.find('Blossom hat').visible, false);
  }
  b.loader.unload();
});

test('growing: with reduced motion she already has her new coat', () => {
  const scene = FACTORIES[3].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.ok(scene.scene.getObjectByName('Mila').visible && !scene.scene.getObjectByName('Old skin').getObjectByName('Mila eyes').visible);
});

test('rain: she hides under the leaf, the drop hits the beak and the bird leaves; twice', () => {
  const b = open(4), under = p => Math.hypot(p.x - LEAF.x, p.z - LEAF.z) < LEAF.radius - .3 && p.y < LEAF.y - .5, bird = b.find('Hungry bird'), bow = b.find('Rainbow');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let t = 0; const to = time => { const end = RAIN_TIME(time); while (t < end) { const dt = Math.min(1/60, end - t); b.scene.watch.update(dt); b.scene.update(dt); t += dt; } };
    to(.1); assert.ok(!under(b.at('Mila head')) && !bird.visible && !bow.visible);
    to((RS.shadow[0] + RS.shadow[1]) / 2); assert.ok(b.find('Bird shadow').visible, 'a shadow on the water');
    to(RS.search[0]); assert.ok(under(b.at('Mila head')), 'she is under the leaf before the bird looks'); assert.ok(bird.visible && b.at('Hungry bird').distanceTo(new THREE.Vector3(...RL.perch)) < .2);
    to(RS.drop - .03); assert.ok(b.at('Big raindrop').distanceTo(new THREE.Vector3(...beakAt(RL.perch))) < .8, 'the drop falls on the beak');
    let beak; bird.traverse(node => { if (node.name === 'Bird beak top') beak = node; }); b.scene.scene.updateMatrixWorld(true);
    assert.ok(beak.localToWorld(new THREE.Vector3(0, 0, .8)).distanceTo(new THREE.Vector3(...beakAt(RL.perch))) < .7, 'the beak is where the drop falls');
    to(RS.settle + .5); assert.ok(b.at('Hungry bird').distanceTo(new THREE.Vector3(...RL.pot)) < .1 && bow.visible, 'the bird is gone and the rainbow is out');
    const head = b.at('Mila head'); assert.ok(Math.hypot(...head.toArray().map((n, i) => n - RL.middle[i])) < 1.3, `she is in the middle of the picture (${head.toArray().map(n => n.toFixed(2))})`);
    b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('rain: the boat, the flower and the little rainbow take turns', () => {
  const b = open(4), mila = b.target('mila');
  assert.ok(mila.cinematic(), 'Play is ready immediately');
  b.run(RS.settle + 1); const home = b.at('Mila head');
  for (const name of [...RAIN_WONDERS.order, RAIN_WONDERS.order[0]]) {
    assert.equal(mila.cinematic(), RAIN_CINEMATICS[name]); mila.onTap({}); b.run(3.8);
    assert.equal(b.find('Petal collar').visible, name === 'flower'); assert.equal(b.find('Little rainbow').visible, name === 'slide');
    if (name === 'boat') assert.ok(b.at('Mila head').distanceTo(b.at('Paper boat')) < 2, 'she sits in the boat');
    if (name === 'slide') assert.ok(b.at('Mila head').y > home.y + .3, 'on top of the rainbow');
    b.run(RAIN_WONDERS[name].end - 2.8); assert.ok(b.at('Mila head').distanceTo(home) < .3, 'home again');
    for (const hidden of ['Petal collar', 'Little rainbow']) assert.equal(b.find(hidden).visible, false, hidden);
  }
  b.loader.unload();
});

test('rain: with reduced motion the bird is gone and the rainbow is out', () => {
  const scene = FACTORIES[4].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.ok(scene.scene.getObjectByName('Rainbow').visible && !scene.scene.getObjectByName('Bird shadow').visible);
});

test('hanging: she walks round the twig, spins her silk and hangs like a J; twice', () => {
  const b = open(5), tail = () => b.at('Mila part'), knot = () => b.find('Silk knot').scale.x;
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let t = 0; const to = time => { const end = HANGING_TIME(time); while (t < end) { const dt = Math.min(1/60, end - t); b.scene.watch.update(dt); b.scene.update(dt); t += dt; } };
    to(JS.look[0]); assert.ok(b.at('Mila head').y > 6.3, 'on top of the twig'); assert.ok(knot() < .01);
    to(JS.spin[0] + .2); const at = b.at('Mila head'); assert.ok(Math.hypot(at.x - PAD_X, at.y - UNDER) < .4, `she spins where the pad is (${at.toArray().map(n => n.toFixed(2))})`);
    to(JS.drop[0] - .05); assert.equal(knot(), 1); assert.ok(tail().distanceTo(new THREE.Vector3(...JL.pad)) < .2, `her last feet hold the pad (${tail().toArray().map(n => n.toFixed(2))})`); assert.ok(b.at('Mila head').y > 5.2);
    to(JS.settle + .5); assert.ok(tail().distanceTo(new THREE.Vector3(...JL.pad)) < .2, 'she never lets go of it');
    const parts = b.find('Mila').children.filter(node => node.name === 'Mila part').map(node => node.position), head = b.at('Mila head'), low = Math.min(...parts.map(p => p.y));
    assert.ok(low < UNDER - 2 && head.y > low + .15 && head.x < PAD_X - .7, `the hook of the J (${head.toArray().map(n => n.toFixed(2))}, lowest ${low.toFixed(2)})`);
    b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('hanging: the letters, the fireflies and the trapeze take turns', () => {
  const b = open(5), mila = b.target('mila'), lit = new THREE.Matrix4(), glow = () => { b.find('Fireflies').getMatrixAt(0, lit); return lit.elements[0] ** 2 + lit.elements[5] ** 2 > .02; };
  assert.ok(mila.cinematic(), 'Play is ready immediately');
  b.run(JS.settle + 1); const home = b.at('Mila head');
  for (const name of [...HANGING_WONDERS.order, HANGING_WONDERS.order[0]]) {
    assert.equal(mila.cinematic(), HANGING_CINEMATICS[name]); mila.onTap({}); b.run(4);
    assert.equal(glow(), name === 'fireflies'); if (name === 'trapeze') assert.ok(b.at('Mila head').y > 7.5, 'over the twig');
    b.run(HANGING_WONDERS[name].end - 3); assert.ok(b.at('Mila head').distanceTo(home) < .4, 'home again'); assert.equal(glow(), false);
  }
  b.loader.unload();
});

test('hanging: with reduced motion she already hangs from her silk', () => {
  const scene = FACTORIES[5].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.ok(scene.scene.getObjectByName('Silk pad').visible && scene.scene.getObjectByName('Mila head').position.y < 4.6);
});

test('chrysalis: her last skin slides off, golden dots appear, days go by and apples grow; twice', () => {
  const b = open(6), size = new THREE.Matrix4(), grown = name => { b.find(name).getMatrixAt(0, size); return Math.hypot(size.elements[0], size.elements[1], size.elements[2]); }, dot = () => b.find('Golden dot').scale.x;
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let t = 0, elapsed = 0; const to = time => { const end = CHRYSALIS_TIME(time); while (elapsed < end) { const dt = Math.min(1/60, end - elapsed); b.scene.watch.update(dt); b.scene.update(dt); elapsed += dt; } t = time; };
    to(.5); assert.ok(b.find('Last skin').visible && !b.find('Mila').visible && grown('Apple blossoms') > .2 && grown('Growing apples') < .01);
    to(CS.slide[1]); assert.ok(b.find('Mila').visible); assert.ok(b.find('Last skin').getObjectByName('Mila head').position.y > CL.hang[1] - .9, 'the skin is pushed up to the silk'); assert.ok(dot() < .01);
    to(CS.dots[1] + .1); assert.ok(dot() > .7 && !b.find('Last skin').visible);
    let nights = 0, dark = false; while (t < CS.days[1]) { to(t + 1 / 30); const moon = b.find('Moon'), up = moon.position.y > 40; if (up && !dark) nights++; dark = up; } assert.equal(nights, 3, 'three nights');
    to(CS.settle + .5); assert.ok(b.find('Butterfly inside').visible && grown('Growing apples') > .8 && grown('Apple blossoms') < .02);
    b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('chrysalis: waking up, the disco and the dream take turns', () => {
  const b = open(6), mila = b.target('mila'), eyes = () => b.find('Inside eyes').scale.y;
  assert.ok(mila.cinematic(), 'Play is ready immediately');
  b.run(CS.settle + 1);
  for (const name of [...CHRYSALIS_WONDERS.order, CHRYSALIS_WONDERS.order[0]]) {
    assert.equal(mila.cinematic(), CHRYSALIS_CINEMATICS[name]); mila.onTap({}); let open = 0; for (let i = 0; i < 30; i++) { b.run(.1); open = Math.max(open, eyes()); }
    assert.equal(open > .8, name === 'peek'); assert.equal(b.find('Dream butterfly').visible, name === 'dream'); assert.equal(Math.abs(b.find('Chrysalis body').rotation.y) > 1, name === 'disco');
    b.run(CHRYSALIS_WONDERS[name].end - 2); assert.ok(eyes() < .2); assert.equal(b.find('Dream butterfly').visible, false); assert.equal(b.find('Chrysalis body').rotation.y, 0);
  }
  b.loader.unload();
});

test('chrysalis: with reduced motion it is summer and she sleeps in her case', () => {
  const scene = FACTORIES[6].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.ok(scene.scene.getObjectByName('Mila').visible && !scene.scene.getObjectByName('Last skin').visible);
});

test('emerge: she climbs out of her case with crumpled wings, and they grow wide; twice', () => {
  const b = open(7), size = new THREE.Vector3(), wide = () => { const [layer] = b.find('Mila butterfly').getObjectByName('Butterfly wing').children; layer.geometry.computeBoundingBox(); layer.geometry.boundingBox.getSize(size); return size.x * size.z; };
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let t = 0, elapsed = 0; const to = time => { const end = EMERGE_TIME(time); while (elapsed < end) { const dt = Math.min(1/60, end - elapsed); b.scene.watch.update(dt); b.scene.update(dt); elapsed += dt; } t = time; };
    to(1); assert.ok(!b.find('Mila butterfly').visible && b.find('Butterfly inside').visible, 'she is still inside');
    to(OS.out[0] + .1); assert.ok(b.find('Mila butterfly').visible && !b.find('Butterfly inside').visible); assert.ok(b.find('Case door').rotation.y > .3, 'the door is open');
    to(OS.unfold[0]); const small = wide(), mist = b.scene.scene.fog.near; assert.ok(b.at('Mila butterfly').distanceTo(new THREE.Vector3(...OL.rest)) < .05);
    to(OS.settle + .5); assert.ok(wide() > small * 5, `${small.toFixed(2)} grows to ${wide().toFixed(2)}`); assert.ok(b.scene.scene.fog.near > mist + 15, 'the mist is gone');
    const head = b.at('Butterfly head'); assert.ok(Math.hypot(...head.toArray().map((n, i) => n - OL.middle[i])) < 1, `her face is in the middle (${head.toArray().map(n => n.toFixed(2))})`);
    const face = new THREE.Vector3(0, 0, 1).applyQuaternion(b.find('Butterfly head').getWorldQuaternion(new THREE.Quaternion())); assert.ok(face.z > .9, 'she looks at the child');
    b.run(1); b.scene.reset();
  }
  b.loader.unload();
});

test('emerge: the wings stay under the twig', () => {
  const b = open(7), p = new THREE.Vector3(); b.run(OS.unfold[0]);
  for (let i = 0; i < 90; i++) { b.run(.1); b.scene.scene.updateMatrixWorld(true); b.find('Mila butterfly').traverse(node => { if (node.name !== 'Butterfly wing') return; for (const child of node.children) { const at = child.geometry.attributes.position; for (let n = 0; n < at.count; n += 7) { p.fromBufferAttribute(at, n); child.localToWorld(p); assert.ok(p.y < 5.75 || Math.abs(p.z) > .3, `a wing touches the twig (${p.toArray().map(v => v.toFixed(2))})`); } } }); }
  b.loader.unload();
});

test('emerge: the whirl, the shining wings and peekaboo take turns', () => {
  const b = open(7), mila = b.target('mila'), worn = () => COSTUMES.filter(name => b.find(name).visible), size = new THREE.Matrix4(), leaf = () => { let most = 0; for (let i = 0; i < 40; i++) { b.find('Leaf whirl').getMatrixAt(i, size); most = Math.max(most, Math.hypot(size.elements[0], size.elements[1], size.elements[2])); } return most > .1; };
  assert.ok(mila.cinematic(), 'Play is ready immediately');
  b.run(OS.settle + 1);
  for (const name of [...EMERGE_WONDERS.order, EMERGE_WONDERS.order[0]]) {
    assert.equal(mila.cinematic(), EMERGE_CINEMATICS[name]); mila.onTap({}); b.run(2.4);
    assert.equal(leaf(), name === 'fan'); assert.deepEqual(worn(), name === 'peekaboo' ? [COSTUMES[0]] : []);
    if (name === 'peekaboo') { b.run(2.6); assert.deepEqual(worn(), [COSTUMES[1]]); b.run(2.6); assert.deepEqual(worn(), [COSTUMES[2]]); b.run(EMERGE_WONDERS[name].end - 6.6); } else b.run(EMERGE_WONDERS[name].end - 1.4);
    assert.equal(leaf(), false); assert.deepEqual(worn(), []);
  }
  b.loader.unload();
});

test('emerge: with reduced motion her wings are already wide', () => {
  const scene = FACTORIES[7].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.ok(scene.scene.getObjectByName('Mila butterfly').visible && !scene.scene.getObjectByName('Butterfly inside').visible && scene.scene.fog.near > 30);
});

test('flight: she jumps, dips, flies round the meadow and drinks; twice', () => {
  const b = open(8), spot = (...at) => new THREE.Vector3(...at), straw = () => { const links = []; b.scene.scene.updateMatrixWorld(true); b.find('Mila butterfly').traverse(node => { if (node.name === 'Butterfly tongue') links.push(node.getWorldPosition(spot(0, 0, 0))); }); return links[0].distanceTo(links.at(-1)); };
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let t = 0, elapsed = 0; const to = time => { const end = FLIGHT_TIME(time); while (elapsed < end) { const dt = Math.min(1/60, end - elapsed); b.scene.watch.update(dt); b.scene.update(dt); elapsed += dt; } t = time; }, mila = () => b.at('Mila butterfly');
    to(.3); assert.ok(mila().distanceTo(spot(...WL.perch)) < .1, 'on the twig'); const rolled = straw();
    let low = 99, high = 0, wide = 0; for (let at = WS.jump; at < WS.fly[1]; at += .1) { to(at); const { x, y } = mila(); if (at < WS.jump + 1.4) low = Math.min(low, y); else high = Math.max(high, y); wide = Math.max(wide, x); }
    assert.ok(low < WL.perch[1] - 1 && high > low + 1.2 && wide > 4, `dips to ${low.toFixed(1)}, climbs to ${high.toFixed(1)}, reaches ${wide.toFixed(1)}`);
    to(WS.sip[0] + 1.2); assert.ok(mila().distanceTo(spot(...WL.rest)) < .1); assert.ok(straw() > rolled * 2.5, 'a long straw');
    to(WS.settle + .5); const face = spot(0, 0, 1).applyQuaternion(b.find('Butterfly head').getWorldQuaternion(new THREE.Quaternion())); assert.ok(face.z > .9, 'she looks at the child');
    b.scene.reset();
  }
  b.loader.unload();
});

test('flight: the heart, the bubble and the wave of flowers take turns', () => {
  const b = open(8), mila = b.target('mila'), m = new THREE.Matrix4(), most = name => { let top = 0; const one = b.find(name); for (let i = 0; i < 40; i++) { one.getMatrixAt(i, m); top = Math.max(top, Math.hypot(m.elements[0], m.elements[1], m.elements[2])); } return top; };
  assert.ok(mila.cinematic(), 'Play is ready immediately');
  b.run(WS.settle + 1);
  for (const name of [...FLIGHT_WONDERS.order, FLIGHT_WONDERS.order[0]]) {
    assert.equal(mila.cinematic(), FLIGHT_CINEMATICS[name]); mila.onTap({}); b.run(3.2);
    assert.equal(most('Heart beads') > .1, name === 'heart'); assert.equal(b.find('Nectar bubble').visible, name === 'bubble'); assert.equal(most('Golden pollen') > .1, name === 'bloom');
    b.run(FLIGHT_WONDERS[name].end - 2.4); assert.ok(most('Heart beads') < .1 && !b.find('Nectar bubble').visible && most('Golden pollen') < .1); assert.ok(b.at('Mila butterfly').distanceTo(new THREE.Vector3(...WL.rest)) < .05, 'back on her flower');
  }
  b.loader.unload();
});

test('flight: with reduced motion she already sits on her flower', () => {
  const scene = FACTORIES[8].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.ok(scene.scene.getObjectByName('Mila butterfly').position.distanceTo(new THREE.Vector3(...WL.rest)) < .05);
});

test('circle: Mila lays one tiny egg under the same leaf and stays beside it; twice', () => {
  const b = open(9), tail = new THREE.Vector3(), far = new THREE.Vector3();
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let t = 0, elapsed = 0; const to = time => { const end = CIRCLE_TIME(time); while (elapsed < end) { const dt = Math.min(1/60, end - elapsed); b.scene.watch.update(dt); b.scene.update(dt); elapsed += dt; } t = time; }, egg = b.find('New egg');
    to(.1); assert.equal(egg.visible, false); assert.ok(b.at('Mila butterfly').length() > 12, 'she comes from far away');
    to(KS.lay[0]); b.scene.scene.updateMatrixWorld(true);
    let tip = b.find('Mila butterfly'); tip.traverse(node => { if (node.name === 'Butterfly abdomen') tip = node; }); tip.getWorldPosition(tail);
    assert.ok(tail.distanceTo(far.set(...KL.hang)) < .35, `her abdomen touches the leaf (${tail.toArray().map(n => n.toFixed(2))} and ${KL.hang.map(n => n.toFixed(2))})`);
    to(KS.lay[1] + .2); assert.ok(Math.abs(egg.scale.y - NEW_TINY) < .01, 'a tiny egg');
    to(KS.settle + .3); assert.ok(b.at('Mila butterfly').distanceTo(far.set(...KL.rest)) < .05); assert.ok(egg.visible && egg.scale.y > NEW_TINY);
    b.scene.reset();
  }
  b.loader.unload();
});

test('circle: her wings never go through the leaf', () => {
  const b = open(9), p = new THREE.Vector3(), under = (x, z) => underAt(x, z), wings = []; b.find('Mila butterfly').traverse(node => { if (node.name === 'Butterfly wing') wings.push(node); });
  const watch = (seconds, label) => { for (let frame = 0; frame < seconds * 30; frame++) { b.run(1 / 30); b.scene.scene.updateMatrixWorld(true); for (const [i, wing] of wings.entries()) for (const [x, z] of [[1.6, .9], [1.2, .3], [.8, -.8]]) { p.set((i ? 1 : -1) * x, 0, z); wing.localToWorld(p); if (p.x > -3 && p.x < 3 && Math.abs(p.z) < 1.6) assert.ok(p.y < under(p.x, p.z) + .05, `${label} ${(frame / 30).toFixed(1)} s: ${p.toArray().map(n => n.toFixed(2))}`); } } };
  b.run(3.6); watch(KS.settle - 3, 'opening'); for (const name of CIRCLE_WONDERS.order) { b.target('mila').onTap({}); watch(CIRCLE_WONDERS[name].end + .5, name); }
  b.loader.unload();
});

test('circle: the lullaby, the dance and the circle of life take turns', () => {
  const b = open(9), mila = b.target('mila'), m = new THREE.Matrix4(), hearts = () => { let top = 0; for (let i = 0; i < 16; i++) { b.find('Song hearts').getMatrixAt(i, m); top = Math.max(top, Math.hypot(m.elements[0], m.elements[1], m.elements[2])); } return top > .2; }, close = () => { b.find('Monarch bodies').getMatrixAt(0, m); return Math.hypot(m.elements[12], m.elements[14]) < 6; };
  assert.ok(mila.cinematic(), 'Play is ready immediately');
  b.run(KS.settle + 1);
  for (const name of [...CIRCLE_WONDERS.order, CIRCLE_WONDERS.order[0]]) {
    assert.equal(mila.cinematic(), CIRCLE_CINEMATICS[name]); mila.onTap({}); b.run(3.4);
    assert.equal(hearts(), name === 'lullaby'); assert.equal(b.find('New egg').getObjectByName('Baby Mila').visible, name === 'lullaby'); assert.equal(close(), name === 'dance'); assert.equal(b.find('Circle of life').visible, name === 'circle');
    b.run(CIRCLE_WONDERS[name].end - 2.6); assert.ok(!hearts() && !close() && !b.find('Circle of life').visible);
  }
  b.loader.unload();
});

test('circle: with reduced motion the egg is already there', () => {
  const scene = FACTORIES[9].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60); assert.ok(scene.scene.getObjectByName('New egg').visible && scene.scene.getObjectByName('Mila butterfly').position.distanceTo(new THREE.Vector3(...KL.rest)) < .05);
});

test('Butterfly egg and hatch Watch integration', () => {
  for (const index of [0, 1]) {
    const b = open(index), film = b.scene.watch, mila = b.target('mila');
    assert.equal(b.scene.intro, undefined);
    assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(mila.cinematic(), 'Play is ready');
    film.start(); assert.equal(mila.cinematic(), null);
    b.scene.update(0); film.update(1); b.scene.update(1);
    b.scene.reset(); assert.equal(film.playing, false); assert.ok(mila.cinematic(), 'Play returns');
    b.loader.unload();
  }
});

test('Butterfly feast and growing Watch integration', () => {
  for (const index of [2, 3]) {
    const b = open(index), film = b.scene.watch, mila = b.target('mila');
    assert.equal(b.scene.intro, undefined);
    assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(mila.cinematic(), 'Play is ready');
    film.start(); assert.equal(mila.cinematic(), null);
    b.scene.update(0); film.update(1); b.scene.update(1);
    b.scene.reset(); assert.equal(film.playing, false); assert.ok(mila.cinematic(), 'Play returns');
    b.loader.unload();
  }
});

test('Butterfly rain and hanging Watch integration', () => {
  for (const index of [4, 5]) {
    const b = open(index), film = b.scene.watch, mila = b.target('mila');
    assert.equal(b.scene.intro, undefined);
    assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(mila.cinematic(), 'Play is ready');
    film.start(); assert.equal(mila.cinematic(), null);
    b.scene.update(0); film.update(1); b.scene.update(1);
    b.scene.reset(); assert.equal(film.playing, false); assert.ok(mila.cinematic(), 'Play returns');
    b.loader.unload();
  }
});

test('Butterfly chrysalis and emerge Watch integration', () => {
  for (const index of [6, 7]) {
    const b = open(index), film = b.scene.watch, mila = b.target('mila');
    assert.equal(b.scene.intro, undefined);
    assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(mila.cinematic(), 'Play is ready');
    film.start(); assert.equal(mila.cinematic(), null);
    b.scene.update(0); film.update(1); b.scene.update(1);
    b.scene.reset(); assert.equal(film.playing, false); assert.ok(mila.cinematic(), 'Play returns');
    b.loader.unload();
  }
});

test('Butterfly flight and circle Watch integration', () => {
  for (const index of [8, 9]) {
    const b = open(index), film = b.scene.watch, mila = b.target('mila');
    assert.equal(b.scene.intro, undefined);
    assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(mila.cinematic(), 'Play is ready');
    film.start(); assert.equal(mila.cinematic(), null);
    b.scene.update(0); film.update(1); b.scene.update(1);
    b.scene.reset(); assert.equal(film.playing, false); assert.ok(mila.cinematic(), 'Play returns');
    b.loader.unload();
  }
});
