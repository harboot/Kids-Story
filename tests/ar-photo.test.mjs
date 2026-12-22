import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import { createARPhotoCapture } from '../core/ar/ar-photo.js';

function fixture(raw = true) {
  const scene = new THREE.Scene(), oldTarget = {}, calls = [], results = [], errors = [];
  let alpha = 0, target = oldTarget, encoded, image;
  const renderer = {
    xr: { enabled: true, getCameraTexture: () => raw ? new THREE.Texture() : null },
    autoClear: true, getRenderTarget: () => target, setRenderTarget: t => { target = t; },
    getClearAlpha: () => alpha, setClearAlpha: a => { alpha = a; },
    getClearColor: c => c.set(0), setClearColor: (_, a) => { alpha = a; },
    render: (s) => { assert.equal(renderer.xr.enabled, false); calls.push(s); },
    clearDepth() {},
    readRenderTargetPixels(t, x, y, w, h, pixels) {
      assert.equal(w, 2); assert.equal(h, 2);
      pixels.set([1,0,0,255,2,0,0,255,3,0,0,255,4,0,0,255]);
    },
  };
  const doc = { createElement: () => ({
    getContext: () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w*h*4) }),
      putImageData: i => { image = i; } }),
    toBlob: (callback, mime) => { assert.equal(mime, 'image/jpeg'); encoded = callback; },
  }) };
  const identity = new THREE.Matrix4().elements;
  const frame = { getViewerPose: () => ({ views: [{ camera: {width:2,height:2},
    transform: { matrix: identity }, projectionMatrix: identity }] }) };
  const photo = createARPhotoCapture({ THREE, renderer, scene, doc,
    onResult: b => results.push(b), onError: e => errors.push(e) });
  return { photo, frame, renderer, calls, scene, results, errors,
    finish: () => encoded?.({}), get image() { return image; }, get restored() { return target === oldTarget && alpha === 0 && renderer.xr.enabled && renderer.autoClear; } };
}
test('shutter composites camera then scene, flips pixels and restores XR state', () => {
  const f = fixture();
  f.photo.capture(f.frame, {});
  assert.equal(f.calls.length, 0);
  assert.equal(f.photo.request(), true);
  assert.equal(f.photo.request(), false);
  f.photo.capture(f.frame, {});
  assert.equal(f.calls.length, 2);
  assert.equal(f.calls[1], f.scene);
  assert.deepEqual([...f.image.data.filter((_, i) => i % 4 === 0)], [3,4,1,2]);
  assert.equal(f.restored, true);
  f.finish();
  assert.equal(f.results.length, 1);
});
test('no raw camera means no model-only photo, and exit invalidates pending results', () => {
  const f = fixture(false);
  f.photo.request();
  f.photo.capture(f.frame, {});
  assert.equal(f.calls.length, 0);
  assert.equal(f.errors.length, 1);
  assert.equal(f.restored, true);
  const g = fixture();
  g.photo.request(); g.photo.capture(g.frame, {});
  g.photo.reset(); g.finish();
  assert.equal(g.results.length, 0);
});
