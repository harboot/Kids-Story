import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/ugly-duckling/index.js';
import { COLORING_CHANGE_EVERY, COLORING_FIRST_CHANGE, COLORING_PARTS, createUglyDucklingColoring } from '../stories/ugly-duckling/coloring.js';
import { CHANGE_SWAP, CHANGE_TIME } from '../stories/ugly-duckling/transformation.js';
import { drawPage, FEATURE, readFigure } from '../core/coloring/drawing.js';
import { createPaintedFigure } from '../core/coloring/paint-texture.js';
import { paintColor } from '../core/coloring/paint.js';
import { measureScene } from './helpers/story-checks.mjs';

const content = createUglyDucklingColoring({ THREE }), figure = readFigure(THREE, content.figure, content);
const page = drawPage(figure, content.page.height), painted = createPaintedFigure(THREE, figure, page, COLORING_PARTS.length);

test('The Ugly Duckling offers coloring on the closing page only', () => {
  assert.deepEqual(Object.keys(story.coloring), ['full-story']);
  assert.equal(story.scenes.at(-1).id, 'full-story');
});

test('the duckling and the swan can both be painted, part by part, with their eyes open', () => {
  const half = page.part.length / 2;
  const count = (value, from) => page.part.subarray(from, from + half).reduce((sum, p) => sum + (p === value), 0);
  for (const from of [0, half]) {
    COLORING_PARTS.forEach((part, i) => { if (part !== 'tail' || from) assert.ok(count(i + 1, from) > 3000, `${part} ${from ? 'swan' : 'duckling'}`); });
    assert.ok(count(FEATURE, from) > 3000);
  }
});

test('their colors reach every side of both birds', () => {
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

test('Play: he turns into the swan by himself, and back when he is tapped', () => {
  const scene = new THREE.Scene();
  scene.add(content.object);
  const view = content.stage(scene), duckling = scene.getObjectByName('Duckling'), swan = scene.getObjectByName('New swan');
  const shown = () => [duckling.visible, swan.visible], run = seconds => { for (let t = 0; t < seconds - 1e-6; t += .05) content.update(.05); scene.updateMatrixWorld(true); };
  for (const name of ['Moat bank', 'Nest', 'Mother Duck', 'Yellow duckling', 'Frog', 'Water lilies']) assert.ok(scene.getObjectByName(name), name);
  const shadows = [];
  scene.traverse(node => { if (/shadow/i.test(node.name)) shadows.push(node); });
  assert.equal(shadows.length, 1);
  const budget = measureScene(scene);
  assert.ok(budget.meshes <= 700 && budget.triangles <= 500000, JSON.stringify(budget));

  // Nothing of the set stands between the camera and him, in portrait and landscape.
  scene.updateMatrixWorld(true);
  const scenery = [], ray = new THREE.Raycaster(), eye = new THREE.Vector3(), point = new THREE.Vector3(), way = new THREE.Vector3();
  scene.getObjectByName('Coloring moat bank').traverseVisible(node => { if (node.isMesh && node.material.visible) scenery.push(node); });
  for (const aspect of [.46, 1.78]) for (const angle of [-.4, -.2, 0, .2, .4, .6, .8]) {
    const far = Math.max(view.height, view.width / aspect) / 2 / Math.tan(view.fov * Math.PI / 360);
    eye.set(view.target[0] + Math.sin(angle) * far, view.target[1] + view.rise, view.target[2] + Math.cos(angle) * far);
    for (const side of [-.8, 0, .8]) for (const y of [.4, 1.2, 2.2]) {
      point.set(view.target[0] + side * Math.cos(angle), y, view.target[2] - side * Math.sin(angle));
      way.subVectors(point, eye);
      ray.far = way.length() - .1;
      ray.set(eye, way.normalize());
      assert.equal(ray.intersectObjects(scenery, false).length, 0, `${aspect}/${angle}/${side}/${y}`);
    }
  }
  ray.far = Infinity;

  assert.deepEqual(shown(), [true, false]);
  run(COLORING_FIRST_CHANGE + CHANGE_SWAP - .3);
  assert.deepEqual(shown(), [true, false]);
  assert.ok(scene.getObjectByName('AR glowing egg').material.opacity > .99, 'the egg hides the change');
  run(.5);
  assert.deepEqual(shown(), [false, true]);
  run(CHANGE_TIME);
  assert.ok(Math.abs(swan.scale.x - 1) < .01 && !scene.getObjectByName('AR change').visible);
  let highest = 0;
  for (let i = 0; i < 60; i++) { run(.05); highest = Math.max(highest, swan.position.y); }
  assert.ok(highest > .5, 'he flies');

  const aim = () => { const at = scene.getObjectByName('New swan coloring hit area').getWorldPosition(new THREE.Vector3()); ray.set(at.clone().setZ(at.z + 4), new THREE.Vector3(0, 0, -1)); };
  aim();
  const picked = content.pick(ray);
  assert.equal(picked.id, 'swan', 'the hidden duckling is not picked');
  run(.1);
  assert.equal(scene.getObjectByName('AR change').visible, false, 'pick does not act');
  picked.react();
  run(CHANGE_SWAP + .1);
  assert.deepEqual(shown(), [true, false]);
  ray.ray.origin.y = .4; // he is still small
  assert.equal(content.tap(ray), 'duckling', 'a tap during the change is safe');
  run(CHANGE_TIME);
  assert.deepEqual(shown(), [true, false]);
  run(COLORING_CHANGE_EVERY);
  assert.deepEqual(shown(), [false, true], 'and again by himself');
  for (const bird of [duckling, swan]) assert.ok(bird.getObjectByName('Neck').material.map, 'in the painted colors');

  const mother = scene.getObjectByName('Mother Duck').getWorldPosition(new THREE.Vector3());
  ray.set(mother.clone().setY(5), new THREE.Vector3(0, -1, 0));
  assert.equal(content.tap(ray), 'mother-duck');
});
