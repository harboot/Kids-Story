import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createBubbles } from '../core/effects/bubbles.js';
import { seededRandom } from '../core/random.js';

test('bubbles rise, stay in one instanced mesh and recycle at the ceiling', () => {
  const scene = new THREE.Scene();
  const bubbles = createBubbles(THREE, scene, { count: 4, ceiling: 2 });
  assert.equal(scene.children.filter(child => child.isInstancedMesh).length, 1);
  assert.equal(bubbles.emit({ x: 0, y: 0, z: 0 }, { amount: 3, random: seededRandom(1) }), 3);
  assert.equal(bubbles.alive, 3);
  bubbles.update(.5);
  const matrix = new THREE.Matrix4(), position = new THREE.Vector3();
  bubbles.mesh.getMatrixAt(0, matrix);
  assert.ok(position.setFromMatrixPosition(matrix).y > 0, 'first bubble rose');
  for (let i = 0; i < 60; i++) bubbles.update(.1);
  assert.equal(bubbles.alive, 0);
});

test('a full pool reuses the oldest bubbles so a tap always shows some', () => {
  const bubbles = createBubbles(THREE, new THREE.Scene(), { count: 3 });
  bubbles.emit({ x: 0, y: 0, z: 0 }, { amount: 3 });
  assert.equal(bubbles.emit({ x: 1, y: 0, z: 0 }, { amount: 2 }), 2);
  assert.equal(bubbles.alive, 3);
  bubbles.clear();
  assert.equal(bubbles.alive, 0);
  assert.throws(() => createBubbles(THREE, new THREE.Scene(), { count: 0 }), RangeError);
});
