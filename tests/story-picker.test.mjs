import assert from 'node:assert/strict';
import { test } from 'node:test';
import { storyMetadata } from '../stories/catalog.js';
import { createStoryGallery, renderStoryList, STORY_CATEGORIES } from '../core/story-picker.js';

const make = tag => ({
  tag, children: [], dataset: {}, attributes: {}, listeners: {},
  append(...nodes) { this.children.push(...nodes); },
  replaceChildren(...nodes) { this.children = nodes; },
  setAttribute(key, value) { this.attributes[key] = value; },
  addEventListener(type, handler) { this.listeners[type] = handler; },
  click() { this.listeners.click?.(); },
});
const buildList = () => ({ ...make('div'), ownerDocument: { createElement: make }, scrollTop: 100 });
const stories = Object.fromEntries(Object.entries(storyMetadata).map(([id, metadata]) => [id, { ...metadata, thumbnail: id + '.webp' }]));

test('each catalog story has a valid category and a thumbnail overlay', () => {
  const list = buildList();
  const chosen = [];
  renderStoryList(list, { stories, current: 'abc-land', select: id => chosen.push(id) });
  assert.equal(list.children.length, Object.keys(stories).length);
  for (const card of list.children) {
    const category = stories[card.dataset.story].category;
    const expected = STORY_CATEGORIES.find(entry => entry.id === category && entry.id !== 'all');
    assert.ok(expected, card.dataset.story);
    const [cover, title] = card.children;
    assert.equal(cover.className, 'story-cover');
    assert.equal(cover.children[0].tag, 'img');
    assert.equal(cover.children[1].className, 'story-category-label');
    assert.equal(cover.children[1].dataset.category, category);
    assert.equal(cover.children[1].textContent, expected.label);
    assert.equal(title.textContent, stories[card.dataset.story].title);
  }
  const abc = list.children.find(card => card.dataset.story === 'abc-land');
  assert.equal(abc.attributes['aria-current'], 'true');
  abc.click();
  assert.deepEqual(chosen, ['abc-land']);
});
test('coloring layers the same thumbnail only in that activity, preserving labels and taps', () => {
  const list = buildList(), previous = make('button'), next = make('button'), label = make('span');
  let mode = 'coloring';
  const selected = [];
  const gallery = createStoryGallery({ list, previous, next, label, stories, current: () => null,
    purpose: () => mode, select: id => selected.push(id) });
  gallery.render();
  for (const card of list.children) {
    const [original, ink, category] = card.children[0].children;
    assert.equal(ink.className, 'story-cover-ink');
    assert.equal(ink.src, original.src);
    assert.equal(ink.attributes['aria-hidden'], 'true');
    assert.equal(category.className, 'story-category-label');
  }
  list.children[0].click();
  assert.equal(selected[0], list.children[0].dataset.story);
  for (mode of ['read', 'ar', 'puzzle']) {
    gallery.render();
    assert.ok(list.children.every(card => card.children[0].children[1].className === 'story-category-label'));
  }
});
test('category arrows filter, wrap both ways, retain selection, and never open a story', () => {
  const list = buildList(), previous = make('button'), next = make('button'), label = make('span');
  const selected = [];
  const gallery = createStoryGallery({ list, previous, next, label, stories: {...stories, hidden: { ...stories['abc-land'], hidden: true }},
    current: () => 'abc-land', select: id => selected.push(id) });
  const check = (category, name) => {
    assert.equal(label.textContent, `${name} (${list.children.length})`);
    assert.equal(list.scrollTop, 0);
    assert.deepEqual(list.children.map(card => card.dataset.story),
      Object.keys(stories).filter(id => category === 'all' || stories[id].category === category));
  };
  gallery.render(); check('all', 'All Stories');
  next.click(); check('fairy-tales', 'Fairy Tales');
  next.click(); check('legends', 'Legends');
  next.click(); check('learning', 'Learning');
  next.click(); check('people', 'Great People');
  gallery.render(); check('people', 'Great People');
  next.click(); check('all', 'All Stories');
  previous.click(); check('people', 'Great People');
  previous.click(); check('learning', 'Learning');
  previous.click(); check('legends', 'Legends');
  assert.deepEqual(selected, []);
  list.children[0].click();
  assert.equal(stories[selected[0]].category, 'legends');
});
test('an empty filtered category is handled without creating a fake story card', () => {
  const list = buildList();
  const focus = renderStoryList(list, { stories, category: 'nonexistent', select() {} });
  assert.equal(focus, undefined);
  assert.equal(list.children[0].className, 'story-empty');
});
