import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/columbus/index.js';
import { AR_SHIP_CYCLE, AR_SHIP_LENGTH, AR_SHIP_STEPS as S, createShipAR } from '../stories/columbus/ar-adapter.js';

const STEP = 1 / 30;
function setup(options = {}) {
  const content = createShipAR({ THREE, ...options }), { object } = content, find = name => object.getObjectByName(name);
  let clock = 0;
  const to = (time, visit = () => {}) => { while (clock < time - 1e-6) { content.update(STEP); clock += STEP; visit(clock); } };
  return { content, object, find, to };
}

test('Columbus offers AR on the closing page only, silent and without taps', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.scenes.at(-1).id, 'full-story'); assert.equal(story.arText.place, 'Place Ship');
  const { content, object } = setup(); assert.equal(content.onTap, undefined);
  let meshes = 0; object.traverse(node => { if (node.isMesh) { meshes++; assert.ok(!/hit area/i.test(node.name), node.name); } }); assert.ok(meshes < 120, `${meshes} meshes`);
});

test('the ship is one metre long and her sea lies on the floor', () => {
  const { object, find } = setup(); object.updateMatrixWorld(true);
  const box = name => new THREE.Box3().setFromObject(find(name), true);
  assert.ok(Math.abs(box('AR Santa Maria').getSize(new THREE.Vector3()).x - AR_SHIP_LENGTH) < .03);
  assert.ok(box('AR sea').min.y >= 0 && box('AR sea').min.y < .02 && box('AR sea').max.y < .2);
});

test('she rocks, a big wave comes, a dolphin leaps; round after round without a jump', () => {
  const { object, find, to } = setup(), ship = find('AR Santa Maria'), dolphin = find('AR dolphin');
  let last = ship.quaternion.clone(), calm = 0, rough = 0, leapt = 0;
  to(AR_SHIP_CYCLE * 2, clock => {
    const t = clock % AR_SHIP_CYCLE, lean = Math.abs(ship.rotation.x);
    assert.ok(ship.quaternion.angleTo(last) < .03, `jumps at ${clock.toFixed(2)}`); last = ship.quaternion.clone();
    if (t < S.wave[0]) calm = Math.max(calm, lean); else if (t > S.wave[0] + 2 && t < S.wave[1] - 2) rough = Math.max(rough, lean);
    if (dolphin.visible) leapt = Math.max(leapt, dolphin.position.y * object.scale.y);
  });
  assert.ok(calm > .03 && rough > calm * 1.6, `rocks ${calm.toFixed(2)}, then ${rough.toFixed(2)}`); assert.ok(leapt > .15, 'the dolphin leaps');
});

test('with reduced motion she rocks gently and no dolphin jumps', () => {
  const { find, to } = setup({ reducedMotion: () => true }), ship = find('AR Santa Maria'), dolphin = find('AR dolphin');
  to(AR_SHIP_CYCLE, () => { assert.ok(!dolphin.visible && Math.abs(ship.rotation.x) < .08); });
});

test('no sea shows through the hull: the stern, the bow and the keel are closed', () => {
  const { object, find } = setup(); object.scale.setScalar(1); object.position.set(0, 0, 0);
  const ship = find('AR Santa Maria'); object.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(), hits = (from, way) => { ray.set(ship.localToWorld(new THREE.Vector3(...from)), new THREE.Vector3(...way)); return ray.intersectObject(ship, true).length; };
  for (const y of [.1, .4, .7, 1, 1.15]) for (const z of [-.2, 0, .2]) assert.ok(hits([-6, y, z], [1, 0, 0]), `stern at ${y}, ${z}`);
  for (const x of [-2.2, -1.2, 0, 1, 1.9]) assert.ok(hits([x, -4, .02], [0, 1, 0]), `keel at ${x}`);
  for (const x of [-2.3, -1.5]) for (const y of [1, 1.1]) assert.ok(hits([x, y, 5], [0, 0, -1]), `under the castle at ${x}, ${y}`);
});
