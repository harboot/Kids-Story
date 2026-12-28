import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/cinderella/index.js';
import { COLORING_ACTION_EVERY, COLORING_FIRST_ACTION, COLORING_PARTS, createCinderellaColoring } from '../stories/cinderella/coloring.js';
import { drawPage, FEATURE, readFigure } from '../core/coloring/drawing.js';
import { createPaintedFigure } from '../core/coloring/paint-texture.js';
import { measureScene } from './helpers/story-checks.mjs';

const content = createCinderellaColoring({ THREE }), figure = readFigure(THREE, content.figure, content);
const page = drawPage(figure, content.page.height);

test('Cinderella offers coloring on the closing page only', () => {
  assert.deepEqual(Object.keys(story.coloring), ['full-story']);
  assert.equal(story.scenes.at(-1).id, 'full-story');
});

test('every part of Cinderella can be painted, and the face stays drawn', () => {
  const count = new Map();
  for (const part of page.part) count.set(part, (count.get(part) ?? 0) + 1);
  COLORING_PARTS.forEach((part, i) => assert.ok(count.get(i + 1) > 600, `${part}: ${count.get(i + 1)}`));
  assert.ok(count.get(FEATURE) > 1000);
  const { width, height } = createPaintedFigure(THREE, figure, page, COLORING_PARTS.length).texture.image;
  assert.ok(width <= 4096 && height <= 4096);
});

test('Play: the set, one shadow, moves, taps and a clear view', () => {
  const scene = new THREE.Scene();
  scene.add(content.object);
  const view = content.stage(scene);
  const run = seconds => { for (let t = 0; t < seconds - 1e-6; t += .05) content.update(.05); scene.updateMatrixWorld(true); };
  assert.ok(scene.getObjectByName('Coloring ballroom'));
  const shadows = [];
  scene.traverse(node => { if (node.name === 'Coloring Cinderella shadow') shadows.push(node); });
  assert.equal(shadows.length, 1);
  const budget = measureScene(scene);
  assert.ok(budget.meshes <= 700 && budget.triangles <= 500000, JSON.stringify(budget));

  scene.updateMatrixWorld(true);
  const scenery = [], ray = new THREE.Raycaster(), eye = new THREE.Vector3(), point = new THREE.Vector3(), way = new THREE.Vector3();
  scene.getObjectByName('Coloring ballroom').traverseVisible(node => { if (node.isMesh && node.material.visible) scenery.push(node); });
  for (const aspect of [.46, 1.78]) for (const angle of [-.7, -.35, 0, .35, .7]) {
    const far = Math.max(view.height, view.width / aspect) / 2 / Math.tan(view.fov * Math.PI / 360);
    eye.set(view.target[0] + Math.sin(angle) * far, view.target[1] + view.rise, view.target[2] + Math.cos(angle) * far);
    for (const side of [-.6, 0, .6]) for (const y of [.5, 1.3, 2]) {
      point.set(view.target[0] + side * Math.cos(angle), y, view.target[2] - side * Math.sin(angle));
      way.subVectors(point, eye);
      ray.far = way.length() - .1;
      ray.set(eye, way.normalize());
      const [blocked] = ray.intersectObjects(scenery, false);
      assert.ok(!blocked, `${aspect}/${angle}/${side}/${y}: ${blocked?.object.parent.name} at ${blocked?.point.toArray()}`);
    }
  }
  ray.far = Infinity;
  run(COLORING_FIRST_ACTION + COLORING_ACTION_EVERY * 4);
  const at = scene.getObjectByName('Cinderella coloring hit area').getWorldPosition(new THREE.Vector3());
  ray.set(at.clone().setZ(at.z + 3), new THREE.Vector3(0, 0, -1));
  assert.equal(content.tap(ray), 'cinderella');
  assert.equal(content.tap(ray), 'cinderella', 'a second tap while busy is safe');
  run(8);
});
