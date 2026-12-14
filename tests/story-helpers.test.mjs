import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readdirSync, readFileSync } from 'node:fs';
import * as THREE from '../vendor/three.module.min.js';
import { toTapTarget } from '../core/story-scene.js';
import { createCueSound, knownSound } from '../core/story-sound.js';
import { mergeRigidParts } from '../core/merge-parts.js';
import { storyMetadata } from '../stories/catalog.js';

test('toTapTarget: the object is what a tap picks, the hit box its hit area, and a cinematic only when given', () => {
  const object = {}, hit = {}, onTap = () => {}, cinematic = () => null;
  assert.deepEqual(toTapTarget({ id: 'pip', object, hit, onTap }), { id: 'pip', object, pickObject: object, hitArea: hit, onTap });
  assert.equal(toTapTarget({ id: 'pip', object, hit, onTap, cinematic }).cinematic, cinematic);
});

test('createCueSound plays a story cue by name and nothing for an unknown name', () => {
  const played = [];
  const SOUNDS = { pop: [[1]] };
  const sound = createCueSound({ playCue(cue) { played.push(cue); return true; } }, SOUNDS);
  assert.equal(sound('pop'), true);
  assert.equal(sound('nope'), false);
  assert.equal(sound('constructor'), false);
  assert.deepEqual(played, [SOUNDS.pop]);
  assert.equal(createCueSound(null, SOUNDS)('pop'), false, 'no audio, no sound');
  assert.equal(knownSound(SOUNDS, 'pop'), true);
  assert.throws(() => createCueSound({}), TypeError);
});

for (const id of Object.keys(storyMetadata)) test(`${id}: every sound a scene names in sound('…') exists`, async () => {
  const { SOUNDS } = await import(`../stories/${id}/audio.js`);
  const folder = new URL(`../stories/${id}/`, import.meta.url);
  for (const file of readdirSync(folder).filter(name => name.endsWith('.js'))) {
    for (const [, key] of readFileSync(new URL(file, folder), 'utf8').matchAll(/\bsound\(\s*'([\w-]+)'/g))
      assert.ok(knownSound(SOUNDS, key), `${id}/${file}: sound('${key}') is not in SOUNDS`);
  }
});

test('mergeRigidParts (core) bakes plain parts that share a parent and material, and leaves named parts alone', () => {
  const root = new THREE.Group(), material = new THREE.MeshLambertMaterial(), box = new THREE.BoxGeometry();
  for (let i = 0; i < 3; i++) { const mesh = new THREE.Mesh(box, material); mesh.position.x = i; root.add(mesh); }
  const named = new THREE.Mesh(box, material); named.name = 'Moving part'; root.add(named);
  const { before, after } = mergeRigidParts(THREE, root);
  assert.equal(before, 3);
  assert.equal(after, 1);
  assert.equal(root.children.length, 2);
  assert.ok(root.children.includes(named));
});
