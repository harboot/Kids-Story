import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/three-little-pigs/index.js';
import { COLORING_PARTS, COLORING_PIGS, createThreePigsColoring } from '../stories/three-little-pigs/coloring.js';
import { drawPage, FEATURE, readFigure } from '../core/coloring/drawing.js';
import { createPaintedFigure } from '../core/coloring/paint-texture.js';
import { paintColor } from '../core/coloring/paint.js';
import { fitPage } from '../core/coloring/coloring-screen.js';
import { measureScene } from './helpers/story-checks.mjs';

const content = createThreePigsColoring({ THREE }), figure = readFigure(THREE, content.figure, content), page = drawPage(figure, content.page.height);
const third = (value, i) => { // pixels of a part in the top, middle or bottom third: one pig each
  const from = Math.floor(page.height * i / 3) * page.width, to = Math.floor(page.height * (i + 1) / 3) * page.width;
  let n = 0;
  for (let at = from; at < to; at++) n += page.part[at] === value;
  return n;
};

test('coloring is offered on the last page of The Three Little Pigs only', () => {
  assert.deepEqual(Object.keys(story.coloring), ['full-story']);
  assert.equal(story.scenes.at(-1).id, 'full-story');
});

test('the page has the three pigs one above the other, each with every part and a face', () => {
  assert.deepEqual(COLORING_PIGS, ['pip', 'pod', 'penny']);
  for (let i = 0; i < 3; i++) {
    COLORING_PARTS.forEach((id, part) => {
      if (id === 'pants' && COLORING_PIGS[i] === 'penny') assert.equal(third(part + 1, i), 0); // one suit with her shirt
      else assert.ok(third(part + 1, i) > 1500, `${COLORING_PIGS[i]} ${id}`);
    });
    assert.ok(third(FEATURE, i) > 3000, `${COLORING_PIGS[i]} face`);
  }
  // White paper between them, so a stroke cannot slip from one pig to the next.
  let gaps = 0;
  for (let y = 1, was = false; y < page.height; y++) {
    const empty = page.part.subarray(y * page.width, (y + 1) * page.width).every(v => v === 0);
    if (empty && !was) gaps++;
    was = empty;
  }
  assert.ok(gaps >= 3, `${gaps} gaps`);
  const phone = fitPage({ width: 320, height: 400 }, page, content.page.tall);
  assert.ok(Math.abs(phone.width - 320) < 1, 'as wide as the phone');
});

test('Play wears each color where it was painted, on the farm of scene 1 with its animals', () => {
  const paint = Uint8Array.from(page.part, part => part && part !== FEATURE ? part : 0); // part n in color n
  const painted = createPaintedFigure(THREE, figure, page, COLORING_PARTS.length);
  painted.refresh(paint);
  const { data, width, height } = painted.texture.image;
  assert.ok(width <= 4096 && height <= 4096);
  const shapes = new Set();
  for (const { mesh, pieceOf } of figure.meshes) {
    assert.equal(shapes.has(mesh.geometry), false, 'every mesh has its own place on the page');
    shapes.add(mesh.geometry);
    const { uv } = mesh.geometry.attributes, { part } = figure.pieces[pieceOf[0]];
    for (let i = 0; i < uv.count; i += 5) {
      const at = (Math.floor(uv.getY(i) * height) * width + Math.floor(uv.getX(i) * width)) * 4;
      assert.deepEqual([...data.subarray(at, at + 3)], paintColor(part === FEATURE ? 0 : part + 1), mesh.name);
    }
  }

  const scene = new THREE.Scene();
  scene.add(content.object);
  assert.equal(content.figure.getObjectByName('Coloring pip shadow'), undefined, 'no shadow on the drawing');
  const { target } = content.stage(scene);
  assert.equal(scene.getObjectByName('Mother Pig'), undefined);
  assert.ok(scene.getObjectByName('Farm ground') && scene.fog);
  const budget = measureScene(scene);
  assert.ok(budget.meshes <= 700 && budget.triangles <= 500000, JSON.stringify(budget));
  const meadow = scene.getObjectByName('Coloring farm meadow');
  for (const name of ['Coloring grass tufts', 'Coloring wildflowers', 'Coloring tall grass']) {
    let instances = 0;
    meadow.getObjectByName(name).traverse(n => { if (n.isInstancedMesh) instances += n.count; });
    assert.ok(instances > 40, name);
  }
  for (const kind of COLORING_PIGS) {
    const shadow = scene.getObjectByName('Coloring ' + kind + ' shadow');
    assert.ok(shadow.material.transparent && !shadow.material.depthWrite && shadow.position.y > 0, kind);
    assert.ok(shadow.material.opacity > .5);
  }
  for (let i = 0; i < 200; i++) content.update(.05);
  scene.updateMatrixWorld(true);
  const ray = new THREE.Raycaster();
  COLORING_PIGS.forEach((kind, i) => {
    const at = scene.getObjectByName(`${kind} hit area`).getWorldPosition(new THREE.Vector3());
    ray.set(at.clone().setZ(at.z + 3), new THREE.Vector3(0, 0, -1));
    const picked = content.pick(ray);
    assert.equal(picked.id, kind);
    assert.ok(new THREE.Vector3(...picked.point).distanceTo(at) < .01, 'focuses the chosen pig');
    picked.react();
    assert.equal(content.tap(ray), kind);
    const shadow = scene.getObjectByName('Coloring ' + kind + ' shadow');
    assert.ok(Math.abs(shadow.position.x - at.x) < .2 && Math.abs(shadow.position.z - at.z) < .2, 'shadow follows the pig');
    assert.ok(Math.abs(at.x - (i - 1) * 1.05) < .2 && Math.abs(at.z - target[2]) < .4, 'side by side');
  });
  ray.set(new THREE.Vector3(0, 60, 0), new THREE.Vector3(0, 1, 0));
  assert.equal(content.tap(ray), null);
});
