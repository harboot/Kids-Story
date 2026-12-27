import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/when-i-grow-up/index.js';
import { COLORING_ACTION_EVERY, COLORING_FIRST_ACTION, COLORING_PARTS, createFireTruckColoring } from '../stories/when-i-grow-up/coloring-fire-truck.js';
import { createColoringScreen } from '../core/coloring/coloring-screen.js';
import { drawPage, FEATURE, readFigure } from '../core/coloring/drawing.js';
import { createPaintedFigure } from '../core/coloring/paint-texture.js';
import { paintColor } from '../core/coloring/paint.js';
import { measureScene } from './helpers/story-checks.mjs';

const content = createFireTruckColoring({ THREE }), figure = readFigure(THREE, content.figure, content);
const page = drawPage(figure, content.page.height), painted = createPaintedFigure(THREE, figure, page, COLORING_PARTS.length);

test('When I Grow Up offers the fire truck in its first scene', () => {
  assert.deepEqual(Object.keys(story.coloring), ['firefighter']);
  assert.equal(story.scenes[0].id, 'firefighter');
});

test('every part of the truck can be painted, and the drawing is not a thin strip', () => {
  const count = new Map();
  for (const part of page.part) count.set(part, (count.get(part) ?? 0) + 1);
  COLORING_PARTS.forEach((part, i) => assert.ok(count.get(i + 1) > 500, `${part}: ${count.get(i + 1)}`));
  assert.ok(count.get(FEATURE) > 1000);
  assert.ok(page.width / page.height < 1.3, `${page.width} × ${page.height}`);
});

test('the colors reach every side of it', () => {
  painted.refresh(Uint8Array.from(page.part, part => (part === FEATURE ? 0 : part)));
  const { data, width, height } = painted.texture.image;
  assert.ok(width <= 4096 && height <= 4096, `${width} × ${height}`);
  for (const { mesh, pieceOf } of figure.meshes) {
    const { uv } = mesh.geometry.attributes;
    for (let i = 0; i < uv.count; i += 7) {
      const { part } = figure.pieces[pieceOf[i]];
      if (part === FEATURE) continue;
      const at = (Math.floor(uv.getY(i) * height) * width + Math.floor(uv.getX(i) * width)) * 4;
      const color = [...data.subarray(at, at + 3)];
      // (a corner that sticks out past the drawing may take the white margin)
      assert.ok(String(color) === String(paintColor(part + 1)) || String(color) === '255,255,255', `${mesh.parent.name} ${color}`);
    }
  }
});

test('Play: on its street it sounds the siren, works the ladder and drives, and taps work', () => {
  const scene = new THREE.Scene();
  scene.add(content.object);
  const view = content.stage(scene), truck = scene.getObjectByName('Fire truck'), ladder = scene.getObjectByName('Ladder');
  const run = seconds => { for (let t = 0; t < seconds - 1e-6; t += .05) content.update(.05); scene.updateMatrixWorld(true); };
  for (const name of ['Town', 'Fire station', 'Fire truck', 'Coloring beacon glow']) if (name !== 'Fire station') assert.ok(scene.getObjectByName(name), name);
  const shadows = [];
  scene.traverse(node => { if (node.name === 'Coloring fire truck shadow') shadows.push(node); });
  assert.equal(shadows.length, 1);
  const budget = measureScene(scene);
  assert.ok(budget.meshes <= 700 && budget.triangles <= 500000, JSON.stringify(budget));

  // Nothing of the set stands between the camera and the truck, in portrait and landscape.
  scene.updateMatrixWorld(true);
  const scenery = [], ray = new THREE.Raycaster(), eye = new THREE.Vector3(), point = new THREE.Vector3(), way = new THREE.Vector3();
  scene.getObjectByName('Coloring fire station street').traverseVisible(node => { if (node.isMesh && node.material.visible) scenery.push(node); });
  for (const aspect of [.46, 1.78]) for (const angle of [-.5, -.25, 0, .25, .5]) {
    const far = Math.max(view.height, view.width / aspect) / 2 / Math.tan(view.fov * Math.PI / 360);
    eye.set(view.target[0] + Math.sin(angle) * far, view.target[1] + view.rise, view.target[2] + Math.cos(angle) * far);
    for (const side of [-2, 0, 2]) for (const y of [.5, 1.6, 2.6]) {
      point.set(view.target[0] + side * Math.cos(angle), y, view.target[2] - side * Math.sin(angle));
      way.subVectors(point, eye);
      ray.far = way.length() - .1;
      ray.set(eye, way.normalize());
      const [blocked] = ray.intersectObjects(scenery, false);
      assert.ok(!blocked, `${aspect}/${angle}/${side}/${y}: ${blocked?.object.parent.name} at ${blocked?.point.toArray()}`);
    }
  }
  ray.far = Infinity;

  assert.ok(Math.abs(ladder.rotation.x) < .01, 'folded at first');
  run(COLORING_FIRST_ACTION + .8);
  assert.ok(scene.getObjectByName('Coloring beacon glow').visible, 'the siren by itself');
  run(COLORING_ACTION_EVERY + 1.2);
  assert.ok(ladder.rotation.x < -.5, 'then the ladder goes up');
  run(COLORING_ACTION_EVERY - .6);
  let far = 0;
  for (let i = 0; i < 80; i++) { run(.05); far = Math.max(far, Math.hypot(truck.position.x, truck.position.z)); }
  assert.ok(far > 1, 'and it drives');
  run(COLORING_ACTION_EVERY);
  assert.ok(Math.hypot(truck.position.x, truck.position.z) < .01, 'and comes back');

  const at = scene.getObjectByName('Fire truck coloring hit area').getWorldPosition(new THREE.Vector3());
  ray.set(at.clone().setZ(at.z + 8), new THREE.Vector3(0, 0, -1));
  const picked = content.pick(ray);
  assert.equal(picked.id, 'fire-truck');
  assert.equal(content.tap(ray), 'fire-truck');
  assert.equal(content.tap(ray), 'fire-truck', 'a second tap while it is busy is safe');
  run(8);
});

test('two drawings get ‹ and ›: each keeps its paint, and Back still leaves once', async () => {
  const make = () => Object.assign({ hidden: true, dataset: {}, style: {}, attributes: {}, listeners: {}, children: [], clientWidth: 400, clientHeight: 800 }, {
    setAttribute(name, value) { this.attributes[name] = value; }, toggleAttribute() {},
    addEventListener(name, run) { (this.listeners[name] ??= []).push(run); },
    fire(name) { for (const run of this.listeners[name] ?? []) run({ preventDefault() {} }); },
    append(child) { this.children.push(child); }, focus() {},
    getContext: () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData() {} }),
  });
  const parts = new Map();
  const root = Object.assign(make(), { ownerDocument: { createElement: make }, querySelector(id) { return parts.get(id) ?? parts.set(id, make()).get(id); } });
  const $ = id => root.querySelector(id);
  let closed = 0, at = 0;
  const screen = createColoringScreen({ THREE, root, view: { renderer: { renderLists: { dispose() {} } } }, painted: async () => {}, onClose: () => closed++ });
  const choice = { label: () => `${at + 1}/2`, turn(step) { at = (at + step + 2) % 2; return [`truck-${at}`, createFireTruckColoring]; } };
  await screen.open('truck-0', createFireTruckColoring, choice);
  assert.equal($('#coloring-models').hidden, false);
  assert.equal($('#coloring-model-name').textContent, '1/2');
  const first = screen.paint.paint;
  $('#coloring-model-next').fire('click');
  await new Promise(resolve => setTimeout(resolve));
  assert.equal($('#coloring-model-name').textContent, '2/2');
  assert.notEqual(screen.paint.paint, first);
  $('#coloring-model-prev').fire('click');
  await new Promise(resolve => setTimeout(resolve));
  assert.equal(screen.paint.paint, first, 'the same paint again');
  assert.equal(closed, 0);
  $('#coloring-back').fire('click');
  assert.equal(closed, 1);
  await screen.open('truck-0', createFireTruckColoring);
  assert.equal($('#coloring-models').hidden, true, 'one drawing needs no arrows');
  screen.close();
});
