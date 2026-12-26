import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/good-habits/index.js';
import { reading } from '../stories/good-habits/reading.js';
import id from '../stories/good-habits/lang/id.js';
import { AR_HABITS, AR_MOMO_CYCLE, AR_MOMO_HEIGHT, createMomoAR } from '../stories/good-habits/ar-adapter.js';

const run = (content, seconds) => { for (let i = 0; i < Math.round(seconds * 30); i++) content.update(1 / 30); };

test('the story closes with a reading page, the only one that offers AR', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.scenes.length, 11); assert.equal(story.scenes.at(-1).kind, 'reading'); assert.equal(story.load().sceneFactories.at(-1).id, 'full-story');
  assert.ok(reading.sources.every(({ url }) => url.startsWith('https://')));
  assert.equal(id.reading.facts.length, reading.facts.length);
});

test('one Momo, about 45 cm high, standing on the floor and facing the viewer', () => {
  const content = createMomoAR({ THREE }), { object } = content; run(content, AR_HABITS.tidy[1]); object.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object.getObjectByName('Momo'), true);
  assert.ok(Math.abs(box.max.y - AR_MOMO_HEIGHT) < .07, `${box.max.y} m`); assert.ok(Math.abs(box.min.y) < .03, `feet at ${box.min.y}`);
  assert.equal(content.yaw, 0); assert.equal(content.onTap, undefined);
  let meshes = 0; object.traverse(node => { if (node.isMesh) meshes++; assert.ok(!/hit area|Kirana/i.test(node.name), node.name); });
  assert.ok(meshes < 220, `${meshes} meshes`);
});

test('a flower for every habit, then he holds the cake out to the camera, and it starts again', () => {
  const content = createMomoAR({ THREE }), { object } = content, find = name => object.getObjectByName(name), cake = find('AR cake'), flowers = () => Array.from({ length: 10 }, (_, i) => find(`Momo flower ${i + 1}`)).filter(one => one.visible).length;
  let time = 0; const to = seconds => { run(content, seconds - time); time = seconds; };
  Object.values(AR_HABITS).slice(0, 9).forEach(([, end], i) => { to(end + .3); assert.equal(flowers(), i + 1, `habit ${i + 1}`); assert.ok(!cake.visible); });
  to(AR_HABITS.share[0] + 1.2); const held = cake.position.z; assert.ok(cake.visible);
  to(AR_HABITS.share[1] - .5); assert.ok(cake.position.z > held + 1, 'towards the viewer'); assert.equal(flowers(), 10);
  to(AR_MOMO_CYCLE + .2); assert.ok(!cake.visible && flowers() === 0);
});

test('with reduced motion he stays still, offering the cake', () => {
  const content = createMomoAR({ THREE, reducedMotion: () => true }), cake = content.object.getObjectByName('AR cake'), momo = content.object.getObjectByName('Momo');
  const z = momo.position.z; run(content, 5); assert.ok(cake.visible); assert.ok(Math.abs(momo.position.z - z) < .01);
});
