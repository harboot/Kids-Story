import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/little-mermaid/index.js';
import { COLORING_PARTS, createLittleMermaidColoring } from '../stories/little-mermaid/coloring.js';
import { drawPage, LINE, FEATURE, readFigure } from '../core/coloring/drawing.js';
import { BRUSH, brushWidth, createPaint, ERASER, PALETTE, paintColor, UNDO_STEPS, writePixels } from '../core/coloring/paint.js';
import { createPaintedFigure, spreadPart } from '../core/coloring/paint-texture.js';
import { createColoringScreen, fitPage, MAX_ZOOM, pagePoint } from '../core/coloring/coloring-screen.js';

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
  for (const [id, least] of Object.entries({ skin: 25000, hair: 15000, top: 20000, tail: 60000, fins: 40000 }))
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
  const figure = readFigure(THREE, createLittleMermaidColoring({ THREE }).figure, content); // before drawPage settles the details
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

test('undo takes back strokes, the eraser and clear, one at a time', () => {
  const brush = createPaint(page), [x, y] = spot('tail', .6), [x2, y2] = spot('hair', .1);
  assert.equal(brush.canUndo, false);
  assert.equal(brush.undo(), null);
  const steps = [];
  const step = run => { steps.push(brush.paint.slice()); run(); };
  step(() => { brush.begin(x, y, 3); brush.move(x + 20, y - 80); brush.move(x - 20, y + 60); brush.end(); });
  step(() => { brush.begin(x2, y2, 5); brush.end(); });
  step(() => { brush.begin(x, y, ERASER); brush.end(); });
  step(() => brush.clear());
  brush.clear(); // nothing to clear: no step
  brush.begin(2, 2, 1); brush.end(); // beside her: no step
  while (steps.length) { assert.ok(brush.undo()); assert.ok(Buffer.from(brush.paint).equals(Buffer.from(steps.pop()))); }
  assert.equal(brush.canUndo, false);
  for (let i = 0; i < UNDO_STEPS + 5; i++) { brush.begin(x, y, 1 + i % 2); brush.end(); }
  let undone = 0;
  while (brush.undo()) undone++;
  assert.equal(undone, UNDO_STEPS);
});

test('the picture fills the width of a phone and scrolls; it never gets endlessly tall', () => {
  const phone = fitPage({ width: 320, height: 400 }, page);
  assert.ok(Math.abs(phone.width - 320) < 1 && phone.height > 700 && phone.hidden > 300);
  const wide = fitPage({ width: 1200, height: 340 }, page);
  assert.ok(wide.height < 760 && wide.hidden > 0);
});

test('a wide drawing takes the full height of a phone and scrolls sideways', () => {
  const car = { width: 600, height: 400 }, size = fitPage({ width: 360, height: 500 }, car);
  assert.deepEqual(size, { width: 750, height: 500, hidden: 0, aside: 390 });
  assert.equal(fitPage({ width: 800, height: 300 }, car).aside, 0, 'on a wide screen it already fills the height');
});

test('Play has the sea and the creatures of scene 1, and what is tapped acts', () => {
  const own = createLittleMermaidColoring({ THREE }), scene = new THREE.Scene();
  scene.add(own.object);
  const { target } = own.stage(scene);
  for (const id of ['octopus', 'crab-1', 'clownfish', 'jellyfish-1', 'clam']) assert.ok(scene.getObjectByName(`${id} hit area`), id);
  assert.ok(scene.fog && scene.background);
  assert.equal(scene.getObjectByName('Big sister Coral'), undefined);
  for (let i = 0; i < 20; i++) own.update(.1);
  scene.updateMatrixWorld(true);
  const ray = new THREE.Raycaster();
  ray.set(new THREE.Vector3(target[0], target[1], target[2] + 1.6), new THREE.Vector3(0, 0, -1));
  assert.equal(own.tap(ray), 'little-mermaid');
  const at = scene.getObjectByName('octopus hit area').getWorldPosition(new THREE.Vector3());
  ray.set(at.setY(at.y + 1), new THREE.Vector3(0, -1, 0));
  assert.equal(own.tap(ray), 'octopus');
  ray.set(new THREE.Vector3(0, 60, 0), new THREE.Vector3(0, 1, 0));
  assert.equal(own.tap(ray), null);
});

test('only the painted mermaid has a Play shadow, following the sand and fading as she rises', () => {
  const own = createLittleMermaidColoring({ THREE }), scene = new THREE.Scene();
  assert.equal(own.object.getObjectByName('Coloring mermaid shadow'), undefined);
  scene.add(own.object);
  own.stage(scene);
  const shadows = [];
  scene.traverse(node => { if (/shadow/i.test(node.name)) shadows.push(node); });
  assert.deepEqual(shadows.map(node => node.name), ['Coloring mermaid shadow']);
  const shadow = shadows[0], floor = scene.getObjectByName('Sea floor');
  scene.updateMatrixWorld(true);
  const center = own.figure.getWorldPosition(new THREE.Vector3());
  assert.equal(shadow.position.x, center.x);
  assert.equal(shadow.position.z, center.z);
  const ray = new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3(0, -1, 0));
  const vertex = new THREE.Vector3(), positions = shadow.geometry.attributes.position;
  for (let i = 0; i < positions.count; i += 19) {
    vertex.fromBufferAttribute(positions, i).applyMatrix4(shadow.matrixWorld);
    ray.ray.origin.set(vertex.x, 5, vertex.z);
    const ground = ray.intersectObject(floor, false)[0].point.y;
    assert.ok(Math.abs(vertex.y - ground - .025) < 1e-6);
  }
  let highest = -Infinity, lowest = Infinity, dark = 0, faint = 0;
  for (let i = 0; i < 50; i++) {
    own.update(.1);
    const y = own.figure.position.y, opacity = shadow.material.opacity;
    if (y > highest) { highest = y; faint = opacity; }
    if (y < lowest) { lowest = y; dark = opacity; }
  }
  assert.ok(highest > lowest && faint < dark && faint > 0);
});

test('the palette has twenty-one colors and no white', () => {
  assert.equal(PALETTE.length, 21);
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
  const colors = { skin: 9, hair: 6, top: 1, tail: 4, fins: 7 };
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
    append(...added) { this.children.push(...added); }, focus() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: page.width, height: page.height }),
    getContext: () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData() {} }),
  });
  const parts = new Map();
  return Object.assign(make(), { ownerDocument: { createElement: make }, querySelector(id) { return parts.get(id) ?? parts.set(id, make()).get(id); } });
}

test('the brush keeps its size on a phone and grows with a larger screen', () => {
  assert.equal(brushWidth(360, 780), BRUSH);
  assert.equal(brushWidth(844, 390), BRUSH);
  assert.equal(brushWidth(1440, 780), BRUSH * 2);
});

test('the screen paints, erases, clears on a second tap, plays, and goes back with the paint kept', async () => {
  const root = fakePage(), $ = id => root.querySelector(id), frames = [];
  let drawn = 0, closed = 0, camera, playScene, picked, reactionCount = 0;
  const view = { renderer: { domElement: root, render(scene, cam) { drawn++; camera = cam; playScene = scene; }, renderLists: { dispose() {} } } };
  const create = options => {
    const own = createLittleMermaidColoring(options), pick = own.pick.bind(own);
    own.pick = ray => { const tap = pick(ray); picked = tap; return { ...tap, react: () => { reactionCount++; tap.react(); } }; };
    return own;
  };
  const screen = createColoringScreen({ THREE, root, view, onClose: () => closed++, painted: async () => {}, request: run => frames.push(run), cancel: () => { frames.length = 0; } });
  assert.equal($('#coloring-palette').children.length, 24, '21 colors, eraser, undo, clear all');
  assert.deepEqual($('#coloring-palette').children.slice(21, 24).map(button => button === $('#coloring-clear')), [false, false, true]);
  assert.equal(await screen.open('mermaid', create), true);
  assert.equal(root.dataset.coloring, 'draw');
  const shown = parseFloat($('#coloring-paint').style.width);
  assert.ok(Math.abs(screen.paint.radius * 2 * shown / page.width - brushWidth(400, 800)) < .01, 'the brush is as wide on the screen whatever the drawing');
  const [clientX, clientY] = spot('tail', .6), stage = $('#coloring-stage'), dot = () => screen.paint.paint[Math.floor(clientY) * page.width + Math.floor(clientX)];
  const stroke = () => { stage.fire('pointerdown', { clientX, clientY }); stage.fire('pointerup'); };
  $('#coloring-palette').children[5].fire('click');
  stroke();
  assert.equal(dot(), 6);
  $('#coloring-palette').children[21].fire('click');
  stroke();
  assert.equal(dot(), ERASER);
  $('#coloring-palette').children[1].fire('click');
  stroke();
  $('#coloring-clear').fire('click');
  assert.equal(dot(), 2, 'the first tap only asks');
  assert.equal($('#coloring-message').hidden, false);
  $('#coloring-clear').fire('click');
  assert.equal(screen.paint.empty, true);
  const undo = $('#coloring-palette').children[22];
  assert.equal(undo.disabled, false);
  undo.fire('click');
  assert.equal(dot(), 2, 'undo brings back what was cleared');
  undo.fire('click');
  assert.equal(dot(), ERASER);
  stroke();

  // The bar on the right moves the picture; its handle follows the finger.
  const frame = $('#coloring-view'), bar = $('#coloring-scroll'), top = () => parseFloat($('#coloring-paint').style.top);
  assert.ok(top() === 0);
  bar.fire('pointerdown', { clientY: 5 }); bar.fire('pointermove', { clientY: 5000 }); bar.fire('pointerup');
  assert.ok(Math.abs(top() + fitPage({ width: 400, height: 800 }, page).hidden) < .01);
  bar.fire('pointermove', { clientY: 0 });
  assert.ok(top() < 0, 'let go');

  assert.equal($('#coloring-scroll-x').style.visibility, 'hidden', 'no wider than the screen: no bar at the bottom');
  // Where the stage reaches behind the buttons, the picture first sits below them.
  const back = $('#coloring-back');
  back.getBoundingClientRect = () => ({ left: 0, top: 0, bottom: 60 });
  bar.fire('keydown', { key: 'Home' });
  assert.ok(Math.abs(top() - 60) < .01);
  bar.fire('keydown', { key: 'End' });
  assert.ok(Math.abs(top() + parseFloat($('#coloring-paint').style.height) - 800) < .01, 'and its end reaches the bottom');
  back.getBoundingClientRect = () => ({ left: 0, top: 0, bottom: 0 });
  // The palette lies over the bottom of the stage in the same way; beside the stage it takes nothing.
  const tools = $('#coloring-tools'), plain = stage.getBoundingClientRect;
  stage.getBoundingClientRect = () => ({ left: 0, top: 0, right: 400, bottom: 800 });
  tools.getBoundingClientRect = () => ({ left: 0, right: 400, top: 700, bottom: 800 });
  bar.fire('keydown', { key: 'End' });
  assert.ok(Math.abs(top() + parseFloat($('#coloring-paint').style.height) - 700) < .01, 'the end of the picture comes up above the palette');
  tools.getBoundingClientRect = () => ({ left: 400, right: 600, top: 100, bottom: 800 });
  bar.fire('keydown', { key: 'End' });
  assert.ok(Math.abs(top() + parseFloat($('#coloring-paint').style.height) - 800) < .01);
  stage.getBoundingClientRect = plain;
  bar.fire('keydown', { key: 'Home' });
  // Two fingers enlarge and move the picture; the first one's mark is taken back.
  $('#coloring-palette').children[3].fire('click');
  const paint = $('#coloring-paint'), width = () => parseFloat(paint.style.width), before = screen.paint.paint.slice();
  const fitted = width(), radius = screen.paint.radius, finger = (name, id, x, y, timeStamp = 0) => stage.fire(name, { pointerId: id, clientX: x, clientY: y, timeStamp });
  finger('pointerdown', 1, clientX, clientY);
  finger('pointerdown', 2, clientX + 100, clientY, 50);
  assert.deepEqual(screen.paint.paint, before);
  finger('pointermove', 2, clientX + 200, clientY);
  assert.ok(Math.abs(width() - fitted * 2) < .01, 'twice as far apart, twice as large');
  assert.ok(Math.abs(screen.paint.radius - radius / 2) < .01, 'the brush stays as wide on the screen');
  finger('pointermove', 2, clientX + 900, clientY);
  assert.ok(Math.abs(width() - fitted * MAX_ZOOM) < .01);
  assert.equal($('#coloring-scroll-x').style.visibility, '');
  assert.equal($('#coloring-scroll').style.visibility, '', 'enlarged, both bars show');
  finger('pointerup', 2, 0, 0);
  finger('pointermove', 1, clientX + 5, clientY);
  assert.deepEqual(screen.paint.paint, before, 'the finger left behind does not paint');
  finger('pointerup', 1, 0, 0);
  let kept = 0;
  frame.fire('wheel', { deltaY: 5000, clientX, clientY, preventDefault: () => kept++ });
  assert.ok(Math.abs(width() - fitted) < .01 && kept === 1, 'the wheel zooms back out');
  // A finger laid down long after a real stroke does not undo it.
  finger('pointerdown', 1, clientX, clientY);
  finger('pointermove', 1, clientX + 60, clientY);
  const drawnOn = screen.paint.paint.slice();
  finger('pointerdown', 2, clientX + 100, clientY, 5000);
  assert.deepEqual(screen.paint.paint, drawnOn);
  finger('pointerup', 1, 0, 0);
  screen.paint.undo();

  await screen.play();
  assert.equal(root.dataset.coloring, 'play');
  for (let i = 0; i < 200; i++) frames.shift()(i * 50);
  assert.equal(drawn, 200);
  let stamp = 9950;
  const run = seconds => { for (let i = 0; i < seconds * 20; i++) frames.shift()(stamp += 50); };
  const panel = $('#coloring'), base = camera.position.clone();
  const target = () => {
    playScene.updateMatrixWorld(true);
    const p = playScene.getObjectByName('little-mermaid hit area').getWorldPosition(new THREE.Vector3()).project(camera);
    const b = root.getBoundingClientRect();
    return { clientX: b.left + (p.x + 1) * b.width / 2, clientY: b.top + (1 - p.y) * b.height / 2 };
  };
  const click = (at, timeStamp) => { panel.fire('pointerdown', { ...at, timeStamp }); panel.fire('pointerup', { ...at, timeStamp }); };
  const distanceFrom = (from, point) => camera.position.distanceTo(new THREE.Vector3(...point)) / from.distanceTo(new THREE.Vector3(...point));
  click(target(), stamp);
  assert.equal(picked.id, 'little-mermaid');
  assert.equal(reactionCount, 0, 'reaction waits for the camera');
  run(.6);
  assert.ok(Math.abs(distanceFrom(base, picked.point) - .7) < .015, 'single tap moves 30%');
  assert.equal(reactionCount, 1);
  run(3); assert.ok(camera.position.distanceTo(base) < .001, 'returns to the orbit');
  const at = target(); click(at, stamp); run(.15); click(at, stamp);
  run(1);
  assert.ok(Math.abs(distanceFrom(base, picked.point) - .5) < .015, 'double tap moves 50%');
  assert.equal(reactionCount, 2, 'double tap is one reaction');
  panel.fire('pointerdown', { clientX: 5, clientY: 5 });
  panel.fire('pointermove', { clientX: 90, clientY: 5 }); panel.fire('pointerup', { clientX: 90, clientY: 5 });
  run(1); assert.ok(camera.position.distanceTo(base) > .1, 'drag changes the orbit');
  assert.equal(reactionCount, 2, 'drag does not tap');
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

test('lines keep their width on the screen, and a narrow strip does not thicken them', () => {
  // Two squares of different parts with a strip of a third between them, drawn 1 page pixel to 1.
  const piece = (x0, x1, part) => {
    const points = Float32Array.of(x0, 0, 0, x1, 0, 0, x1, 100, 0, x0, 100, 0);
    return { points, index: [0, 1, 2, 0, 2, 3], colors: new Float32Array(12), pieceOf: new Int32Array(4).fill(part), shade: new Float32Array(4).fill(1) };
  };
  const figure = strip => ({ box: { min: { x: 0, y: 0 }, max: { x: 100, y: 100 } }, pieces: [{ part: 0 }, { part: 1 }, { part: 2 }],
    meshes: [piece(0, 50, 0), piece(50, 50 + strip, 1), piece(50 + strip, 100, 2)] });
  const widest = (strip, unit) => {
    const drawing = drawPage(figure(strip), 1040, unit), row = Math.floor(drawing.y(50));
    let run = 0, most = 0;
    for (let x = Math.floor(drawing.x(20)); x < drawing.x(80); x++) most = Math.max(most, run = drawing.art[(row * drawing.width + x) * 4 + 3] > 127 ? run + 1 : 0);
    return { most, drawing };
  };
  for (const unit of [3, 6]) assert.ok(Math.abs(widest(30, unit).most - LINE.outline * unit) <= 1, `${unit} page pixels to one`);
  const { most, drawing } = widest(.3, 6); // the strip is 3 page pixels wide
  assert.ok(most <= LINE.outline * 6 + 1, `${most}`);
  assert.ok(drawing.part.includes(2), 'the strip can still be painted');
});

test('a detail too small to paint keeps its own color, and a thin scrap takes the paint round it', () => {
  // A square of one part with, on it, a jewel and a hair-thin streak of another; 1 page pixel to 1.
  const piece = (x0, x1, y0, y1, z, id) => {
    const points = Float32Array.of(x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z);
    return { points, index: [0, 1, 2, 0, 2, 3], colors: new Float32Array(12), pieceOf: new Int32Array(4).fill(id), shade: new Float32Array(4).fill(1) };
  };
  const figure = { box: { min: { x: 0, y: 0 }, max: { x: 100, y: 100 } },
    pieces: [{ part: 0, color: [1, 1, 1] }, { part: 1, color: [1, 0, 0] }, { part: 1, color: [0, 1, 0] }, { part: 1, color: [0, 0, 1] }, { part: 2, color: [1, 1, 0] }],
    meshes: [piece(0, 100, 0, 100, 0, 0), piece(20, 24, 20, 24, 1, 1), piece(50, 80, 60, 60.3, 1, 2), piece(10, 60, 75, 95, 1, 3), piece(80, 84, 10, 14, 1, 4)] };
  const drawing = drawPage(figure, 1040), at = (x, y) => Math.floor(drawing.y(y)) * drawing.width + Math.floor(drawing.x(x));
  assert.equal(drawing.part[at(22, 22)], FEATURE, 'the jewel is given');
  assert.deepEqual([...drawing.art.subarray(at(22, 22) * 4, at(22, 22) * 4 + 4)], [255, 0, 0, 255]);
  assert.equal(figure.pieces[1].part, FEATURE, 'in Play too');
  assert.equal(drawing.part[at(65, 60.15)], 1, 'the streak belongs to the square');
  assert.equal(figure.pieces[2].part, 0);
  assert.equal(drawing.part[at(30, 85)], 2, 'what is large enough is painted as before');
  assert.equal(figure.pieces[3].part, 1);
  assert.equal(drawing.part[at(82, 12)], 3, 'a part that is small everywhere stays paintable');
});

test('Play carries the app logo like a story page; the drawing does not', () => {
  const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
  assert.match(css, /#story\[data-coloring="play"\] #story-watermark \{ display: block; z-index: 51; \}/);
  assert.match(css, /#story\[data-coloring\] #story-watermark \{ display: none; \}/);
  assert.match(css, /#story\[data-coloring\] > :not\(#coloring\):not\(#view\):not\(#story-watermark\)/);
});
