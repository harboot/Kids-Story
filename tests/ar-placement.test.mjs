import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import { createARPlacement, SIZE_PRESSES, isHorizontalHit } from '../core/ar/ar-placement.js';

class Session extends EventTarget {
  constructor() {
    super();
    this.viewer = {};
    this.cancels = 0;
    this.source = { cancel: () => this.cancels++ };
  }
  async requestReferenceSpace(type) { assert.equal(type, 'viewer'); return this.viewer; }
  async requestHitTestSource(options) {
    assert.equal(options.space, this.viewer);
    assert.deepEqual(options.entityTypes, ['plane']);
    return this.source;
  }
  tap() { this.dispatchEvent(new Event('select')); }
}
const horizontal = (x = 1, y = 2, z = -3) => new THREE.Matrix4().makeTranslation(x, y, z).elements;
const wall = new THREE.Matrix4().makeRotationX(Math.PI / 2).elements;
const ceiling = new THREE.Matrix4().makeRotationX(Math.PI).elements;
function fixture(createContent) {
  let time = 0;
  const scene = new THREE.Scene(), space = {}, statuses = [];
  const placement = createARPlacement({ THREE, scene, createContent, onStatus: s => statuses.push(s), now: () => time });
  const frame = (hits, tracking = true) => ({
    getViewerPose: s => { assert.equal(s, space); return tracking ? {} : null; },
    getHitTestResults: () => hits.map(matrix => ({
      getPose: s => { assert.equal(s, space); return matrix ? { transform: { matrix } } : null; },
    })),
  });
  return { scene, space, placement, statuses, frame, setTime: t => { time = t; } };
}

test('horizontal interpretation accepts upward surfaces and rejects walls, ceilings and invalid matrices', () => {
  assert.equal(isHorizontalHit(horizontal()), true);
  assert.equal(isHorizontalHit(wall), false);
  assert.equal(isHorizontalHit(new THREE.Matrix4().makeRotationX(20 * Math.PI / 180).elements), true);
  assert.equal(isHorizontalHit(new THREE.Matrix4().makeRotationX(35 * Math.PI / 180).elements), false);
  assert.equal(isHorizontalHit(ceiling), false);
  assert.equal(isHorizontalHit([1]), false);
  assert.equal(isHorizontalHit(null), false);
  assert.equal(isHorizontalHit(horizontal(NaN)), false);
});
test('reticle tracks nearest valid plane and one tap places a fixed probe', async () => {
  const f = fixture(), session = new Session();
  await f.placement.start(session, f.space);
  const reticle = f.scene.getObjectByName('AR surface reticle');
  assert.equal(reticle.visible, false);
  session.tap();
  assert.equal(f.scene.children.length, 1);
  f.placement.update(f.frame([wall, null, horizontal()]));
  assert.equal(reticle.visible, true);
  assert.equal(f.placement.status, 'ready');
  assert.deepEqual(reticle.matrix.elements, horizontal());
  session.tap();
  assert.equal(f.placement.status, 'placed');
  const cube = f.scene.getObjectByName('AR placement test cube');
  assert.deepEqual(cube.position.toArray(), [1, 2, -3]);
  assert.equal(reticle.visible, false);
  assert.equal(session.cancels, 1);
  f.placement.update(f.frame([horizontal(99, 99, 99)]));
  session.tap();
  assert.equal(f.scene.children.length, 2);
  assert.deepEqual(cube.position.toArray(), [1, 2, -3]);
  f.placement.stop();
  assert.equal(f.scene.children.length, 0);
  assert.equal(session.cancels, 1);
  assert.equal(f.placement.status, 'idle');
});
test('tracking loss and stale frames prevent placement; rescan and reopen are clean', async () => {
  const f = fixture(), session = new Session();
  await f.placement.start(session, f.space);
  f.placement.update(f.frame([horizontal()]));
  f.setTime(1501);
  session.tap();
  assert.equal(f.scene.children.length, 1);
  f.placement.update(f.frame([horizontal()], false));
  assert.equal(f.placement.status, 'scanning');
  f.placement.update(f.frame([wall]));
  session.tap();
  assert.equal(f.scene.children.length, 1);
  f.placement.update(f.frame([horizontal()]));
  session.tap();
  assert.equal(f.placement.status, 'placed');
  f.placement.stop();
  const next = new Session();
  await f.placement.start(next, f.space);
  session.tap();
  assert.equal(f.placement.status, 'scanning');
  assert.equal(f.scene.children.length, 1);
  f.placement.stop();
  assert.equal(next.cancels, 1);
});
test('late hit source is cancelled when the session exits during initialization', async () => {
  const f = fixture(), session = new Session();
  let resolve;
  session.requestHitTestSource = () => new Promise(r => { resolve = r; });
  const starting = f.placement.start(session, f.space);
  await Promise.resolve();
  f.placement.stop();
  resolve(session.source);
  await starting;
  assert.equal(session.cancels, 1);
  assert.equal(f.scene.children.length, 0);
  assert.equal(f.placement.status, 'idle');
});

test('custom AR content is built once, animated on XR frames and disposed on exit', async () => {
  let builds = 0, disposals = 0;
  const times = [], object = new THREE.Group();
  const geometry = new THREE.BoxGeometry();
  geometry.addEventListener('dispose', () => disposals++);
  object.add(new THREE.Mesh(geometry, new THREE.MeshBasicMaterial()));
  const f = fixture(() => { builds++; return { object, update: dt => times.push(dt) }; });
  const session = new Session();
  await f.placement.start(session, f.space);
  assert.equal(builds, 1);
  assert.equal(object.parent, null, 'prepared but not visible before placement');
  f.placement.update(f.frame([horizontal()]));
  session.tap();
  assert.equal(builds, 1);
  assert.deepEqual(object.position.toArray(), [1, 2, -3]);
  session.tap();
  assert.equal(builds, 1);
  f.setTime(50);
  f.placement.update(f.frame([]));
  f.setTime(5000);
  f.placement.update(f.frame([]));
  assert.deepEqual(times, [.05, .1], 'animation delta capped after tracking pause');
  f.placement.stop();
  assert.equal(disposals, 1);
  assert.equal(f.scene.children.length, 0);
});

test('move retains a single animated model, scale and rotation; cancel keeps location', async () => {
  const object = new THREE.Group();
  object.scale.setScalar(.5);
  let builds = 0, updates = 0;
  const f = fixture(() => { builds++; return { object, update: () => updates++ }; });
  const s = new Session();
  await f.placement.start(s, f.space);
  f.placement.update(f.frame([horizontal()]));
  s.tap();
  f.placement.resize(100);
  assert.equal(f.placement.scaleFactor, 3);
  f.placement.resize(-100);
  assert.equal(f.placement.scaleFactor, 1 / 3);
  f.placement.rotate();
  f.setTime(500);
  f.placement.update(f.frame([]));
  assert.equal(object.scale.x, .5 / 3);
  const yaw = object.rotation.y;
  await f.placement.move();
  assert.equal(f.placement.moving, true);
  f.placement.update(f.frame([horizontal(4, 0, -8)]));
  s.tap();
  assert.deepEqual(object.position.toArray(), [4, 0, -8]);
  assert.equal(object.rotation.y, yaw);
  assert.equal(object.scale.x, .5 / 3);
  assert.equal(builds, 1);
  assert.ok(updates > 0);
  let resolve;
  s.requestHitTestSource = () => new Promise(r => { resolve = r; });
  const moving = f.placement.move();
  assert.equal(f.placement.cancelMove(), true);
  resolve(s.source);
  assert.equal(await moving, false);
  assert.equal(f.placement.status, 'placed');
  assert.deepEqual(object.position.toArray(), [4, 0, -8]);
  f.placement.stop();
  assert.equal(f.placement.scaleFactor, 1);
});

test('rotate and size glide for 500 ms; a press during a glide goes on without a jump', async () => {
  const object = new THREE.Group(), f = fixture(() => ({ object, yaw: 0 })), s = new Session();
  const at = time => { f.setTime(time); f.placement.update(f.frame([])); };
  const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`);
  await f.placement.start(s, f.space);
  f.placement.update(f.frame([horizontal()]));
  s.tap();
  const yaw = object.rotation.y;
  f.placement.rotate();
  f.placement.resize(-1);
  near(object.rotation.y, yaw);
  near(object.scale.x, 1);
  let turned = yaw, size = 1;
  for (let time = 50; time <= 250; time += 50) {
    at(time);
    assert.ok(object.rotation.y > turned && object.rotation.y < yaw + Math.PI / 4);
    assert.ok(object.scale.x < size && object.scale.x > 3 ** -.2);
    turned = object.rotation.y; size = object.scale.x;
  }
  f.placement.rotate();
  f.placement.resize(-1);
  at(250);
  near(object.rotation.y, turned);
  near(object.scale.x, size);
  at(749);
  assert.ok(object.rotation.y < yaw + Math.PI / 2);
  at(750);
  near(object.rotation.y, yaw + Math.PI / 2);
  near(object.scale.x, 3 ** -.4);
  f.placement.stop();
});

test('five presses lead from the normal size to the biggest, and five to the smallest', async () => {
  const f = fixture(() => ({ object: new THREE.Group() })), s = new Session();
  await f.placement.start(s, f.space);
  f.placement.update(f.frame([horizontal()]));
  s.tap();
  for (const [step, limit] of [[1, 3], [-1, 1 / 3]]) {
    for (let press = 1; press <= SIZE_PRESSES; press++) {
      assert.notEqual(f.placement.scaleFactor, limit);
      f.placement.resize(step);
    }
    assert.equal(f.placement.scaleFactor, limit);
    f.placement.resize(-step * SIZE_PRESSES);
    assert.equal(f.placement.scaleFactor, 1);
  }
  assert.equal(SIZE_PRESSES, 5);
  f.placement.stop();
});

test('auto placement after 3 seconds uses the latest reticle pose, not a touch event', async () => {
  const object = new THREE.Group();
  const f = fixture(() => ({ object })), s = new Session();
  await f.placement.start(s, f.space);
  for (const time of [...Array.from({ length: 30 }, (_, i) => i * 100), 2999]) {
    f.setTime(time);
    f.placement.update(f.frame([horizontal()]));
    assert.equal(f.placement.status, 'ready');
    assert.equal(object.parent, null);
  }
  f.setTime(3000);
  f.placement.update(f.frame([horizontal(1.05, 2, -3)]));
  assert.equal(f.placement.status, 'placed');
  assert.deepEqual(object.position.toArray(), [1.05, 2, -3]);
  assert.equal(f.placement.debug.method, 'auto');
  assert.equal(f.placement.place(), false);
  assert.equal(s.cancels, 1);
  await f.placement.move();
  for (let time = 3100; time <= 7000; time += 100) {
    f.setTime(time);
    f.placement.update(f.frame([horizontal(5, 0, -6)]));
  }
  assert.equal(f.placement.status, 'ready', 'Move is not automatic');
  assert.equal(f.placement.place('button'), true);
  assert.deepEqual(object.position.toArray(), [5, 0, -6]);
  f.placement.stop();
});

test('brief tracking loss permits manual placement at the visible last valid pose', async () => {
  const f = fixture(), s = new Session();
  await f.placement.start(s, f.space);
  f.placement.update(f.frame([horizontal()]));
  f.setTime(1200);
  f.placement.update(f.frame([], false));
  assert.equal(f.placement.status, 'ready');
  assert.equal(f.placement.place('button'), true);
  assert.equal(f.placement.debug.method, 'button');
  assert.deepEqual(f.scene.getObjectByName('AR placement test cube').position.toArray(), [1,2,-3]);
  f.placement.stop();
});

test('auto placement waits for stable fresh poses and rejects expired coordinates', async () => {
  const f = fixture(), s = new Session();
  await f.placement.start(s, f.space);
  for (let t = 0; t <= 600; t += 100) {
    f.setTime(t);
    f.placement.update(f.frame([horizontal(t / 100)]));
    assert.equal(f.placement.status, 'ready');
  }
  f.setTime(900);
  f.placement.update(f.frame([], false));
  f.setTime(1100);
  f.placement.update(f.frame([horizontal(6)]));
  assert.equal(f.placement.status, 'ready', 'gap resets timer');
  f.setTime(2601);
  assert.equal(f.placement.place(), false);
  f.placement.update(f.frame([wall]));
  assert.equal(f.placement.status, 'scanning');
  assert.equal(f.scene.getObjectByName('AR placement test cube'), undefined);
  f.placement.stop();
});

test('unplaced preloaded model is disposed when AR closes', async () => {
  const object = new THREE.Group(), geometry = new THREE.BoxGeometry();
  let disposed = 0;
  geometry.addEventListener('dispose', () => disposed++);
  object.add(new THREE.Mesh(geometry, new THREE.MeshBasicMaterial()));
  const f = fixture(() => ({object})), s = new Session();
  await f.placement.start(s, f.space);
  assert.equal(f.placement.debug.model, 'ready');
  assert.equal(object.parent, null);
  f.placement.stop();
  assert.equal(disposed, 1);
  assert.equal(f.scene.children.length, 0);
});
test('a model faces the viewer at 45 degrees, or at the angle it gives itself', async () => {
  for (const [yaw, expected] of [[undefined, Math.PI / 4], [0, 0]]) {
    const object = new THREE.Group(), f = fixture(() => ({ object, yaw })), session = new Session();
    await f.placement.start(session, f.space);
    f.placement.update(f.frame([horizontal()]));
    session.tap();
    assert.ok(Math.abs(object.rotation.y - Math.atan2(-1, 3) - expected) < 1e-9);
    f.placement.stop();
  }
});

test('swap brings another model to the same spot, size and direction, and disposes the old one', async () => {
  let disposed = 0;
  const make = (scale, yaw) => {
    const object = new THREE.Group(), geometry = new THREE.BoxGeometry(), times = [];
    geometry.addEventListener('dispose', () => disposed++);
    object.add(new THREE.Mesh(geometry, new THREE.MeshBasicMaterial()));
    object.scale.setScalar(scale);
    return { object, yaw, times, update: dt => times.push(dt) };
  };
  const first = make(.5, 0), second = make(2, .3), f = fixture(() => first), s = new Session();
  await f.placement.start(s, f.space);
  assert.equal(f.placement.swap(() => second), false, 'only once a model stands there');
  f.placement.update(f.frame([horizontal()]));
  s.tap();
  f.placement.resize(SIZE_PRESSES);
  f.placement.rotate();
  f.setTime(100);
  const heading = first.object.rotation.y + Math.PI / 4;
  assert.equal(f.placement.swap(() => second), true, 'also while the first one is still turning');
  assert.equal(first.object.parent, null);
  assert.equal(disposed, 1);
  assert.deepEqual(second.object.position.toArray(), [1, 2, -3]);
  assert.ok(Math.abs(second.object.rotation.y - heading - .3) < 1e-9);
  assert.ok(second.object.scale.x < 2, 'grows into place');
  f.setTime(700);
  f.placement.update(f.frame([]));
  assert.ok(Math.abs(second.object.scale.x - 6) < 1e-9);
  assert.equal(second.times.length, 1);
  const warn = console.warn;
  console.warn = () => {};
  try { assert.equal(f.placement.swap(() => { throw new Error('broken'); }), false); } finally { console.warn = warn; }
  assert.ok(second.object.parent, 'a broken model leaves the one that is there');
  assert.equal(f.placement.status, 'placed');
  f.placement.stop();
  assert.equal(disposed, 2);
  assert.equal(f.scene.children.length, 0);
});
