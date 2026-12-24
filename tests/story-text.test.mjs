import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { initLanguage } from '../core/i18n.js';
import { sceneText } from '../core/story-text.js';
import { completeStoryMetadata } from '../core/story-reading.js';
import { storyMetadata } from '../stories/catalog.js';
import { storyTitles } from '../stories/titles.js';

const stories = new URL('../stories/', import.meta.url);
const translated = readdirSync(stories, { withFileTypes: true })
  .filter(entry => entry.isDirectory() && existsSync(new URL(`${entry.name}/lang/`, stories))).map(entry => entry.name);
const filled = value => typeof value === 'string' && value.trim().length > 0;

for (const storyId of translated) {
  const story = (await import(`../stories/${storyId}/index.js`)).default;
  for (const [code, words] of Object.entries(story.translations ?? {})) {
    test(`${storyId}: the ${code} text covers every scene and the reading page`, async () => {
      const meta = storyMetadata[storyId];
      const ids = meta.scenes.filter(scene => scene.id !== completeStoryMetadata.id).map(scene => scene.id);
      assert.deepEqual(Object.keys(words.scenes), ids);
      assert.ok(filled(words.title) && filled(words.canvasLabel));
      assert.equal(storyTitles[storyId]?.[code], words.title);
      for (const [id, scene] of Object.entries(words.scenes)) {
        assert.ok(filled(scene.title) && filled(scene.text), id);
        assert.ok(scene.text.split(/[.!?]\s/).length <= 3, `${id}: one to three short sentences`);
      }
      // One wording for the story, or one per scene.
      const wordings = story.arText?.character ? [words.ar] : Object.keys(story.arText ?? {}).map(id => words.ar[id]);
      assert.ok(wordings.every(ar => filled(ar?.character) && filled(ar?.place)));
      for (const scene of meta.scenes.filter(s => s.descriptionPages)) {
        const pages = words.scenes[scene.id].descriptionPages;
        assert.equal(pages?.length, scene.descriptionPages.length, scene.id);
        assert.ok(pages.every(page => filled(page.title) && filled(page.text)), scene.id);
      }
      if (meta.scenes.length === ids.length) return;
      const { reading } = await import(`../stories/${storyId}/reading.js`);
      assert.ok(filled(words.reading.title) && filled(words.reading.factsHeading));
      assert.deepEqual(words.reading.sections.map(s => s.paragraphs.length), reading.sections.map(s => s.paragraphs.length));
      assert.ok(words.reading.sections.every(s => filled(s.heading) && s.paragraphs.every(filled)));
      assert.equal(words.reading.facts.length, reading.facts.length);
      assert.ok(words.reading.facts.every(filled));
      assert.ok(!('sources' in words.reading), 'sources stay as in reading.js');
    });
  }
}

test('at least one story is translated', () => assert.ok(translated.includes('malin-kundang')));

test('a scene reads in the current language and falls back to English', () => {
  const story = { translations: { id: { scenes: { a: { title: 'Judul', text: 'Teks.' } }, reading: { title: 'Legenda' } } } };
  const scene = { id: 'a', config: { title: 'Title', text: 'Text.' } };
  const closing = { id: 'full-story', config: completeStoryMetadata, reading: { title: 'Legend', sources: [1] } };
  initLanguage({ search: '?lang=id' });
  assert.equal(sceneText(story, scene).title, 'Judul');
  assert.equal(sceneText(story, { ...scene, id: 'b' }).text, 'Text.');
  assert.equal(sceneText({}, scene).title, 'Title');
  assert.equal(sceneText({}, closing).title, completeStoryMetadata.title);
  assert.deepEqual(sceneText(story, closing).reading, { title: 'Legenda', sources: [1] });
  assert.equal(sceneText(story, closing).title, 'Cerita Lengkap');
  initLanguage({ search: '' });
  assert.equal(sceneText(story, scene).title, 'Title');
});
