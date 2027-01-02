// Compile only a disposable, packaged site. Source modules stay unchanged in git.
// Entry URLs are stable; shared chunks are fingerprinted. Status-page entry points
// and the score Worker remain addressable without the source tree.
import { build } from 'esbuild';
import { mkdir, realpath, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join, resolve, relative, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { pageAssets, runtimeAssets, root } from './sw-assets.mjs';
import { storyMetadata } from '../stories/catalog.js';

const posix = path => path.split('\\').join('/');
const anchor = 'core/site-url.js';
const externalPrefix = 'kids-story-site:';
export const bundleEntries = [
  'story.js', 'core/story-picker.js', 'core/score.js', 'core/score-worker.js', 'models/racing-duck/page.js', 'music/page.js', 'minigames/faucet/page.js', 'minigames/eggs/page.js', 'minigames/cleanup/page.js', 'minigames/gardener/page.js', 'minigames/traffic/page.js', 'minigames/animals/page.js',
  ...Object.keys(storyMetadata).flatMap(id => [`stories/${id}/index.js`, `stories/${id}/music.js`]),
];

export async function bundleSite(folder) {
  const site = await realpath(resolve(folder));
  // Never allow an accidental in-place build of the checked-out repository.
  if (site === await realpath(root) || existsSync(join(site, '.git')))
    throw new Error('The bundle target must be a disposable copy, not the repository');
  const before = [...runtimeAssets(site), ...pageAssets(site)];
  const result = await build({
    absWorkingDir: site, entryPoints: bundleEntries, outbase: site, outdir: site,
    entryNames: '[dir]/[name]', chunkNames: 'core/chunks/[name]-[hash]',
    format: 'esm', bundle: true, splitting: true, minify: true, target: 'es2022',
    platform: 'browser', keepNames: true, legalComments: 'inline',
    write: false, allowOverwrite: true,
    // Use stable site-relative placeholders for external files. Absolute paths
    // in esbuild's graph would leak the build machine into imports and chunk hashes.
    plugins: [{
      name: 'stable-external-assets',
      setup(builder) {
        builder.onResolve({ filter: /\.js$/ }, args => {
          if (!args.resolveDir || !args.path.startsWith('.')) return;
          const filename = resolve(args.resolveDir, args.path);
          if (filename === join(site, anchor) || filename.startsWith(join(site, 'vendor') + sep))
            return { path: externalPrefix + posix(relative(site, filename)), external: true };
        });
      },
    }],
  });
  // All entries must exist before removing any source modules.
  const outputs = new Set(result.outputFiles.map(file => posix(relative(site, file.path))));
  for (const entry of bundleEntries) if (!outputs.has(entry)) throw new Error(`Missing bundle entry: ${entry}`);
  // Only JS source from the input manifest is removed; images, JSON, vendor and
  // the URL anchor retain their paths. No unbundled story JS is sent to phones.
  for (const path of before) {
    if (path.endsWith('.js') && !path.startsWith('./vendor/') && path !== './' + anchor)
      await rm(join(site, path));
  }
  for (const file of result.outputFiles) {
    await mkdir(dirname(file.path), { recursive: true });
    // Resolve each placeholder relative to its *output* file. Bundle hashes are
    // independent of the temporary build folder; SW fingerprints use final bytes.
    const content = file.text.replace(/["']kids-story-site:([^"']+)["']/g, (_, path) => {
      const specifier = posix(relative(dirname(file.path), join(site, path)));
      return JSON.stringify(specifier.startsWith('.') ? specifier : './' + specifier);
    });
    if (content.includes(externalPrefix)) throw new Error(`Unresolved external in ${file.path}`);
    await writeFile(file.path, content);
  }
  return { before: before.length, after: runtimeAssets(site).length, outputs: [...outputs].sort() };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!process.argv[2]) throw new Error('Usage: node scripts/bundle-site.mjs <packaged site>');
  const start = performance.now();
  const result = await bundleSite(process.argv[2]);
  console.log(`Bundled ${result.before} → ${result.after} offline files in ${Math.round(performance.now() - start)} ms`);
}
