import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/egg-to-butterfly/index.js';
import { reading } from '../stories/egg-to-butterfly/reading.js';
import { AR_FLOWER_HEIGHT, AR_MILA_CYCLE, AR_MILA_STEPS as S, createMilaAR } from '../stories/egg-to-butterfly/ar-adapter.js';

const STEP = 1 / 30;
function setup(options = {}) {
  const content = createMilaAR({ THREE, ...options }), { object } = content;
  // Placed somewhere in the room and turned, as the AR engine does.
  const room = new THREE.Group(); room.position.set(1.2, -.8, -2); room.rotation.y = .9; room.add(object); room.updateMatrixWorld(true);
  const at = name => room.worldToLocal(object.getObjectByName(name).getWorldPosition(new THREE.Vector3()));
  let clock = 0;
  const to = (time, visit = () => {}) => { while (clock < time - 1e-6) { content.update(STEP); clock += STEP; room.updateMatrixWorld(true); visit(clock); } };
  return { content, object, room, at, to };
}

test('From Egg to Butterfly closes with a reading page, the only one that offers AR', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.scenes.length, 11); assert.equal(story.scenes.at(-1).kind, 'reading'); assert.equal(story.load().sceneFactories.at(-1).id, 'full-story');
  assert.ok(!/legend/i.test(story.scenes.at(-1).text)); assert.equal(story.arText.place, 'Place Mila');
  assert.equal(reading.factsHeading, 'Did You Know?'); assert.ok(reading.sections.length === 5 && reading.facts.length >= 4 && reading.sources.every(({ url }) => url.startsWith('https://')));
});

test('the flower stands on the real floor, and Mila and the egg have their places', () => {
  const { content, object, room, at } = setup(); room.position.set(0, 0, 0); room.rotation.y = 0; room.updateMatrixWorld(true);
  const all = new THREE.Box3().setFromObject(object, true); assert.ok(Math.abs(all.min.y) < .005, `lowest at ${all.min.y} m`); assert.ok(all.max.y > .6 && all.max.y < 1, `${all.max.y} m high`);
  assert.ok(Math.abs(at('AR flower').y - AR_FLOWER_HEIGHT) < .001); const mila = at('AR butterfly'); assert.ok(mila.y > AR_FLOWER_HEIGHT && Math.hypot(mila.x, mila.z) < .05);
  assert.ok(at('AR egg').y > .05); assert.equal(content.onTap, undefined);
  const shadows = []; let meshes = 0; object.traverse(node => { if (node.isMesh) meshes++; if (/floor shadow/.test(node.name)) shadows.push(node); assert.ok(!/hit area/i.test(node.name)); }); assert.equal(shadows.length, 2); assert.ok(meshes < 200, `${meshes} meshes`);
});

test('she flies round the flower with her shadow below her, lands where she sat, and nothing jumps', () => {
  const { object, at, to } = setup(), home = at('AR butterfly'), nodes = []; object.getObjectByName('AR butterfly').traverse(node => { if (!node.isMesh) nodes.push(node); });
  let last = home.clone(), far = 0, turns = nodes.map(node => node.quaternion.clone());
  to(AR_MILA_CYCLE * 2, clock => {
    const now = at('AR butterfly'), shade = at('AR floor shadow of Mila'); assert.ok(now.distanceTo(last) < .03, `she jumps ${now.distanceTo(last).toFixed(3)} at ${clock.toFixed(2)}`); assert.ok(Math.hypot(now.x - shade.x, now.z - shade.z) < .001);
    nodes.forEach((node, i) => { const turn = node.quaternion.angleTo(turns[i]); assert.ok(turn < .28, `${node.name} turns ${turn.toFixed(2)} at ${clock.toFixed(2)}`); turns[i].copy(node.quaternion); });
    last = now; far = Math.max(far, Math.hypot(now.x, now.z)); if (clock < S.fly[0] || (clock > S.fly[1] + .1 && clock < AR_MILA_CYCLE)) assert.ok(now.distanceTo(home) < .02);
  });
  assert.ok(far > .3 && far < .6, `${far.toFixed(2)} m out`); assert.ok(last.distanceTo(home) < .02);
});

test('with reduced motion she stays on her flower', () => {
  const { at, to } = setup({ reducedMotion: () => true }), home = at('AR butterfly'); to(AR_MILA_CYCLE, () => assert.ok(at('AR butterfly').distanceTo(home) < .001));
});
