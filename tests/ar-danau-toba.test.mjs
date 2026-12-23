import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/danau-toba/index.js';
import { AR_LEAP_HEIGHT, AR_SWIM_RADIUS, createDanauTobaAR } from '../stories/danau-toba/ar-adapter.js';
import { AR_FISH_LENGTH } from '../stories/danau-toba/ar-fish.js';
import { disposeObjectTree } from '../core/scene-loader.js';

test('only the closing page of Danau Toba offers AR', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.arModels['full-story'], createDanauTobaAR);
  assert.equal(story.load().sceneFactories.at(-1).id, 'full-story');
});

test('the fish swims in the floor, leaps right out of it and dives back, with ripples', () => {
  const { object, update } = createDanauTobaAR({ THREE });
  const fish = object.getObjectByName('AR golden fish'), sheet = object.getObjectByName('AR floor sheet');
  assert.ok(sheet.material.colorWrite === false && sheet.material.depthWrite && sheet.renderOrder < fish.renderOrder, 'the sheet hides what is below the floor');
  assert.ok(Math.abs(sheet.position.y) < 1e-9);
  const rings = object.children.filter(node => node.name === 'AR ripple'), box = new THREE.Box3(), size = new THREE.Vector3();
  const places = fish.geometry.attributes.position, before = new Float32Array(places.array);
  let highest = 0, half = 0, clear = 0, leaps = 0, wasClear = false, hidden = 0, fastest = 0, silent = 0;
  for (let frame = 0; frame < 60 * 30; frame++) {
    before.set(places.array);
    update(1 / 60);
    box.setFromBufferAttribute(places);
    assert.ok(places.array.every(Number.isFinite));
    for (let i = 0; i < places.array.length; i++) fastest = Math.max(fastest, Math.abs(places.array[i] - before[i]));
    box.getSize(size);
    assert.ok(Math.max(size.x, size.y, size.z) < AR_FISH_LENGTH * 1.15, 'it keeps its size');
    assert.ok(size.length() > AR_FISH_LENGTH * .6, 'and is never crumpled');
    for (const v of [box.min.x, box.max.x, box.min.z, box.max.z]) assert.ok(Math.abs(v) < AR_SWIM_RADIUS + .2);
    highest = Math.max(highest, box.max.y);
    if (box.min.y < 0 && box.max.y > .02) half++;
    if (box.max.y < 0) hidden++;
    if (box.min.y > 0) clear++;
    if (box.min.y > 0 && !wasClear) leaps++;
    wasClear = box.min.y > 0;
    const shown = rings.filter(ring => ring.visible);
    if (box.min.y < 0 && box.max.y > .1 && !shown.length) silent++;
    for (const ring of shown) assert.ok(ring.position.y > .004 && ring.position.y < .01 && ring.scale.x < .5);
  }
  assert.ok(highest > AR_LEAP_HEIGHT, `${highest.toFixed(2)} m`);
  assert.ok(leaps >= 2 && clear > 20, `${leaps} leaps, ${clear} frames in the air`);
  assert.ok(half > 300, 'it is often half in the floor');
  assert.ok(hidden > 60, 'and sometimes under it');
  assert.equal(silent, 0, 'it never breaks the floor without ripples');
  assert.ok(fastest < .06, `calm: ${fastest.toFixed(3)} m in one frame`);
  let meshes = 0;
  object.traverse(node => { if (node.isMesh) meshes++; });
  assert.ok(meshes < 40);
  disposeObjectTree(object);
});

test('its body is bent, not torn: neighbours stay close in the tightest turn', () => {
  const { object, update } = createDanauTobaAR({ THREE });
  const places = object.getObjectByName('AR golden fish').geometry.attributes.position, a = new THREE.Vector3(), b = new THREE.Vector3();
  const edge = (i, k) => a.fromBufferAttribute(places, i + k).distanceTo(b.fromBufferAttribute(places, i + (k + 1) % 3));
  const level = Array.from({ length: places.count }, (_, i) => edge(i - i % 3, i % 3)); // swimming along the floor
  for (let frame = 0; frame < 300; frame++) {
    update(.05);
    level.forEach((length, i) => { const now = edge(i - i % 3, i % 3); assert.ok(now < length * 2 + .01, `an edge of ${length.toFixed(3)} m became ${now.toFixed(3)} m`); });
  }
  disposeObjectTree(object);
});
