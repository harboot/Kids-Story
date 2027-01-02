import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { STORIES_PER_PART, planTests, readStories, readTests, testCommands } from '../scripts/test-plan.mjs';
import { storyMetadata } from '../stories/catalog.js';

const quick = (...changed) => planTests({ mode: 'quick', changed });

test('a quick test of one story runs its tests and leaves the other stories out', () => {
  const plan = quick('stories/nezha/battle-scene.js', 'sw.js');
  assert.equal(plan.mode, 'quick');
  assert.deepEqual(plan.stories, ['nezha']);
  for (const name of Object.keys(readTests()).filter(file => file.startsWith('tests/nezha'))) assert.ok(plan.files.includes(name), name);
  assert.ok(!plan.files.some(file => /pinocchio|rapunzel|dinosaur/.test(file)));
  assert.deepEqual(plan.catalog, ['ar-shadow', 'performance-budget', 'stories', 'story-helpers', 'story-notes', 'story-replay', 'story-text', 'wide-places'].map(name => `tests/${name}.test.mjs`));
  const skip = testCommands(plan, 'test-app')[1].find(arg => arg.startsWith('--test-skip-pattern='));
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
  assert.ok(plan.files.length < 10);
  assert.ok(quick('stories/nezha/dragon.js', 'tests/stories.test.mjs').files.includes('tests/stories.test.mjs'), 'a changed catalog test runs whole');
  const model = quick('models/racing-duck/model.js', 'racing-duck.html');
  assert.equal(model.mode, 'quick');
  assert.ok(model.files.includes('tests/racing-duck.test.mjs'), 'a model page runs its own test');
  const music = quick('music/kimci/dance.js');
  assert.equal(music.mode, 'quick');
  assert.ok(music.files.includes('tests/music.test.mjs') && !music.files.includes('tests/racing-duck.test.mjs'), 'the music page too');
});

test('the deploy runs no tests for only pictures, CSS and notes, and picks quick or full for the rest', () => {
  const auto = (changed, deleted) => planTests({ mode: 'auto', changed, deleted });
  const none = auto(['stories/nezha/thumbnail.webp', 'style.css', 'README.md', 'sw.js']);
  assert.deepEqual([none.mode, none.parts.length, testCommands(none).length], ['none', 0, 0]);
  assert.deepEqual(auto(['style.css', 'stories/nezha/dragon.js']), quick('style.css', 'stories/nezha/dragon.js'));
  assert.equal(auto(['style.css', 'core/audio.js']).mode, 'full');
  assert.ok(auto(['thumbnail.jpg'], ['thumbnail.jpg']).parts.length > 0, 'a deleted picture may still be in use');
  assert.equal(auto(undefined).mode, 'full', 'nothing to compare with');
  assert.throws(() => planTests({ mode: 'fast', changed: [] }), /Unknown mode/);
});

test('test jobs use the agreed balanced groups of five and test-app runs separately', () => {
  const catalog = Object.keys(storyMetadata), { parts } = planTests({ mode: 'full' }), app = parts.at(-1);
  // Independent expected order: only the four agreed positions are exchanged.
  const replacements = { 'little-mermaid': 'nusantara', nusantara: 'little-mermaid', nezha: 'armstrong', armstrong: 'nezha' };
  const order = catalog.map(id => replacements[id] ?? id);
  assert.equal(STORIES_PER_PART, 5);
  assert.equal(parts.length - 1, Math.ceil(order.length / 5));
  assert.deepEqual(parts.slice(0, -1).flatMap(part => part.stories), order);
  parts.slice(0, -1).forEach((part, i) => { assert.equal(part.name, `test-${i + 1}`); assert.deepEqual(part.stories, order.slice(i * 5, i * 5 + 5)); });
  assert.deepEqual(parts[0].stories, ['nusantara', 'three-little-pigs', 'pinocchio', 'jack-and-the-beanstalk', 'rapunzel']);
  assert.deepEqual(parts[2].stories, ['danau-toba', 'abc-land', 'dinosaur-world', 'monkey-king', 'armstrong']);
  assert.deepEqual(parts[5].stories, ['wright-brothers', 'nezha', 'good-habits', 'little-mermaid', 'edison']);
  assert.deepEqual(parts.slice(0, -1).flatMap(part => part.stories).sort(), catalog.slice().sort(), 'no story added or lost');
  assert.equal(app.name, 'test-app');
  assert.ok(app.files.includes('tests/score.test.mjs') && app.files.includes('tests/stories.test.mjs'));
  assert.deepEqual(parts.flatMap(part => part.files).sort(), Object.keys(readTests()), 'every test file runs once');

  const small = planTests({ mode: 'stories', changed: ['stories/columbus/index.js', 'stories/pinocchio/index.js'] });
  assert.deepEqual(small.parts.map(part => part.name), ['test-1', 'test-app']);
  assert.deepEqual(small.parts[0].stories, ['pinocchio', 'columbus']);
  assert.deepEqual(small.parts.flatMap(part => part.files).sort(), small.files);
  assert.deepEqual(testCommands(small, 'test-1'), [['--test', ...small.parts[0].files]]);
  assert.throws(() => testCommands(small, 'test-9'), /no part/);
  const swapped = planTests({ mode: 'stories', changed: ['little-mermaid', 'armstrong', 'nusantara', 'nezha'].map(id => `stories/${id}/index.js`) });
  assert.deepEqual(swapped.parts[0].stories, ['nusantara', 'armstrong', 'nezha', 'little-mermaid']);

  // A sixth and an eleventh story open new parts automatically.
  const six = planTests({ mode: 'stories', changed: order.slice(0, 6).map(id => `stories/${id}/index.js`) });
  assert.deepEqual(six.parts.map(part => part.stories.length), [5, 1, 0]);
  const eleven = planTests({ mode: 'stories', changed: order.slice(0, 11).map(id => `stories/${id}/index.js`) });
  assert.deepEqual(eleven.parts.map(part => part.stories.length), [5, 5, 1, 0]);
});

test('Small Test leaves the other stories out, also when shared code changed', () => {
  const stories = changed => planTests({ mode: 'stories', changed });
  const plan = stories(['stories/nezha/dragon.js', 'core/audio.js', 'story.js', 'stories/catalog.js']), alone = quick('stories/nezha/dragon.js');
  assert.deepEqual([plan.mode, plan.stories, plan.files, plan.catalog], ['quick', ['nezha'], alone.files, alone.catalog]);
  assert.match(plan.reason, /not tested in the other stories: core\/audio\.js, story\.js, stories\/catalog\.js$/);
  assert.deepEqual(stories(['stories/nezha/dragon.js']), alone);
  assert.deepEqual(stories(['core/audio.js']).stories, []);
  assert.ok(stories(['core/audio.js']).parts.length > 0, 'the fast checks still run');
  assert.equal(stories(['style.css']).mode, 'none');
});

test('the deployment menu offers deploy, full test and individual shards; only Full Test is the baseline', () => {
  const workflow = readFileSync(new URL('../.github/workflows/deploy-pages.yml', import.meta.url), 'utf8');
  assert.match(workflow, /options: \[Deploy Only, Full Test, Test-1, Test-2, Test-3, Test-4, Test-5, Test-6, Test-7, Test-App\]\n\s+default: Deploy Only\n/);
  assert.match(workflow, /run-name: \$\{\{ inputs\.mode \}\}/);
  assert.match(workflow, /select\(\.display_title == "Full Test"\)/);
  assert.ok(workflow.includes("inputs.mode == 'Deploy Only' || inputs.mode == 'Full Test'"), 'shard runs do not deploy');
});

test('quick tests protect recorded Watch timings only when a narrated story changes', () => {
  const lock = 'tests/watch-timeline-lock.test.mjs';
  for (const id of ['little-mermaid', 'three-little-pigs']) {
    const plan = quick(`stories/${id}/index.js`);
    assert.ok(plan.parts.find(part => part.name === 'test-app').files.includes(lock), id);
  }
  assert.ok(!quick('stories/nezha/index.js').files.includes(lock));
  assert.ok(planTests({ mode: 'full' }).parts.find(part => part.name === 'test-app').files.includes(lock));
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
