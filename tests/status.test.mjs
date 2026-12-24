import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { collectStatus } from '../scripts/build-status.mjs';
import { renderServiceWorker, root, runtimeAssets } from '../scripts/sw-assets.mjs';
import { storyMetadata } from '../stories/catalog.js';

test('the status figures cover every story and add up', async () => {
  const status = await collectStatus(root, { now: new Date('2026-12-24T02:00:00Z'), changedAt: id => `changed ${id}` });
  assert.equal(status.updatedAt, '2026-12-24T02:00:00.000Z');
  assert.deepEqual(status.stories.map(story => story.id).sort(), Object.keys(storyMetadata).sort());
  for (const story of status.stories) {
    assert.ok(story.scenes > 0 && story.js.files > 0 && story.js.bytes > 0, story.id);
    assert.ok(story.total.bytes >= story.js.bytes + story.images.bytes, story.id);
    assert.ok(story.total.files >= story.js.files + story.images.files, story.id);
    assert.ok(existsSync(join(root, story.thumbnail)), story.thumbnail);
    assert.equal(story.updatedAt, `changed ${story.id}`);
  }
  const parts = [status.core, status.three, ...status.stories.map(story => story.total)].reduce((sum, part) => sum + part.bytes, 0);
  assert.ok(parts < status.offline.bytes && status.offline.bytes < status.site.bytes);
  assert.equal(status.offline.files, runtimeAssets().length);
});

test('AR counts the scenes with a model; the reading page is not a scene', async () => {
  const { stories } = await collectStatus(root, { changedAt: () => null });
  const figures = id => { const { scenes, arScenes } = stories.find(story => story.id === id); return [scenes, arScenes]; };
  assert.deepEqual(figures('thor'), [10, 1]);
  assert.deepEqual(figures('when-i-grow-up'), [10, 10]);
  assert.deepEqual(figures('abc-land'), [8, 0]);
});

test('the status page comes from the network, not from the offline cache', () => {
  assert.ok(!runtimeAssets().some(path => path.includes('status')));
  let onFetch;
  runInNewContext(renderServiceWorker([], '0123456789abcdef'), {
    URL, caches: { open: async () => ({ match: async () => 'cached' }) },
    self: { location: { origin: 'https://story.example' }, addEventListener: (name, listener) => { if (name === 'fetch') onFetch = listener; } },
  });
  const handled = path => {
    let answered = false;
    onFetch({ request: { method: 'GET', mode: 'navigate', url: `https://story.example/${path}` }, respondWith: () => { answered = true; } });
    return answered;
  };
  assert.deepEqual(['status.html', 'status.json', '', '?story=thor'].map(handled), [false, false, true, true]);
});

test('the deploy makes the figures last, from the packaged site', () => {
  const workflow = readFileSync(join(root, '.github/workflows/deploy-pages.yml'), 'utf8');
  assert.ok(workflow.indexOf('build-status.mjs "$site"') > workflow.indexOf('rm -rf "$site/.github"'));
});
