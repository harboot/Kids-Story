import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/snow-white/index.js';
import { COLORING_ACTION_EVERY, COLORING_PARTS, createCastleColoring } from '../stories/snow-white/coloring.js';
import { storyActivities } from '../stories/activities.js';
import { drawPage, FEATURE, readFigure } from '../core/coloring/drawing.js';
import { createPaintedFigure } from '../core/coloring/paint-texture.js';
import { measureScene } from './helpers/story-checks.mjs';

const content = createCastleColoring({ THREE }), figure = readFigure(THREE, content.figure, content);
const page = drawPage(figure, content.page.height), painted = createPaintedFigure(THREE, figure, page, COLORING_PARTS.length);

test('the castle is offered on the closing page and in the coloring list', () => {
  assert.equal(story.coloring['full-story'], createCastleColoring);
  assert.equal(storyActivities.coloring['snow-white'], 'full-story');
});

test('every part of the castle can be painted, the windows stay dark, and the town is left out', () => {
  const count = new Map();
  for (const part of page.part) count.set(part, (count.get(part) ?? 0) + 1);
  COLORING_PARTS.forEach((part, i) => assert.ok(count.get(i + 1) > 300, `${part}: ${count.get(i + 1)}`));
  assert.ok(count.get(FEATURE) > 1000);
  assert.ok(page.width / page.height < 1.6, `${page.width} × ${page.height}`);
  assert.equal(content.figure.getObjectByName('Castle town'), undefined);
  painted.refresh(Uint8Array.from(page.part, part => (part === FEATURE ? 0 : part)));
  const { width, height } = painted.texture.image;
  assert.ok(width <= 4096 && height <= 4096, `${width} × ${height}`);
});

test('Play: the painted castle stands behind the garden with its town and friends; taps work', () => {
  const scene = new THREE.Scene();
  scene.add(content.object);
  const view = content.stage(scene);
  const run = seconds => { for (let t = 0; t < seconds - 1e-6; t += .05) content.update(.05); scene.updateMatrixWorld(true); };
  for (const name of ['Castle town', 'Snow White', 'Oak', 'Spark', 'Coloring castle shadow']) assert.ok(scene.getObjectByName(name), name);
  let castles = 0;
  scene.traverse(node => { if (node.name === 'Royal castle') castles++; });
  assert.equal(castles, 1, 'only the painted one');
  const { meshes, triangles } = measureScene(scene);
  assert.ok(meshes <= 700 && triangles <= 500000, JSON.stringify({ meshes, triangles }));
  assert.ok(Math.max(view.height, view.width / .46) / 2 / Math.tan(view.fov * Math.PI / 360) < 80, 'within the camera range');
  run(COLORING_ACTION_EVERY * 2 + 3);
  const aim = new THREE.Vector3(0, 14, view.target[2] - 4), eye = new THREE.Vector3(0, 14, 30);
  assert.equal(content.tap(new THREE.Raycaster(eye, aim.sub(eye).normalize())), 'castle');
  run(4);
});
