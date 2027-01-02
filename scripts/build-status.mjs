// Writes status.json, the figures of the status page (status.html), into the packaged site.
//   node scripts/build-status.mjs <site folder>
// The deploy workflow runs it last, on the files as they are published. For a look at the
// page on your own computer: node scripts/build-status.mjs . (status.json is not committed).
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { stories } from '../story.js';
import { runtimeAssets } from './sw-assets.mjs';

const repository = fileURLToPath(new URL('../', import.meta.url));
const IMAGE = /\.(png|jpe?g|webp|svg)$/;
const SKIPPED = new Set(['.git', 'node_modules', 'status.json']);

function publishedFiles(folder) {
  return readdirSync(folder, { withFileTypes: true }).filter(entry => !SKIPPED.has(entry.name)).flatMap(entry =>
    entry.isDirectory() ? publishedFiles(join(folder, entry.name)) : [join(folder, entry.name)]);
}

/** When the story's code or pictures last changed (its notes do not count), or null. */
function lastChange(id) {
  return execFileSync('git', ['log', '-1', '--format=%cI', '--', `stories/${id}`, `:(exclude,glob)stories/${id}/**/*.md`],
    { cwd: repository, encoding: 'utf8' }).trim() || null;
}

export async function collectStatus(site, { now = new Date(), changedAt = lastChange } = {}) {
  const measure = paths => ({ files: paths.length, bytes: paths.reduce((sum, path) => sum + statSync(join(site, path)).size, 0) });
  // What a phone downloads to play offline; notes (.md) and design sources are published too but stay out of it.
  const offline = runtimeAssets(site).map(path => path.slice(2));
  const inside = folder => offline.filter(path => path.startsWith(folder));
  const published = publishedFiles(site).map(path => relative(site, path).split('\\').join('/'));

  const list = [];
  for (const [id, story] of Object.entries(stories)) {
    const { default: definition } = await story.loadModule();
    const files = inside(`stories/${id}/`);
    list.push({
      id,
      title: story.title,
      category: story.category,
      hidden: Boolean(story.hidden),
      thumbnail: relative(repository, fileURLToPath(story.thumbnail)).split('\\').join('/'),
      // The reading page (The Complete Story) closes a story but is not a scene; its AR model does count.
      scenes: story.scenes.filter(scene => scene.kind !== 'reading').length,
      arScenes: story.scenes.filter(scene => typeof definition.arModels?.[scene.id] === 'function').length,
      js: measure(files.filter(path => path.endsWith('.js'))),
      images: measure(files.filter(path => IMAGE.test(path))),
      total: measure(files),
      updatedAt: changedAt(id),
    });
  }
  return {
    updatedAt: now.toISOString(),
    release: /^const RELEASE = "(.+)";$/m.exec(readFileSync(join(site, 'sw.js'), 'utf8'))?.[1] ?? null,
    site: measure(published),
    webp: measure(published.filter(path => /\.webp$/i.test(path))),
    narration: measure(published.filter(path => /^stories\/[^/]+\/narration\/.*\.mp3$/i.test(path))),
    offline: measure(offline),
    core: measure(inside('core/')),
    three: measure(inside('vendor/')),
    stories: list,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!process.argv[2]) throw new Error('Give the site folder: node scripts/build-status.mjs <folder>');
  const site = resolve(process.argv[2]), status = await collectStatus(site);
  await writeFile(join(site, 'status.json'), JSON.stringify(status));
  console.log(`Wrote status.json: ${status.stories.length} stories, ${status.site.files} files`);
}
