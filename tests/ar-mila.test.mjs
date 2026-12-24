import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/egg-to-butterfly/index.js';
import { reading } from '../stories/egg-to-butterfly/reading.js';
import { AR_CANE_HEIGHT, AR_MILA_CYCLE, AR_MILA_STEPS as S, createMilaAR } from '../stories/egg-to-butterfly/ar-adapter.js';

const STEP = 1 / 30;
function setup(options = {}) {
  const content = createMilaAR({ THREE, ...options }), { object } = content;
  // Placed somewhere in the room and turned, as the AR engine does.
  const room = new THREE.Group(); room.position.set(1.2, -.8, -2); room.rotation.y = .9; room.add(object); room.updateMatrixWorld(true);
  const find = name => object.getObjectByName(name), at = name => room.worldToLocal(find(name).getWorldPosition(new THREE.Vector3()));
  const colours = () => { const seen = new Set(); find('AR caterpillar').traverse(node => { if (node.isMesh && node.parent.name === 'Mila part') seen.add(node.material.color.getHex()); }); return seen.size; };
  let clock = 0;
  const to = (time, visit = () => {}) => { while (clock < time - 1e-6) { content.update(STEP); clock += STEP; room.updateMatrixWorld(true); visit(clock); } };
  return { content, object, room, find, at, to, colours };
}

test('From Egg to Butterfly closes with a reading page, the only one that offers AR', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.scenes.length, 11); assert.equal(story.scenes.at(-1).kind, 'reading'); assert.equal(story.load().sceneFactories.at(-1).id, 'full-story');
  assert.ok(!/legend/i.test(story.scenes.at(-1).text)); assert.equal(story.arText.place, 'Place Mila');
  assert.equal(reading.factsHeading, 'Did You Know?'); assert.ok(reading.sections.length === 5 && reading.facts.length >= 4 && reading.sources.every(({ url }) => url.startsWith('https://')));
});

test('the bamboo arch stands on the real floor with the caterpillar on top of it', () => {
  const { content, object, room, at } = setup(); room.position.set(0, 0, 0); room.rotation.y = 0; room.updateMatrixWorld(true);
  const all = new THREE.Box3().setFromObject(object, true); assert.ok(Math.abs(all.min.y) < .005, `lowest at ${all.min.y} m`); assert.ok(all.max.y > AR_CANE_HEIGHT && all.max.y < .6, `${all.max.y} m high`);
  assert.ok(all.max.x - all.min.x > .7 && all.max.x - all.min.x < 1.1); assert.ok(at('Mila head').y > AR_CANE_HEIGHT * .8); assert.equal(content.onTap, undefined);
  const shadows = []; let meshes = 0; object.traverse(node => { if (node.isMesh) meshes++; if (/floor shadow/.test(node.name)) shadows.push(node); assert.ok(!/hit area/i.test(node.name)); }); assert.equal(shadows.length, 2); assert.ok(meshes < 220, `${meshes} meshes`);
});

test('her bands turn all colours, she wears a hat and rolls, and nothing jumps', () => {
  const { find, at, to, colours } = setup(), plain = colours(), home = at('Mila head'), turns = new Map();
  let last = home.clone(), far = 0, high = 0, rainbow = 0, hat = false;
  to(AR_MILA_CYCLE * 2, clock => {
    const t = clock % AR_MILA_CYCLE, now = at('Mila head'); assert.ok(now.distanceTo(last) < .03, `her head jumps ${now.distanceTo(last).toFixed(3)} at ${clock.toFixed(2)}`);
    find('AR caterpillar').traverse(node => { if (node.name !== 'Mila part') return; const before = turns.get(node); if (before) { const turn = node.quaternion.angleTo(before); assert.ok(turn < .28, `a part turns ${turn.toFixed(2)} at ${clock.toFixed(2)}`); before.copy(node.quaternion); } else turns.set(node, node.quaternion.clone()); });
    if (t > S.colours[0] && t < S.colours[1]) rainbow = Math.max(rainbow, colours());
    if (find('AR blossom hat').visible) hat = true;
    last = now; far = Math.max(far, now.x - home.x); high = Math.max(high, now.y);
  });
  assert.ok(rainbow > plain + 5, 'rainbow bands'); assert.ok(hat); assert.ok(far > .08, `she creeps ${far.toFixed(2)} m`); assert.equal(colours(), plain);
});

test('with reduced motion she stays where she is', () => {
  const { at, to } = setup({ reducedMotion: () => true }), home = at('Mila head'); to(AR_MILA_CYCLE, () => assert.ok(at('Mila head').distanceTo(home) < .02));
});
