import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/little-mermaid/index.js';
import { buildScene, measureScene } from './helpers/story-checks.mjs';
import { surfaceHeight } from '../stories/little-mermaid/night-sea.js';

const factories = story.load().sceneFactories;
test('storm uses moving vertex-color crests, instanced clouds and wind-driven rain without changing water height', () => {
  const { loader, scene } = buildScene(factories, 3);
  try {
    const world = scene.scene;
    const water = world.getObjectByName('Sea surface');
    assert.ok(water.material.isMeshPhongMaterial && water.material.vertexColors && water.material.flatShading);
    assert.equal(water.material.transparent, false);
    const pos = water.geometry.attributes.position, color = water.geometry.attributes.color;
    assert.equal(pos.count, 61 * 61);
    assert.equal(color.count, pos.count);
    scene.update(1 / 60);
    const before = color.array.slice();
    for (let i = 0; i < pos.count; i++) assert.ok(Math.abs(pos.getY(i) - surfaceHeight(pos.getX(i), pos.getZ(i), 1 / 60, 2.3)) < 1e-6);
    assert.ok(Math.max(...color.array) > .25);
    assert.ok(color.array.every(Number.isFinite));
    const clouds = world.getObjectByName('Instanced storm clouds');
    assert.ok(clouds.isInstancedMesh && clouds.count === 45 && clouds.instanceColor);
    assert.ok(!clouds.material.flatShading);
    const rain = world.getObjectByName('Rain');
    const m = new THREE.Matrix4(), a = new THREE.Vector3(), b = new THREE.Vector3();
    assert.equal(rain.count, 260);
    rain.getMatrixAt(0, m); a.setFromMatrixPosition(m);
    scene.update(1 / 60);
    rain.getMatrixAt(0, m); b.setFromMatrixPosition(m);
    // Allow a wrap/reset on a new drop.
    if (b.y < a.y && b.x > a.x - 35) assert.ok(b.x > a.x);
    assert.ok(color.array.some((v, i) => before[i] !== v));
    assert.equal(scene.tapTargets.length, 9);
    const counts = measureScene(world);
    assert.ok(counts.meshes <= 155 && counts.triangles <= 80000, JSON.stringify(counts));
  } finally { loader.unload(); }
});

test('storm shares one wood texture for the ship, planks and debris; refined characters retain legacy tap targets', () => {
  const { loader, scene } = buildScene(factories, 3);
  try {
    const world = scene.scene;
    const maps = new Set(), sails = [];
    world.traverse(n => { if (n.material?.map) maps.add(n.material.map); if (n.name === 'Curved storm sail') sails.push(n); });
    assert.equal(maps.size, 1);
    assert.equal(sails.length, 4);
    assert.ok(!world.getObjectByName('Birthday lantern fill'));
    const map = [...maps][0];
    assert.equal(map, world.getObjectByName('Floating wreckage').material.map);
    assert.equal(map.image.width, 128);
    assert.equal(world.getObjectByName('Mermaid tail scales').material.flatShading, false);
    let disposed = 0;
    map.addEventListener('dispose', () => disposed++);
    loader.unload();
    assert.equal(disposed, 1);
  } finally { loader.unload(); }
});
