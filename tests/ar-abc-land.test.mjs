import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/abc-land/index.js';
import { reading } from '../stories/abc-land/reading.js';
import { AR_LETTER_SIZE, AR_PARADE_ROUND, AR_PARADE_SPAN, createLetterParadeAR } from '../stories/abc-land/ar-adapter.js';

const ALPHABET = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], STEP = 1 / 30, HALF = AR_PARADE_SPAN / 2;
const setup = options => {
  const content = createLetterParadeAR({ THREE, ...options }), { object } = content;
  const letters = ALPHABET.map(letter => object.getObjectByName(`AR letter ${letter}`));
  const x = root => root.position.x * AR_LETTER_SIZE;
  return { content, object, letters, x, between: () => letters.filter(root => root.visible && Math.abs(x(root)) < HALF) };
};
const nameOf = root => root.name.at(-1);

test('ABC Land closes with a page of facts, the only one that offers AR', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.scenes.at(-1).kind, 'reading');
  assert.equal(story.load().sceneFactories.at(-1).id, 'full-story');
  assert.ok(!/legend/i.test(story.scenes.at(-1).text));
  assert.ok(reading.facts.length >= 4 && reading.sources.every(({ url }) => url.startsWith('https://')));
});

test('the parade is A to Z only, every letter a solid of the right size on two legs', () => {
  const { object, letters } = setup();
  const named = []; object.traverse(node => { if (/^AR letter .$/.test(node.name)) named.push(nameOf(node)); });
  assert.deepEqual(named, ALPHABET);
  let triangles = 0; object.traverse(node => { if (node.isMesh && !node.isInstancedMesh) triangles += (node.geometry.index?.count ?? node.geometry.attributes.position.count) / 3; });
  assert.ok(triangles < 80000, `${triangles} triangles`);
  object.updateMatrixWorld(true);
  for (const root of letters) {
    const size = new THREE.Box3().setFromObject(root.getObjectByName('Letter body'), true).getSize(new THREE.Vector3());
    assert.ok(Math.abs(size.y - AR_LETTER_SIZE) < .012, `${nameOf(root)} is ${size.y.toFixed(3)} m high`);
    assert.equal(root.children.filter(child => child.name === 'Letter leg').length, 2);
  }
});

test('out of the right portal and into the left one: A B C reads from left to right, round after round', () => {
  const { content, letters, x, between } = setup(), order = [];
  let last = letters.map(x), seen = letters.map(root => root.visible), most = 0;
  for (let clock = 0; clock < AR_PARADE_ROUND * 3; clock += STEP) {
    content.update(STEP);
    letters.forEach((root, i) => {
      if (root.visible && seen[i]) assert.ok(x(root) < last[i] && last[i] - x(root) < .01, `${nameOf(root)} walks evenly to the left`);
      if (root.visible !== seen[i]) assert.ok(Math.abs(x(root)) > HALF + .03, `${nameOf(root)} changes only behind a portal`);
      if (root.visible && !seen[i]) { assert.ok(x(root) > 0, 'it comes out on the right'); order.push(nameOf(root)); }
    });
    last = letters.map(x); seen = letters.map(root => root.visible);
    const row = between().sort((a, b) => x(a) - x(b)).map(root => ALPHABET.indexOf(nameOf(root)));
    row.slice(1).forEach((letter, i) => assert.equal(letter, (row[i] + 1) % 26, 'the next letter stands to the right'));
    most = Math.max(most, row.length);
    if (clock > 16) assert.ok(row.length >= 4, `${row.length} letters at ${clock.toFixed(1)} s`);
  }
  assert.ok(most <= 10 && order.length > 26 * 2);
  order.forEach((letter, i) => { if (i) assert.equal(ALPHABET.indexOf(letter), (ALPHABET.indexOf(order[i - 1]) + 1) % 26); });
});

test('the feet stay on the floor, neighbours never touch, and a letter hops only in the middle', () => {
  for (const calm of [false, true]) {
    const { content, object, x, between } = setup({ reducedMotion: () => calm });
    let hops = 0;
    for (let i = 0; i < 30 * 30; i++) {
      content.update(STEP);
      if (i % 6) continue;
      object.updateMatrixWorld(true);
      const boxes = between().sort((a, b) => x(a) - x(b)).map(root => {
        const box = new THREE.Box3();
        root.traverse(node => { if (node.isMesh && !/shadow/.test(node.name)) box.expandByObject(node, true); });
        assert.ok(box.min.y > -.008, `${nameOf(root)} sinks to ${box.min.y.toFixed(3)}`);
        if (box.min.y > .02) { hops++; assert.ok(Math.abs(x(root)) < .15, 'only in the middle'); }
        return box;
      });
      boxes.slice(1).forEach((box, k) => assert.ok(box.min.x > boxes[k].max.x - .002, 'room between two letters'));
    }
    assert.equal(hops > 0, !calm);
  }
});

test('behind each portal an invisible cover hides the letters that are not on their way', () => {
  const { content, object, letters } = setup();
  const covers = []; object.traverse(node => { if (node.name === 'Portal cover') covers.push(node); });
  const swirl = object.getObjectByName('Portal swirl');
  assert.equal(covers.length, 2);
  for (const cover of covers) assert.ok(!cover.material.colorWrite && cover.material.depthWrite && cover.renderOrder > swirl.renderOrder && cover.renderOrder < 0, 'after the portal, before the letters');
  const ray = new THREE.Raycaster(), eye = new THREE.Vector3(), point = new THREE.Vector3();
  // From in front and from the sides, what is beyond the disc is behind a cover or the disc.
  let checked = 0;
  for (let i = 0; i < 30 * 40; i++) {
    content.update(STEP);
    if (i % 15) continue;
    object.updateMatrixWorld(true);
    const walls = []; object.traverse(node => { if (/^Portal (cover|swirl)$/.test(node.name)) walls.push(node); });
    for (const root of letters) if (root.visible && Math.abs(root.position.x) * AR_LETTER_SIZE > HALF + .03) for (const [ex, ey, ez] of [[0, 1.2, 1.5], [-1.2, 1.4, 1.2], [1.2, .9, 1.2], [0, 1.4, -1.5]]) {
      point.setFromMatrixPosition(root.getObjectByName('Letter body').matrixWorld).y += AR_LETTER_SIZE / 2;
      eye.set(ex, ey, ez);
      const far = eye.distanceTo(point);
      ray.set(eye, point.clone().sub(eye).normalize());
      assert.ok(ray.intersectObjects(walls, false).some(hit => hit.distance < far), `${nameOf(root)} is hidden from ${ex}, ${ez}`);
      checked++;
    }
  }
  assert.ok(checked > 50);
});
