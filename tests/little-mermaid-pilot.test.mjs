import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/little-mermaid/index.js';
import { buildScene, measureScene } from './helpers/story-checks.mjs';
import { createSandCaustic, createKelpBlade } from '../stories/little-mermaid/underwater-pilot.js';

const factories = story.load().sceneFactories;
test('the pilot uses a compact color texture and a small indexed kelp blade', () => {
  const map = createSandCaustic(THREE);
  assert.equal(map.image.width, 128);
  assert.equal(map.image.height, 128);
  assert.equal(map.image.data.byteLength, 128 * 128 * 4);
  assert.equal(map.colorSpace, THREE.SRGBColorSpace);
  assert.equal(map.wrapS, THREE.RepeatWrapping);
  assert.equal(map.generateMipmaps, true);
  assert.ok(map.image.data.some(v => v === 218) && map.image.data.some(v => v === 255));
  const blade = createKelpBlade(THREE);
  assert.equal(blade.attributes.position.count, 21);
  assert.equal(blade.index.count, 72);
  assert.ok(blade.attributes.normal.array.every(Number.isFinite));
  blade.dispose(); map.dispose();
});

test('only scene 1 enables pilot geometry, caustics and moving shadows; texture resets and is disposed', () => {
  const { loader, scene } = buildScene(factories, 0);
  const floor = scene.scene.getObjectByName('Sea floor'), map = floor.material.map;
  assert.ok(map?.isDataTexture);
  assert.ok(floor.receiveShadow);
  const light = scene.scene.children.find(n => n.isDirectionalLight);
  assert.ok(light.castShadow);
  assert.equal(light.shadow.mapSize.x, 512);
  assert.equal(light.shadow.intensity, .42);
  assert.equal(scene.tapTargets.length, 38);
  assert.ok(scene.scene.getObjectByName('Mermaid tail scales').material.flatShading === false);
  const ray = scene.scene.getObjectByName('Light ray');
  assert.equal(ray.geometry.attributes.color.itemSize, 4);
  assert.equal(ray.material.vertexColors, true);
  scene.update(1 / 60);
  assert.ok(map.offset.length() > 0);
  scene.reset();
  assert.deepEqual(map.offset.toArray(), [0, 0]);
  const counts = measureScene(scene.scene);
  assert.ok(counts.meshes <= 266 && counts.triangles <= 150000, JSON.stringify(counts));
  let disposed = 0;
  map.addEventListener('dispose', () => disposed++);
  loader.unload();
  assert.equal(disposed, 1);
  const second = buildScene(factories, 1);
  try {
    assert.equal(second.scene.scene.getObjectByName('Sea floor').material.map, null);
    assert.equal(second.scene.scene.getObjectByName('Mermaid tail scales').material.flatShading, true);
  } finally { second.loader.unload(); }
});
