import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { storyMetadata } from '../stories/catalog.js';
import { releaseVersion, renderServiceWorker, runtimeAssets } from './sw-assets.mjs';

export function nextRelease(count, previous) {
  const match = /^(\d+)\.(\d+)$/.exec(previous);
  const revision = match && Number(match[1]) === count ? BigInt(match[2]) + 1n : 1n;
  return `${count}.${String(revision).padStart(2, '0')}`;
}

async function stampRelease(site) {
  const url = new URL('https://story.harboot.com/sw.js');
  url.searchParams.set('release-check', Date.now());
  const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`Could not read the published release (HTTP ${response.status})`);
  const worker = await response.text();
  if (!/^const VERSION = '[a-f0-9]{16}';$/m.test(worker)) {
    throw new Error('The published service worker did not contain a valid version');
  }
  const previous = worker.match(/^const RELEASE = "(\d+\.\d+)";$/m)?.[1];
  const release = nextRelease(Object.keys(storyMetadata).length, previous);
  const assets = runtimeAssets(site);
  await writeFile(join(site, 'sw.js'), renderServiceWorker(assets, releaseVersion(assets, site), release, site));
  console.log(`Publishing Kids Story ${release}`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await stampRelease(process.argv[2]);
