import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { collectStatus } from '../scripts/build-status.mjs';
import { renderServiceWorker, root, runtimeAssets } from '../scripts/sw-assets.mjs';
import { storyMetadata } from '../stories/catalog.js';
import { excerpt, renderScore, scoreNotes, scoreSeconds } from '../core/score.js';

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
  // Count the real published files, including optional media outside the offline cache.
  const walk = directory => readdirSync(directory, { withFileTypes: true })
    .filter(entry => !['.git', 'node_modules', 'status.json'].includes(entry.name))
    .flatMap(entry => entry.isDirectory() ? walk(join(directory, entry.name)) : [join(directory, entry.name)]);
  const published = walk(root);
  const media = paths => ({ files: paths.length, bytes: paths.reduce((sum, path) => sum + statSync(path).size, 0) });
  assert.deepEqual(status.webp, media(published.filter(path => /\.webp$/i.test(path))));
  assert.deepEqual(status.narration, media(published.filter(path => /^stories\/[^/]+\/narration\/.*\.mp3$/i.test(relative(root, path).split('\\').join('/')))));
  assert.ok(status.webp.files > 0 && status.narration.files > 0);
  const page = readFileSync(join(root, 'status.html'), 'utf8');
  assert.match(page, /'WebP images', size\(webp.bytes\), files\(webp.files\)/);
  assert.match(page, /'Narration MP3', size\(narration.bytes\)/);
});

test('AR counts the scenes with a model; the reading page is not a scene', async () => {
  const { stories } = await collectStatus(root, { changedAt: () => null });
  const figures = id => { const { scenes, arScenes } = stories.find(story => story.id === id); return [scenes, arScenes]; };
  assert.deepEqual(figures('thor'), [10, 1]);
  assert.deepEqual(figures('when-i-grow-up'), [10, 10]);
  assert.deepEqual(figures('abc-land'), [8, 1]);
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

test('the status page can play a short sample of every scene of every story', async () => {
  for (const id of Object.keys(storyMetadata)) {
    const { MUSIC } = await import(`../stories/${id}/music.js`), scenes = storyMetadata[id].scenes.filter(scene => scene.kind !== 'reading');
    assert.equal(Object.keys(MUSIC).length, scenes.length, `${id}: one sample per scene`);
    for (const [name, score] of Object.entries(MUSIC)) {
      const sample = excerpt(score), seconds = scoreSeconds(sample);
      assert.ok(seconds > 3.5 && seconds < 7, `${id} ${name} lasts ${seconds} s`);
      assert.ok(scoreNotes(sample).length > 4, `${id} ${name} has notes`);
    }
  }
  const { left } = renderScore(excerpt({ beat: .5, beatsPerBar: 4, sections: [{ chords: Array(8).fill([48, 55, 64]), tunes: { song: Array(8).fill([[0, 72, 1]]) }, parts: [{ instrument: 'flute', tune: 'song' }] }] }));
  assert.ok(left.length > 0 && left.some(value => Math.abs(value) > .001));
});
