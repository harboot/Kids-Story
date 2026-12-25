import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { planTests, readStories, readTests, testCommands } from '../scripts/test-plan.mjs';

const quick = (...changed) => planTests({ mode: 'quick', changed });

test('a quick test of one story runs its tests and leaves the other stories out', () => {
  const plan = quick('stories/nezha/battle-scene.js', 'sw.js');
  assert.equal(plan.mode, 'quick');
  assert.deepEqual(plan.stories, ['nezha']);
  for (const name of Object.keys(readTests()).filter(file => file.startsWith('tests/nezha'))) assert.ok(plan.files.includes(name), name);
  assert.ok(!plan.files.some(file => /pinocchio|rapunzel|dinosaur/.test(file)));
  assert.deepEqual(plan.catalog, ['ar-shadow', 'performance-budget', 'stories', 'story-helpers', 'story-notes', 'story-replay', 'story-text'].map(name => `tests/${name}.test.mjs`));
  const skip = testCommands(plan, '1/2')[1].find(arg => arg.startsWith('--test-skip-pattern='));
  assert.match(skip, /pinocchio/);
  assert.doesNotMatch(skip, /nezha/);
});

test('every story folder is covered by tests of its own', () => {
  for (const id of readStories()) assert.ok(quick(`stories/${id}/index.js`).files.some(file => file.startsWith(`tests/${id}`)), id);
});

test('CORE, the shell, the catalog, shared helpers and unknown files need the full test', () => {
  for (const file of ['core/audio.js', 'vendor/three.core.min.js', 'story.js', 'index.html', 'stories/catalog.js',
    'tests/helpers/story-checks.mjs', 'package.json', 'something-new.js']) assert.equal(quick('stories/nezha/dragon.js', file).mode, 'full', file);
  assert.equal(planTests({ mode: 'quick' }).mode, 'full', 'nothing to compare with');
  assert.equal(planTests({ mode: 'full' }).mode, 'full');
});

test('looks, tooling and a single test file need only the fast checks and the tests that read them', () => {
  const plan = quick('stories/nezha/thumbnail.webp', 'style.css', 'scripts/test-plan.mjs', 'tests/pinocchio-nose.test.mjs');
  assert.deepEqual(plan.stories, []);
  assert.deepEqual(plan.catalog, []);
  assert.ok(plan.files.includes('tests/dinosaur-world-herd.test.mjs'), 'reads style.css');
  assert.ok(plan.files.includes('tests/pinocchio-nose.test.mjs'));
  assert.ok(plan.files.length < 8);
  assert.ok(quick('stories/nezha/dragon.js', 'tests/stories.test.mjs').files.includes('tests/stories.test.mjs'), 'a changed catalog test runs whole');
});

test('the deploy runs no tests for only pictures, CSS and notes, and picks quick or full for the rest', () => {
  const auto = (changed, deleted) => planTests({ mode: 'auto', changed, deleted });
  const none = auto(['stories/nezha/thumbnail.webp', 'style.css', 'README.md', 'sw.js']);
  assert.deepEqual([none.mode, none.shards, testCommands(none).length], ['none', 0, 0]);
  assert.deepEqual(auto(['style.css', 'stories/nezha/dragon.js']), quick('style.css', 'stories/nezha/dragon.js'));
  assert.equal(auto(['style.css', 'core/audio.js']).mode, 'full');
  assert.ok(auto(['thumbnail.jpg'], ['thumbnail.jpg']).shards > 0, 'a deleted picture may still be in use');
  assert.equal(auto(undefined).mode, 'full', 'nothing to compare with');
  assert.throws(() => planTests({ mode: 'fast', changed: [] }), /Unknown mode/);
});

test('Test edited stories leaves the other stories out, also when shared code changed', () => {
  const stories = changed => planTests({ mode: 'stories', changed });
  const plan = stories(['stories/nezha/dragon.js', 'core/audio.js', 'story.js', 'stories/catalog.js']), alone = quick('stories/nezha/dragon.js');
  assert.deepEqual([plan.mode, plan.stories, plan.files, plan.catalog], ['quick', ['nezha'], alone.files, alone.catalog]);
  assert.match(plan.reason, /not tested in the other stories: core\/audio\.js, story\.js, stories\/catalog\.js$/);
  assert.deepEqual(stories(['stories/nezha/dragon.js']), alone);
  assert.deepEqual(stories(['core/audio.js']).stories, []);
  assert.ok(stories(['core/audio.js']).shards > 0, 'the fast checks still run');
  assert.equal(stories(['style.css']).mode, 'none');
});

test('the deploy offers three choices, and Test never compares with a release that was not fully tested', () => {
  const workflow = readFileSync(new URL('../.github/workflows/deploy-pages.yml', import.meta.url), 'utf8');
  assert.match(workflow, /options: \[Test, Test edited stories, Deploy\]\n\s+default: Test\n/);
  const [, untested, partly] = /^run-name: .*inputs\.mode == 'Deploy' && '([^']+)' \|\| inputs\.mode == 'Test edited stories' && '([^']+)'/m.exec(workflow);
  // The plan job knows such releases by their names.
  assert.ok(workflow.includes(`mode=auto\n          skip='["${untested}", "${partly}"]'`));
  assert.ok(workflow.includes(`mode=stories\n            skip='["${untested}"]'`));
});

test('stories do not import one another, so testing the changed story is enough', () => {
  for (const id of readStories()) for (const name of readdirSync(new URL(`../stories/${id}/`, import.meta.url), { recursive: true })) {
    if (!name.endsWith('.js')) continue;
    const source = readFileSync(new URL(`../stories/${id}/${name}`, import.meta.url), 'utf8');
    for (const [, specifier] of source.matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g)) {
      const { pathname } = new URL(specifier, `file:///stories/${id}/${name}`);
      assert.match(pathname, new RegExp(`^/(core|vendor|stories/${id})/`), `${id}/${name}`);
    }
  }
});
