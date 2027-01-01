// Chooses which tests a change needs, for the deploy workflow and for local work.
//   node scripts/test-plan.mjs quick [--base <commit>]   run only what the change touches (default base: origin/main)
//   node scripts/test-plan.mjs full                      run everything
//   node scripts/test-plan.mjs auto --base <commit>     as quick, but no tests when only looks and notes changed (deploy)
//   node scripts/test-plan.mjs stories --base <commit>  as auto, but only the edited stories: shared code never brings in the others (deploy)
// Add --print to see the plan as JSON without running it, and --part test-1 to run one part.
// The workflow makes the plan once and hands it to its test machines in TEST_PLAN.
import { execFileSync, spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { storyMetadata } from '../stories/catalog.js';
import { NARRATION } from '../core/narration.js';

const root = fileURLToPath(new URL('../', import.meta.url));
export const MODES = ['quick', 'full', 'auto', 'stories'];
// Fast checks of the site as a whole; every quick test includes them.
const ALWAYS = ['tests/core-copy.test.mjs', 'tests/bundle-site.test.mjs', 'tests/pwa.test.mjs', 'tests/status.test.mjs', 'tests/story-picker.test.mjs', 'tests/test-plan.test.mjs'];
// One test machine takes at most this many stories (user, 2026-12-27).
export const STORIES_PER_PART = 5;

// Balance the measured Full Test workloads without changing the gallery order.
// These exchanges were agreed after run 52046360447 (2026-12-27).
const TEST_STORY_SWAPS = [
  ['little-mermaid', 'nusantara'],
  ['nezha', 'armstrong'],
];

function testStoryOrder(stories) {
  const catalog = Object.keys(storyMetadata);
  for (const [a, b] of TEST_STORY_SWAPS) {
    const i = catalog.indexOf(a), j = catalog.indexOf(b);
    if (i >= 0 && j >= 0) [catalog[i], catalog[j]] = [catalog[j], catalog[i]];
  }
  return [...catalog.filter(id => stories.includes(id)), ...stories.filter(id => !(id in storyMetadata))];
}


// Pictures, styles, notes and the generated sw.js cannot change how a scene behaves.
export const isLooksOnly = file => file === 'sw.js' || /\.(css|webp|png|jpe?g|svg|md)$/.test(file);
const isTooling = file => /^(scripts\/|\.github\/)/.test(file) || ['.gitignore', 'LICENSE', 'status.html'].includes(file);
// A page of its own with one 3D model: it cannot change a story.
const modelOf = file => /^models\/([^/]+)\//.exec(file)?.[1] ?? /^(racing-duck)\.html$/.exec(file)?.[1];
const storyOf = file => /^stories\/([^/]+)\//.exec(file)?.[1];
const isTest = file => /^tests\/[^/]+\.test\.mjs$/.test(file);

export function readTests() {
  return Object.fromEntries(readdirSync(join(root, 'tests')).filter(name => name.endsWith('.test.mjs')).sort()
    .map(name => [`tests/${name}`, readFileSync(join(root, 'tests', name), 'utf8')]));
}
export const readStories = () => readdirSync(join(root, 'stories'), { withFileTypes: true })
  .filter(entry => entry.isDirectory()).map(entry => entry.name).sort();

// Tests that go through every story (`../stories/${id}/…` or the '../stories/' folder).
const isCatalogTest = source => /stories\/(\$\{|['"`])/.test(source);

/**
 * Splits test files over machines in the balanced test order: five stories per part
 * (a new story opens a new part by itself when needed), and test-app all that belongs to no single
 * story: CORE, the shell and the tests that go through every story.
 */
export function splitTests(files, tests, stories) {
  const order = testStoryOrder(stories);
  const own = new Map(order.map(id => [id, []])), app = [];
  for (const file of files) {
    const story = ALWAYS.includes(file) || isCatalogTest(tests[file]) ? undefined : order.find(id => tests[file].includes(`stories/${id}/`));
    (story ? own.get(story) : app).push(file);
  }
  const tested = order.filter(id => own.get(id).length), parts = [];
  for (let i = 0; i < tested.length; i += STORIES_PER_PART) {
    const group = tested.slice(i, i + STORIES_PER_PART);
    parts.push({ name: `test-${parts.length + 1}`, stories: group, files: group.flatMap(id => own.get(id)) });
  }
  return { parts, app };
}

function fullPlan(reason, tests, stories) {
  const { parts, app } = splitTests(Object.keys(tests), tests, stories);
  return { mode: 'full', reason, stories: [], files: [], catalog: [], parts: [...parts, { name: 'test-app', stories: [], files: app }] };
}

// `changed` and `deleted` are repository paths; `changed` includes the deleted ones.
export function planTests({ mode, changed, deleted = [], tests = readTests(), stories = readStories() }) {
  if (!MODES.includes(mode)) throw new Error(`Unknown mode "${mode}": use ${MODES.join(', ')}`);
  if (mode === 'full') return fullPlan('Full test was chosen', tests, stories);
  if (!changed) return fullPlan('No earlier release to compare with', tests, stories);
  if (mode !== 'quick' && !deleted.length && changed.every(isLooksOnly))
    return { mode: 'none', reason: 'Only pictures, CSS or notes changed', stories: [], files: [], catalog: [], parts: [] };

  const touched = new Set(), shared = [], files = new Set(ALWAYS.filter(file => file in tests));
  for (const file of changed) {
    if (isTest(file)) { if (file in tests) files.add(file); continue; }
    if (isLooksOnly(file)) {
      for (const [name, source] of Object.entries(tests)) if (source.includes(`../${file}`)) files.add(name);
      continue;
    }
    if (isTooling(file)) continue;
    const model = modelOf(file);
    if (model) {
      for (const [name, source] of Object.entries(tests)) if (source.includes(`models/${model}/`)) files.add(name);
      continue;
    }
    if (file.startsWith('music/')) { // the music page: apart from the stories too
      for (const [name, source] of Object.entries(tests)) if (source.includes('../music/')) files.add(name);
      continue;
    }
    const story = storyOf(file);
    // CORE, the shell, the catalog, test helpers and anything unknown can affect every story.
    if (stories.includes(story)) touched.add(story);
    else if (mode === 'stories') shared.push(file);
    else return fullPlan(`${file} can affect every story`, tests, stories);
  }
  // Recheck the recorded timeline when a narrated story is edited, even in a
  // quick plan. Full Test already includes the lock in test-app.
  const recordedStories = new Set(Object.values(NARRATION).flat().map(entry => entry.file.split('/')[1]));
  const lock = 'tests/watch-timeline-lock.test.mjs';
  if (lock in tests && [...touched].some(id => recordedStories.has(id))) files.add(lock);
  const catalog = [];
  for (const [name, source] of Object.entries(tests)) {
    // Tests that go through every story run for the changed stories only.
    if (isCatalogTest(source) && !ALWAYS.includes(name)) {
      if (touched.size && !files.has(name)) catalog.push(name); // already in files: the test itself changed, run it whole
    } else if ([...touched].some(id => source.includes(`stories/${id}/`))) files.add(name);
  }
  const { parts, app } = splitTests([...files].sort(), tests, stories);
  const reason = touched.size ? `Changed stories: ${[...touched].sort().join(', ')}` : 'No story code changed';
  return { mode: 'quick', reason: shared.length ? `${reason}. Shared files changed, not tested in the other stories: ${shared.join(', ')}` : reason,
    stories: [...touched].sort(), files: [...files].sort(), catalog, parts: [...parts, { name: 'test-app', stories: [], files: app, catalog }] };
}

// The `node --test` calls of a plan, or of its part `name`. Catalog tests are named "<story id>: …", so the
// other stories are skipped by name; their general tests still run.
export function testCommands(plan, name, stories = readStories()) {
  const parts = name ? plan.parts.filter(part => part.name === name) : plan.parts;
  if (name && !parts.length) throw new Error(`The plan has no part "${name}"`);
  const files = parts.flatMap(part => part.files), catalog = parts.flatMap(part => part.catalog ?? []), commands = [];
  if (files.length) commands.push(['--test', ...files]);
  const others = stories.filter(id => !plan.stories.includes(id));
  if (catalog.length) commands.push(['--test', ...(others.length ? [`--test-skip-pattern=/^(${others.join('|')}): /`] : []), ...catalog]);
  return commands;
}

const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' });
const paths = output => output.split('\0').filter(Boolean);

function changesSince(base) {
  if (!base) return {};
  try { git('merge-base', '--is-ancestor', base, 'HEAD'); } catch {
    // A branch behind main: compare with the commit it started from. An unknown commit: no comparison.
    try { base = git('merge-base', base, 'HEAD').trim(); } catch { return {}; }
  }
  // Compares with the working tree, so edits that are not committed yet count too.
  const diff = filter => paths(git('diff', '--name-only', '--no-renames', '-z', ...filter, base, '--'));
  return { changed: [...diff([]), ...paths(git('ls-files', '--others', '--exclude-standard', '-z'))], deleted: diff(['--diff-filter=D']) };
}

function main(args) {
  const option = name => { const at = args.indexOf(name); return at < 0 ? undefined : args[at + 1]; };
  const base = option('--base') ?? 'origin/main';
  const plan = process.env.TEST_PLAN ? JSON.parse(process.env.TEST_PLAN)
    : planTests({ mode: args[0], ...(args[0] === 'full' ? {} : changesSince(base)) });
  if (args.includes('--print')) return console.log(JSON.stringify(plan));
  const name = option('--part'), part = plan.parts.find(one => one.name === name);
  console.log(`${plan.mode}: ${plan.reason}${part?.stories.length ? `\n${name}: ${part.stories.join(', ')}` : ''}`);
  let failed = false;
  for (const command of testCommands(plan, name))
    if (spawnSync(process.execPath, command, { cwd: root, stdio: 'inherit' }).status !== 0) failed = true;
  if (failed) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
