import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/thor/index.js';
import { COLORING_ACTION_EVERY, COLORING_FIRST_ACTION, COLORING_PARTS, createThorColoring } from '../stories/thor/coloring.js';
import { drawPage, FEATURE, readFigure } from '../core/coloring/drawing.js';
import { createPaintedFigure } from '../core/coloring/paint-texture.js';
import { paintColor } from '../core/coloring/paint.js';
import { measureScene } from './helpers/story-checks.mjs';

const content = createThorColoring({ THREE }), figure = readFigure(THREE, content.figure, content);
const page = drawPage(figure, content.page.height), painted = createPaintedFigure(THREE, figure, page, COLORING_PARTS.length);

test('Thor offers coloring on the closing page only', () => {
  assert.deepEqual(Object.keys(story.coloring), ['full-story']);
  assert.equal(story.scenes.at(-1).id, 'full-story');
});

test('every part of Thor can be painted, and his face stays drawn', () => {
  const count = new Map();
  for (const part of page.part) count.set(part, (count.get(part) ?? 0) + 1);
  COLORING_PARTS.forEach((part, i) => assert.ok(count.get(i + 1) > 800, `${part}: ${count.get(i + 1)}`));
  assert.ok(count.get(FEATURE) > 1500);
});

test('the colors reach every side of him', () => {
  painted.refresh(Uint8Array.from(page.part, part => (part === FEATURE ? 0 : part)));
  const { data, width, height } = painted.texture.image;
  assert.ok(width <= 4096 && height <= 4096);
  for (const { mesh, pieceOf } of figure.meshes) {
    const { uv } = mesh.geometry.attributes;
    for (let i = 0; i < uv.count; i += 7) {
      const { part } = figure.pieces[pieceOf[i]], at = (Math.floor(uv.getY(i) * height) * width + Math.floor(uv.getX(i) * width)) * 4;
      assert.deepEqual([...data.subarray(at, at + 3)], paintColor(part === FEATURE ? 0 : part + 1), mesh.parent.name);
    }
  }
});

test('Play: in the ring he calls the lightning and throws his hammer, and taps work', () => {
  const scene = new THREE.Scene();
  scene.add(content.object);
  const view = content.stage(scene), thor = scene.getObjectByName('Thor');
  const run = seconds => { for (let t = 0; t < seconds - 1e-6; t += .05) content.update(.05); scene.updateMatrixWorld(true); };
  for (const name of ['Coloring Asgard', 'Thor', 'Flying Mjolnir', 'Shield rack']) assert.ok(scene.getObjectByName(name), name);
  const shadows = [];
  scene.traverse(node => { if (node.name === 'Coloring Thor shadow') shadows.push(node); });
  assert.equal(shadows.length, 1);
  const budget = measureScene(scene);
  assert.ok(budget.meshes <= 700 && budget.triangles <= 500000, JSON.stringify(budget));

  // Nothing of the set stands between the camera and him, in portrait and landscape.
  scene.updateMatrixWorld(true);
  const scenery = [], ray = new THREE.Raycaster(), eye = new THREE.Vector3(), point = new THREE.Vector3(), way = new THREE.Vector3();
  scene.getObjectByName('Coloring Asgard').traverseVisible(node => { if (node.isMesh && node.material.visible) scenery.push(node); });
  for (const aspect of [.46, 1.78]) for (const angle of [-.5, -.25, 0, .25, .5]) {
    const far = Math.max(view.height, view.width / aspect) / 2 / Math.tan(view.fov * Math.PI / 360);
    eye.set(view.target[0] + Math.sin(angle) * far, view.target[1] + view.rise, view.target[2] + Math.cos(angle) * far);
    for (const side of [-.8, 0, .8]) for (const y of [.4, 1.4, 2.4]) {
      point.set(view.target[0] + side * Math.cos(angle), y, view.target[2] - side * Math.sin(angle));
      way.subVectors(point, eye);
      ray.far = way.length() - .1;
      ray.set(eye, way.normalize());
      const [blocked] = ray.intersectObjects(scenery, false);
      assert.ok(!blocked, `${aspect}/${angle}/${side}/${y}: ${blocked?.object.parent.name} at ${blocked?.point.toArray()}`);
    }
  }
  ray.far = Infinity;
  const held = scene.getObjectByName('Mjolnir'), flying = scene.getObjectByName('Flying Mjolnir');
  held.children.forEach((mesh, i) => assert.equal(flying.children[i].material, mesh.material, 'both hammers are painted'));
  const tip = () => held.getWorldPosition(new THREE.Vector3()).y;
  run(.5);
  const low = tip();
  run(COLORING_FIRST_ACTION + 1);
  assert.ok(tip() > low + 1, 'he lifts the hammer');
  run(COLORING_ACTION_EVERY);
  let flew = 0, far = 0;
  for (let i = 0; i < 100; i++) { run(.05); if (flying.visible) { flew++; far = Math.max(far, Math.hypot(flying.position.x, flying.position.z - .8)); } }
  assert.ok(flew > 40 && far > 4 && held.visible && !flying.visible, 'the hammer flies round and comes back');

  run(COLORING_ACTION_EVERY);
  const at = scene.getObjectByName('Thor coloring hit area').getWorldPosition(new THREE.Vector3());
  ray.set(at.clone().setZ(at.z + 4), new THREE.Vector3(0, 0, -1));
  const picked = content.pick(ray);
  assert.equal(picked.id, 'thor');
  assert.equal(content.tap(ray), 'thor');
  assert.equal(content.tap(ray), 'thor', 'a second tap while he is busy is safe');
  run(8);
  let textured = 0;
  thor.traverse(node => { if (node.isMesh && node.material.map) textured++; });
  assert.ok(textured > 100, 'in the painted colors');

  const thrud = scene.getObjectByName('Thrud') ?? scene.getObjectByName('thrud');
  if (thrud) {
    ray.set(thrud.getWorldPosition(new THREE.Vector3()).setY(8), new THREE.Vector3(0, -1, 0));
    assert.equal(content.tap(ray), 'thrud');
  }
});

test('with reduced motion he does not throw the hammer', () => {
  const calm = createThorColoring({ THREE, reducedMotion: () => true }), scene = new THREE.Scene();
  scene.add(calm.object);
  calm.stage(scene);
  const flying = scene.getObjectByName('Flying Mjolnir');
  for (let t = 0; t < 30; t += .05) { calm.update(.05); assert.ok(!flying.visible); }
});
