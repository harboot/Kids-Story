// Chooses which tests a change needs, for the deploy workflow and for local work.
//   node scripts/test-plan.mjs quick [--base <commit>]   run only what the change touches (default base: origin/main)
//   node scripts/test-plan.mjs full                      run everything
//   node scripts/test-plan.mjs auto --base <commit>     as quick, but no tests when only looks and notes changed (deploy)
//   node scripts/test-plan.mjs stories --base <commit>  as auto, but only the edited stories: shared code never brings in the others (deploy)
// Add --print to see the plan as JSON without running it, and --shard 1/3 to run one part.
// The workflow makes the plan once and hands it to its test machines in TEST_PLAN.
import { execFileSync, spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
export const MODES = ['quick', 'full', 'auto', 'stories'];
// Fast checks of the site as a whole; every quick test includes them.
const ALWAYS = ['tests/core-copy.test.mjs', 'tests/pwa.test.mjs', 'tests/status.test.mjs', 'tests/story-picker.test.mjs', 'tests/test-plan.test.mjs'];
const FULL_SHARDS = 5, FILES_PER_SHARD = 8;

// Pictures, styles, notes and the generated sw.js cannot change how a scene behaves.
export const isLooksOnly = file => file === 'sw.js' || /\.(css|webp|png|jpe?g|svg|md)$/.test(file);
const isTooling = file => /^(scripts\/|\.github\/)/.test(file) || ['.gitignore', 'LICENSE', 'status.html'].includes(file);
const storyOf = file => /^stories\/([^/]+)\//.exec(file)?.[1];
const isTest = file => /^tests\/[^/]+\.test\.mjs$/.test(file);

export function readTests() {
  return Object.fromEntries(readdirSync(join(root, 'tests')).filter(name => name.endsWith('.test.mjs')).sort()
    .map(name => [`tests/${name}`, readFileSync(join(root, 'tests', name), 'utf8')]));
}
export const readStories = () => readdirSync(join(root, 'stories'), { withFileTypes: true })
  .filter(entry => entry.isDirectory()).map(entry => entry.name).sort();

const fullPlan = reason => ({ mode: 'full', reason, stories: [], files: [], catalog: [], shards: FULL_SHARDS });

// `changed` and `deleted` are repository paths; `changed` includes the deleted ones.
export function planTests({ mode, changed, deleted = [], tests = readTests(), stories = readStories() }) {
  if (!MODES.includes(mode)) throw new Error(`Unknown mode "${mode}": use ${MODES.join(', ')}`);
  if (mode === 'full') return fullPlan('Full test was chosen');
  if (!changed) return fullPlan('No earlier release to compare with');
  if (mode !== 'quick' && !deleted.length && changed.every(isLooksOnly))
    return { mode: 'none', reason: 'Only pictures, CSS or notes changed', stories: [], files: [], catalog: [], shards: 0 };

  const touched = new Set(), shared = [], files = new Set(ALWAYS.filter(file => file in tests));
  for (const file of changed) {
    if (isTest(file)) { if (file in tests) files.add(file); continue; }
    if (isLooksOnly(file)) {
      for (const [name, source] of Object.entries(tests)) if (source.includes(`../${file}`)) files.add(name);
      continue;
    }
    if (isTooling(file)) continue;
    const story = storyOf(file);
    // CORE, the shell, the catalog, test helpers and anything unknown can affect every story.
    if (stories.includes(story)) touched.add(story);
    else if (mode === 'stories') shared.push(file);
    else return fullPlan(`${file} can affect every story`);
  }
  const catalog = [];
  for (const [name, source] of Object.entries(tests)) {
    // Tests that go through every story (`../stories/${id}/…` or the '../stories/' folder) run for the changed stories only.
    if (/stories\/(\$\{|['"`])/.test(source) && !ALWAYS.includes(name)) {
      if (touched.size && !files.has(name)) catalog.push(name); // already in files: the test itself changed, run it whole
    } else if ([...touched].some(id => source.includes(`stories/${id}/`))) files.add(name);
  }
  const count = files.size + catalog.length;
  const reason = touched.size ? `Changed stories: ${[...touched].sort().join(', ')}` : 'No story code changed';
  return { mode: 'quick', reason: shared.length ? `${reason}. Shared files changed, not tested in the other stories: ${shared.join(', ')}` : reason,
    stories: [...touched].sort(), files: [...files].sort(), catalog, shards: Math.min(FULL_SHARDS, Math.ceil(count / FILES_PER_SHARD)) };
}

// The `node --test` calls of a plan. Catalog tests are named "<story id>: …", so the
// other stories are skipped by name; their general tests still run.
export function testCommands(plan, shard, stories = readStories()) {
  const part = shard ? [`--test-shard=${shard}`] : [];
  if (plan.mode === 'none') return [];
  if (plan.mode === 'full') return [['--test', ...part, 'tests/*.test.mjs']]; // a bare --test also takes this script for a test
  const commands = [['--test', ...part, ...plan.files]];
  const others = stories.filter(id => !plan.stories.includes(id));
  if (plan.catalog.length) commands.push(['--test', ...part, ...(others.length ? [`--test-skip-pattern=/^(${others.join('|')}): /`] : []), ...plan.catalog]);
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
  console.log(`${plan.mode}: ${plan.reason}`);
  let failed = false;
  for (const command of testCommands(plan, option('--shard')))
    if (spawnSync(process.execPath, command, { cwd: root, stdio: 'inherit' }).status !== 0) failed = true;
  if (failed) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
