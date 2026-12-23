import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/pinocchio/index.js';
import { coloredMergeCandidates, mergeParts } from '../stories/pinocchio/merge-parts.js';
import { buildScene, checkMergeSafety } from './helpers/story-checks.mjs';

// The draw-call merge (core/merge-parts.js, through stories/pinocchio/merge-parts.js) bakes plain parts that share
// a parent and a material. That is only safe if no such part ever moves, turns,
// scales, hides or reshapes by itself: built without the merge, every scene is run
// through its opening and every tap (twice), and no candidate may change.
const FACTORIES = story.load().sceneFactories;

checkMergeSafety(story); // tests/helpers/story-checks.mjs

test('the merge cuts the draw calls of every scene', () => {
  for (const [index, entry] of FACTORIES.entries()) {
    if (story.scenes[index].kind === 'reading') continue;
    const count = enabled => {
      mergeParts.enabled = enabled;
      const loader = createSceneLoader(THREE, { services: { audio: { playCue() { return true; } } } });
      const scene = loader.load(entry, index);
      let meshes = 0;
      scene.scene.traverse(node => { if (node.isMesh) meshes++; });
      loader.unload();
      return meshes;
    };
    const before = count(false), after = count(true);
    mergeParts.enabled = true;
    assert.ok(after < before * .9, `${entry.id}: ${before} -> ${after}`);
  }
});

// Playtime Island merges parts of different colours too (mergeColoredParts), so there no
// candidate may change its colour either (a glowing part keeps its material and may twinkle).
const playtime = FACTORIES.findIndex(entry => entry.id === 'playtime');

test('playtime: parts merged by colour never change by themselves', () => {
  mergeParts.enabled = false;
  try {
    const { loader, scene } = buildScene(FACTORIES, playtime);
    const parts = coloredMergeCandidates(scene.scene, { faces: true }).filter(mesh => mesh.visible);
    const glows = new Set(parts.map(mesh => mesh.material).filter(material => material.emissive.getHex()));
    const state = mesh => {
      mesh.updateMatrix();
      const { material: m, geometry: g } = mesh;
      return [...mesh.matrix.elements.map(n => n.toFixed(5)), mesh.visible, mesh.parent?.uuid, m.uuid, ...(glows.has(m) ? [] : [m.color.getHex(), m.emissive.getHex()]), m.opacity, m.visible, g.uuid, g.attributes.position.version].join('|');
    };
    const start = parts.map(state);
    const check = when => parts.forEach((mesh, i) => assert.equal(state(mesh), start[i], `${mesh.parent?.name} › ${mesh.name || 'a part'} changes ${when}`));
    for (let frame = 0; frame < 60 * 14; frame++) { scene.update(1 / 60); if (frame % 10 === 0) check(`in the opening (frame ${frame})`); }
    for (const seconds of [4.5, 4.5]) for (const target of scene.tapTargets) {
      target.onTap({});
      for (let frame = 0; frame < 60 * seconds; frame++) { scene.update(1 / 60); if (frame % 10 === 0) check(`after a tap on ${target.id}`); }
    }
    scene.reset();
    check('on a replay');
    loader.unload();
  } finally { mergeParts.enabled = true; }
});

test('playtime: merging by colour keeps every triangle, colour and outline', () => {
  const look = enabled => {
    mergeParts.enabled = enabled;
    const { loader, scene } = buildScene(FACTORIES, playtime);
    for (let i = 0; i < 60; i++) scene.update(1 / 60);
    scene.scene.updateMatrixWorld(true);
    let meshes = 0;
    const triangles = new Map(), a = new THREE.Vector3(), c = new THREE.Color();
    scene.scene.traverseVisible(node => {
      if (!node.isMesh || node.isInstancedMesh || Array.isArray(node.material) || node.material.visible === false || !node.material.color) return;
      meshes++;
      const { index, attributes: { position, color } } = node.geometry, count = index?.count ?? position.count;
      for (let i = 0; i < count; i += 3) { // where each triangle is and how it is coloured
        const spot = [0, 0, 0];
        for (let k = 0; k < 3; k++) { a.fromBufferAttribute(position, index ? index.getX(i + k) : i + k).applyMatrix4(node.matrixWorld).toArray().forEach((n, axis) => { spot[axis] += n; }); }
        c.copy(node.material.color);
        if (node.material.vertexColors && color) { const v = index ? index.getX(i) : i; c.r *= color.getX(v); c.g *= color.getY(v); c.b *= color.getZ(v); }
        const key = [...spot.map(n => Math.round(n * 20)), c.getHex()].join();
        triangles.set(key, (triangles.get(key) ?? 0) + 1);
      }
    });
    loader.unload();
    return { meshes, triangles };
  };
  try {
    const before = look(false), after = look(true), total = map => [...map.values()].reduce((n, v) => n + v, 0);
    assert.equal(total(after.triangles), total(before.triangles));
    let same = 0;
    for (const [key, n] of before.triangles) same += Math.min(n, after.triangles.get(key) ?? 0);
    assert.ok(same > total(before.triangles) * .995, `${same} of ${total(before.triangles)} triangles look the same`); // (a few sit on a rounding edge)
    assert.ok(after.meshes < 700, `${after.meshes} meshes`);
  } finally { mergeParts.enabled = true; }
});
