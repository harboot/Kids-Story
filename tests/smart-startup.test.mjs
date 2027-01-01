import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerServiceWorker } from '../core/pwa.js';

const flush = () => new Promise(resolve => setImmediate(resolve));
class Element extends EventTarget {
  hidden = false;
  open = false;
  dataset = {};
  removeAttribute(name) { delete this[name]; }
  hasAttribute() { return false; }
}
class Worker extends EventTarget {
  constructor(state) { super(); this.state = state; }
  postMessage(message, ports) {
    if (message === 'version') ports[0].postMessage('12.01');
  }
  change(state) { this.state = state; this.dispatchEvent(new Event('statechange')); }
}
function setup({ cached = true, activation = 'activating' } = {}) {
  const old = cached ? new Worker('activated') : null;
  const installing = new Worker('installing');
  const registration = Object.assign(new EventTarget(), {
    active: old, installing, waiting: null, update: async () => {},
  });
  const sw = Object.assign(new EventTarget(), { controller: old });
  let register;
  sw.register = () => new Promise(resolve => { register = () => resolve(registration); });
  const screen = new Element(), status = new Element(), bar = new Element(), enter = new Element();
  const footer = new Element(), footerStatus = new Element(), footerBar = new Element(), version = new Element();
  const picker = new Element(), root = new Element();
  picker.id = 'story-picker'; picker.matches = () => picker.open;
  screen.querySelector = selector => ({ '[role="status"]': status, 'progress': bar, '#startup-enter': enter })[selector];
  footer.querySelector = selector => ({ '[role="status"]': footerStatus, 'progress': footerBar })[selector];
  const doc = Object.assign(new EventTarget(), { visibilityState: 'visible',
    querySelector: selector => ({ '#startup-update': screen, '#story-picker': picker, '#story': root, '#update-progress': footer, '#app-version': version })[selector],
    querySelectorAll: () => picker.open ? [picker] : [],
    defaultView: Object.assign(new EventTarget(), { setInterval: () => 1, clearInterval() {}, history: { replaceState() {} } }),
  });
  root.ownerDocument = doc;
  let observe, activations = 0, reloads = 0;
  const session = registerServiceWorker({ root, nav: { serviceWorker: sw },
    loc: { protocol: 'https:', hostname: 'example.test', href: 'https://example.test/', reload() { reloads++; } },
    observe: (doc, fn) => { observe = fn; },
    activate: async () => { activations++; return activation; },
  });
  const message = data => sw.dispatchEvent(Object.assign(new Event('message'), { data: { type: 'story-download', ...data }, source: installing }));
  const installed = () => {
    registration.installing = null; registration.waiting = installing; installing.change('installed');
  };
  const activated = () => {
    registration.waiting = registration.installing = null; registration.active = sw.controller = installing;
    installing.change('activated'); sw.dispatchEvent(new Event('controllerchange'));
  };
  return { session, doc, root, picker, enter, footer, footerBar, footerStatus, installing, register, message, installed, activated,
    openPicker() { picker.open = true; observe(); }, get activations() { return activations; }, get reloads() { return reloads; } };
}

test('cached reader is ready before registration, keeps reading during download, and updates only on visible library', async () => {
  const h = setup();
  await h.session.ready;
  assert.ok(h.session.beginReading());
  h.register(); await flush();
  h.message({ completed: 35, total: 100 });
  assert.equal(h.footer.hidden, false);
  assert.equal(h.footerBar.value, 35);
  h.installed(); await flush();
  assert.equal(h.activations, 0);
  h.doc.visibilityState = 'hidden'; h.openPicker(); await flush();
  assert.equal(h.activations, 0);
  h.doc.visibilityState = 'visible'; h.doc.dispatchEvent(new Event('visibilitychange')); await flush();
  assert.equal(h.activations, 1);
  assert.equal(h.picker.inert, true);
  h.activated();
  assert.equal(h.reloads, 1);
});

test('first install waits for activation and then opens without reloading', async () => {
  const h = setup({ cached: false });
  let ready = false;
  h.session.ready.then(() => { ready = true; });
  h.register(); await flush();
  assert.equal(ready, false);
  h.message({ completed: 100, total: 100, status: 'ready' });
  h.installed(); await flush();
  assert.equal(ready, false);
  assert.equal(h.session.beginReading(), false);
  h.activated(); await h.session.ready;
  assert.equal(h.session.beginReading(), true);
  assert.equal(h.reloads, 0);
});

test('a failed first download still permits clearly indicated online reading', async () => {
  const h = setup({ cached: false });
  h.register(); await flush();
  h.message({ completed: 10, total: 100, status: 'failed' });
  await h.session.ready;
  assert.equal(h.session.beginReading(), true);
  assert.equal(h.footer.hidden, false);
  assert.equal(h.footerBar.hidden, true);
});

test('multi-window deferral unlocks the library to continue reading', async () => {
  const h = setup({ activation: 'deferred' });
  await h.session.ready; h.session.beginReading();
  h.register(); await flush();
  try {
    h.installed(); h.openPicker(); await flush();
    assert.equal(h.activations, 1);
    assert.equal(h.picker.inert, false);
    assert.equal(h.reloads, 0);
  } finally {
    // Model the window leaving the visible library; a deferred activation is
    // deliberately retried while safe, so the test must not leave it open.
    h.doc.visibilityState = 'hidden';
    h.doc.dispatchEvent(new Event('visibilitychange'));
  }
});
