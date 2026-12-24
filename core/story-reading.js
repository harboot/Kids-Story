import { t } from './i18n.js';
import { createStoryScene } from './story-scene.js';

export const completeStoryMetadata = Object.freeze({
  id: 'full-story',
  title: 'The Complete Story',
  text: 'Read the complete legend and discover facts about its setting.',
  kind: 'reading',
});

export function createReadingScene(reading, metadata = completeStoryMetadata) {
  return {
    id: metadata.id,
    build: ({ scene }) => createStoryScene({ ...metadata, renderScene: scene }).complete({ reading }),
  };
}

export function renderReading(container, reading) {
  function append(parent, tag, value) {
    const element = document.createElement(tag);
    element.textContent = value;
    parent.append(element);
    return element;
  }
  container.replaceChildren();
  append(container, 'h1', reading.title).id = 'reading-title';
  for (const { heading, paragraphs } of reading.sections) {
    append(container, 'h2', heading);
    for (const paragraph of paragraphs) append(container, 'p', paragraph);
  }
  append(container, 'h2', reading.factsHeading);
  const facts = append(container, 'ul', '');
  for (const fact of reading.facts) append(facts, 'li', fact);
  const sources = append(container, 'p', t('reading.sources'));
  sources.className = 'reading-sources';
  for (const { label, url } of reading.sources) {
    const link = append(sources, 'a', label);
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
}
