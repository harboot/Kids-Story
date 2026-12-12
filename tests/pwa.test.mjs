import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { renderServiceWorker, root, runtimeAssets } from '../scripts/sw-assets.mjs';
import { shouldRegisterServiceWorker } from '../core/pwa.js';

test('sw.js is generated from the current runtime files', () => {
  assert.equal(readFileSync(join(root, 'sw.js'), 'utf8'), renderServiceWorker(),
    'sw.js is out of date: run node scripts/generate-sw.mjs');
});

test('the precache covers every relative import and asset the page uses', () => {
  const assets = new Set(runtimeAssets().map(path => path.slice(2)));
  for (const required of ['index.html', 'style.css', 'story.js', 'manifest.webmanifest', 'vendor/three.module.min.js',
    'vendor/three.core.min.js', 'stories/little-mermaid/thumbnail.jpg']) assert.ok(assets.has(required), required);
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
