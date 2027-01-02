import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { bundleEntries, bundleSite } from '../scripts/bundle-site.mjs';
import { pageAssets, renderServiceWorker, releaseVersion, root, runtimeAssets } from '../scripts/sw-assets.mjs';
import { stories as sourceStories } from '../story.js';
import { collectStatus } from '../scripts/build-status.mjs';
import { createSceneLoader, disposeObjectTree } from '../core/scene-loader.js';

const sourceRoots = ['index.html', 'style.css', 'story.js', 'manifest.webmanifest', 'package.json', 'status.html', 'racing-duck.html', 'assets', 'core', 'models', 'music', 'minigames', 'stories', 'vendor'];
const bytes = (site, assets) => assets.reduce((sum, path) => sum + statSync(join(site, path)).size, 0);
const load = (site, path) => import(pathToFileURL(join(site, path)));

test('production bundles keep every lazy story entry, assets, Worker and offline manifest valid', { timeout: 30000 }, async t => {
  const site = await mkdtemp(join(root, 'node_modules', '.kids-story-bundle-'));
  t.after(() => rm(site, { recursive: true, force: true }));
  await Promise.all(sourceRoots.map(path => cp(join(root, path), join(site, path), { recursive: true })));
  const before = runtimeAssets(site), beforeBytes = bytes(site, before);
  const result = await bundleSite(site);
  const after = runtimeAssets(site), afterBytes = bytes(site, after);
  assert.ok(after.length < before.length / 2, 'significantly fewer files');
  assert.ok(afterBytes < beforeBytes, 'bundling reduces raw offline bytes');
  assert.equal(result.after, after.length);
  assert.ok(!existsSync(join(site, 'stories/dinosaur-world/triceratops-scene.js')));
  assert.ok(existsSync(join(root, 'stories/dinosaur-world/triceratops-scene.js')), 'source remains in repository');
  for (const entry of bundleEntries) assert.equal(after.includes('./' + entry), !entry.startsWith('music/'), entry);
  // The standalone music page is bundled too, but is not part of the app download.
  assert.deepEqual(pageAssets(site), ['./music/index.html', './music/music.css', './music/page.js']);
  for (const game of ['faucet', 'eggs', 'cleanup', 'gardener', 'traffic', 'animals']) for (const file of ['game.css', 'index.html', 'page.js']) assert.ok(after.includes(`./minigames/${game}/${file}`), file);
  assert.ok(after.includes('./minigames/shared/game.css'));
  // Every literal relative JS import in the output resolves inside the offline manifest.
  const assets = new Set(after);
  for (const path of [...after, ...pageAssets(site)].filter(path => path.endsWith('.js') && !path.startsWith('./vendor/'))) {
    const script = readFileSync(join(site, path), 'utf8');
    for (const [, specifier] of script.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)["']([^"']+\.js)["']/g)) {
      assert.match(specifier, /^\.{1,2}\//, `${path} has a non-relative import: ${specifier}`);
      const resolved = new URL(specifier, new URL(path, 'https://example.test/'));
      assert.ok(assets.has('.' + resolved.pathname), `${path} -> ${specifier}`);
    }
  }
  const { stories } = await load(site, 'story.js');
  assert.deepEqual(Object.keys(stories), Object.keys(sourceStories));
  const THREE = await load(site, 'vendor/three.module.min.js');
  const loader = createSceneLoader(THREE);
  t.after(() => loader.unload());
  for (const [id, story] of Object.entries(stories)) {
    assert.equal(story.title, sourceStories[id].title);
    assert.deepEqual(story.titles, sourceStories[id].titles);
    const { default: definition } = await story.loadModule();
    const { sceneFactories } = definition.load();
    assert.deepEqual(sceneFactories.map(scene => scene.id), story.scenes.map(scene => scene.id), id);
    const first = loader.load(sceneFactories[0], 0);
    assert.ok(first.tapTargets.length > 0, id);
    first.update?.(1 / 60);
    loader.unload();
    assert.ok(existsSync(fileURLToPath(story.thumbnail)), id);
    assert.equal(typeof (await load(site, `stories/${id}/music.js`)).MUSIC, 'object');
    assert.deepEqual(Object.keys(definition.arModels ?? {}), Object.keys((await sourceStories[id].loadModule()).default.arModels ?? {}));
  }
  const { siteUrl } = await load(site, 'core/site-url.js');
  for (const path of ['core/score-worker.js', 'stories/when-i-grow-up/earth-day.webp',
    'stories/when-i-grow-up/earth-info.webp', 'assets/harboot-story-logo.webp']) {
    assert.equal(fileURLToPath(siteUrl('./' + path)), join(site, path));
    assert.ok(assets.has('./' + path));
  }
  assert.ok(Array.isArray((await load(site, 'core/story-picker.js')).STORY_CATEGORIES));
  // Actually build the texture-using scene and AR model with a mock texture loader.
  const { default: jobs } = await stories['when-i-grow-up'].loadModule();
  const astronaut = jobs.load().sceneFactories.find(entry => entry.id === 'astronaut');
  assert.ok(astronaut);
  const textureURLs = [], oldDocument = globalThis.document, oldLoad = THREE.TextureLoader.prototype.load;
  try {
    globalThis.document = {};
    THREE.TextureLoader.prototype.load = function(url, loaded) {
      textureURLs.push(fileURLToPath(url));
      const texture = new THREE.Texture();
      queueMicrotask(() => loaded?.(texture));
      return texture;
    };
    loader.load(astronaut, 9);
    await Promise.resolve();
    loader.unload();
    const ar = jobs.arModels.astronaut({ THREE });
    await Promise.resolve();
    disposeObjectTree(ar.object);
    assert.deepEqual(textureURLs.sort(), ['stories/when-i-grow-up/earth-day.webp',
      'stories/when-i-grow-up/earth-info.webp', 'assets/harboot-story-logo.webp'].map(path => join(site, path)).sort());
  } finally {
    THREE.TextureLoader.prototype.load = oldLoad;
    if (oldDocument === undefined) delete globalThis.document;
    else globalThis.document = oldDocument;
  }
  // Check the Worker entry and its generated URL using the real bundled caller.
  const { renderScoreAside } = await load(site, 'core/score.js');
  const oldWorkerMessage = globalThis.onmessage;
  try {
    await load(site, 'core/score-worker.js');
    assert.equal(typeof globalThis.onmessage, 'function', 'bundled score Worker initializes');
  } finally {
    if (oldWorkerMessage === undefined) delete globalThis.onmessage;
    else globalThis.onmessage = oldWorkerMessage;
  }
  const oldWorker = globalThis.Worker;
  let called = false;
  try {
    globalThis.Worker = class {
      constructor(url, options) { assert.equal(fileURLToPath(url), join(site, 'core/score-worker.js')); assert.equal(options.type, 'module'); called = true; }
      postMessage() { this.onmessage({ data: { left: [], right: [] } }); }
      terminate() {}
    };
    assert.deepEqual(await renderScoreAside({}), { left: [], right: [] });
    assert.ok(called);
  } finally { globalThis.Worker = oldWorker; }
  const worker = renderServiceWorker(after, releaseVersion(after, site), '28.01', site);
  await writeFile(join(site, 'sw.js'), worker);
  const fingerprints = JSON.parse(worker.match(/const ASSETS = (\{[\s\S]+?\});/)[1]);
  assert.deepEqual(Object.keys(fingerprints), after);
  for (const path of after) assert.equal(fingerprints[path], createHash('sha256').update(readFileSync(join(site, path))).digest('hex'));
  const status = await collectStatus(site, { changedAt: () => null });
  assert.equal(status.offline.files, after.length);
  assert.equal(status.offline.bytes, afterBytes);
  assert.equal(status.release, '28.01');
  assert.equal(status.stories.length, Object.keys(stories).length);
  // Different temporary directories must produce the same cache keys and fingerprints.
  const other = await mkdtemp(join(root, 'node_modules', '.kids-story-bundle-'));
  t.after(() => rm(other, { recursive: true, force: true }));
  await Promise.all(sourceRoots.map(path => cp(join(root, path), join(other, path), { recursive: true })));
  await bundleSite(other);
  assert.deepEqual(runtimeAssets(other), after);
  assert.equal(releaseVersion(after, other), releaseVersion(after, site));
  t.diagnostic(`Offline files: ${before.length} -> ${after.length}; raw bytes: ${beforeBytes} -> ${afterBytes}`);
});

test('bundling cannot overwrite the source repository and deploy bundles before stamping', async () => {
  await assert.rejects(bundleSite(root), /disposable copy/);
  const workflow = readFileSync(join(root, '.github/workflows/deploy-pages.yml'), 'utf8');
  const build = workflow.indexOf('bundle-site.mjs "$site"');
  assert.ok(build > workflow.indexOf('git archive HEAD'));
  assert.ok(build < workflow.indexOf('stamp-release.mjs "$site"'));
});
