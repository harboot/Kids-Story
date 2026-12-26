import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { runInNewContext } from 'node:vm';
import { webcrypto } from 'node:crypto';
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

test('a modal dialog is recognized as an idle moment for an update', () => {
  const dialog = (name, modal) => ({ name, matches: selector => selector === ':modal' && modal });
  const doc = list => ({ querySelectorAll: () => list });
  assert.equal(topModalDialog(doc([])), null, 'no dialog: stays on the page');
  assert.equal(topModalDialog(doc([dialog('info', false)])), null, 'a non-modal dialog does not cover the page');
  assert.equal(topModalDialog(doc([dialog('picker', true)])).name, 'picker');
  assert.equal(topModalDialog(doc([dialog('picker', true), dialog('other', true)])).name, 'other', 'the last opened is on top');

});

test('a downloaded update may activate only when the app is safe', () => {
  const source = renderServiceWorker();
  assert.doesNotMatch(source.slice(source.indexOf('async function installRelease'), source.indexOf("self.addEventListener('install'")), /skipWaiting/);
  const page = (visibilityState, dialogs, opening = false) => ({ visibilityState, querySelectorAll: () => dialogs,
    querySelector: selector => opening && selector === '#startup-update' ? {} : null });
  const picker = { id: 'story-picker', matches: selector => selector === ':modal' };
  assert.equal(shouldReloadNow(page('visible', [], true)), true);
  assert.equal(shouldReloadNow(page('visible', [], true), { entered: true }), false);
  assert.equal(shouldReloadNow(page('visible', [])), false);
  assert.equal(shouldReloadNow(page('visible', [picker])), true);
  assert.equal(shouldReloadNow(page('hidden', [picker])), false);
  assert.equal(shouldReloadNow(page('visible', [{ ...picker, id: 'reading' }])), false);
});

test('the page asks for a new version itself, at most once a minute except at startup', async () => {
  let time = 0, updates = 0, installing = null;
  const registration = { update: async () => { updates++; }, get installing() { return installing; }, waiting: null };
  const checker = createUpdateChecker({ registration, now: () => time });
  assert.equal(await checker.check(), 'skipped', 'registering has just checked');
  time += MIN_CHECK_GAP;
  assert.equal(await checker.check(), 'current');
  assert.equal(await checker.check(), 'skipped');
  installing = {};
  assert.equal(await checker.check({ force: true }), 'found', 'startup forces a fresh check');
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

test('startup shows the logo and progress while Choose Story shows the version', async () => {
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  const picker = html.slice(html.indexOf('<dialog id="story-picker"'), html.indexOf('</dialog>'));
  assert.match(picker, /id="app-version"/);
  assert.match(picker, /id="update-progress"/);
  assert.doesNotMatch(picker, /id="check-update"/);
  assert.match(html, /id="startup-update"[\s\S]*harboot-story-logo\.webp[\s\S]*<progress/);
  assert.match(renderServiceWorker(), /type: 'story-download', completed: downloadState.completed,/);
  assert.match(renderServiceWorker(), /event\.data === 'version'\) event\.ports\?\.\[0\]\?\.postMessage\(RELEASE \?\? VERSION\)/);
  const worker = { postMessage: (message, [port]) => { assert.equal(message, 'version'); port.postMessage('47d5577cff2404dc'); } };
  assert.equal(await askVersion(worker), '47d5577cff2404dc');
  assert.equal(await askVersion({ postMessage() {} }, 10), null, 'an older worker does not answer');
  assert.equal(await askVersion(null), null);
});

test('the opening slideshow displays only visible story artwork, never a logo placeholder', async () => {
  const { getOpeningStoryCovers, stories } = await import('../story.js');
  const covers = getOpeningStoryCovers();
  assert.ok(covers.length > 0);
  for (const [id, story] of Object.entries(stories)) {
    const artwork = new URL(`../stories/${id}/thumbnail.webp`, import.meta.url).href;
    assert.equal(covers.includes(story), !story.hidden && story.thumbnail === artwork, id);
  }
  const logo = { thumbnail: new URL('../assets/harboot-story-logo.webp', import.meta.url).href };
  const real = { thumbnail: new URL('../stories/example/thumbnail.webp', import.meta.url).href };
  const hidden = { thumbnail: new URL('../stories/hidden/thumbnail.webp', import.meta.url).href, hidden: true };
  assert.deepEqual(getOpeningStoryCovers({ placeholder: logo, example: real, hidden }), [real]);
  assert.deepEqual(getOpeningStoryCovers({ placeholder: logo }), []);
});

test('published releases increment within a story count and reset when the count changes', async () => {
  const { nextRelease } = await import('../scripts/stamp-release.mjs');
  assert.equal(nextRelease(11), '11.01');
  assert.equal(nextRelease(11, '11.03'), '11.04');
  assert.equal(nextRelease(12, '11.03'), '12.01');
  assert.equal(nextRelease(12, '12.99'), '12.100');
  const worker = renderServiceWorker([], '0123456789abcdef', '12.01');
  assert.match(worker, /const RELEASE = "12\.01";/);
});

// Exercise the actual generated service worker, including the old cache and its
// manifest. Fetches and writes can be held independently to expose scheduling races.
function workerHarness(assets, { previous = 'none', response, write, clients = [] } = {}) {
  const original = new Map(assets.map(path => [path, new Response(readFileSync(join(root, path)))]));
  const worker = renderServiceWorker(assets, '0123456789abcdef');
  const fingerprints = JSON.parse(worker.match(/const ASSETS = (\{[\s\S]+?\});/)[1]);
  const previousFiles = new Map(original);
  previousFiles.set('./style.css', new Response('old stylesheet'));
  if (previous === 'fingerprinted') {
    delete fingerprints['./style.css'];
    previousFiles.set('./__kids_story_cache_manifest__', new Response(JSON.stringify(fingerprints)));
  }
  const downloaded = [], oldLookups = [], matches = [], progress = [], cache = new Map(), listeners = {};
  let activated = false, deleted;
  const keys = previous === 'none' ? [] : ['kids-story-old'];
  const reader = { id: 'reader', url: 'https://example.test/', postMessage: event => { if (event.status === 'downloading') progress.push(event.completed); } };
  previousFiles.set('./old-chunk.js', new Response('old chunk'));
  const runWorker = () => runInNewContext(worker, {
    crypto: webcrypto, Response, URL,
    setTimeout: callback => queueMicrotask(callback),
    Request: class { constructor(path, options) { this.path = path; this.options = options; } },
    fetch: async request => {
      downloaded.push(request.path ?? request.url);
      return response ? response(request, original) : original.get(request.path)?.clone() ?? new Response('network');
    },
    self: {
      location: { origin: 'https://example.test' },
      registration: { scope: 'https://example.test/', active: previous === 'none' ? null : {} },
      addEventListener: (name, listener) => { listeners[name] = listener; },
      clients: {
        matchAll: async () => [reader, ...clients],
        claim: async () => {},
      },
      skipWaiting: async () => { activated = true; },
    },
    caches: {
      keys: async () => keys,
      open: async name => name === 'kids-story-old'
        ? { match: async path => { oldLookups.push(path); return previousFiles.get(typeof path === 'string' ? path : path.path)?.clone(); } }
        : {
          put: async (path, response) => {
            assert.equal(deleted, undefined, 'no writes after rollback');
            await write?.(path);
            assert.equal(deleted, undefined, 'in-flight writes finish before rollback');
            cache.set(path, response);
          },
          match: async (request, options) => {
            matches.push({ request, options });
            return cache.get(typeof request === 'string' ? request : request.path)?.clone();
          },
        },
      delete: async name => { deleted = name; cache.clear(); },
    },
  });
  runWorker();
  return { original, downloaded, oldLookups, matches, progress, cache, restart: runWorker,
    activate() { let result; listeners.activate({ waitUntil: promise => { result = promise; } }); return result; },
    async message(data) { let result, reply; listeners.message({ data, source: reader, ports: [{ postMessage: value => { reply = value; } }], waitUntil: promise => { result = promise; } }); await result; return reply; },
    get activated() { return activated; }, get deleted() { return deleted; },
    install() {
      let installation;
      listeners.install({ waitUntil: promise => { installation = promise; } });
      return installation;
    },
    request(request, extra = {}) {
      let response;
      listeners.fetch({ request, ...extra, respondWith: promise => { response = promise; } });
      return response;
    },
  };
}

test('updates reuse matching assets from legacy and fingerprinted caches and roll back on failure', async () => {
  const assets = ['./story.js', './style.css'];
  for (const previous of ['legacy', 'fingerprinted', 'none']) {
    for (const fail of [false, true]) {
      const h = workerHarness(assets, { previous, response: (request, original) =>
        fail ? new Response('wrong release') : original.get(request.path).clone() });
      if (fail) await assert.rejects(h.install(), /Unexpected response/);
      else await h.install();
      const expected = previous === 'none' ? [...assets] : ['./style.css'];
      assert.deepEqual([...new Set(h.downloaded)].sort(), expected.sort());
      if (fail) assert.equal(h.downloaded.filter(path => path === './style.css').length, 3);
      assert.equal(h.activated, false);
      assert.equal(h.deleted, fail ? 'kids-story-0123456789abcdef' : undefined);
      if (previous === 'fingerprinted') assert.ok(!h.oldLookups.includes('./style.css'), 'skip known changed cache entries');
      if (previous === 'none') assert.equal(h.oldLookups.length, 0);
      if (!fail) assert.equal(h.progress.at(-1), assets.length);
    }
  }
});

test('24 slots refill immediately, prioritizing thumbnails, CORE and the linked story', { timeout: 5000 }, async () => {
  const thumbnails = runtimeAssets().filter(path => path.endsWith('/thumbnail.webp')).slice(0, 2);
  const shared = ['./core/pwa.js', './story.js'];
  const linked = ['./stories/dinosaur-world/index.js'];
  const rest = runtimeAssets().filter(path => path.startsWith('./stories/abc-land/') && path.endsWith('.js') && !path.endsWith('/metadata.js')).slice(0, 36);
  const assets = [...rest, ...linked, ...shared, ...thumbnails];
  assert.ok(assets.length > 24);
  let releaseFirst, releaseInitialSlots, reachedNext, active = 0, peak = 0, firstFinished = false;
  const first = new Promise(resolve => { releaseFirst = resolve; });
  const nextStarted = new Promise(resolve => { reachedNext = resolve; });
  const initialSlots = new Promise(resolve => { releaseInitialSlots = resolve; });
  const h = workerHarness(assets, {
    clients: [{ url: 'https://example.test/?story=dinosaur-world', postMessage() {} }],
    response: async (request, original) => {
      const path = request.path;
      active++;
      peak = Math.max(peak, active);
      assert.equal(request.options.cache, 'reload');
      const number = h.downloaded.length;
      if (number === 24) releaseInitialSlots();
      if (path === thumbnails[0]) { await first; firstFinished = true; }
      else if (number <= 24) await initialSlots;
      else if (!firstFinished) reachedNext();
      active--;
      return original.get(path).clone();
    },
  });
  const installing = h.install();
  try {
    await nextStarted;
    assert.equal(firstFinished, false, 'slot 25 starts before the slow first request completes');
    assert.deepEqual(h.downloaded.slice(0, 5), [...thumbnails, ...shared, ...linked]);
  } finally { releaseFirst(); }
  await installing;
  assert.equal(peak, 24);
  assert.equal(h.activated, false);
  assert.equal(h.progress.at(0), 0);
  assert.equal(h.progress.at(-1), assets.length);
  assert.ok(h.progress.every((value, i) => i === 0 || value > h.progress[i - 1]));
});

test('a transient HTTP error retries only its own file', async () => {
  const assets = ['./story.js', './style.css'];
  let tries = 0;
  const h = workerHarness(assets, { response: (request, original) =>
    request.path === './style.css' && ++tries === 1
      ? new Response('temporary failure', { status: 503 }) : original.get(request.path).clone() });
  await h.install();
  assert.equal(h.downloaded.filter(path => path === './style.css').length, 2);
  assert.equal(h.downloaded.filter(path => path === './story.js').length, 1);
  assert.equal(h.activated, false);
});

test('a failed install drains in-flight writes before discarding the incomplete cache', { timeout: 5000 }, async () => {
  let finishWrite, beganWrite;
  const pendingWrite = new Promise(resolve => { finishWrite = resolve; });
  const writing = new Promise(resolve => { beganWrite = resolve; });
  const h = workerHarness(['./story.js', './style.css'], {
    response: async (request, original) => {
      if (request.path === './style.css') { await writing; return new Response('unavailable', { status: 503 }); }
      return original.get(request.path).clone();
    },
    write: async path => { if (path === './story.js') { beganWrite(); await pendingWrite; } },
  });
  const result = h.install();
  const rejected = assert.rejects(result, /Unexpected response/);
  await writing;
  // All retries finish while a write is blocked. An HTTP failure needs no hashing.
  try {
    while (h.downloaded.filter(path => path === './style.css').length < 3) await new Promise(resolve => setImmediate(resolve));
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(h.deleted, undefined);
  } finally { finishWrite(); }
  await rejected;
  assert.ok(h.deleted);
  assert.equal(h.activated, false);
});

test('static cache lookups are exact and deep links still open the cached app', async () => {
  const h = workerHarness(['./index.html', './story.js']);
  await h.install();
  const request = (path, mode) => ({ path, mode, url: 'https://example.test/' + path, method: 'GET' });
  assert.ok(await h.request(request('./story.js', 'cors')));
  assert.equal(h.matches.at(-1).options, undefined);
  assert.ok(await h.request(request('?story=dinosaur-world&scene=triceratops', 'navigate')));
  assert.equal(h.matches.at(-2).options.ignoreSearch, true);
  assert.equal(h.matches.at(-1).request, './index.html');
  assert.equal(h.downloaded.length, 2, 'deep link needs no network');
});

test('waiting activation is gated and old clients keep exact release assets after worker restart', async () => {
  const h = workerHarness(['./index.html', './story.js', './style.css'], { previous: 'fingerprinted' });
  await h.install();
  assert.equal(h.activated, false);
  assert.equal(await h.message('skip-waiting'), 'activating');
  assert.equal(h.activated, true);
  await h.activate();
  const req = (path, mode = 'cors') => ({ path, mode, url: 'https://example.test/' + path, method: 'GET' });
  const old = { clientId: 'reader' };
  assert.equal(await (await h.request(req('./style.css'), old)).text(), 'old stylesheet');
  assert.equal(await (await h.request(req('./old-chunk.js'), old)).text(), 'old chunk');
  assert.equal((await h.request(req('./missing.js'), old)).status, 503);
  h.restart();
  assert.equal(await (await h.request(req('./style.css'), old)).text(), 'old stylesheet');
  assert.equal(await (await h.request(req('./style.css'), { clientId: 'new' })).text(), await h.original.get('./style.css').clone().text());
  await h.request(req('./index.html', 'navigate'), { resultingClientId: 'reader' });
  assert.equal(await (await h.request(req('./style.css'), old)).text(), await h.original.get('./style.css').clone().text());
  assert.equal(h.deleted, undefined, 'previous release is retained');
});
test('the worker defers early activation when another app window is open', async () => {
  const h = workerHarness(['./story.js'], { previous: 'legacy', clients: [{ id: 'other', url: 'https://example.test/?story=dinosaur-world', postMessage() {} }] });
  await h.install();
  assert.equal(await h.message('skip-waiting'), 'deferred');
  assert.equal(h.activated, false);
});
test('first install does not pin a reader to an orphaned previous release', async () => {
  const h = workerHarness(['./story.js', './style.css']);
  await h.install(); await h.activate();
  const request = { path: './style.css', mode: 'cors', url: 'https://example.test/style.css', method: 'GET' };
  assert.equal(await (await h.request(request, { clientId: 'reader' })).text(), await h.original.get('./style.css').clone().text());
});
