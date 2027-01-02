import { getLanguage, t } from './i18n.js';

// "Choose Story" gallery: one card per story with its thumbnail. No scene picker:
// a story always starts at its first scene. A story marked `hidden` (still being built)
// gets no card; a link (?story=<id>) still opens it.
export const STORY_CATEGORIES = Object.freeze([
  Object.freeze({ id: 'all', label: 'All Stories' }),
  Object.freeze({ id: 'fairy-tales', label: 'Fairy Tales' }),
  Object.freeze({ id: 'legends', label: 'Legends' }),
  Object.freeze({ id: 'learning', label: 'Learning' }),
  Object.freeze({ id: 'people', label: 'Great People' }),
]);

const storiesIn = (stories, category) => Object.entries(stories)
  .filter(([, story]) => !story.hidden && (category === 'all' || story.category === category));

export function renderStoryList(list, { stories, current, select, category = 'all', purpose = 'read', note = () => null }) {
  const document = list.ownerDocument;
  const cards = storiesIn(stories, category).map(([id, story]) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'story-option';
    card.dataset.story = id;
    if (story.thumbnail) {
      const image = document.createElement('img');
      image.src = story.thumbnail;
      image.alt = '';
      image.width = 480;
      image.height = 270;
      image.decoding = 'async';
      const cover = document.createElement('div');
      cover.className = 'story-cover';
      cover.append(image);
      if (purpose === 'coloring') {
        // Exactly the same cached thumbnail, clipped and desaturated by CSS.
        // The original remains unchanged and the layered copy is decorative.
        const ink = document.createElement('img');
        ink.className = 'story-cover-ink';
        ink.src = story.thumbnail;
        ink.alt = '';
        ink.width = 480;
        ink.height = 270;
        ink.decoding = 'async';
        ink.setAttribute('aria-hidden', 'true');
        cover.append(ink);
      }
      const group = STORY_CATEGORIES.find(entry => entry.id !== 'all' && entry.id === story.category);
      if (group) {
        const badge = document.createElement('span');
        badge.className = 'story-category-label';
        badge.dataset.category = group.id;
        badge.textContent = t(`category.${group.id}`);
        cover.append(badge);
      }
      const count = note(id);
      if (count) {
        const mark = document.createElement('span');
        mark.className = 'story-count-label';
        mark.textContent = count;
        cover.append(mark);
      }
      card.append(cover);
    }
    const label = document.createElement('span');
    label.className = 'story-option-title';
    label.textContent = story.titles?.[getLanguage()] ?? story.title;
    card.append(label);
    if (id === current) card.setAttribute('aria-current', 'true');
    card.addEventListener('click', () => select(id));
    return card;
  });
  if (cards.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'story-empty';
    empty.textContent = t('picker.empty');
    list.replaceChildren(empty);
  } else list.replaceChildren(...cards);
  return cards.find(card => card.dataset.story === current) ?? cards[0];
}


// One session-local category selection, starting at All Stories and wrapping
// in both directions. Only a card click opens a story; rendering can suggest module preloads.
export function createStoryGallery({ list, previous, next, label, stories, games = {}, current, select, offers = () => null, purpose = () => 'read', note, onRender = () => {} }) {
  let index = 0;
  // `offers()` may give the ids of a shorter list (the stories with AR); its empty categories are skipped.
  function offered() {
    if (purpose() === 'games') return games; // cards without a category
    const ids = offers();
    return ids ? Object.fromEntries(Object.entries(stories).filter(([id]) => ids.includes(id))) : stories;
  }
  function render() {
    const shown = offered();
    if ((offers() || purpose() === 'games') && !storiesIn(shown, STORY_CATEGORIES[index].id).length) index = 0;
    const category = STORY_CATEGORIES[index];
    label.textContent = `${t(`category.${category.id}`)} (${storiesIn(shown, category.id).length})`;
    label.dataset.category = category.id;
    const focus = renderStoryList(list, { stories: shown, current: current(), select, category: category.id, purpose: purpose(), note });
    list.scrollTop = 0;
    onRender();
    return focus;
  }
  function advance(delta) {
    const shown = offered();
    do index = (index + delta + STORY_CATEGORIES.length) % STORY_CATEGORIES.length;
    while (offers() && index && !storiesIn(shown, STORY_CATEGORIES[index].id).length);
    render();
  }
  previous.addEventListener('click', () => advance(-1));
  next.addEventListener('click', () => advance(1));
  return { render };
}
