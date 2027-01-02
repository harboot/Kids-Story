import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/flying-monkey/index.js';
import { COLORING_ACTION_EVERY, COLORING_FIRST_ACTION, COLORING_PARTS, createMikoColoring } from '../stories/flying-monkey/coloring.js';
import { drawPage, FEATURE, readFigure } from '../core/coloring/drawing.js';
import { createPaintedFigure } from '../core/coloring/paint-texture.js';
import { measureScene } from './helpers/story-checks.mjs';

const content = createMikoColoring({ THREE }), figure = readFigure(THREE, content.figure, content);
const page = drawPage(figure, content.page.height);

test('Miko offers coloring on the closing page only', () => {
  assert.deepEqual(Object.keys(story.coloring), ['full-story']);
  assert.equal(story.scenes.at(-1).id, 'full-story');
});

test('ten parts of Miko can be painted, and the face stays drawn', () => {
  assert.equal(COLORING_PARTS.length, 10);
  const count = new Map();
  for (const part of page.part) count.set(part, (count.get(part) ?? 0) + 1);
  COLORING_PARTS.forEach((part, i) => assert.ok(count.get(i + 1) > 2000, `${part}: ${count.get(i + 1)}`));
  assert.ok(count.get(FEATURE) > 1000);
  const { width, height } = createPaintedFigure(THREE, figure, page, COLORING_PARTS.length).texture.image;
  assert.ok(width <= 4096 && height <= 4096);
});

test('Play: the clearing, one shadow, he floats on wings, taps and the budget', () => {
  const scene = new THREE.Scene();
  scene.add(content.object);
  content.stage(scene);
  const run = seconds => { for (let t = 0; t < seconds - 1e-6; t += .05) content.update(.05); scene.updateMatrixWorld(true); };
  assert.ok(scene.getObjectByName('Coloring grove') && scene.getObjectByName('Lulu') && scene.getObjectByName('Koko'));
  const shadows = [];
  scene.traverse(node => { if (node.name === 'Coloring Miko shadow') shadows.push(node); });
  assert.equal(shadows.length, 1);
  const budget = measureScene(scene);
  assert.ok(budget.meshes <= 700 && budget.triangles <= 500000, JSON.stringify(budget));

  const miko = content.figure.getObjectByName('Miko');
  let high = 0;
  for (let t = 0; t < COLORING_FIRST_ACTION + COLORING_ACTION_EVERY * 4; t += .05) { content.update(.05); high = Math.max(high, miko.position.y); }
  assert.ok(high > .6, `floats: ${high}`);
  run(8);
  const at = scene.getObjectByName('Miko coloring hit area').getWorldPosition(new THREE.Vector3());
  const ray = new THREE.Raycaster(at.clone().setZ(at.z + 3), new THREE.Vector3(0, 0, -1));
  assert.equal(content.tap(ray), 'miko');
  assert.equal(content.tap(ray), 'miko', 'a second tap while busy is safe');
  run(8);
});
