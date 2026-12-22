import test from 'node:test';
import assert from 'node:assert/strict';
import { checkARSupport, createAREngine } from '../core/ar/ar-engine.js';

class Session extends EventTarget {
  async end() { this.dispatchEvent(new Event('end')); }
}
function fixture(requestSession = async () => new Session()) {
  let alpha = 1, loop = null, renders = 0;
  const states = [], errors = [], overlay = {}, scene = {}, camera = {};
  const renderer = {
    xr: { enabled: false, setReferenceSpaceType(type) { assert.equal(type, 'local'); }, async setSession() {} },
    getClearAlpha: () => alpha, setClearAlpha: value => { alpha = value; },
    setAnimationLoop: value => { loop = value; },
    render(s, c) { assert.equal(s, scene); assert.equal(c, camera); renders++; },
  };
  const engine = createAREngine({ renderer, overlay, scene, camera, xr: { requestSession },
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
