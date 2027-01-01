import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/little-mermaid/index.js';
import { buildScene, measureScene } from './helpers/story-checks.mjs';
import { surfaceHeight } from '../stories/little-mermaid/night-sea.js';

const factories = story.load().sceneFactories;

test('birthday visual finish retains opaque animated water, soft gradients and bounded ship geometry', () => {
  const { loader, scene } = buildScene(factories, 2);
  try {
    const world = scene.scene, water = world.getObjectByName('Sea surface');
    assert.ok(water.material.isMeshPhongMaterial && water.material.flatShading);
    assert.equal(water.material.transparent, false);
    assert.equal(water.geometry.attributes.position.count, 61 * 61);
    const pos = water.geometry.attributes.position;
    scene.update(1 / 60);
    for (const i of [0, 61, 1000, 3720]) {
      assert.ok(Math.abs(pos.getY(i) - surfaceHeight(pos.getX(i), pos.getZ(i), 1 / 60)) < 1e-6);
    }
    for (const name of ['Moon halo', 'Moonlight path']) {
      const mesh = world.getObjectByName(name);
      const alpha = mesh.geometry.attributes.color;
      assert.ok(mesh.material.vertexColors && !mesh.material.depthWrite);
      assert.equal(alpha.itemSize, 4);
      assert.equal(alpha.getW(0), 0);
      assert.ok(Array.from({ length: alpha.count }, (_, i) => alpha.getW(i)).some(a => a > .9));
    }
    assert.equal(world.getObjectByName('Moonlight path').count, 70);
    const ship = world.getObjectByName('Ship'), maps = new Set(), sails = [];
    ship.traverse(node => {
      if (node.material?.map) maps.add(node.material.map);
      if (node.name === 'Curved birthday sail') sails.push(node);
    });
    assert.equal(maps.size, 1);
    const map = [...maps][0];
    assert.equal(map.image.width, 128);
    assert.equal(map.colorSpace, THREE.SRGBColorSpace);
    assert.equal(sails.length, 4);
    for (const sail of sails) {
      const p = sail.geometry.attributes.position;
      assert.ok(Array.from({ length: p.count }, (_, i) => p.getZ(i)).some(z => z > .3));
      assert.ok(sail.geometry.attributes.normal.array.every(Number.isFinite));
      assert.equal(sail.material.side, THREE.DoubleSide);
    }
    const fill = world.getObjectByName('Birthday lantern fill');
    assert.ok(fill.isPointLight && !fill.castShadow);
    assert.equal(world.getObjectByName('Mermaid tail scales').material.flatShading, false);
    const counts = measureScene(world);
    assert.ok(counts.meshes <= 180 && counts.triangles <= 160000, JSON.stringify(counts));
    assert.equal(scene.tapTargets.length, 11);
    let disposed = 0;
    map.addEventListener('dispose', () => disposed++);
    loader.unload();
    assert.equal(disposed, 1);
  } finally { loader.unload(); }
});

test('dawn keeps legacy sea and ship visuals', () => {
  for (const index of [9]) {
    const { loader, scene } = buildScene(factories, index);
    try {
      const world = scene.scene;
      assert.ok(world.getObjectByName('Sea surface').material.isMeshLambertMaterial);
      assert.equal(world.getObjectByName('Moon halo').material.vertexColors, false);
      assert.ok(!world.getObjectByName('Birthday lantern fill'));
      assert.ok(!world.getObjectByName('Curved birthday sail'));
    } finally { loader.unload(); }
  }
});

test('birthday sky, prince and Watch bursts originate near the top of the moon', () => {
  for (const mode of ['sky', 'prince', 'watch']) {
    const { loader, scene } = buildScene(factories, 2);
    try {
      const fireworks = scene.scene.getObjectByName('Fireworks');
      const moon = scene.scene.getObjectByName('Moon');
      const top = moon.position.y + 6.5;
      const target = scene.tapTargets.find(t => t.id === mode);
      if (mode === 'watch') scene.watch.start(); else target.onTap({});
      const matrix = new THREE.Matrix4();
      let seen = false;
      const frames = mode === 'watch' ? Math.ceil(scene.watch.duration * 60) : 360;
      for (let f = 0; f < frames && !seen; f++) {
        if (mode === 'watch') scene.watch.update(1 / 60);
        scene.update(1 / 60);
        for (let i = 0; i < fireworks.count; i++) {
          fireworks.getMatrixAt(i, matrix);
          if (matrix.elements[0] === 0 && matrix.elements[5] === 0) continue;
          const y = matrix.elements[13];
          assert.ok(y >= top - .85 && y <= top + .2, mode + ': ' + y);
          seen = true;
        }
      }
      assert.ok(seen, mode);
    } finally { loader.unload(); }
  }
});
