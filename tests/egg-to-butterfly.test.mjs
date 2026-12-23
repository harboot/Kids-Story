import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/egg-to-butterfly/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { MUSIC } from '../stories/egg-to-butterfly/music.js';
import { EGG_INTRO, EGG_LAYOUT as L, EGG_POSE, EGG_STEPS as S, TINY, WONDERS, WONDER_CINEMATICS, eggGround } from '../stories/egg-to-butterfly/egg-scene.js';
import { CLEAR, FLOWERS } from '../stories/egg-to-butterfly/garden.js';
import { MILKWEEDS } from '../stories/egg-to-butterfly/milkweed.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import { createStoryIntro } from '../core/story-intro.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkBandMusic, checkMergeSafety, checkScaleAndTempo } from './helpers/story-checks.mjs';

// "From Egg to Butterfly" (stories/egg-to-butterfly/PLAN.md). Mila's mother is a grown
// butterfly and larger than the egg, so she does not count for "the main character is the largest".
checkScaleAndTempo(story, { retap: true, main: 'mila', scenery: /^(mother|dew|ants|mushrooms|dandelion|bluebells|watering-can)$/ });
checkMergeSafety(story);
for (const scale of [1, PORTRAIT_SCALE]) test(`egg: the cameras clear the garden (scale ${scale})`, () => {
  for (const plan of [EGG_INTRO, ...Object.values(WONDER_CINEMATICS)]) assertCameraClear(plan, eggGround, 30, scale, EGG_POSE);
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
    const b = open(index), ids = b.scene.tapTargets.map(target => target.id);
    for (const id of ['mila', 'otto']) assert.ok(ids.includes(id), `${entry.id}: ${id}`);
    assert.deepEqual(b.scene.humanView.targetIds, ['otto']);
    b.loader.unload();
  });
  assert.deepEqual(EGG_POSE.target, [...L.middle]);
});

test('egg: the play camera keeps clear of everything tall, at every turn and tilt', () => {
  for (const [x, z, , size] of FLOWERS) assert.ok(Math.hypot(x, z) - size * 1.1 > PORTRAIT_SCALE * 5.04 + .4, `flower at ${x}, ${z}`);
  for (const [x, z] of MILKWEEDS) assert.ok(Math.hypot(x, z) > CLEAR + 3);
  const b = open(); b.run(S.settle + 1); b.scene.scene.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(), solid = [];
  b.scene.scene.traverse(node => { if (node.isMesh && node.material.visible !== false && !/Ray of sun|Sky dome|Sparkles|Drifting/.test(node.name)) { solid.push(node); node.material.side = THREE.DoubleSide; } });
  for (const scale of [1, PORTRAIT_SCALE]) for (const tilt of [-1, 0, 1]) for (let i = 0; i < 24; i++) {
    const orbit = createSceneOrbit(EGG_POSE); orbit.setDistanceScale(scale); orbit.nudge(i / 24 * Math.PI * 2); orbit.drag(0, 100, tilt * 100, 100);
    const { position } = orbit.pose(), eye = new THREE.Vector3(...position);
    // The milkweed's stem passes behind the camera's ring or close by; nothing may touch the lens.
    for (let n = 0; n < 6; n++) { ray.set(eye, new THREE.Vector3(Math.sin(n), [0, .6, -.6][n % 3], Math.cos(n)).normalize()); ray.far = .35; const [hit] = ray.intersectObjects(solid, false); assert.ok(!hit, `${hit?.object.name || hit?.object.parent.name} is at the lens (scale ${scale}, tilt ${tilt}, turn ${i})`); }
  }
  b.loader.unload();
});

test('egg: the mother holds on under the leaf, lays one tiny egg and rests on a flower; twice', () => {
  const b = open(), tail = new THREE.Vector3();
  for (let play = 0; play < 2; play++) {
    let t = 0; const to = time => { b.run(time - t); t = time; };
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
  assert.equal(mila.cinematic(), null, 'not during the opening');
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
