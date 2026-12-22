import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import { createTriceratopsAR, AR_DINOSAUR_LENGTH } from '../stories/dinosaur-world/ar-adapter.js';
import story from '../stories/dinosaur-world/index.js';
import { disposeObjectTree } from '../core/scene-loader.js';

test('Dinosaur World registers only Triceratops for the Phase 3 AR pilot', () => {
  assert.deepEqual(Object.keys(story.arModels), ['triceratops']);
  assert.equal(story.arModels.triceratops, createTriceratopsAR);
});
test('AR Triceratops uses the existing detailed model, fitted to one meter with its base grounded', () => {
  const { object } = createTriceratopsAR({ THREE });
  const bounds = new THREE.Box3().setFromObject(object, true);
  const dimensions = bounds.getSize(new THREE.Vector3());
  assert.ok(Math.abs(Math.max(dimensions.x, dimensions.z) - AR_DINOSAUR_LENGTH) < .0001);
  assert.ok(Math.abs(bounds.min.y) < .0001);
  assert.ok(Math.abs(bounds.min.z + bounds.max.z) < .0001);
  assert.ok(object.getObjectByName('Breathing torso'));
  assert.ok(object.getObjectByName('Neck and head'));
  assert.ok(object.getObjectByName('Tail'));
  assert.ok(object.getObjectByName('Lower jaw'));
  disposeObjectTree(object);
});
test('the AR dinosaur breathes and automatically cycles its existing stomp/eat actions without a tap', () => {
  const content = createTriceratopsAR({ THREE });
  const { object } = content;
  object.position.set(1, 2, -3);
  const initialPosition = object.position.clone();
  const torso = object.getObjectByName('Breathing torso'), jaw = object.getObjectByName('Lower jaw');
  const legs = [];
  object.traverse(node => { if (node.name === 'Foreleg' || node.name === 'Hindleg') legs.push(node); });
  const startScale = torso.scale.x;
  let breath = 0, maxLeg = 0, minJaw = 0;
  for (let i = 0; i < 400; i++) {
    content.update(.05);
    breath = Math.max(breath, Math.abs(torso.scale.x - startScale));
    // Stomp raises a leg beyond its ordinary idle weight shift.
    maxLeg = Math.max(maxLeg, ...legs.map(leg => leg.position.y));
    minJaw = Math.min(minJaw, jaw.rotation.x);
  }
  assert.ok(breath > .01);
  assert.ok(maxLeg > 1.42, 'automatic stomp');
  assert.ok(minJaw < -.12, 'automatic eating');
  assert.deepEqual(object.position.toArray(), initialPosition.toArray(), 'no root motion');
  assert.equal(content.onTap, undefined);
  disposeObjectTree(object);
});
