// Writes sw.js (the offline service worker) from the current runtime files.
// `node scripts/generate-sw.mjs --check` fails when sw.js is out of date.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderServiceWorker, root } from './sw-assets.mjs';

const target = join(root, 'sw.js');
const next = renderServiceWorker();
if (process.argv.includes('--check')) {
  let current = '';
  try { current = readFileSync(target, 'utf8'); } catch {}
  if (current !== next) {
    console.error('sw.js is out of date. Run: node scripts/generate-sw.mjs');
    process.exit(1);
  }
  console.log('sw.js is up to date.');
} else {
  writeFileSync(target, next);
  console.log('Wrote sw.js');
}
