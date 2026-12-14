import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { renderServiceWorker, root, runtimeAssets } from '../scripts/sw-assets.mjs';
import { MIN_CHECK_GAP, UPDATE_CHECK_INTERVAL, askVersion, createUpdateChecker, shouldRegisterServiceWorker, shouldReloadNow,
  topModalDialog, watchForUpdates } from '../core/pwa.js';

test('sw.js is generated from the current runtime files', () => {
  assert.equal(readFileSync(join(root, 'sw.js'), 'utf8'), renderServiceWorker(),
    'sw.js is out of date: run node scripts/generate-sw.mjs');
});

test('the precache covers every relative import and asset the page uses', () => {
  const assets = new Set(runtimeAssets().map(path => path.slice(2)));
  for (const required of ['index.html', 'style.css', 'story.js', 'manifest.webmanifest', 'vendor/three.module.min.js',
    'vendor/three.core.min.js', 'stories/little-mermaid/thumbnail.webp', 'stories/three-little-pigs/thumbnail.webp']) assert.ok(assets.has(required), required);
  const pattern = /(?:import\s*\(\s*|from\s+|import\s+|new URL\(\s*|asset\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g;
  for (const file of [...assets].filter(path => path.endsWith('.js') && !path.startsWith('vendor/'))) {
    const source = readFileSync(join(root, file), 'utf8');
    for (const [, specifier] of source.matchAll(pattern)) {
      const target = normalize(join(dirname(file), specifier)).split('\\').join('/');
      assert.ok(assets.has(target), `${file} uses ${specifier}, which is not precached`);
    }
  }
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  for (const [, href] of html.matchAll(/(?:href|src)="\.\/([^"]+)"/g)) assert.ok(assets.has(href), `index.html uses ${href}`);
});

test('the manifest is installable and its icons exist with the declared sizes', () => {
  const manifest = JSON.parse(readFileSync(join(root, 'manifest.webmanifest'), 'utf8'));
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.orientation, 'any', 'landscape and portrait are both supported');
  assert.ok(manifest.icons.some(icon => icon.purpose === 'maskable'));
  for (const icon of manifest.icons) {
    const file = join(root, icon.src);
    assert.ok(existsSync(file), icon.src);
    const png = readFileSync(file);
    assert.equal(png.toString('ascii', 1, 4), 'PNG');
    const [width, height] = icon.sizes.split('x').map(Number);
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [width, height], icon.src);
  }
});

test('the service worker registers only on https outside localhost', () => {
  const navigator = { serviceWorker: {} };
  assert.equal(shouldRegisterServiceWorker({ protocol: 'https:', hostname: 'harboot.github.io' }, navigator), true);
  assert.equal(shouldRegisterServiceWorker({ protocol: 'http:', hostname: 'localhost' }, navigator), false);
  assert.equal(shouldRegisterServiceWorker({ protocol: 'https:', hostname: '127.0.0.1' }, navigator), false);
  assert.equal(shouldRegisterServiceWorker({ protocol: 'https:', hostname: 'harboot.github.io' }, {}), false);
});

test('the New version button goes into the topmost open modal dialog, so Choose Story never covers it', () => {
  const dialog = (name, modal) => ({ name, matches: selector => selector === ':modal' && modal });
  const doc = list => ({ querySelectorAll: () => list });
  assert.equal(topModalDialog(doc([])), null, 'no dialog: stays on the page');
  assert.equal(topModalDialog(doc([dialog('info', false)])), null, 'a non-modal dialog does not cover the page');
  assert.equal(topModalDialog(doc([dialog('picker', true)])).name, 'picker');
  assert.equal(topModalDialog(doc([dialog('picker', true), dialog('other', true)])).name, 'other', 'the last opened is on top');
  const css = readFileSync(join(root, 'style.css'), 'utf8');
  const rule = css.slice(css.indexOf('.update-ready {'), css.indexOf('}', css.indexOf('.update-ready {')));
  assert.match(rule, /position:\s*fixed/);
  assert.match(rule, /z-index:\s*2147483647/);
});

test('a new version takes over by itself and the page reloads when no story is being watched', () => {
  assert.match(renderServiceWorker(), /cache\.addAll[\s\S]*\.then\(\(\) => self\.skipWaiting\(\)\)/, 'the worker activates once cached');
  const page = (visibilityState, dialogs) => ({ visibilityState, querySelectorAll: () => dialogs });
  const picker = { matches: selector => selector === ':modal' };
  assert.equal(shouldReloadNow(page('visible', [])), false, 'during a scene: offer the button');
  assert.equal(shouldReloadNow(page('visible', [picker])), true, 'Choose Story open: reload now');
  assert.equal(shouldReloadNow(page('hidden', [])), true, 'tab hidden: reload now');
});

test('the page asks for a new version itself, at most once a minute unless asked by hand', async () => {
  let time = 0, updates = 0, installing = null;
  const registration = { update: async () => { updates++; }, get installing() { return installing; }, waiting: null };
  const checker = createUpdateChecker({ registration, now: () => time });
  assert.equal(await checker.check(), 'skipped', 'registering has just checked');
  time += MIN_CHECK_GAP;
  assert.equal(await checker.check(), 'current');
  assert.equal(await checker.check(), 'skipped');
  installing = {};
  assert.equal(await checker.check({ force: true }), 'found', 'the button always checks');
  assert.equal(updates, 2);
  const offline = createUpdateChecker({ registration: { update: async () => { throw new Error('offline'); } }, now: () => 0, minGap: 0 });
  assert.equal(await offline.check(), 'failed');
  const slow = { update: () => new Promise(resolve => setTimeout(resolve, 5)), installing: null, waiting: null };
  const once = createUpdateChecker({ registration: slow, now: () => 0, minGap: 0 });
  assert.equal(once.check(), once.check(), 'a check in progress is shared');
});

test('an open or resumed app checks for updates when it is shown again and regularly', () => {
  const listeners = {}, on = target => (type, fn) => { listeners[`${target}:${type}`] = fn; };
  const doc = { visibilityState: 'visible', addEventListener: on('doc'), removeEventListener() {} };
  const win = { addEventListener: on('win'), removeEventListener() {} };
  let checks = 0, timer;
  watchForUpdates({ checker: { check: () => { checks++; } }, doc, win, every: (fn, ms) => { timer = { fn, ms }; return 1; }, stop() {} });
  assert.equal(timer.ms, UPDATE_CHECK_INTERVAL);
  assert.ok(UPDATE_CHECK_INTERVAL <= 30 * 60 * 1000);
  listeners['doc:visibilitychange'](); listeners['win:focus'](); listeners['win:online'](); timer.fn();
  listeners['win:pageshow']({ persisted: true }); listeners['win:pageshow']({ persisted: false });
  assert.equal(checks, 5);
  doc.visibilityState = 'hidden';
  listeners['doc:visibilitychange'](); timer.fn();
  assert.equal(checks, 5, 'a hidden app does not check');
});

test('Choose Story shows the version and a Check for updates button, and the worker reports its version', async () => {
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  const picker = html.slice(html.indexOf('<dialog id="story-picker"'), html.indexOf('</dialog>'));
  for (const id of ['app-update', 'app-version', 'update-status', 'check-update']) assert.match(picker, new RegExp(`id="${id}"`), id);
  assert.match(picker, /id="app-update"[^>]*hidden/, 'hidden until the worker is registered');
  assert.match(renderServiceWorker(), /event\.data === 'version'\) event\.ports\?\.\[0\]\?\.postMessage\(VERSION\)/);
  const worker = { postMessage: (message, [port]) => { assert.equal(message, 'version'); port.postMessage('47d5577cff2404dc'); } };
  assert.equal(await askVersion(worker), '47d5577cff2404dc');
  assert.equal(await askVersion({ postMessage() {} }, 10), null, 'an older worker does not answer');
  assert.equal(await askVersion(null), null);
});
