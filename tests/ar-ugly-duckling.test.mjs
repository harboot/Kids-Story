import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/ugly-duckling/index.js';
import { AR_CHANGE_SWAP as SWAP, AR_DUCKLING_CYCLE, AR_DUCKLING_STEPS as S, AR_SWAN_HEIGHT, createUglyDucklingAR } from '../stories/ugly-duckling/ar-adapter.js';

const STEP = 1 / 30;
function setup(options = {}) {
  const content = createUglyDucklingAR({ THREE, ...options }), { object } = content;
  const find = name => object.getObjectByName(name);
  let clock = 0;
  const to = (time, visit = () => {}) => {
    while (clock < time - 1e-6) { content.update(STEP); clock += STEP; object.updateMatrixWorld(true); visit(clock); }
  };
  object.updateMatrixWorld(true);
  return { content, object, find, to, box: name => new THREE.Box3().setFromObject(find(name), true) };
}
const between = ([a, b], k = .5) => a + (b - a) * k;

test('only the closing page of The Ugly Duckling offers AR', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.load().sceneFactories.at(-1).id, 'full-story');
  assert.ok(story.arText.character && story.arText.place);
});

test('he starts as the duckling, becomes a much bigger swan, and turns back', () => {
  const { content, object, find, to, box } = setup();
  const who = () => [find('Duckling').visible, find('New swan').visible];
  assert.equal(content.onTap, undefined);
  let meshes = 0;
  object.traverse(node => { if (node.isMesh) meshes++; });
  assert.ok(meshes < 170, `${meshes} meshes`);
  assert.deepEqual(who(), [true, false]);
  const small = box('Duckling');
  assert.ok(Math.abs(small.min.y) < .02 && small.max.y > .3 && small.max.y < .6, `${small.max.y} m`);
  to(S.toSwan[0] + SWAP - .1);
  assert.deepEqual(who(), [true, false]);
  to(S.swan[0] + 2.9);
  assert.deepEqual(who(), [false, true]);
  const tall = box('New swan');
  assert.ok(Math.abs(tall.min.y) < .03 && Math.abs(tall.max.y - AR_SWAN_HEIGHT) < .16, `${tall.max.y} m`);
  to(AR_DUCKLING_CYCLE + .5);
  assert.deepEqual(who(), [true, false]);
});

test('the swap happens inside the opaque egg, and the change is gone afterwards', () => {
  const { find, to, box } = setup();
  const change = find('AR change'), egg = find('AR glowing egg'), names = ['Duckling', 'New swan'];
  let swan = false, swaps = 0;
  to(AR_DUCKLING_CYCLE + 1, clock => {
    const now = find('New swan').visible;
    assert.notEqual(now, find('Duckling').visible, 'always exactly one of them');
    const t = clock % AR_DUCKLING_CYCLE, changing = [S.toSwan, S.toDuckling].some(([a, b]) => t > a + .1 && t < b - .1);
    if (changing) assert.ok(change.visible);
    else if ([S.duckling, S.swan].some(([a, b]) => t > a + .1 && t < b - .1)) assert.ok(!change.visible);
    if (now === swan) return;
    swan = now;
    swaps++;
    assert.ok(egg.material.opacity > .98);
    const shell = box('AR glowing egg'), bird = box(names[+now]);
    const [center, half] = [shell.getCenter(new THREE.Vector3()), shell.getSize(new THREE.Vector3()).multiplyScalar(.5)];
    const p = new THREE.Vector3();
    find(names[+now]).traverseVisible(node => {
      if (!node.isMesh) return;
      for (let i = 0; i < node.geometry.attributes.position.count; i++) {
        p.fromBufferAttribute(node.geometry.attributes.position, i).applyMatrix4(node.matrixWorld).sub(center).divide(half);
        assert.ok(p.length() < 1.02, `${names[+now]}: ${node.name} is inside the egg (${p.length().toFixed(2)})`);
      }
    });
    assert.ok(bird.min.y >= -.01);
  });
  assert.equal(swaps, 2);
});

test('the swan flies a round and lands, everything moves smoothly and stays above the surface', () => {
  const { find, to, box } = setup();
  const feathers = find('AR change feathers'), matrix = new THREE.Matrix4();
  let before = null, highest = 0, frame = 0;
  to(AR_DUCKLING_CYCLE * 2, clock => {
    const swan = find('New swan').visible, bird = find(swan ? 'New swan' : 'Duckling'), at = bird.position.clone();
    if (before?.swan === swan) assert.ok(at.distanceTo(before.at) < .12, `smooth at ${clock.toFixed(2)}`);
    before = { swan, at };
    if (swan) highest = Math.max(highest, bird.getWorldPosition(new THREE.Vector3()).y);
    if (frame++ % 6) return;
    assert.ok(box(swan ? 'New swan' : 'Duckling').min.y > -.03, `above the surface at ${clock.toFixed(2)}`);
    if (find('AR change').visible) for (let i = 0; i < feathers.count; i++) {
      feathers.getMatrixAt(i, matrix);
      assert.ok(matrix.elements.every(Number.isFinite) && matrix.elements[13] > 0, `feather ${i} at ${clock.toFixed(2)}`);
    }
  });
  assert.ok(highest > .25, `${highest} m`);
});

test('with reduced motion he stays in his place but still changes', () => {
  const { find, to } = setup({ reducedMotion: () => true });
  to(between(S.swan));
  assert.ok(find('New swan').visible);
  to(AR_DUCKLING_CYCLE, () => { for (const name of ['Duckling', 'New swan']) assert.ok(find(name).position.length() < 1e-6 && find(name).rotation.y === 0); });
});
