import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/water-drop/index.js';
import { reading } from '../stories/water-drop/reading.js';
import { AR_CLOUD_CYCLE, AR_CLOUD_HEIGHT, AR_CLOUD_STEPS as S, createRainCloudAR } from '../stories/water-drop/ar-adapter.js';

const STEP = 1 / 30;
function setup(options = {}) {
  const content = createRainCloudAR({ THREE, ...options }), { object } = content;
  // Placed somewhere in the room and turned, as the AR engine does.
  const room = new THREE.Group(); room.position.set(1.2, -.8, -2); room.rotation.y = .9; room.add(object); room.updateMatrixWorld(true);
  const find = name => object.getObjectByName(name), at = name => room.worldToLocal(find(name).getWorldPosition(new THREE.Vector3()));
  let clock = 0;
  const to = (time, visit = () => {}) => { while (clock < time - 1e-6) { content.update(STEP); clock += STEP; room.updateMatrixWorld(true); visit(clock); } };
  return { content, object, room, find, at, to };
}

test('The Journey of a Water Drop closes with a reading page, the only one that offers AR', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.scenes.length, 11); assert.equal(story.scenes.at(-1).kind, 'reading'); assert.equal(story.load().sceneFactories.at(-1).id, 'full-story');
  assert.ok(!/legend/i.test(story.scenes.at(-1).text)); assert.equal(story.arText.place, 'Place Cloud');
  assert.equal(reading.factsHeading, 'Did You Know?'); assert.ok(reading.sections.length === 5 && reading.facts.length >= 4 && reading.sources.every(({ url }) => url.startsWith('https://')));
});

test('the cloud is 80 cm high over the real floor, with Plip and Plop standing under it', () => {
  const { content, object, room, find, at } = setup(); room.position.set(0, 0, 0); room.rotation.y = 0; room.updateMatrixWorld(true);
  const cloud = new THREE.Box3().setFromObject(find('Little cloud'), true); assert.ok(Math.abs(cloud.max.y - AR_CLOUD_HEIGHT) < .02, `${cloud.max.y} m high`); assert.ok(cloud.min.y > .45 && cloud.max.x - cloud.min.x < .8);
  for (const name of ['Plip', 'Plop']) { const box = new THREE.Box3().setFromObject(find(name), true); assert.ok(Math.abs(box.min.y) < .015, `${name} at ${box.min.y} m`); assert.ok(box.max.y < cloud.min.y && Math.abs(at(name).x) < cloud.max.x, name); }
  let meshes = 0; object.traverse(node => { if (node.isMesh) meshes++; assert.ok(!/hit area/i.test(node.name), node.name); }); assert.ok(meshes < 100, `${meshes} meshes`); assert.equal(content.onTap, undefined);
});

test('rain, rainbow, vapour, and a drop again; round after round, and nothing jumps', () => {
  const { find, at, to } = setup(), home = at('Plip'); let last = at('Plip'), high = 0;
  const watch = clock => { const now = at('Plip'); assert.ok(now.distanceTo(last) < .05, `Plip jumps ${now.distanceTo(last).toFixed(3)} at ${clock.toFixed(2)}`); last = now; high = Math.max(high, now.y - home.y); };
  for (let round = 0; round < 2; round++) {
    const from = round * AR_CLOUD_CYCLE; to(from + 2, watch); assert.ok(!find('Little rain').visible && !find('Rainbow').visible); to(from + S.rain[0] + 2, watch); assert.ok(find('Little rain').visible && find('AR ripple').visible, 'rain');
    to(from + S.grow[1] + 1, watch); assert.ok(find('Rainbow').visible && !find('Little rain').visible, 'rainbow');
    const [bow, cloud] = ['Rainbow', 'Little cloud'].map(name => new THREE.Box3().setFromObject(find(name), true)); assert.ok(bow.max.y > cloud.max.y + .1 && bow.min.y > (cloud.min.y + cloud.max.y) / 2, 'the rainbow stands on the cloud'); to(from + S.enter[1] + .2, watch); assert.ok(!find('Plip').visible, 'in the cloud');
    to(from + S.fall[1] + .3, watch); assert.ok(find('Plip').visible && at('Plip').distanceTo(home) < .02, 'home again'); to(from + AR_CLOUD_CYCLE, watch);
  }
  assert.ok(high > .4, `${high.toFixed(2)} m up`);
});

test('with reduced motion Plip and Plop stay on the floor, and it still rains', () => {
  const { find, at, to } = setup({ reducedMotion: () => true }), homes = ['Plip', 'Plop'].map(name => [name, at(name)]); let rained = false;
  to(AR_CLOUD_CYCLE, () => { for (const [name, home] of homes) { assert.ok(at(name).distanceTo(home) < 1e-6, name); assert.ok(find(name).visible); } rained ||= find('Little rain').visible; }); assert.ok(rained);
});
