import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/bees-and-honey/index.js';
import { reading } from '../stories/bees-and-honey/reading.js';
import { AR_HIVE_CYCLE, AR_HIVE_HEIGHT, AR_HIVE_STEPS as S, createHiveAR } from '../stories/bees-and-honey/ar-adapter.js';

const STEP = 1 / 30;
function setup(options = {}) {
  const content = createHiveAR({ THREE, ...options }), { object } = content;
  // Placed somewhere in the room and turned, as the AR engine does.
  const room = new THREE.Group(); room.position.set(1.2, -.8, -2); room.rotation.y = .9; room.add(object); room.updateMatrixWorld(true);
  const find = name => object.getObjectByName(name), at = name => room.worldToLocal(find(name).getWorldPosition(new THREE.Vector3()));
  let clock = 0;
  const to = (time, visit = () => {}) => { while (clock < time - 1e-6) { content.update(STEP); clock += STEP; room.updateMatrixWorld(true); visit(clock); } };
  const sizeOf = (name, i = 0) => { const matrix = new THREE.Matrix4(); find(name).getMatrixAt(i, matrix); return new THREE.Vector3().setFromMatrixScale(matrix).x; };
  return { content, object, room, find, at, to, sizeOf };
}

test('Bees and Honey closes with a reading page, the only one that offers AR', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.scenes.length, 11); assert.equal(story.scenes.at(-1).kind, 'reading'); assert.equal(story.load().sceneFactories.at(-1).id, 'full-story');
  assert.ok(!/legend/i.test(story.scenes.at(-1).text)); assert.equal(story.arText.place, 'Place Hive');
  assert.equal(reading.factsHeading, 'Did You Know?'); assert.ok(reading.sections.length === 5 && reading.facts.length >= 4 && reading.sources.every(({ url }) => url.startsWith('https://')));
});

test('the hive is 80 cm high and hangs free; branch and flower stand on the real floor', () => {
  const { content, object, room, find } = setup(); room.position.set(0, 0, 0); room.rotation.y = 0; room.updateMatrixWorld(true);
  const box = name => new THREE.Box3().setFromObject(find(name), true); assert.ok(Math.abs(box('AR branch').max.y - AR_HIVE_HEIGHT) < .01);
  for (const name of ['AR branch', 'AR flower']) assert.ok(Math.abs(box(name).min.y) < .015, name); assert.ok(box('AR open hive').min.y > .15 && box('AR open hive').max.y < AR_HIVE_HEIGHT);
  const flower = box('AR flower'), hive = box('AR open hive'); assert.ok(flower.max.y < hive.min.y && flower.min.z > hive.max.z - .02 && Math.abs(flower.min.x + flower.max.x) < .05, 'a low flower in front of the hive (user, 2026-12-25)');
  let meshes = 0; object.traverse(node => { if (node.isMesh) meshes++; assert.ok(!/hit area/i.test(node.name), node.name); }); assert.ok(meshes < 160, `${meshes} meshes`); assert.equal(content.onTap, undefined);
});

test('you can look inside: Bibi, Titi, the Queen and the new rooms are seen by a child and by a grown-up', () => {
  const { room, object, find, to } = setup(); to(1.2); room.position.set(0, 0, 0); room.rotation.y = 0; room.updateMatrixWorld(true); const solid = []; object.traverseVisible(node => { if (node.isMesh && !/shadow|ripple/.test(node.name)) solid.push(node); });
  const scale = object.scale.x, spots = { Bibi: find('AR Bibi').getObjectByName('Bee head').getWorldPosition(new THREE.Vector3()), Titi: find('AR Titi').getObjectByName('Bee head').getWorldPosition(new THREE.Vector3()), Queen: find('AR Queen').getObjectByName('Bee head').getWorldPosition(new THREE.Vector3()), rooms: new THREE.Vector3(0, 4.42, -.35).multiplyScalar(scale) };
  for (const eye of [new THREE.Vector3(.1, .9, 1.1), new THREE.Vector3(0, 1.4, 1.3)]) for (const [name, spot] of Object.entries(spots)) { const way = spot.clone().sub(eye), [hit] = new THREE.Raycaster(eye, way.clone().normalize()).intersectObjects(solid, false); assert.ok(!hit || hit.distance > way.length() - .05, `${hit?.object.name || hit?.object.parent.name} hides ${name} from ${eye.y} m`); }
});

test('flower, home, dance, nectar, honey, lids and a drop; round after round, and nothing jumps', () => {
  const { object, find, at, to, sizeOf } = setup(), home = at('AR Bibi'), scale = object.scale.x; let last = at('AR Bibi'), turn = find('AR Bibi').quaternion.clone(), near = 9;
  const watch = clock => { const now = at('AR Bibi'), next = find('AR Bibi').quaternion; assert.ok(now.distanceTo(last) < .03, `Bibi jumps ${now.distanceTo(last).toFixed(3)} at ${clock.toFixed(2)}`); assert.ok(next.angleTo(turn) < .3, `Bibi turns ${next.angleTo(turn).toFixed(2)} at ${clock.toFixed(2)}`); last = now; turn = next.clone(); near = Math.min(near, now.distanceTo(at('AR Titi'))); };
  for (let round = 0; round < 2; round++) {
    const from = round * AR_HIVE_CYCLE; to(from + 2, watch); assert.ok(sizeOf('AR new honey') < .01 && sizeOf('AR wax lids') < .01, 'empty rooms');
    to(from + S.drink[0] + 1.4, watch); const flower = at('AR bloom'), bee = at('AR Bibi'); assert.ok(Math.hypot(bee.x - flower.x, bee.z - flower.z) < .01 && bee.y > flower.y && bee.y < flower.y + .08, 'on the flower'); assert.ok(find('Bee tongue').visible, 'she drinks');
    to(from + S.home[1] + .2, watch); assert.ok(at('AR Bibi').distanceTo(home) < .04, 'home'); assert.ok(find('Honey tummy').visible, 'full'); to(from + (S.give[0] + S.give[1]) / 2, watch); assert.ok(find('AR nectar drop').visible, 'she gives it to Titi');
    to(from + S.fill[1] + .4, watch); assert.ok(sizeOf('AR new honey') > .99 && sizeOf('AR wax lids') < .01, 'honey'); to(from + S.lids[1] + .1, watch); assert.ok(sizeOf('AR wax lids', 6) > .9, 'lids'); to(from + (S.fall[0] + S.fall[1]) / 2, watch); assert.ok(find('AR honey drop').visible && at('AR honey drop').y < 2 * scale, 'a drop falls'); to(from + AR_HIVE_CYCLE, watch); assert.ok(at('AR Bibi').distanceTo(home) < .02, 'ready for the next round');
  }
  assert.ok(near > .08, `Bibi and Titi are ${near.toFixed(3)} m apart`);
});

test('with reduced motion Bibi stays at home, and the rooms still fill', () => {
  const { at, to, sizeOf } = setup({ reducedMotion: () => true }), home = at('AR Bibi'); let full = false;
  to(AR_HIVE_CYCLE, () => { assert.ok(at('AR Bibi').distanceTo(home) < 1e-6); full ||= sizeOf('AR wax lids') > .99; }); assert.ok(full);
});
