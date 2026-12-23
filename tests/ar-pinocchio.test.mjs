import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/pinocchio/index.js';
import { createPinocchioAR, AR_PINOCCHIO_CYCLE, AR_PINOCCHIO_HEIGHT, AR_PINOCCHIO_STEPS as S } from '../stories/pinocchio/ar-adapter.js';
import { disposeObjectTree } from '../core/scene-loader.js';

const isShadow = node => /shadow$/.test(node.name);
const boxOf = object => {
  object.updateMatrixWorld(true);
  const box = new THREE.Box3();
  object.traverseVisible(node => { if (node.isMesh && !isShadow(node)) box.expandByObject(node, true); });
  return box;
};
/** Plays on to `to` seconds of the program. */
function player(content) {
  let time = 0;
  return to => { while (time < to - 1e-6) { content.update(.05); time += .05; } };
}

test('only the last scene of Pinocchio (The Complete Story) opts in to AR', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.arModels['full-story'], createPinocchioAR);
  assert.equal(story.scenes.at(-1).id, 'full-story');
  assert.match(story.arText.character, /Pinocchio/);
});

test('AR Pinocchio is one meter tall and never sinks into the surface', () => {
  const content = createPinocchioAR({ THREE }), { object } = content;
  const box = boxOf(object);
  assert.ok(Math.abs(box.max.y - box.min.y - AR_PINOCCHIO_HEIGHT) < .005 && Math.abs(box.min.y) < .005);
  assert.equal(object.getObjectByName('Pinocchio hit area'), undefined);
  assert.equal(object.getObjectByName('Pinocchio nose hit area'), undefined);
  const play = player(content);
  let lowest = 9;
  for (let t = .2; t < AR_PINOCCHIO_CYCLE; t += .2) { play(t); lowest = Math.min(lowest, boxOf(object).min.y); }
  assert.ok(lowest > -.03, `lowest ${lowest.toFixed(3)} m`);
  disposeObjectTree(object);
});

test('his nose grows step by step, leaves sprout and a sparrow lands, then it pops back; again every round', () => {
  const content = createPinocchioAR({ THREE }), { object } = content, play = player(content);
  const base = object.getObjectByName('Nose'), tip = object.getObjectByName('Nose tip'), shadow = object.getObjectByName('AR nose shadow');
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  const length = () => base.getWorldPosition(a).distanceTo(tip.getWorldPosition(b));
  const short = length();
  assert.ok(short < .1);
  for (const round of [0, AR_PINOCCHIO_CYCLE]) {
    play(round + S.grow[0] - .1);
    let last = length(), shade = shadow.scale.z;
    assert.ok(Math.abs(last - short) < .005, 'short before the fib');
    for (const at of S.grow) {
      play(round + at + 1.2);
      assert.ok(length() > last + .1, `longer after ${at} s`);
      last = length();
    }
    assert.ok(last > .45 && last < .65, `${last.toFixed(2)} m`);
    assert.ok(shadow.scale.z > shade * 2, 'its shadow grows along');
    play(round + S.sorry);
    assert.ok(object.getObjectByName('Nose leaves').visible && object.getObjectByName('Sparrow').visible);
    play(round + S.pop + 2);
    assert.ok(Math.abs(length() - short) < .01, 'short again');
    assert.equal(object.getObjectByName('Sparrow').visible, false);
  }
  disposeObjectTree(object);
});

test('he waves, dances, flops down and hops for joy, always smoothly, and his shadow follows the hops', () => {
  const content = createPinocchioAR({ THREE }), { object } = content;
  const head = object.getObjectByName('Pinocchio head'), shadow = object.getObjectByName('AR floor shadow'), gloves = [];
  object.traverse(node => { if (node.name === 'Glove') gloves.push(node); });
  const v = new THREE.Vector3(), nodes = [head, ...gloves], last = nodes.map(n => n.getWorldPosition(new THREE.Vector3()));
  const rest = last[0].y, size = shadow.scale.x, seen = {};
  const note = (key, value, better) => { seen[key] = key in seen ? better(seen[key], value) : value; };
  for (let i = 1; i <= AR_PINOCCHIO_CYCLE * 2 * 60; i++) {
    content.update(1 / 60);
    const t = i / 60 % AR_PINOCCHIO_CYCLE;
    nodes.forEach((node, n) => {
      const moved = node.getWorldPosition(v).distanceTo(last[n]);
      assert.ok(moved < .05, `${node.name} smooth at ${(i / 60).toFixed(2)} s (${moved.toFixed(3)} m in a frame)`);
      last[n].copy(v);
    });
    if (t > S.wave[0] && t < S.wave[1]) note('wave', Math.max(last[1].y, last[2].y), Math.max);
    if (t > S.flop[0] && t < S.flop[1]) note('flop', last[0].y, Math.min);
    if (t > S.joy[0] && t < S.joy[1]) { note('joy', last[0].y, Math.max); note('shadow', shadow.scale.x, Math.min); }
  }
  assert.ok(seen.wave > rest - .1, 'a hand up high');
  assert.ok(seen.flop < rest - .2, 'down in a heap');
  assert.ok(seen.joy > rest + .08, 'up in the air');
  assert.ok(seen.shadow < size * .65, 'a small shadow at the top of a hop');
  assert.equal(content.onTap, undefined);
  disposeObjectTree(object);
});

test('AR Pinocchio stays within a phone budget', () => {
  const { object } = createPinocchioAR({ THREE });
  let meshes = 0;
  object.traverseVisible(node => { if (node.isMesh) meshes++; });
  assert.ok(meshes <= 120, `${meshes} meshes`);
  disposeObjectTree(object);
});
