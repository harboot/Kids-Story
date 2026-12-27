import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/little-mermaid/index.js';
import { COLORING_PARTS, createLittleMermaidColoring } from '../stories/little-mermaid/coloring.js';
import { drawPage, FEATURE, readFigure } from '../core/coloring/drawing.js';
import { createPaint, ERASER, PALETTE, paintColor, writePixels } from '../core/coloring/paint.js';
import { createPaintedFigure, spreadPart } from '../core/coloring/paint-texture.js';
import { createColoringScreen, pagePoint } from '../core/coloring/coloring-screen.js';

const content = createLittleMermaidColoring({ THREE }), figure = readFigure(THREE, content.figure, content), page = drawPage(figure);
const number = id => COLORING_PARTS.indexOf(id) + 1;
const count = (list, value) => list.reduce((sum, v) => sum + (v === value), 0);
/** A pixel in the middle of a wide run of a part, on the row at `k` of the height (0 top). */
function spot(id, k) {
  const y = Math.round(page.height * k), row = page.part.subarray(y * page.width, (y + 1) * page.width);
  let best = [0, 0];
  for (let x = 0, run = 0; x < page.width; x++) { run = row[x] === number(id) ? run + 1 : 0; if (run > best[0]) best = [run, x - run / 2]; }
  assert.ok(best[0] > 8, `${id} at ${k}`);
  return [best[1], y + .5];
}

test('coloring is offered on the last page of The Little Mermaid only', () => {
  assert.deepEqual(Object.keys(story.coloring), ['full-story']);
  assert.equal(story.scenes.at(-1).id, 'full-story');
});

test('the drawing shows every part of the mermaid, with her face features and outlines', () => {
  for (const [id, least] of Object.entries({ skin: 25000, hair: 15000, top: 20000, tail: 60000, fins: 40000, jewels: 2000 }))
    assert.ok(count(page.part, number(id)) > least, id);
  assert.ok(count(page.part, FEATURE) > 1500);
  // Head at the top, tail fin at the bottom, the same on both sides.
  spot('hair', .1); spot('skin', .15); spot('top', .3); spot('tail', .6); spot('fins', .94);
  const half = side => { let n = 0; for (let y = 0; y < page.height; y++) for (let x = 0; x < page.width / 2; x++) n += page.part[y * page.width + (side ? page.width - 1 - x : x)] > 0; return n; };
  assert.ok(Math.abs(half(0) / half(1) - 1) < .06);
  let lines = 0;
  for (let i = 0; i < page.part.length; i++) lines += page.art[i * 4 + 3] > 150 && page.part[i] !== FEATURE;
  assert.ok(lines > 15000 && lines < 120000, `${lines} line pixels`);
});

test('every piece belongs to a part, and the face keeps its features', () => {
  const pieces = name => figure.meshes.filter(m => m.mesh.name === name).flatMap(m => [...new Set(m.pieceOf)].map(i => figure.pieces[i].part));
  assert.deepEqual(new Set(pieces('eyes')), new Set([FEATURE]));
  assert.equal(count(pieces('face'), FEATURE), 4); // two brows, two shapes of the mouth
  assert.deepEqual(new Set(pieces('Mermaid tail scales')), new Set([number('tail') - 1]));
  assert.deepEqual(new Set(pieces('loose hair')), new Set([number('hair') - 1]));
  assert.equal(count(pieces('top'), number('skin') - 1), 1);
});

test('a stroke stays in the part where it began; the eraser and clear bring the paper back', () => {
  const brush = createPaint(page), [x, y] = spot('tail', .6);
  assert.equal(brush.empty, true);
  assert.ok(brush.begin(x, y, 3));
  brush.move(x, page.height * .97); // down over the fin
  brush.move(x, page.height * .1); // up over her top and face
  brush.end();
  assert.ok(count(brush.paint, 3) > 5000);
  brush.paint.forEach((color, i) => { if (color) assert.equal(page.part[i], number('tail')); });
  assert.equal(brush.move(x, y), null);
  brush.begin(x, y, ERASER); brush.end();
  assert.equal(brush.paint[Math.floor(y) * page.width + Math.floor(x)], ERASER);
  // Beside her nothing happens until the finger reaches a part.
  brush.clear();
  assert.equal(brush.begin(2, page.height * .6, 1), null);
  assert.ok(brush.move(x, page.height * .6));
  assert.ok(count(brush.paint, 1) > 0);
  brush.clear();
  assert.equal(brush.empty, true);
});

test('the palette has ten colors and no white', () => {
  assert.equal(PALETTE.length, 10);
  assert.deepEqual(paintColor(ERASER), [255, 255, 255]);
  for (let i = 1; i <= PALETTE.length; i++) assert.ok(Math.min(...paintColor(i)) < 200, PALETTE[i - 1].id);
  const pixels = new Uint8ClampedArray(page.part.length * 4);
  writePixels(pixels, page, new Uint8Array(page.part.length));
  assert.equal(pixels[3], 0);
  const [x, y] = spot('tail', .6), at = (Math.floor(y) * page.width + Math.floor(x)) * 4;
  assert.deepEqual([...pixels.subarray(at, at + 4)], [255, 255, 255, 255]);
});

test('hidden surfaces take the nearest color of their own part', () => {
  const small = { width: 4, height: 1, part: Uint8Array.of(1, 2, 2, 0) };
  assert.deepEqual([...spreadPart(small, Uint8Array.of(5, 7, 8, 0), 1)], [5, 5, 5, 5]);
  assert.deepEqual([...spreadPart(small, Uint8Array.of(5, 7, 8, 0), 2)], [7, 7, 8, 8]);
});

test('the 3D mermaid wears each color where it was painted, also behind her', () => {
  const colors = { skin: 9, hair: 6, top: 1, tail: 4, fins: 7, jewels: 3 };
  const paint = Uint8Array.from(page.part, part => part && part !== FEATURE ? colors[COLORING_PARTS[part - 1]] : 0);
  const own = createLittleMermaidColoring({ THREE }), read = readFigure(THREE, own.figure, own);
  const painted = createPaintedFigure(THREE, read, page, COLORING_PARTS.length);
  painted.refresh(paint);
  const { data, width, height } = painted.texture.image;
  for (const { mesh, pieceOf } of read.meshes) {
    const { uv, color } = mesh.geometry.attributes;
    assert.equal(mesh.material, painted.material);
    for (let i = 0; i < uv.count; i += 7) {
      const { part } = read.pieces[pieceOf[i]], at = (Math.floor(uv.getY(i) * height) * width + Math.floor(uv.getX(i) * width)) * 4;
      assert.deepEqual([...data.subarray(at, at + 3)], paintColor(part === FEATURE ? ERASER : colors[COLORING_PARTS[part]]), mesh.name);
      if (part !== FEATURE) assert.ok(color.getX(i) >= .7 && color.getX(i) === color.getY(i));
    }
  }
});

test('a touch finds its place on a picture that is fitted into its frame', () => {
  const frame = { left: 10, top: 20, width: 300, height: 400 }, small = { width: 100, height: 200 };
  assert.deepEqual(pagePoint(frame, small, 160, 220), [50, 100]);
  assert.deepEqual(pagePoint(frame, small, 60, 20), [0, 0]);
});

// A page of plain objects: enough to run the screen without a browser.
function fakePage() {
  const make = () => Object.assign({ hidden: true, dataset: {}, style: {}, attributes: {}, listeners: {}, children: [], clientWidth: 400, clientHeight: 800 }, {
    setAttribute(name, value) { this.attributes[name] = value; },
    toggleAttribute(name, on) { if (on) this.attributes[name] = ''; else delete this.attributes[name]; },
    addEventListener(name, run) { (this.listeners[name] ??= []).push(run); },
    fire(name, event = {}) { for (const run of this.listeners[name] ?? []) run({ button: 0, pointerId: 1, target: this, preventDefault() {}, ...event }); },
    append(child) { this.children.push(child); }, focus() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: page.width, height: page.height }),
    getContext: () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData() {} }),
  });
  const parts = new Map();
  return Object.assign(make(), { ownerDocument: { createElement: make }, querySelector(id) { return parts.get(id) ?? parts.set(id, make()).get(id); } });
}

test('the screen paints, erases, clears on a second tap, plays, and goes back with the paint kept', async () => {
  const root = fakePage(), $ = id => root.querySelector(id), frames = [];
  let drawn = 0, closed = 0;
  const view = { renderer: { domElement: root, render() { drawn++; }, renderLists: { dispose() {} } } };
  const screen = createColoringScreen({ THREE, root, view, onClose: () => closed++, painted: async () => {}, request: run => frames.push(run), cancel: () => { frames.length = 0; } });
  assert.equal($('#coloring-palette').children.length, 11);
  assert.equal(await screen.open('mermaid', createLittleMermaidColoring), true);
  assert.equal(root.dataset.coloring, 'draw');
  const [clientX, clientY] = spot('tail', .6), stage = $('#coloring-stage'), dot = () => screen.paint.paint[Math.floor(clientY) * page.width + Math.floor(clientX)];
  const stroke = () => { stage.fire('pointerdown', { clientX, clientY }); stage.fire('pointerup'); };
  $('#coloring-palette').children[5].fire('click');
  stroke();
  assert.equal(dot(), 6);
  $('#coloring-palette').children[10].fire('click');
  stroke();
  assert.equal(dot(), ERASER);
  $('#coloring-palette').children[1].fire('click');
  stroke();
  $('#coloring-clear').fire('click');
  assert.equal(dot(), 2, 'the first tap only asks');
  $('#coloring-clear').fire('click');
  assert.equal(screen.paint.empty, true);
  stroke();

  await screen.play();
  assert.equal(root.dataset.coloring, 'play');
  for (let i = 0; i < 200; i++) frames.shift()(i * 50);
  assert.equal(drawn, 200);
  $('#coloring').fire('pointerdown', { clientX: 5 }); $('#coloring').fire('pointerup');
  $('#coloring').fire('pointerdown', { clientX: 5 }); $('#coloring').fire('pointermove', { clientX: 90 }); $('#coloring').fire('pointerup');
  $('#coloring-back').fire('click');
  assert.equal(root.dataset.coloring, 'draw');
  assert.equal(frames.length, 0);
  assert.equal(dot(), 2);
  await screen.play();
  $('#coloring-back').fire('click');
  $('#coloring-back').fire('click');
  assert.equal(root.dataset.coloring, undefined);
  assert.equal(closed, 1);
  await screen.open('mermaid', createLittleMermaidColoring);
  assert.equal(dot(), 2, 'the painting is still there');
  screen.close();
});
