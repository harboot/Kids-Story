import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/little-mermaid/index.js';
import { buildScene, measureScene } from './helpers/story-checks.mjs';
import { surfaceHeight } from '../stories/little-mermaid/night-sea.js';

const factories = story.load().sceneFactories;
test('beach visual pilot uses sand grain, coastal water color, instanced clouds and bounded shadows', () => {
  const { loader, scene } = buildScene(factories, 4);
  try {
    const world = scene.scene, sand = world.getObjectByName('Beach'), sea = world.getObjectByName('Morning sea');
    assert.ok(sand.material.map?.isDataTexture && sand.receiveShadow);
    assert.equal(sand.material.map.image.width, 128);
    const sun = world.children.find(n => n.isDirectionalLight);
    assert.ok(sun.castShadow && sun.shadow.mapSize.x === 512);
    assert.ok(sea.material.isMeshPhongMaterial && sea.material.vertexColors && !sea.material.transparent);
    const p = sea.geometry.attributes.position, color = sea.geometry.attributes.color;
    assert.equal(p.count, 73 * 49);
    scene.update(1 / 60);
    assert.ok(color.array.every(Number.isFinite));
    for (const i of [0, 100, 1300, p.count - 1]) assert.ok(Math.abs(p.getY(i) - (surfaceHeight(p.getX(i), p.getZ(i), 1 / 60, .6) - .02)) < 1e-6);
    const before = color.array.slice();
    scene.update(1 / 60);
    assert.ok(color.array.some((v, i) => v !== before[i]));
    const clouds = world.getObjectByName('Instanced morning clouds');
    assert.ok(clouds.isInstancedMesh && clouds.count === 24);
    world.traverse(n => {
      if (n.geometry?.attributes.position) assert.ok(n.geometry.attributes.position.array.every(Number.isFinite), n.name);
    });
    assert.equal(world.getObjectByName('Mermaid tail scales').material.flatShading, false);
    const maps = new Set();
    world.traverse(n => { if (n.material?.map) maps.add(n.material.map); });
    assert.equal(maps.size, 2);
    let disposed = 0;
    for (const map of maps) map.addEventListener('dispose', () => disposed++);
    const counts = measureScene(world);
    assert.ok(counts.meshes <= 215 && counts.triangles <= 120000, JSON.stringify(counts));
    assert.equal(scene.tapTargets.length, 10);
    loader.unload();
    assert.equal(disposed, 2);
  } finally { loader.unload(); }
});

test('the palace coast still uses its original materials and cloud layout', () => {
  const { loader, scene } = buildScene(factories, 5);
  try {
    const world = scene.scene;
    assert.ok(!world.getObjectByName('Beach').material.map);
    assert.ok(world.getObjectByName('Morning sea').material.isMeshLambertMaterial);
    assert.ok(!world.getObjectByName('Instanced morning clouds'));
  } finally { loader.unload(); }
});
