import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/apple-journey/index.js';
import { reading } from '../stories/apple-journey/reading.js';
import id from '../stories/apple-journey/lang/id.js';
import { AR_BODY_HEIGHT, AR_ORGANS, createBodyAR } from '../stories/apple-journey/ar-adapter.js';

test('the apple story closes with a reading page, the only one that offers AR', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.scenes.length, 11); assert.equal(story.scenes.at(-1).kind, 'reading'); assert.equal(story.load().sceneFactories.at(-1).id, 'full-story');
  assert.ok(reading.sources.every(({ url }) => url.startsWith('https://')));
  assert.equal(id.reading.facts.length, reading.facts.length); assert.equal(id.reading.sections.length, reading.sections.length); assert.ok(id.ar.place);
});

test('a solid child 80 cm high stands on the floor, with every organ inside and no apple', () => {
  const content = createBodyAR({ THREE }), { object } = content; object.updateMatrixWorld(true);
  const child = object.getObjectByName('AR child'), body = new THREE.Box3().setFromObject(child, true);
  assert.ok(Math.abs(body.max.y - AR_BODY_HEIGHT) < .02, `${body.max.y} m`); assert.ok(Math.abs(body.min.y) < .015, `feet at ${body.min.y}`);
  for (const name of AR_ORGANS) { const organ = object.getObjectByName(name); assert.ok(organ, name); assert.ok(body.containsPoint(new THREE.Box3().setFromObject(organ, true).getCenter(new THREE.Vector3())), `${name} is inside`); }
  let meshes = 0; object.traverse(node => { if (node.isMesh) { meshes++; assert.ok(!node.material.transparent || /shadow/.test(node.name), `${node.name} is see-through`); } assert.ok(!/pipo|apple|peel|hit area/i.test(node.name), node.name); });
  assert.ok(meshes < 150, `${meshes} meshes`); assert.equal(content.onTap, undefined);
});

test('the heart beats and the lungs breathe, but not with reduced motion', () => {
  for (const calm of [false, true]) {
    const { object, update } = createBodyAR({ THREE, reducedMotion: () => calm }), heart = object.getObjectByName('AR heart'), lungs = object.getObjectByName('AR lungs');
    let beat = 1, breath = 1;
    for (let i = 0; i < 300; i++) { update(1 / 30); beat = Math.max(beat, heart.scale.x); breath = Math.max(breath, lungs.scale.x); }
    if (calm) assert.ok(beat === 1 && breath === 1); else assert.ok(beat > 1.08 && breath > 1.05);
  }
});
