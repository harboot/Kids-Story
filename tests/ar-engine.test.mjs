import test from 'node:test';
import assert from 'node:assert/strict';
import { checkARSupport, createAREngine } from '../core/ar/ar-engine.js';

class Session extends EventTarget {
  async end() { this.dispatchEvent(new Event('end')); }
}
function fixture(requestSession = async () => new Session(), placement = undefined, photo = undefined) {
  let alpha = 1, loop = null, renders = 0;
  const states = [], errors = [], overlay = {}, scene = {}, camera = {};
  const renderer = {
    xr: { enabled: false, setReferenceSpaceType(type) { assert.equal(type, 'local'); }, async setSession() {}, getReferenceSpace: () => 'local-space' },
    getClearAlpha: () => alpha, setClearAlpha: value => { alpha = value; },
    setAnimationLoop: value => { loop = value; },
    render(s, c) { assert.equal(s, scene); assert.equal(c, camera); renders++; },
  };
  const engine = createAREngine({ renderer, overlay, scene, camera, placement, photo, xr: { requestSession },
    onState: state => states.push(state), onError: error => errors.push(error) });
  return { engine, renderer, states, errors, overlay, get alpha() { return alpha; },
    get loop() { return loop; }, get renders() { return renders; } };
}
test('AR capability check is safe without WebXR, insecure origin, or permission', async () => {
  assert.equal(await checkARSupport({ secure: false, xr: { isSessionSupported: () => true } }), false);
  assert.equal(await checkARSupport({ secure: true, xr: null }), false);
  assert.equal(await checkARSupport({ secure: true, xr: { isSessionSupported: async () => { throw Error(); } } }), false);
  assert.equal(await checkARSupport({ secure: true, xr: { isSessionSupported: async mode => mode === 'immersive-ar' } }), true);
});
test('AR starts on tap, renders only the AR scene, and restores on exit', async () => {
  const session = new Session();
  const f = fixture((mode, options) => {
    assert.equal(mode, 'immersive-ar');
    assert.deepEqual(options.requiredFeatures, ['local', 'hit-test', 'dom-overlay']);
    assert.equal(options.domOverlay.root, f.overlay);
    return Promise.resolve(session);
  });
  assert.equal(await f.engine.start(), true);
  assert.equal(f.engine.state, 'active');
  assert.equal(f.renderer.xr.enabled, true);
  assert.equal(f.alpha, 0);
  f.loop(); assert.equal(f.renders, 1);
  assert.equal(await f.engine.start(), false);
  await f.engine.stop();
  assert.deepEqual(f.states, ['starting', 'active', 'ending', 'idle']);
  assert.equal(f.loop, null);
  assert.equal(f.renderer.xr.enabled, false);
  assert.equal(f.alpha, 1);
});
test('browser session end restores the story; AR can be reopened', async () => {
  const session = new Session();
  const f = fixture(async () => session);
  await f.engine.start();
  await session.end();
  assert.equal(f.engine.state, 'idle');
  assert.equal(await f.engine.start(), true);
  await f.engine.stop();
});
test('permission failure restores the story and shows an error', async () => {
  const f = fixture(async () => { throw Error('denied'); });
  assert.equal(await f.engine.start(), false);
  assert.equal(f.engine.busy, false);
  assert.equal(f.errors.length, 1);
  assert.equal(f.alpha, 1);
});
test('exit during the permission prompt ends any late session', async () => {
  let resolve;
  const f = fixture(() => new Promise(r => { resolve = r; }));
  const starting = f.engine.start();
  await f.engine.stop();
  const session = new Session();
  let ended = false; session.addEventListener('end', () => { ended = true; });
  resolve(session);
  assert.equal(await starting, false);
  assert.equal(ended, true);
  assert.equal(f.engine.busy, false);
});

test('engine connects placement to the XR reference space and frame loop, then cleans it up', async () => {
  const session = new Session(), calls = [], frame = {};
  const placement = {
    async start(s, space) { assert.equal(s, session); assert.equal(space, 'local-space'); calls.push('start'); },
    update(f) { assert.equal(f, frame); calls.push('update'); },
    stop() { calls.push('stop'); },
  };
  const f = fixture(async () => session, placement);
  assert.equal(await f.engine.start(), true);
  f.loop(0, frame);
  assert.deepEqual(calls, ['start', 'update']);
  assert.equal(f.renders, 1);
  await f.engine.stop();
  assert.deepEqual(calls, ['start', 'update', 'stop']);
});

test('a late placement failure after native exit cannot end a new session', async () => {
  const first = new Session(), second = new Session();
  let rejectFirst, started;
  const pending = new Promise(resolve => { started = resolve; });
  let count = 0;
  const placement = {
    start() {
      if (count === 1) return new Promise((_resolve, reject) => { rejectFirst = reject; started(); });
      return Promise.resolve();
    },
    update() {}, stop() {},
  };
  const f = fixture(async () => ++count === 1 ? first : second, placement);
  const opening = f.engine.start();
  await pending;
  await first.end();
  assert.equal(f.engine.state, 'idle');
  assert.equal(await f.engine.start(), true);
  rejectFirst(Error('session ended'));
  assert.equal(await opening, false);
  assert.equal(f.engine.state, 'active');
  assert.equal(f.errors.length, 0);
  await f.engine.stop();
});

test('photo camera permission is optional and capture receives each XR frame', async () => {
  const calls = [], frame = {};
  const photo = { capture(f, space) { assert.equal(f, frame); assert.equal(space, 'local-space'); calls.push('capture'); },
    reset() { calls.push('reset'); } };
  const f = fixture(async (_mode, options) => {
    assert.deepEqual(options.optionalFeatures, ['camera-access']);
    assert.ok(!options.requiredFeatures.includes('camera-access'));
    return new Session();
  }, undefined, photo);
  await f.engine.start();
  f.loop(0, frame);
  assert.deepEqual(calls, ['capture']);
  assert.equal(f.renders, 1);
  await f.engine.stop();
  assert.deepEqual(calls, ['capture', 'reset']);
});
