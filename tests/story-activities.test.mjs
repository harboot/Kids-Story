import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stories } from '../story.js';
import { storyActivities } from '../stories/activities.js';
import { createStoryGallery } from '../core/story-picker.js';

test('the AR and coloring lists name exactly the stories that offer them, at the first scene that does', async () => {
  const ar = {}, coloring = {};
  for (const [id, story] of Object.entries(stories)) {
    if (story.hidden) continue;
    const { arModels = {}, coloring: pages = {} } = (await story.loadModule()).default;
    const first = models => story.scenes.find(scene => typeof models[scene.id] === 'function')?.id;
    if (first(arModels)) ar[id] = first(arModels);
    if (first(pages)) coloring[id] = first(pages);
  }
  assert.deepEqual({ ...storyActivities.ar }, ar);
  assert.deepEqual({ ...storyActivities.coloring }, coloring);
});

test('a short list shows only its stories and skips categories without any', () => {
  const make = () => ({ children: [], dataset: {}, listeners: {}, append(...nodes) { this.children.push(...nodes); }, replaceChildren(...nodes) { this.children = nodes; },
    setAttribute() {}, addEventListener(type, run) { this.listeners[type] = run; } });
  const list = Object.assign(make(), { ownerDocument: { createElement: make } }), next = make(), previous = make(), label = make();
  let purpose = 'coloring';
  const gallery = createStoryGallery({ list, previous, next, label, stories, current: () => null, select() {}, offers: () => (storyActivities[purpose] ? Object.keys(storyActivities[purpose]) : null) });
  const shown = () => list.children.map(card => card.dataset.story).sort();
  gallery.render();
  assert.deepEqual(shown(), Object.keys(storyActivities.coloring).sort());
  next.listeners.click();
  assert.equal(label.dataset.category, 'fairy-tales');
  next.listeners.click();
  assert.equal(label.dataset.category, 'legends');
  next.listeners.click();
  assert.equal(label.dataset.category, 'all');
  previous.listeners.click();
  assert.equal(label.dataset.category, 'legends');
  purpose = 'read';
  next.listeners.click(); // to a category without coloring
  assert.ok(!shown().some(id => id in storyActivities.coloring), label.dataset.category);
  purpose = 'coloring';
  gallery.render();
  assert.equal(label.dataset.category, 'all', 'never opens on an empty category');
  assert.equal(shown().length, Object.keys(storyActivities.coloring).length);
});

test('the homepage has its three ways in, and Choose Story the way back', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const home = html.slice(html.indexOf('id="startup-update"'), html.indexOf('<main'));
  assert.deepEqual([...home.matchAll(/data-start="(\w+)"/g)].map(match => match[1]), ['read', 'ar', 'coloring']);
  assert.match(html.slice(html.indexOf('<dialog id="story-picker"'), html.indexOf('</dialog>')), /id="go-home"/);
});
