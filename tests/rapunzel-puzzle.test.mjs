import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/rapunzel/index.js';
import { SOUNDS } from '../stories/rapunzel/audio.js';
import { createRapunzelPuzzle, puzzleGround, PUZZLE_PLACES } from '../stories/rapunzel/puzzle.js';
import { framePuzzle, openPuzzle, placePiece, PUZZLE_TIMES } from '../core/puzzle.js';
import { checkHiding, checkRound, SCREENS } from './helpers/puzzle-checks.mjs';

test('the places lie all round the camera, none above another, and big', () => {
  assert.deepEqual(Object.keys(story.puzzle), ['full-story']);
  checkRound(createRapunzelPuzzle({ THREE }), Object.keys(PUZZLE_PLACES));
});

test('hide and seek: the items peek out from behind something, and who hid jumps into the open', () => checkHiding(createRapunzelPuzzle({ THREE })));

test('the camera never enters the floor', () => {
  const config = createRapunzelPuzzle({ THREE }), camera = new THREE.PerspectiveCamera();
  for (const [width, height] of SCREENS) {
    framePuzzle(THREE, camera, config.camera, { width, height });
    assert.ok(camera.position.y > puzzleGround(camera.position.x, camera.position.z) + 1);
  }
});

test('every item plays a visible action of about two seconds and comes back to its place', () => {
  const played = [], config = createRapunzelPuzzle({ THREE, audio: { playCue: notes => played.push(notes) } });
  const shape = model => { model.updateWorldMatrix(true, true); const list = []; model.traverse(n => { if (n.isMesh) list.push(...n.matrixWorld.elements); }); return list; };
  const far = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
  for (const item of config.pieces) placePiece(THREE, config.scene, item);
  for (const item of config.pieces) {
    const before = shape(item.model), sounds = played.length;
    item.act();
    assert.equal(played.length, sounds + 1, `${item.id} has a sound`);
    let most = 0, time = 0;
    for (; time < 2; time += 1 / 30) { config.update(1 / 30, time); const now = shape(item.model); if (now.length === before.length) most = Math.max(most, far(now, before)); }
    assert.ok(most > .2, `${item.id} moves (${most})`);
    for (; time < 5; time += 1 / 30) config.update(1 / 30, time);
    assert.ok(new THREE.Box3().setFromObject(item.model, true).getCenter(new THREE.Vector3()).toArray().every(Number.isFinite));
  }
  // Started again halfway, an item with its own action still ends exactly as its silhouette.
  for (const item of config.pieces.filter(piece => ['tower', 'cottage', 'sheep'].includes(piece.id))) {
    item.reset(); config.update(1 / 30, 0);
    const rest = shape(item.model);
    for (const pause of [.7, 1.1, 5]) { item.act(); for (let t = 0; t < pause; t += 1 / 30) config.update(1 / 30, t); }
    assert.ok(far(shape(item.model), rest) < 1e-3, `${item.id} ends in its pose`);
  }
  played.length = 0;
  config.celebrate();
  for (const item of config.pieces) item.act({ together: true });
  assert.deepEqual(played, [SOUNDS.joy], 'one sound when all move together');
});

test('the whole place with every item in it stays within the phone budget', () => {
  const config = createRapunzelPuzzle({ THREE });
  let meshes = 0, triangles = 0;
  for (const item of config.pieces) config.scene.add(item.model);
  config.scene.traverseVisible(node => {
    if (!node.isMesh || node.material.visible === false) return;
    meshes++; triangles += (node.geometry.index ?? node.geometry.attributes.position).count / 3 * (node.isInstancedMesh ? node.count : 1);
  });
  if (process.env.SHOW) console.log(meshes, triangles);
  assert.ok(meshes <= 700, `${meshes} meshes`);
  assert.ok(triangles <= 500000, `${triangles} triangles`);
});

// A page just real enough to play the puzzle without a browser.
function fakePage(width, height) {
  const frames = [], node = tag => ({
    tag, style: {}, children: [], listeners: {}, hidden: false, inert: false, clientLeft: 9, clientTop: 9, clientWidth: tag === 'button' ? 130 : width, clientHeight: tag === 'button' ? 130 : height,
    append(...list) { for (const child of list) { child.remove?.(); child.parentNode = this; this.children.push(child); } },
    insertBefore(child) { this.append(child); }, remove() { const list = this.parentNode?.children; if (list) list.splice(list.indexOf(this), 1); this.parentNode = null; },
    setAttribute(key, value) { this[key] = value; }, getAttribute(key) { return this[key] ?? null; }, removeAttribute(key) { delete this[key]; }, setPointerCapture() {},
    getBoundingClientRect() { return tag === 'button' ? { left: 16, top: height - 164 } : { left: 0, top: 0 }; },
    addEventListener(type, fn) { (this.listeners[type] ??= []).push(fn); }, fire(type, event = {}) { for (const fn of this.listeners[type] ?? []) fn({ preventDefault() {}, pointerId: 1, ...event }); },
  });
  Object.assign(globalThis, { document: { createElement: node }, window: { addEventListener() {}, removeEventListener() {} },
    ResizeObserver: class { observe() {} disconnect() {} }, requestAnimationFrame: fn => frames.push(fn), cancelAnimationFrame() {} });
  const root = node('main'), canvas = node('canvas'), log = { renders: 0 };
  root.append(canvas);
  const renderer = { domElement: canvas, autoClear: true, setSize() {}, getDrawingBufferSize: v => v.set(width * 2, height * 2), getRenderTarget: () => null, setRenderTarget() {}, getClearAlpha: () => 1,
    getClearColor: c => c, setClearColor() {}, clear() {}, setViewport() {}, setScissor() {}, setScissorTest() {}, render() { log.renders++; } };
  const view = { renderer, resize() {}, sceneChanged() {}, render(scene) { scene.updateMatrixWorld(); return true; } };
  let now = 1000;
  return { root, canvas, view, log, run(seconds) { for (let t = 0; t < seconds; t += .04) frames.splice(0).forEach(fn => fn(now += 40)); } };
}

test('items go home one by one, come alive at once, can be tapped again and can be played again', () => {
  const page = fakePage(844, 390), config = createRapunzelPuzzle({ THREE }), acted = [];
  config.random = () => .999; // the box in the order of the places, for this walk-through
  let closed = 0, celebrated = 0;
  for (const piece of config.pieces) { const act = piece.act; piece.act = options => { acted.push([piece.id, options.together]); act(options); }; }
  const celebrate = config.celebrate; config.celebrate = () => { celebrated++; celebrate(); };
  openPuzzle({ THREE, root: page.root, view: page.view, config, onClose: () => closed++ });
  const overlay = page.root.children.at(-1), [, surface, logo, back, corner, replay] = overlay.children, [progress, tray] = corner.children;
  let camera = null; // the live one: it turns when an item is held at the edge
  const draw = page.view.render;
  page.view.render = (scene, a, eye, b) => { camera = eye; return draw(scene, a, eye, b); };
  // Turns the view by dragging, as a child does, until `id` is ahead.
  const face = id => {
    const holder = config.scene.getObjectByName(`Puzzle piece ${id}`), middle = new THREE.Box3().setFromObject(holder.children[1], true).getCenter(new THREE.Vector3());
    const ahead = camera.getWorldDirection(new THREE.Vector3()), turn = Math.atan2(middle.x, -middle.z) - Math.atan2(ahead.x, -ahead.z);
    const across = framePuzzle(THREE, new THREE.PerspectiveCamera(), config.camera, { width: 844, height: 390 }).across;
    const dx = -Math.atan2(Math.sin(turn), Math.cos(turn)) * 844 / across;
    surface.fire('pointerdown', { clientX: 422, clientY: 100 }); surface.fire('pointermove', { clientX: 422 + dx, clientY: 100 }); surface.fire('pointerup', { clientX: 422 + dx, clientY: 100 });
    page.run(1.5);
  };
  const place = (id, part = 1) => { // 1: its silhouette, 0: the item itself
    const holder = config.scene.getObjectByName(`Puzzle piece ${id}`), v = new THREE.Box3().setFromObject(holder.children[part], true).getCenter(new THREE.Vector3()).project(camera);
    return { holder, clientX: (v.x + 1) * 422, clientY: (1 - v.y) * 195 };
  };
  page.run(.2);
  assert.equal(progress.textContent, '0 / 7');
  assert.match(logo.src, /harboot-story-logo\.webp$/);
  assert.ok(replay['aria-label'] && !replay.textContent, 'play again is an icon');
  // Let go in the wrong place: it glides back into the box.
  tray.fire('pointerdown', { clientX: 60, clientY: 300 }); tray.fire('pointermove', { clientX: 800, clientY: 20 });
  page.run(.2); tray.fire('pointerup'); page.run(.6);
  assert.equal(acted.length, 0);
  assert.equal(place('tower').holder.children[0].visible, false);
  const ids = Object.keys(PUZZLE_PLACES);
  for (const [i, id] of ids.entries()) {
    face(id);
    const at = place(id);
    tray.fire('pointerdown', { clientX: 60, clientY: 300 }); tray.fire('pointermove', at);
    page.run(.1); tray.fire('pointerup', at);
    assert.deepEqual(acted.at(-1), [id, false], `${id} acts at once`);
    assert.equal(progress.textContent, `${i + 1} / 7`);
    page.run(.08); // the next one follows without waiting
  }
  page.run(1);
  const carrier = config.scene.getObjectByName('Puzzle piece cottage').children[0];
  assert.ok(carrier.visible && Math.abs(carrier.scale.x - 1) < .01 && carrier.position.length() < .02);
  face('prince');
  surface.fire('pointerdown', place('prince', 0)); surface.fire('pointerup', place('prince', 0)); // where it stands now
  assert.deepEqual(acted.at(-1), ['prince', false]);
  page.run(PUZZLE_TIMES.replay);
  assert.equal(celebrated, 1);
  assert.deepEqual(acted.filter(([, together]) => together).slice(-7), ids.map(id => [id, true]));
  assert.equal(replay.hidden, false);
  replay.fire('click');
  assert.equal(progress.textContent, '0 / 7');
  page.run(.2);
  back.fire('click');
  assert.equal(closed, 1);
  assert.deepEqual(page.root.children, [page.canvas]);
});

test('the view turns 240 degrees and stops: by a drag or an item held at the edge, and an arrow shows the way', () => {
  const page = fakePage(390, 844), config = createRapunzelPuzzle({ THREE });
  config.random = () => .999;
  openPuzzle({ THREE, root: page.root, view: page.view, config, onClose() {} });
  const [, surface, , back, corner, , left, right] = page.root.children.at(-1).children, tray = corner.children[1];
  let eye = null;
  const draw = page.view.render;
  page.view.render = (scene, a, camera, b) => { eye = camera; return draw(scene, a, camera, b); };
  const heading = () => { const d = eye.getWorldDirection(new THREE.Vector3()); return Math.atan2(d.x, -d.z); };
  const swipe = to => { surface.fire('pointerdown', { clientX: 200, clientY: 200 }); surface.fire('pointermove', { clientX: to, clientY: 200 }); surface.fire('pointerup', {}); page.run(1); };
  page.run(.2);
  const stood = eye.position.clone(), end = 2 * Math.PI / 3;
  for (let i = 0; i < 12; i++) swipe(20);
  assert.ok(Math.abs(heading() - end) < .01 && eye.position.equals(stood), `stops on the right (${heading()})`);
  for (let i = 0; i < 24; i++) swipe(380);
  assert.ok(Math.abs(heading() + end) < .01, `stops on the left (${heading()})`);
  // The tower's place is ahead, out of sight to the right: the arrow shows it and the edge turns there.
  tray.fire('pointerdown', { clientX: 60, clientY: 760 }); page.run(.2);
  assert.ok(Number(right.style.opacity) > 0 && Number(left.style.opacity) === 0);
  tray.fire('pointermove', { clientX: 388, clientY: 400 });
  for (let t = 0; t < 10 && Number(right.style.opacity) > 0; t += .1) page.run(.1);
  assert.ok(Math.abs(heading()) < .6, `the tower's place is in view (${heading()})`);
  tray.fire('pointercancel'); page.run(.5);
  back.fire('click');
});

test('the box holds the items in a random order, new each time', () => {
  const page = fakePage(844, 390), config = createRapunzelPuzzle({ THREE });
  let calls = 0;
  config.random = () => (calls++, 0);
  openPuzzle({ THREE, root: page.root, view: page.view, config, onClose() {} });
  assert.equal(config.shuffle, true);
  assert.equal(calls, 6, 'shuffled when it opens');
  page.root.children.at(-1).children[5].fire('click');
  assert.equal(calls, 12, 'and when played again');
  page.root.children.at(-1).children[3].fire('click');
});
