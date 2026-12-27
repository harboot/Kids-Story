import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/rapunzel/index.js';
import { COLORING_PARTS, createRapunzelColoring } from '../stories/rapunzel/coloring.js';
import { drawPage, FEATURE, readFigure } from '../core/coloring/drawing.js';
import { createPaintedFigure } from '../core/coloring/paint-texture.js';
import { fitPage } from '../core/coloring/coloring-screen.js';
import { paintColor } from '../core/coloring/paint.js';
import { measureScene } from './helpers/story-checks.mjs';

const content = createRapunzelColoring({ THREE }), figure = readFigure(THREE, content.figure, content);
const page = drawPage(figure, content.page.height);
const count = value => page.part.reduce((sum, p) => sum + (p === value), 0);

test('Rapunzel coloring is offered on the closing page only', () => {
  assert.deepEqual(Object.keys(story.coloring), ['full-story']);
  assert.equal(story.scenes.at(-1).id, 'full-story');
  assert.equal(story.coloring['full-story'], createRapunzelColoring);
});

test('the long braid is clearly paintable in the front drawing', () => {
  COLORING_PARTS.forEach((part, i) => assert.ok(count(i + 1) > 1000, part));
  assert.ok(count(FEATURE) > 1000);
  const hair = COLORING_PARTS.indexOf('hair') + 1;
  let lowHair = 0, lines = 0;
  for (let i = 0; i < page.part.length; i++) {
    if (page.part[i] === hair && i >= page.part.length * .6) lowHair++;
    if (page.part[i] !== FEATURE && page.art[i * 4 + 3] > 150) lines++;
  }
  assert.ok(lowHair > 30000, 'braid extends to the bottom instead of hiding behind the body');
  assert.ok(lines > 5000);
  assert.equal(content.object.getObjectByName('Coloring Rapunzel shadow'), undefined);
  assert.ok(Math.abs(fitPage({ width: 320, height: 400 }, page).width - 320) < 1);
});

test('paint colors transfer to all visible and hidden sides, including the plaits', () => {
  const painted = createPaintedFigure(THREE, figure, page, COLORING_PARTS.length);
  painted.refresh(Uint8Array.from(page.part, part => part === FEATURE ? 0 : part));
  const { data, width, height } = painted.texture.image;
  assert.ok(width <= 4096 && height <= 4096);
  const hair = COLORING_PARTS.indexOf('hair'), plaits = figure.meshes.filter(({ mesh }) => mesh.name === 'Braid plait');
  assert.ok(plaits.length >= 40);
  for (const { mesh, pieceOf } of figure.meshes) {
    const { uv } = mesh.geometry.attributes;
    for (let i = 0; i < uv.count; i += 7) {
      const at = (Math.floor(uv.getY(i) * height) * width + Math.floor(uv.getX(i) * width)) * 4;
      const { part } = figure.pieces[pieceOf[i]];
      assert.deepEqual([...data.subarray(at, at + 3)], paintColor(part === FEATURE ? 0 : part + 1), mesh.name);
      if (mesh.name === 'Braid plait') assert.equal(part, hair);
    }
  }
});

test('Play has the tower, animals, clear orbit, dancing braid and only Rapunzel shadow', () => {
  const scene = new THREE.Scene(); scene.add(content.object);
  const view = content.stage(scene);
  for (const name of ['Stone tower', 'Pine forest', 'Rabbit', 'Songbird', 'Clearing ground', 'Coloring long braid']) assert.ok(scene.getObjectByName(name), name);
  assert.equal(view.turnLimit, undefined);
  const shadows = []; scene.traverse(n => { if (/shadow/i.test(n.name)) shadows.push(n); });
  assert.deepEqual(shadows.map(n => n.name), ['Coloring Rapunzel shadow']);
  const [shadow] = shadows; assert.ok(shadow.material.transparent && !shadow.material.depthWrite);
  assert.ok(view.target[0] === shadow.position.x && view.target[2] === shadow.position.z);
  const budget = measureScene(scene); assert.ok(budget.meshes <= 700 && budget.triangles <= 500000, JSON.stringify(budget));
  scene.updateMatrixWorld(true);
  const scenery = [];
  scene.getObjectByName('Coloring tower clearing').traverseVisible(node => { if (node.isMesh && node.material.visible) scenery.push(node); });
  const sight = new THREE.Raycaster(), eye = new THREE.Vector3(), point = new THREE.Vector3(), direction = new THREE.Vector3();
  for (const aspect of [.5, 1.78]) {
    const distance = Math.max(view.height, view.width / aspect) / 2 / Math.tan(view.fov * Math.PI / 360);
    for (let i = 0; i < 32; i++) {
      const angle = i * Math.PI / 16;
      eye.set(view.target[0] + Math.sin(angle) * distance, view.target[1] + view.rise, view.target[2] + Math.cos(angle) * distance);
      for (const y of [.25, .85, 1.5]) {
        point.set(view.target[0], y, view.target[2]); direction.subVectors(point, eye);
        sight.far = direction.length() - .1; sight.set(eye, direction.normalize());
        assert.equal(sight.intersectObjects(scenery, false).length, 0, `camera orbit ${aspect}/${i}/${y}`);
      }
    }
  }
  const ray = new THREE.Raycaster(), center = scene.getObjectByName('Rapunzel coloring hit area').getWorldPosition(new THREE.Vector3());
  ray.set(center.clone().setZ(center.z + 3), new THREE.Vector3(0, 0, -1));
  const picked = content.pick(ray);
  assert.equal(picked.id, 'rapunzel');
  assert.ok(new THREE.Vector3(...picked.point).distanceTo(center) < .01);
  for (let i = 0; i < 10; i++) content.update(.05);
  assert.equal(content.figure.rotation.y, 0, 'pick does not act');
  picked.react();
  for (let i = 0; i < 60; i++) content.update(.05);
  scene.updateMatrixWorld(true);
  assert.equal(content.tap(ray), 'rapunzel');
  const tail = scene.getObjectByName('Coloring long braid').children.at(-1), oldY = tail.position.y, opacity = shadow.material.opacity;
  let moved = false, faded = false;
  for (let i = 0; i < 20; i++) { content.update(.05); moved ||= tail.position.y > oldY + .03; faded ||= shadow.material.opacity < opacity - .02; }
  assert.ok(moved && faded && content.figure.rotation.y > .3, 'twirl lifts the braid and lightens shadow');
  const yaw = content.figure.rotation.y;
  content.tap(ray); content.update(.01);
  assert.ok(Math.abs(content.figure.rotation.y - yaw) < .3, 'repeated tap does not snap the rotation');
  // The animated plait is still using the original painted material.
  assert.ok(tail.getObjectByName('Braid plait').material.map);
  scene.updateMatrixWorld(true);
  const rabbit = scene.getObjectByName('rabbit-1 coloring hit area');
  const at = rabbit.getWorldPosition(new THREE.Vector3());
  ray.set(at.clone().setY(at.y + 1), new THREE.Vector3(0, -1, 0));
  assert.equal(content.tap(ray), 'rabbit-1');
});
