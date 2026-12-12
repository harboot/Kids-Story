// "Choose Story" gallery: one card per story with its thumbnail. No scene picker:
// a story always starts at its first scene.
export function renderStoryList(list, { stories, current, select }) {
  const document = list.ownerDocument;
  const cards = Object.entries(stories).map(([id, story]) => {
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
      card.append(image);
    }
    const label = document.createElement('span');
    label.textContent = story.title;
    card.append(label);
    if (id === current) card.setAttribute('aria-current', 'true');
    card.addEventListener('click', () => select(id));
    return card;
  });
  list.replaceChildren(...cards);
  return cards.find(card => card.dataset.story === current) ?? cards[0];
}
