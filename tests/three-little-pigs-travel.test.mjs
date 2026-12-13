import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneKit } from '../core/scene-kit.js';
import { createPathMover } from '../core/path-mover.js';
import { createPig, createWolf, createMusicNotes } from '../stories/three-little-pigs/characters.js';
import { createStrawHouse, createStrawBits } from '../stories/three-little-pigs/meadow.js';
import { createStickHouse } from '../stories/three-little-pigs/forest.js';

// Story cinematics stage 0: the helpers the openings use to make the characters act.
function world() {
  const scene = new THREE.Scene();
  return { THREE, scene, kit: createSceneKit(THREE, scene, { flatShading: true }), sound: () => true, reducedMotion: () => false };
}
const joints = figure => [...figure.character.joints.values()];
// The largest change of any joint angle from one frame to the next.
function maxJointStep(figure, frames, each) {
  const all = joints(figure);
  let last = all.map(j => [j.rotation.x, j.rotation.y, j.rotation.z]), biggest = 0;
  for (let i = 0; i < frames; i++) {
    each(i);
    figure.update(1 / 60);
    const now = all.map(j => [j.rotation.x, j.rotation.y, j.rotation.z]);
    now.forEach((r, k) => r.forEach((v, a) => { biggest = Math.max(biggest, Math.abs(v - last[k][a])); }));
    last = now;
  }
  return biggest;
}

test('a pig walks a path with travel: it reaches the end, faces the way, and the walk stays calm', () => {
  const ctx = world(), notes = createMusicNotes(THREE, ctx.scene);
  for (const kind of ['pip', 'pod', 'penny', 'mother']) {
    const pig = createPig({ ...ctx, notes }, kind, { x: 0, z: 0 });
    pig.update(1 / 60);
    const path = createPathMover([[0, 0, 0], [0, 0, 3], [3, 0, 3]]);
    const frames = 180;
    const step = maxJointStep(pig, frames, i => {
      const u = i / (frames - 1), { position, yaw } = path.progress(u);
      Object.assign(pig.travel, { weight: Math.min(1, i / 20), x: position[0], z: position[2], yaw, walk: Math.min(1, i / 20) * (1 - u ** 8) });
    });
    assert.ok(step < .13, `${kind}: joints move less than 0.13 rad a frame (${step.toFixed(3)})`);
    assert.ok(Math.hypot(pig.root.position.x - 3, pig.root.position.z - 3) < .05, `${kind}: ends at the end of the path`);
    assert.ok(Math.cos(pig.root.rotation.y - Math.PI / 2) > .95, `${kind}: faces along the last leg`);
    pig.reset();
    pig.update(1 / 60);
    assert.ok(Math.hypot(pig.root.position.x, pig.root.position.z) < 1e-6, `${kind}: a reset puts it back on its own spot`);
  }
});

test('Wolfie walks to a door, knocks calmly, and a story blow is always the big huff', () => {
  const ctx = world();
  let blows = 0, sneezes = 0;
  const wolf = createWolf({ ...ctx, onBlow: () => blows++, onSneeze: () => sneezes++ }, { x: -4, z: 0, yaw: Math.PI / 2 });
  wolf.update(1 / 60);
  const path = createPathMover([[-4, 0, 0], [-1, 0, 0]]);
  const step = maxJointStep(wolf, 240, i => {
    const u = Math.min(1, i / 120), { position, yaw } = path.progress(u);
    Object.assign(wolf.travel, { weight: 1, x: position[0], z: position[2], yaw, walk: i < 120 ? 1 - u ** 6 : 0, knock: i < 120 ? 0 : Math.min(1, (i - 120) / 20) });
  });
  assert.ok(step < .13, `joints move less than 0.13 rad a frame (${step.toFixed(3)})`);
  assert.ok(Math.abs(wolf.root.position.x + 1) < .02, 'he stands at the door');
  assert.ok(wolf.character.joints.get('rightShoulder').rotation.x < -.8, 'his fist is up at the door');
  // The tap order is blow, sneeze; a story blow is a huff even after a tap.
  wolf.onTap();
  for (let i = 0; i < 200; i++) wolf.update(1 / 60);
  assert.equal(blows, 1);
  assert.equal(wolf.blow(), true);
  assert.equal(wolf.busy, true);
  assert.equal(wolf.blow(), false, 'no new blow while he is busy');
  for (let i = 0; i < 200; i++) wolf.update(1 / 60);
  assert.equal(blows, 2, 'the story blow is a huff');
  assert.equal(sneezes, 0);
  wolf.reset();
  wolf.update(1 / 60);
  assert.ok(Math.abs(wolf.root.position.x + 4) < 1e-6, 'a reset puts him back on his own spot');
});

test('without travel Wolfie stays where a scene put him (the chimney scene places him itself)', () => {
  const ctx = world();
  const wolf = createWolf(ctx, { x: 0, z: 0 });
  wolf.root.position.set(2, 3, 1);
  for (let i = 0; i < 30; i++) wolf.update(1 / 60);
  assert.deepEqual(wolf.root.position.toArray(), [2, 3, 1]);
});

test('the straw and stick houses can be set to any level by the story: built up from the heap, or down', () => {
  const ctx = world();
  const straw = createStrawBits(THREE, ctx.scene, { count: 20 });
  const houses = [
    createStrawHouse({ ...ctx, straw }, { x: 0, z: 0, collapsible: true }),
    createStickHouse(ctx, { x: 8, z: 0, collapsible: true, bits: straw }),
  ];
  for (const house of houses) {
    const heap = house.root.getObjectByName(house.id === 'straw-house' ? 'Straw heap' : 'Stick heap');
    house.setLevel(1);
    house.update(1 / 60);
    assert.equal(house.level, 1);
    assert.equal(house.down, true, `${house.id}: down`);
    for (let u = 1; u >= 0; u -= .05) { house.setLevel(u); house.update(1 / 60); }
    house.setLevel(0);
    house.update(1 / 60);
    assert.equal(house.down, false, `${house.id}: built up again`);
    assert.equal(heap.visible, false, `${house.id}: no heap when standing`);
    house.setLevel(1);
    house.onTap(); // a tap on the heap still rebuilds it
    for (let i = 0; i < 240; i++) house.update(1 / 60);
    assert.equal(house.level, 0, `${house.id}: a tap on the heap rebuilds it`);
  }
});
