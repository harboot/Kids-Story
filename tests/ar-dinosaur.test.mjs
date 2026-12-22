import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import { createTriceratopsAR, createStegosaurusAR, createVelociraptorAR, createAnkylosaurusAR, createParasaurolophusAR, createDilophosaurusAR, createBrachiosaurusAR, createSpinosaurusAR, createTyrannosaurusAR, createArgentinosaurusAR, AR_DINOSAUR_LENGTH } from '../stories/dinosaur-world/ar-adapter.js';
import story from '../stories/dinosaur-world/index.js';
import { disposeObjectTree } from '../core/scene-loader.js';

test('Dinosaur World registers every dinosaur scene for AR', () => {
  assert.deepEqual(Object.keys(story.arModels), story.load().sceneFactories.map(scene => scene.id));
  assert.equal(story.arModels.triceratops, createTriceratopsAR);
  assert.equal(story.arModels.stegosaurus, createStegosaurusAR);
  assert.equal(story.arModels.velociraptor, createVelociraptorAR);
  assert.equal(story.arModels.ankylosaurus, createAnkylosaurusAR);
  assert.equal(story.arModels.parasaurolophus, createParasaurolophusAR);
  assert.equal(story.arModels.dilophosaurus, createDilophosaurusAR);
  assert.equal(story.arModels.brachiosaurus, createBrachiosaurusAR);
  assert.equal(story.arModels.spinosaurus, createSpinosaurusAR);
  assert.equal(story.arModels.tyrannosaurus, createTyrannosaurusAR);
  assert.equal(story.arModels.argentinosaurus, createArgentinosaurusAR);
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
  object.updateWorldMatrix(true, true);
  const bounds = new THREE.Box3();
  object.traverseVisible(node => { if (node.isMesh) bounds.expandByObject(node, true); });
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
  object.updateWorldMatrix(true, true);
  const bounds = new THREE.Box3();
  object.traverseVisible(node => { if (node.isMesh) bounds.expandByObject(node, true); });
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

function checkNewARModel(factory, species, measure, verify) {
  const content = factory({ THREE });
  const { object } = content;
  assert.equal(object.name, 'AR ' + species);
  object.updateWorldMatrix(true, true);
  const bounds = new THREE.Box3();
  object.traverseVisible(node => { if (node.isMesh) bounds.expandByObject(node, true); });
  const size = bounds.getSize(new THREE.Vector3());
  assert.ok(Math.abs(Math.max(size.x, size.z) - AR_DINOSAUR_LENGTH) < .0001);
  assert.ok(Math.abs(bounds.min.y) < .0001);
  assert.ok(Math.abs(bounds.min.z + bounds.max.z) < .0001);
  const torso = object.getObjectByName('Breathing torso');
  object.position.set(1, 2, -3);
  const original = object.position.clone(), metrics = {};
  let breath = 0;
  for (let i = 0; i < 400; i++) {
    content.update(.05);
    breath = Math.max(breath, Math.abs(torso.scale.x - 1));
    measure(object, metrics, (i + 1) * .05);
  }
  assert.ok(breath > .01, 'idle breathing');
  verify(metrics);
  assert.deepEqual(object.position.toArray(), original.toArray(), 'no root motion');
  assert.equal(content.onTap, undefined);
  disposeObjectTree(object);
}

test('AR Ankylosaurus is grounded and automatically swings club tail, stomps and feeds', () => {
  checkNewARModel(createAnkylosaurusAR, 'Ankylosaurus', (object, m) => {
    assert.ok(object.getObjectByName('Tail club'));
    m.sweep = Math.max(m.sweep ?? 0, Math.abs(object.getObjectByName('Tail').rotation.y));
    m.stomp = Math.max(m.stomp ?? 0, ...object.children[0].children.filter(n =>
      n.name === 'Foreleg' || n.name === 'Hindleg').map(n => n.position.y));
    m.eat = Math.max(m.eat ?? 0, object.getObjectByName('Lower jaw').rotation.x);
  }, m => {
    assert.ok(m.sweep > .5, 'automatic tail sweep');
    assert.ok(m.stomp > 1.15, 'automatic stomp');
    assert.ok(m.eat > .15, 'automatic feeding');
  });
});

test('AR Parasaurolophus is grounded and automatically calls, nods and feeds', () => {
  checkNewARModel(createParasaurolophusAR, 'Parasaurolophus', (object, m) => {
    const neck = object.getObjectByName('Neck'), head = object.getObjectByName('Head');
    m.call = Math.min(m.call ?? 0, neck.rotation.x);
    m.nod = Math.max(m.nod ?? 0, Math.abs(head.rotation.x));
    m.eat = Math.max(m.eat ?? 0, neck.rotation.x);
  }, m => {
    assert.ok(m.call < -.18, 'automatic trumpet gesture');
    assert.ok(m.nod > .1, 'automatic head movement');
    assert.ok(m.eat > .6, 'automatic feeding');
  });
});

test('AR Dilophosaurus calls, displays and feeds automatically', () => {
  checkNewARModel(createDilophosaurusAR, 'Dilophosaurus', (o, m, t) => {
    const neck = o.getObjectByName('Neck'), jaw = o.getObjectByName('Lower jaw');
    if (t >= 3.5 && t < 7) m.call = Math.max(m.call ?? 0, jaw.rotation.x);
    if (t >= 9 && t < 13) m.display = Math.max(m.display ?? 0, Math.abs(neck.rotation.y));
    if (t >= 14.5 && t < 18) m.eat = Math.max(m.eat ?? 0, neck.rotation.x);
  }, m => {
    assert.ok(m.call > .35); assert.ok(m.display > .3); assert.ok(m.eat > .6);
  });
});

test('AR Brachiosaurus preserves its animated continuous neck, calls, nods and browses', () => {
  checkNewARModel(createBrachiosaurusAR, 'Brachiosaurus', (o, m, t) => {
    const neck = o.getObjectByName('Continuous neck surface'), head = o.getObjectByName('Head');
    assert.ok(neck && head);
    assert.equal(neck.geometry.attributes.position.usage, THREE.DynamicDrawUsage);
    m.initial ??= neck.geometry.attributes.position.array.slice();
    m.changed ||= neck.geometry.attributes.position.array.some((v, i) => Math.abs(v - m.initial[i]) > .1);
    if (t >= 3.5 && t < 7) m.call = Math.max(m.call ?? 0, o.getObjectByName('Lower jaw').rotation.x);
    if (t >= 9 && t < 13) m.nod = Math.max(m.nod ?? 0, Math.abs(head.position.x));
    if (t >= 14.5 && t < 18) m.browse = Math.max(m.browse ?? 0, head.rotation.x);
  }, m => {
    assert.ok(m.changed); assert.ok(m.call > .15); assert.ok(m.nod > .3); assert.ok(m.browse > .12);
  });
});

test('AR Spinosaurus calls, sweeps paddle tail and performs dry-land hunting without virtual water', () => {
  checkNewARModel(createSpinosaurusAR, 'Spinosaurus', (o, m, t) => {
    assert.equal(o.children[0].rotation.y, 0, 'faces forward before AR placement rotates root');
    assert.equal(o.getObjectByName('Caught fish').visible, false, 'no invented water or fish');
    if (t >= 3.5 && t < 7) m.call = Math.max(m.call ?? 0, o.getObjectByName('Lower jaw').rotation.x);
    if (t >= 9 && t < 13) m.tail = Math.max(m.tail ?? 0, Math.abs(o.getObjectByName('Paddle tail').rotation.y));
    if (t >= 14.5 && t < 18) {
      m.hunt = Math.max(m.hunt ?? 0, o.getObjectByName('Neck').rotation.x);
      m.chew = Math.max(m.chew ?? 0, o.getObjectByName('Lower jaw').rotation.x);
    }
  }, m => {
    assert.ok(m.call > .25); assert.ok(m.tail > .25); assert.ok(m.hunt > .18); assert.ok(m.chew > .18);
  });
});

test('AR Tyrannosaurus calls, stomps and eats automatically', () => {
  checkNewARModel(createTyrannosaurusAR, 'Tyrannosaurus', (o, m, t) => {
    if (t >= 3.5 && t < 7) m.call = Math.max(m.call ?? 0, o.getObjectByName('Lower jaw').rotation.x);
    if (t >= 9 && t < 13) m.stomp = Math.max(m.stomp ?? 0, ...o.children[0].children.filter(n =>
      n.name === 'Powerful hind leg').map(n => n.position.y));
    if (t >= 14.5 && t < 18) {
      m.eat = Math.max(m.eat ?? 0, o.getObjectByName('Muscular neck').rotation.x);
      m.chew = Math.max(m.chew ?? 0, o.getObjectByName('Lower jaw').rotation.x);
    }
  }, m => {
    assert.ok(m.call > .4); assert.ok(m.stomp > 3.55); assert.ok(m.eat > .23); assert.ok(m.chew > .18);
  });
});

test('AR Argentinosaurus preserves its animated neck, calls, stomps and browses', () => {
  checkNewARModel(createArgentinosaurusAR, 'Argentinosaurus', (o, m, t) => {
    const neck = o.getObjectByName('Continuous neck surface');
    assert.ok(neck);
    m.initial ??= neck.geometry.attributes.position.array.slice();
    m.changed ||= neck.geometry.attributes.position.array.some((v, i) => Math.abs(v - m.initial[i]) > .1);
    if (t >= 3.5 && t < 7) m.call = Math.max(m.call ?? 0, o.getObjectByName('Lower jaw').rotation.x);
    const leg = o.children[0].children.filter(n => n.name === 'Foreleg');
    m.base ??= Math.max(...leg.map(n => n.position.y));
    if (t >= 9 && t < 13) m.stomp = Math.max(m.stomp ?? 0, ...leg.map(n => n.position.y - m.base));
    if (t >= 14.5 && t < 18) m.browse = Math.max(m.browse ?? 0, o.getObjectByName('Head').rotation.x);
  }, m => {
    assert.ok(m.changed); assert.ok(m.call > .15); assert.ok(m.stomp > .4); assert.ok(m.browse > .12);
  });
});
