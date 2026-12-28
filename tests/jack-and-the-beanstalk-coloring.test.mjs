import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/jack-and-the-beanstalk/index.js';
import { COLORING_PARTS, createGiantColoring } from '../stories/jack-and-the-beanstalk/coloring.js';
import { drawPage, FEATURE, readFigure } from '../core/coloring/drawing.js';
import { createPaintedFigure } from '../core/coloring/paint-texture.js';
import { fitPage } from '../core/coloring/coloring-screen.js';
import { paintColor } from '../core/coloring/paint.js';
import { measureScene } from './helpers/story-checks.mjs';

const content = createGiantColoring({ THREE }), figure = readFigure(THREE, content.figure, content);
const page = drawPage(figure, content.page.height);
const count = value => page.part.reduce((n, part) => n + (part === value), 0);

test('Giant coloring is only offered on the final reading page', () => {
  assert.deepEqual(Object.keys(story.coloring), ['full-story']);
  assert.equal(story.scenes.at(-1).id, 'full-story');
  assert.equal(story.coloring['full-story'], createGiantColoring);
});

test('the Giant has six paintable regions, including his beard and vest', () => {
  COLORING_PARTS.forEach((id, i) => assert.ok(count(i + 1) > 10000, id));
  assert.ok(count(FEATURE) > 1000, 'fixed facial features');
  let outlines = 0;
  for (let i = 0; i < page.part.length; i++) if (page.part[i] !== FEATURE && page.art[i * 4 + 3] > 150) outlines++;
  assert.ok(outlines > 5000);
  assert.ok(content.figure.getObjectByName('Giant beard'));
  assert.equal(content.object.getObjectByName('Coloring Giant shadow'), undefined);
  assert.ok(Math.abs(fitPage({ width: 320, height: 400 }, page).width - 320) < 1);
});

test('the colors transfer onto the Giant, including the back of his vest', () => {
  const painted = createPaintedFigure(THREE, figure, page, COLORING_PARTS.length);
  painted.refresh(Uint8Array.from(page.part, part => part === FEATURE ? 0 : part));
  const { data, width, height } = painted.texture.image;
  assert.ok(width <= 4096 && height <= 4096);
  for (const { mesh, pieceOf } of figure.meshes) {
    const { uv } = mesh.geometry.attributes;
    for (let i = 0; i < uv.count; i += 5) {
      const at = (Math.floor(uv.getY(i) * height) * width + Math.floor(uv.getX(i) * width)) * 4;
      const { part } = figure.pieces[pieceOf[i]];
      assert.deepEqual([...data.subarray(at, at + 3)], paintColor(part === FEATURE ? 0 : part + 1), mesh.name);
    }
  }
});

test('Play stands before the castle above the clouds, camera on the Giant, with his shadow', () => {
  const scene = new THREE.Scene(); scene.add(content.object);
  const view = content.stage(scene);
  for (const name of ['Above the clouds scenery', 'Stone bridge', 'Giant’s castle', 'Enormous door', 'Golden hen']) assert.ok(scene.getObjectByName(name), name);
  const shadows = [];
  scene.traverse(n => { if (/shadow/i.test(n.name)) shadows.push(n); });
  assert.deepEqual(shadows.map(n => n.name), ['Coloring Giant shadow']);
  const [shadow] = shadows; assert.ok(shadow.material.transparent && !shadow.material.depthWrite && shadow.position.y > 0);
  assert.equal(view.turnLimit, undefined);
  assert.equal(view.target[0], shadow.position.x); assert.equal(view.target[2], shadow.position.z);
  const budget = measureScene(scene); assert.ok(budget.meshes <= 700 && budget.triangles <= 500000, JSON.stringify(budget));
  // Sample the full portrait and landscape orbits at three heights of Jack.
  scene.updateMatrixWorld(true);
  const scenery = [];
  scene.getObjectByName('Coloring Giant home').traverseVisible(node => { if (node.isMesh && node.material.visible) scenery.push(node); });
  const sight = new THREE.Raycaster(), eye = new THREE.Vector3(), point = new THREE.Vector3(), direction = new THREE.Vector3();
  for (const aspect of [.5, 1.78]) {
    const distance = Math.max(view.height, view.width / aspect) / 2 / Math.tan(view.fov * Math.PI / 360);
    for (let n = 0; n < 32; n++) {
      const angle = n * Math.PI / 16;
      eye.set(view.target[0] + Math.sin(angle) * distance, view.target[1] + view.rise, view.target[2] + Math.cos(angle) * distance);
      for (const y of [3.5, 4.4, 5.4]) {
        point.set(view.target[0], y, view.target[2]); direction.subVectors(point, eye);
        sight.far = direction.length() - .1;
        sight.set(eye, direction.normalize());
        assert.equal(sight.intersectObjects(scenery, false).length, 0, `clear camera orbit: aspect ${aspect}, angle ${n}, y ${y}`);
      }
    }
  }
  const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0);
  scene.updateMatrixWorld(true);
  const center = scene.getObjectByName('Giant coloring hit area').getWorldPosition(new THREE.Vector3());
  ray.set(center.clone().setZ(center.z + 2), new THREE.Vector3(0, 0, -1));
  const picked = content.pick(ray); assert.equal(picked.id, 'giant');
  assert.ok(new THREE.Vector3(...picked.point).distanceTo(center) < .01);
  const dark = shadow.material.opacity;
  for (let i = 0; i < 10; i++) content.update(.05);
  assert.equal(shadow.material.opacity, dark, 'picking alone does not animate');
  picked.react();
  // First action is a wave, second action is a jump, with an animated shadow.
  for (let i = 0; i < 50; i++) content.update(.05);
  scene.updateMatrixWorld(true);
  assert.equal(content.tap(ray), 'giant');
  let faded = false;
  for (let i = 0; i < 50; i++) {
    content.update(.05);
    faded ||= shadow.material.opacity < dark - .05;
    assert.ok(Math.abs(shadow.position.y - 3.212) < 1e-9);
  }
  assert.ok(faded, 'jump changes shadow');
  const hen = scene.getObjectByName('Golden hen');
  scene.updateMatrixWorld(true);
  const beside = new THREE.Box3().setFromObject(hen).getCenter(new THREE.Vector3());
  ray.set(beside.clone().setY(beside.y + 1.5), down);
  assert.ok(content.tap(ray), 'the hen reacts to a tap');
  ray.set(new THREE.Vector3(0, 60, 0), new THREE.Vector3(0, 1, 0));
  assert.equal(content.tap(ray), null);
  // Fallback resets the automatic timer, which alternates wave and hop even without taps.
  for (let i = 0; i < 120; i++) content.update(.05);
  let auto = false;
  for (let i = 0; i < 50; i++) { content.update(.05); auto ||= shadow.material.opacity < dark - .05; }
  assert.ok(auto, 'automatic hop');
});
