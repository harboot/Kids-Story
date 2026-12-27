import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/pinocchio/index.js';
import { COLORING_PARTS, createPinocchioColoring } from '../stories/pinocchio/coloring.js';
import { drawPage, FEATURE, readFigure } from '../core/coloring/drawing.js';
import { createPaintedFigure } from '../core/coloring/paint-texture.js';
import { paintColor } from '../core/coloring/paint.js';
import { fitPage } from '../core/coloring/coloring-screen.js';
import { measureScene } from './helpers/story-checks.mjs';

const content = createPinocchioColoring({ THREE });
const figure = readFigure(THREE, content.figure, content);
const page = drawPage(figure, content.page.height);
const count = value => page.part.reduce((sum, v) => sum + (v === value), 0);

test('Pinocchio offers coloring only on the closing page', () => {
  assert.deepEqual(Object.keys(story.coloring), ['full-story']);
  assert.equal(story.scenes.at(-1).id, 'full-story');
  assert.equal(story.coloring['full-story'], createPinocchioColoring);
});

test('the full wooden puppet has ten paintable parts and fixed face features', () => {
  COLORING_PARTS.forEach((part, n) => assert.ok(count(n + 1) > 1500, part));
  assert.ok(count(FEATURE) > 1000);
  assert.ok(content.figure.getObjectByName('Carved hair').visible);
  assert.equal(content.figure.getObjectByName('Curls').visible, false);
  assert.equal(content.object.getObjectByName('Coloring Pinocchio shadow'), undefined);
  assert.ok(Math.abs(fitPage({ width: 320, height: 400 }, page).width - 320) < 1);
  let outlines = 0;
  for (let i = 0; i < page.part.length; i++) if (page.part[i] !== FEATURE && page.art[i * 4 + 3] > 150) outlines++;
  assert.ok(outlines > 5000);
});

test('every painted region transfers to the same wooden puppet, on all sides', () => {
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

test('Play is the workshop with Geppetto and Chirp; puppet reactions and rug shadow work', () => {
  const scene = new THREE.Scene();
  scene.add(content.object);
  const view = content.stage(scene);
  for (const name of ['Geppetto workshop', 'Workbench', 'Geppetto', 'Chirp', 'Cuckoo clock']) assert.ok(scene.getObjectByName(name), name);
  const shadow = scene.getObjectByName('Coloring Pinocchio shadow');
  assert.ok(shadow.material.transparent && !shadow.material.depthWrite);
  const shadows = [];
  scene.traverse(node => { if (/shadow/i.test(node.name)) shadows.push(node.name); });
  assert.deepEqual(shadows, ['Coloring Pinocchio shadow']);
  const budget = measureScene(scene);
  assert.ok(budget.meshes <= 700 && budget.triangles <= 500000, JSON.stringify(budget));
  assert.ok(view.turnLimit > 0 && view.turnLimit < Math.PI / 2);
  assert.ok(Math.abs(view.target[0] - shadow.position.x) < .01 && Math.abs(view.target[2] - shadow.position.z) < .01);
  assert.ok(shadow.position.y > .126);
  scene.updateMatrixWorld(true);
  const ray = new THREE.Raycaster();
  const body = scene.getObjectByName('Pinocchio hit area').getWorldPosition(new THREE.Vector3());
  ray.set(body.clone().add(new THREE.Vector3(0, 0, 3)), new THREE.Vector3(0, 0, -1));
  const picked = content.pick(ray);
  assert.equal(picked.id, 'pinocchio');
  assert.ok(new THREE.Vector3(...picked.point).distanceTo(body) < .01);
  const opacity = shadow.material.opacity;
  for (let i = 0; i < 10; i++) content.update(.05);
  assert.equal(shadow.material.opacity, opacity, 'pick did not act');
  picked.react();
  let faded = false;
  for (let i = 0; i < 60; i++) { content.update(.05); faded ||= shadow.material.opacity < opacity - .03; }
  assert.ok(faded, 'jump lightens shadow');
  assert.ok(shadow.position.y > .126, 'shadow stays on rug');
  const nose = scene.getObjectByName('Nose peg'), short = nose.scale.z;
  scene.updateMatrixWorld(true);
  const at = scene.getObjectByName('Pinocchio nose hit area').getWorldPosition(new THREE.Vector3());
  ray.set(at.clone().setZ(at.z + 2), new THREE.Vector3(0, 0, -1));
  assert.equal(content.tap(ray), 'pinocchio-nose');
  for (let i = 0; i < 30; i++) content.update(.05);
  assert.ok(nose.scale.z > short * 1.5);
  // The extending nose is still the original painted mesh, not a substitute.
  assert.ok(nose.geometry.attributes.uv && nose.material.map);
  for (let i = 0; i < 2; i++) { scene.updateMatrixWorld(true); const tip = scene.getObjectByName('Nose tip').getWorldPosition(new THREE.Vector3()); ray.set(tip.clone().setZ(tip.z + 2), new THREE.Vector3(0, 0, -1)); assert.equal(content.tap(ray), 'pinocchio-nose'); for (let j = 0; j < 30; j++) content.update(.05); }
  assert.ok(scene.getObjectByName('Nose leaves').visible);
  scene.updateMatrixWorld(true);
  const tip = scene.getObjectByName('Nose tip').getWorldPosition(new THREE.Vector3());
  ray.set(tip.clone().setZ(tip.z + 2), new THREE.Vector3(0, 0, -1));
  assert.equal(content.tap(ray), 'pinocchio-nose');
  for (let i = 0; i < 40; i++) content.update(.05);
  assert.ok(Math.abs(nose.scale.z - short) < .005);
});
