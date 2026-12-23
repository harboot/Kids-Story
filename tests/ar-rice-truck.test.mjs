import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/seed-to-rice/index.js';
import { reading } from '../stories/seed-to-rice/reading.js';
import { AR_TRUCK_CYCLE, AR_TRUCK_LENGTH, AR_TRUCK_STEPS as S, FRONT, createRiceTruckAR } from '../stories/seed-to-rice/ar-adapter.js';
import { LOAD } from '../stories/seed-to-rice/ricetruck.js';

const STEP = 1 / 30, matrix = new THREE.Matrix4();
function setup(options = {}) {
  const content = createRiceTruckAR({ THREE, ...options }), { object } = content;
  // Placed somewhere in the room and turned, as the AR engine does.
  const room = new THREE.Group(); room.position.set(1.2, -.8, -2); room.rotation.y = .9; room.add(object); room.updateMatrixWorld(true);
  const find = name => object.getObjectByName(name), local = point => room.worldToLocal(point), at = name => local(find(name).getWorldPosition(new THREE.Vector3()));
  const sack = (name, i) => { const mesh = find(name); mesh.getMatrixAt(i, matrix); return local(new THREE.Vector3().setFromMatrixPosition(matrix).applyMatrix4(mesh.matrixWorld)); };
  let clock = 0;
  const to = (time, visit = () => {}) => { while (clock < time - 1e-6) { content.update(STEP); clock += STEP; room.updateMatrixWorld(true); visit(clock); } };
  return { content, object, find, at, sack, to };
}

test('From Seed to Rice closes with a reading page, the only one that offers AR', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.scenes.length, 11); assert.equal(story.scenes.at(-1).kind, 'reading'); assert.equal(story.load().sceneFactories.at(-1).id, 'full-story');
  assert.ok(!/legend/i.test(story.scenes.at(-1).text)); assert.equal(story.arText.place, 'Place Truck');
  assert.equal(reading.factsHeading, 'Did You Know?'); assert.ok(reading.sections.length === 5 && reading.facts.length >= 4 && reading.sources.every(({ url }) => url.startsWith('https://')));
});

test('the truck is 80 cm long, stands on the real floor, and is full of sacks', () => {
  const { content, object, find, at, sack } = setup(), size = new THREE.Box3(), room = object.parent; room.position.set(0, 0, 0); room.rotation.y = 0; room.updateMatrixWorld(true);
  size.setFromObject(find('Truck body'), true); assert.ok(Math.abs(size.max.x - size.min.x - AR_TRUCK_LENGTH) < .02);
  const wheels = new THREE.Box3().setFromObject(find('Truck wheels'), true); assert.ok(Math.abs(wheels.min.y) < .005, `wheels at ${wheels.min.y} m`);
  for (let i = 0; i < LOAD.length; i++) assert.ok(sack('Truck load', i).y > .1); for (let i = 0; i < FRONT.length; i++) assert.ok(sack('Front load', i).y > .1);
  assert.ok(at('Truck dog').y > .1); assert.equal(content.onTap, undefined);
  let meshes = 0; object.traverse(node => { if (node.isMesh) meshes++; assert.ok(!/hit area|chicks|kite/i.test(node.name), node.name); }); assert.ok(meshes < 200, `${meshes} meshes`);
  const all = new THREE.Box3().setFromObject(object, true); assert.ok(all.max.y < .75, `${all.max.y} m high`);
});

test('the top sacks leap and land where they lay, the truck drives there and back, and nothing jumps', () => {
  const { at, sack, to } = setup(), n = LOAD.length - 1, home = sack('Truck load', n), start = at('Truck body'); let last = sack('Truck load', n), place = start.clone(), high = 0, far = 0;
  to(AR_TRUCK_CYCLE * 2, clock => {
    const now = sack('Truck load', n), body = at('Truck body'); assert.ok(now.distanceTo(last) < .05, `the sack jumps ${now.distanceTo(last).toFixed(3)} at ${clock.toFixed(2)}`); assert.ok(body.distanceTo(place) < .02, `the truck jumps at ${clock.toFixed(2)}`);
    last = now; place = body; high = Math.max(high, now.y - home.y); far = Math.max(far, body.distanceTo(start));
  });
  assert.ok(high > .12, `${high.toFixed(2)} m up`); assert.ok(Math.abs(far - S.drive) < .02, `${far.toFixed(2)} m`); assert.ok(last.distanceTo(home) < .02);
});

test('with reduced motion the truck and its load stay in place', () => {
  const { at, sack, to } = setup({ reducedMotion: () => true }), home = sack('Truck load', LOAD.length - 1), start = at('AR truck carrier');
  to(AR_TRUCK_CYCLE, () => { assert.ok(at('AR truck carrier').distanceTo(start) < 1e-6); assert.ok(sack('Truck load', LOAD.length - 1).distanceTo(home) < .01); });
});
