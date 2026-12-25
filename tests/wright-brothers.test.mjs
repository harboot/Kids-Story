import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/wright-brothers/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { FLIGHT, TOY_HEIGHT, flightAt } from '../stories/wright-brothers/flying-toy.js';
import { MUSIC } from '../stories/wright-brothers/music.js';
import { PARLOUR } from '../stories/wright-brothers/parlour.js';
import { FLIGHT_CINEMATIC, FLIGHT_STORY, TOY_INTRO, TOY_LAYOUT as L, TOY_POSE, TOY_STEPS as S, toyGround } from '../stories/wright-brothers/toy-scene.js';
import { KITES, KITES_INTRO, KITES_LAYOUT as KL, KITES_POSE, KITES_STEPS as KS, LOOPS, LOOPS_CINEMATIC, kitesGround } from '../stories/wright-brothers/kites-scene.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkBandMusic, checkColorMerge, checkMergeSafety, checkScaleAndTempo, measureScene } from './helpers/story-checks.mjs';

// "The Wright Brothers Learn to Fly" (stories/wright-brothers/SCENES.md). The brothers are
// children in scene 1, so no main character is named for the size check.
checkScaleAndTempo(story, { retap: true, scenery: /^(toy|dot|fire|lamp|clock|organ|books|globe|horse|train|cat|kite.*|steam-train|coins|stuck-kite|laundry|cow.*|dog|cloud)$/ });
checkMergeSafety(story);
checkColorMerge(story, 'kites');
test('every scene has its own music for several instruments, with changing sections', () => checkBandMusic(story, MUSIC, { beatsPerBar: 3 }));
test('a true life, in its own category', () => assert.equal(storyMetadata['wright-brothers'].category, 'people'));

for (const scale of [1, PORTRAIT_SCALE]) test(`toy: the cameras clear the walls, the family and the furniture (scale ${scale})`, () => {
  for (const plan of [TOY_INTRO, FLIGHT_CINEMATIC]) assertCameraClear(plan, toyGround, 14, scale, TOY_POSE);
});

test('toy: a flight is smooth, starts in his hands, touches the ceiling and ends on the table', () => {
  const at = n => flightAt(n, L.hands, L.ceiling, L.rest), gap = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
  assert.ok(gap(at(0), L.hands) < 1e-9 && gap(at(FLIGHT.end), L.rest) < 1e-6);
  let top = 0;
  for (let n = 0; n < FLIGHT.end; n += 1 / 60) { top = Math.max(top, at(n)[1] + TOY_HEIGHT); assert.ok(gap(at(n), at(n + 1 / 60)) < .08, `a jump at ${n.toFixed(2)} s`); }
  assert.ok(top > PARLOUR.height - .15 && top < PARLOUR.height, `it reaches ${top.toFixed(2)}`);
});

test('toy: Father hides it, lets it fly to the ceiling, and it lands between the brothers; then taps take turns', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 0), find = name => scene.scene.getObjectByName(name);
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const toy = find('Flying toy'), father = find('Father'), resting = () => Math.hypot(toy.position.x - L.rest[0], toy.position.y - L.rest[1], toy.position.z - L.rest[2]) < .01;
  for (let play = 0; play < 2; play++) {
    let t = 0; const to = time => { run(time - t); t = time; };
    to(.5); assert.ok(!toy.visible && father.position.z < PARLOUR.back, 'he is still in the hall');
    to(S.walk[1] + .1); assert.ok(!toy.visible && Math.abs(father.position.z - L.father.z) < .05, 'he hides it');
    to(S.launch - .1); assert.ok(toy.visible && toy.scale.x > .99);
    // His open hands really hold it.
    const hand = new THREE.Vector3(), hands = ['left', 'right'].map(side => { const joint = []; father.traverse(node => { if (new RegExp(`${side}.?(hand|wrist)`, 'i').test(node.name)) joint.push(node); }); return joint[0]; }).filter(Boolean);
    assert.equal(hands.length, 2); scene.scene.updateMatrixWorld(true);
    for (const joint of hands) { joint.getWorldPosition(hand); const far = hand.distanceTo(toy.position); assert.ok(far < .32, `a hand is ${far.toFixed(2)} away (${hand.toArray().map(n => n.toFixed(2))})`); }
    to(S.launch + 2.8); assert.ok(toy.position.y > 3.5, 'under the ceiling');
    to(S.settle + .5); assert.ok(resting());
    scene.reset();
  }
  run(S.settle + .5);
  const target = scene.tapTargets.find(entry => entry.id === 'toy');
  assert.equal(target.cinematic(), FLIGHT_CINEMATIC);
  target.onTap({}); run(3.2); assert.ok(toy.position.y > 3.5);
  run(FLIGHT_STORY.end); assert.ok(resting());
  assert.equal(target.cinematic(), null, 'the next tap only makes it whirl');
  target.onTap({}); run(1); assert.ok(resting() && find('Toy blur').visible);
  loader.unload();
});

test('toy: the family fits the room: feet on the floor, seated ones on their seats, nobody inside the table', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 0);
  for (let i = 0; i < 60 * 15; i++) scene.update(1 / 60);
  scene.scene.updateMatrixWorld(true);
  const size = {};
  for (const name of ['Wilbur', 'Orville', 'Father', 'Mother', 'Katharine']) {
    const box = new THREE.Box3();
    scene.scene.getObjectByName(`${name} body`).traverse(node => { if (node.isMesh && node.material.visible !== false) box.expandByObject(node, true); });
    size[name] = box.max.y;
    assert.ok(box.min.y > -.12 && box.min.y < .2, `${name}'s feet are at ${box.min.y.toFixed(2)}`);
  }
  assert.ok(size.Father > size.Wilbur && size.Wilbur > size.Orville + .1, JSON.stringify(size));
  const { meshes, triangles } = measureScene(scene.scene);
  assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`kites: the cameras clear the hill, the stall and the people (scale ${scale})`, () => {
  for (const plan of [KITES_INTRO, LOOPS_CINEMATIC]) assertCameraClear(plan, kitesGround, 16, scale, KITES_POSE);
});

test('kites: friends pay and take their kites, all five fly on strings from their hands; then taps take turns', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 1), find = name => scene.scene.getObjectByName(name);
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const kites = KITES.map((entry, i) => find(i ? `Kite of ${entry.who}` : 'Kite')), rose = find('Rose'), sam = find('Sam');
  const strings = []; scene.scene.traverse(node => { if (node.name === 'Kite string') strings.push(node); });
  const up = () => kites.every((kite, i) => Math.hypot(...['x', 'y', 'z'].map((axis, k) => kite.position[axis] - KITES[i].sky[k])) < .5);
  for (let play = 0; play < 2; play++) {
    let t = 0; const to = time => { run(time - t); t = time; };
    to(1); assert.ok(kites[0].position.y < 1.5 && kites[1].position.y < 1.5 && kites[3].position.y > 5, 'two friends already fly theirs');
    assert.deepEqual(strings.map(string => string.visible), [false, false, false, true, true]);
    to(KS.pay[0][0] + .3); assert.ok(find('Paid penny').visible && Math.hypot(rose.position.x + 2.75, rose.position.z - 2.15) < .1);
    to(KS.launch[1][0] - .1); assert.ok(Math.hypot(kites[1].position.x - rose.position.x, kites[1].position.z - rose.position.z) < .6 && Math.hypot(kites[2].position.x - sam.position.x, kites[2].position.z - sam.position.z) < .7, 'they carry them');
    to(10.6); assert.ok(up() && strings.every(string => string.visible));
    to(KS.settle + .5); assert.ok(up() && Math.hypot(rose.position.x - KL.rose.x, rose.position.z - KL.rose.z) < .05);
    scene.reset();
  }
  run(KS.settle + .5);
  const target = scene.tapTargets.find(entry => entry.id === 'orville');
  assert.equal(target.cinematic(), LOOPS_CINEMATIC);
  target.onTap({}); run(LOOPS.first + LOOPS.turn / 2); assert.ok(kites[0].position.y > KITES[0].sky[1] + 1, 'over the top of the loop');
  run(LOOPS.end); assert.ok(up());
  assert.equal(target.cinematic(), null);
  loader.unload();
});
