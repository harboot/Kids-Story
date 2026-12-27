import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/monkey-king/index.js';
import { COLORING_ACTION_EVERY, COLORING_FIRST_ACTION, COLORING_PARTS, createMonkeyKingColoring } from '../stories/monkey-king/coloring.js';
import { drawPage, FEATURE, readFigure } from '../core/coloring/drawing.js';
import { createPaintedFigure } from '../core/coloring/paint-texture.js';
import { paintColor } from '../core/coloring/paint.js';
import { measureScene } from './helpers/story-checks.mjs';

const content = createMonkeyKingColoring({ THREE }), figure = readFigure(THREE, content.figure, content);
const page = drawPage(figure, content.page.height), painted = createPaintedFigure(THREE, figure, page, COLORING_PARTS.length);

test('The Monkey King offers coloring on the closing page only', () => {
  assert.deepEqual(Object.keys(story.coloring), ['full-story']);
  assert.equal(story.scenes.at(-1).id, 'full-story');
});

test('every part of Wukong can be painted, and his face stays drawn', () => {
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

test('Play: on the mountain meadow he somersaults and twirls, and taps work', () => {
  const scene = new THREE.Scene();
  scene.add(content.object);
  const view = content.stage(scene), wukong = scene.getObjectByName('Sun Wukong'), body = scene.getObjectByName('Sun Wukong body');
  const run = seconds => { for (let t = 0; t < seconds - 1e-6; t += .05) content.update(.05); scene.updateMatrixWorld(true); };
  for (const name of ['Mountain land', 'Waterfall', 'Pool', 'Mountain decor', 'Monkeys']) assert.ok(scene.getObjectByName(name), name);
  const shadows = [];
  scene.traverse(node => { if (node.name === 'Coloring Wukong shadow') shadows.push(node); });
  assert.equal(shadows.length, 1);
  const budget = measureScene(scene);
  assert.ok(budget.meshes <= 700 && budget.triangles <= 500000, JSON.stringify(budget));

  // Nothing of the set stands between the camera and him, in portrait and landscape.
  scene.updateMatrixWorld(true);
  const scenery = [], ray = new THREE.Raycaster(), eye = new THREE.Vector3(), point = new THREE.Vector3(), way = new THREE.Vector3();
  scene.getObjectByName('Coloring Flower Fruit Mountain').traverseVisible(node => { if (node.isMesh && node.material.visible) scenery.push(node); });
  for (const aspect of [.46, 1.78]) for (const angle of [-.5, -.25, 0, .25, .5]) {
    const far = Math.max(view.height, view.width / aspect) / 2 / Math.tan(view.fov * Math.PI / 360);
    eye.set(view.target[0] + Math.sin(angle) * far, view.target[1] + view.rise, view.target[2] + Math.cos(angle) * far);
    for (const side of [-.6, 0, .6]) for (const y of [.25, 1, 1.7]) {
      point.set(view.target[0] + side * Math.cos(angle), y, view.target[2] - side * Math.sin(angle));
      way.subVectors(point, eye);
      ray.far = way.length() - .1;
      ray.set(eye, way.normalize());
      const [blocked] = ray.intersectObjects(scenery, false);
      assert.ok(!blocked, `${aspect}/${angle}/${side}/${y}: ${blocked?.object.parent.name} at ${blocked?.point.toArray()}`);
    }
  }
  ray.far = Infinity;
  // He stands on the grass: nothing under his feet rises over the soles.
  for (const [x, z] of [[0, 0], [.3, 0], [-.3, 0], [0, .3], [0, -.3]]) {
    ray.set(new THREE.Vector3(wukong.parent.position.x + x, 3, wukong.parent.position.z + z), new THREE.Vector3(0, -1, 0));
    const [ground] = ray.intersectObjects(scenery, false);
    assert.ok(!ground || ground.point.y < .04, `ground ${ground?.point.y}`);
  }

  run(COLORING_FIRST_ACTION - .2);
  assert.ok(body.position.y < .1);
  let highest = 0, turned = 0;
  for (let i = 0; i < 40; i++) { run(.05); highest = Math.max(highest, body.position.y); turned = Math.min(turned, body.rotation.x); }
  assert.ok(highest > .5 && turned < -3, 'a somersault by himself');
  run(COLORING_ACTION_EVERY);
  const staff = scene.getObjectByName('Staff twirl');
  assert.ok(Math.abs(staff.rotation.z) > .5, 'then he twirls the staff');

  const at = scene.getObjectByName('Wukong coloring hit area').getWorldPosition(new THREE.Vector3());
  ray.set(at.clone().setZ(at.z + 4), new THREE.Vector3(0, 0, -1));
  run(COLORING_ACTION_EVERY - 1);
  const picked = content.pick(ray);
  assert.equal(picked.id, 'wukong');
  assert.equal(content.tap(ray), 'wukong');
  assert.equal(content.tap(ray), 'wukong', 'a second tap while he is busy is safe');
  run(8);
  assert.ok(staff.parent.parent.parent, 'still holding it');
  assert.ok(scene.getObjectByName('Staff shaft').children[0].material.map, 'in the painted colors');

  const monkey = scene.getObjectByName('Monkeys').getWorldPosition(new THREE.Vector3());
  ray.set(monkey.clone().setY(5), new THREE.Vector3(0, -1, 0));
  assert.match(content.tap(ray), /monkeys/);
});

test('with reduced motion he does not somersault', () => {
  const calm = createMonkeyKingColoring({ THREE, reducedMotion: () => true }), scene = new THREE.Scene();
  scene.add(calm.object);
  calm.stage(scene);
  const body = scene.getObjectByName('Sun Wukong body');
  for (let t = 0; t < 30; t += .05) { calm.update(.05); assert.ok(Math.abs(body.rotation.x) < .01); }
});
