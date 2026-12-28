import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/snow-white/index.js';
import { castleColors, COLORING_ACTION_EVERY, COLORING_PARTS, createCastleColoring } from '../stories/snow-white/coloring.js';
import { storyActivities } from '../stories/activities.js';
import { drawPage, FEATURE, readFigure } from '../core/coloring/drawing.js';
import { PALETTE, partColors } from '../core/coloring/paint.js';
import { createPaintedFigure } from '../core/coloring/paint-texture.js';
import { measureScene } from './helpers/story-checks.mjs';

const content = createCastleColoring({ THREE }), figure = readFigure(THREE, content.figure, content);
const page = drawPage(figure, content.page.height), painted = createPaintedFigure(THREE, figure, page, COLORING_PARTS.length);

test('the castle is offered on the closing page and in the coloring list', () => {
  assert.equal(story.coloring['full-story'], createCastleColoring);
  assert.equal(storyActivities.coloring['snow-white'], 'full-story');
});

test('the drawing is the castle front in at most ten large parts', () => {
  assert.ok(COLORING_PARTS.length <= 10);
  const count = new Map();
  for (const part of page.part) count.set(part, (count.get(part) ?? 0) + 1);
  const inside = page.part.length - count.get(0);
  COLORING_PARTS.forEach((part, i) => assert.ok(count.get(i + 1) > inside * .015, `${part}: ${count.get(i + 1)} of ${inside}`));
  assert.ok(count.get(FEATURE) > 1000);
  assert.ok(page.width / page.height < 1.4, `${page.width} × ${page.height}`);
  painted.refresh(Uint8Array.from(page.part, part => (part === FEATURE ? 0 : part)));
  const { width, height } = painted.texture.image;
  assert.ok(width <= 4096 && height <= 4096, `${width} × ${height}`);
});

test('the whole castle takes the main color of each part; a bare part is white', () => {
  const paint = Uint8Array.from(page.part, part => (part === COLORING_PARTS.indexOf('big-roofs') + 1 ? 4 : 0));
  paint[page.part.indexOf(COLORING_PARTS.indexOf('big-roofs') + 1)] = 2; // a dot of another color
  const colors = partColors(page, paint, COLORING_PARTS.length);
  assert.equal(colors[COLORING_PARTS.indexOf('big-roofs')], parseInt(PALETTE[3].color.slice(1), 16));
  assert.equal(colors[COLORING_PARTS.indexOf('door')], null);
  const dress = castleColors(colors);
  assert.equal(dress.roofs[0], colors[COLORING_PARTS.indexOf('big-roofs')]);
  assert.equal(dress.door, 0xffffff);
});

test('Play: the painted castle stands behind the garden with its town and friends; taps work', () => {
  const scene = new THREE.Scene();
  scene.add(content.object);
  const view = content.stage(scene);
  const run = seconds => { for (let t = 0; t < seconds - 1e-6; t += .05) content.update(.05); scene.updateMatrixWorld(true); };
  for (const name of ['Castle town', 'Snow White', 'Oak', 'Spark', 'Coloring castle shadow']) assert.ok(scene.getObjectByName(name), name);
  let castles = 0;
  scene.traverse(node => { if (node.name === 'Royal castle') castles++; });
  assert.equal(castles, 1, 'only the dressed one');
  assert.equal(scene.getObjectByName('Coloring castle figure').visible, false);
  content.colored(COLORING_PARTS.map(() => 0x3fae52));
  content.colored(COLORING_PARTS.map(() => 0x3fae52));
  scene.updateMatrixWorld(true);
  let now = 0;
  scene.traverse(node => { if (node.name === 'Royal castle') now++; });
  assert.equal(now, 1, 'dressed again, not added');
  const { meshes, triangles } = measureScene(scene);
  assert.ok(meshes <= 700 && triangles <= 500000, JSON.stringify({ meshes, triangles }));
  assert.ok(Math.max(view.height, view.width / .46) / 2 / Math.tan(view.fov * Math.PI / 360) < 80, 'within the camera range');
  run(COLORING_ACTION_EVERY * 2 + 3);
  const aim = new THREE.Vector3(0, 14, view.target[2] - 4), eye = new THREE.Vector3(0, 14, 30);
  assert.equal(content.tap(new THREE.Raycaster(eye, aim.sub(eye).normalize())), 'castle');
  run(4);
});
