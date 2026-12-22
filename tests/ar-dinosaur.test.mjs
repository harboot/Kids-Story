import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import { createTriceratopsAR, createStegosaurusAR, createVelociraptorAR, AR_DINOSAUR_LENGTH } from '../stories/dinosaur-world/ar-adapter.js';
import story from '../stories/dinosaur-world/index.js';
import { disposeObjectTree } from '../core/scene-loader.js';

test('Dinosaur World registers the first three species for AR', () => {
  assert.deepEqual(Object.keys(story.arModels), ['triceratops', 'stegosaurus', 'velociraptor']);
  assert.equal(story.arModels.triceratops, createTriceratopsAR);
  assert.equal(story.arModels.stegosaurus, createStegosaurusAR);
  assert.equal(story.arModels.velociraptor, createVelociraptorAR);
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

test('AR Stegosaurus reuses the original grounded model and automatically nods, sweeps tail and eats', () => {
  const content = createStegosaurusAR({ THREE });
  const { object } = content;
  assert.equal(object.name, 'AR Stegosaurus');
  const bounds = new THREE.Box3().setFromObject(object, true);
  const size = bounds.getSize(new THREE.Vector3());
  assert.ok(Math.abs(Math.max(size.x, size.z) - AR_DINOSAUR_LENGTH) < .0001);
  assert.ok(Math.abs(bounds.min.y) < .0001);
  assert.ok(Math.abs(bounds.min.z + bounds.max.z) < .0001);
  const torso = object.getObjectByName('Breathing torso');
  const tail = object.getObjectByName('Tail');
  const neck = object.getObjectByName('Neck and head');
  const jaw = object.getObjectByName('Lower jaw');
  assert.ok(torso && tail && neck && jaw);
  object.position.set(1, 2, -3);
  const original = object.position.clone();
  let breath = 0, nod = 0, sweep = 0, chew = 0;
  for (let i = 0; i < 400; i++) {
    content.update(.05);
    breath = Math.max(breath, Math.abs(torso.scale.x - 1));
    nod = Math.min(nod, neck.rotation.x);
    sweep = Math.max(sweep, Math.abs(tail.rotation.y));
    chew = Math.min(chew, jaw.rotation.x);
  }
  assert.ok(breath > .01, 'idle breathing');
  assert.ok(nod < -.18, 'automatic nod');
  assert.ok(sweep > .4, 'automatic tail sweep');
  assert.ok(chew < -.12, 'automatic eating');
  assert.deepEqual(object.position.toArray(), original.toArray(), 'no root motion');
  assert.equal(content.onTap, undefined);
  disposeObjectTree(object);
});

test('AR Velociraptor is grounded, feathered, and automatically calls, displays and eats', () => {
  const content = createVelociraptorAR({ THREE });
  const { object } = content;
  assert.equal(object.name, 'AR Velociraptor');
  const bounds = new THREE.Box3().setFromObject(object, true);
  const size = bounds.getSize(new THREE.Vector3());
  assert.ok(Math.abs(Math.max(size.x, size.z) - AR_DINOSAUR_LENGTH) < .0001);
  assert.ok(Math.abs(bounds.min.y) < .0001);
  assert.ok(Math.abs(bounds.min.z + bounds.max.z) < .0001);
  assert.equal(object.getObjectByName('Hit area'), undefined);
  const torso = object.getObjectByName('Breathing torso');
  const neck = object.getObjectByName('Neck');
  const jaw = object.getObjectByName('Lower jaw');
  const arm = object.getObjectByName('Feathered forelimb');
  assert.ok(torso && neck && jaw && arm);
  assert.ok(object.getObjectByName('Balancing tail'));
  object.position.set(1, 2, -3);
  const original = object.position.clone();
  let breath = 0, call = 0, display = 0, eat = 0;
  for (let i = 0; i < 400; i++) {
    content.update(.05);
    breath = Math.max(breath, Math.abs(torso.scale.x - 1));
    call = Math.max(call, jaw.rotation.x);
    display = Math.max(display, Math.abs(arm.rotation.z));
    eat = Math.max(eat, neck.rotation.x);
  }
  assert.ok(breath > .01, 'idle breathing');
  assert.ok(call > .3, 'automatic call gesture');
  assert.ok(display > .6, 'automatic feathered display');
  assert.ok(eat > .6, 'automatic feeding');
  assert.deepEqual(object.position.toArray(), original.toArray(), 'no root motion');
  assert.equal(content.onTap, undefined);
  disposeObjectTree(object);
});
