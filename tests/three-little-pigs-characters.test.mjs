import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneKit } from '../core/scene-kit.js';
import { createPig, createWolf, createMusicNotes, PIGS } from '../stories/three-little-pigs/characters.js';

function world() {
  const scene = new THREE.Scene();
  return { THREE, scene, kit: createSceneKit(THREE, scene, { flatShading: true }), sound: () => true };
}
const height = object => { object.updateWorldMatrix(true, true); return new THREE.Box3().setFromObject(object).getSize(new THREE.Vector3()).y; };

test('the pigs and Mother Pig stand upright with a pig head, gloves and a tail; Mother Pig is the tallest', () => {
  const ctx = world(), notes = createMusicNotes(THREE, ctx.scene);
  const pigs = Object.keys(PIGS).map((kind, i) => createPig({ ...ctx, notes }, kind, { x: i * 2, z: 0 }));
  for (const pig of pigs) {
    assert.ok(pig.root.getObjectByName('Pig head'), `${pig.id} has a pig head`);
    assert.ok(pig.root.getObjectByName('Pig tail'), `${pig.id} has a curly tail`);
    assert.ok(pig.root.getObjectsByProperty('name', 'Glove').length === 2, `${pig.id} wears two gloves`);
    assert.ok(height(pig.root) >= 1.4, `${pig.id} is at least 1.4 tall`);
  }
  const mother = pigs.find(p => p.id === 'mother-pig');
  for (const pig of pigs) if (pig !== mother) assert.ok(height(mother.root) > height(pig.root) * 1.1, `Mother Pig is taller than ${pig.id}`);
  assert.ok(pigs.find(p => p.id === 'pod').root.getObjectByName('Straw hat'), 'Pod wears his straw hat');
  assert.ok(pigs.find(p => p.id === 'penny').root.getObjectByName('Shovel'), 'Penny has her shovel');
});

test('Pip plays his flute and music notes float up; every pig reacts to taps', () => {
  const ctx = world(), notes = createMusicNotes(THREE, ctx.scene);
  const pip = createPig({ ...ctx, notes }, 'pip', { x: 0, z: 0 });
  pip.onTap();
  for (let i = 0; i < 90; i++) { pip.update(1 / 60); notes.update(1 / 60); }
  assert.ok(ctx.scene.getObjectsByProperty('name', 'Music note').some(n => n.visible), 'a note is floating');
  const pod = createPig(ctx, 'pod', { x: 2, z: 0 }), hat = pod.root.getObjectByName('Straw hat'), rest = hat.position.y;
  pod.onTap();
  for (let i = 0; i < 78; i++) pod.update(1 / 60);
  assert.ok(hat.position.y > rest + 1, 'the hat flies up');
  for (let i = 0; i < 120; i++) pod.update(1 / 60);
  assert.ok(Math.abs(hat.position.y - rest) < 1e-9, 'and lands back on his head');
});

test('Wolfie is a friendly upright wolf: tap 1 puffs his cheeks and blows, tap 2 sneezes', () => {
  const ctx = world();
  let blown = 0;
  const wolf = createWolf({ ...ctx, onBlow: () => blown++ }, { x: 0, z: 0 });
  assert.ok(wolf.root.getObjectByName('Wolf head'));
  assert.ok(wolf.root.getObjectByName('Wolf tail'));
  assert.ok(height(wolf.root) >= 1.4);
  const cheek = wolf.head.children.find(c => c.scale.x === .3) ?? null;
  wolf.update(1 / 60);
  wolf.onTap();
  let biggest = 0;
  for (let i = 0; i < 160; i++) { wolf.update(1 / 60); if (cheek) biggest = Math.max(biggest, cheek.scale.x); }
  assert.ok(biggest > .9, 'cheeks puff up');
  assert.equal(blown, 1, 'the scene is told when he blows');
  wolf.onTap();
  for (let i = 0; i < 160; i++) wolf.update(1 / 60);
  assert.equal(blown, 1, 'a sneeze is not a blow');
});
