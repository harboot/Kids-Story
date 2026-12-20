import { createStoryShell } from './core/story-shell.js';
import { storyMetadata } from './stories/catalog.js';
import { registerServiceWorker } from './core/pwa.js';

const loadThree = () => import('./vendor/three.module.min.js');
const asset = path => new URL(path, import.meta.url).href;

export const stories = {
  'little-mermaid': {
    ...storyMetadata['little-mermaid'],
    thumbnail: asset('./stories/little-mermaid/thumbnail.webp'),
    loadModule: () => import('./stories/little-mermaid/index.js'),
  },
  'three-little-pigs': {
    ...storyMetadata['three-little-pigs'],
    thumbnail: asset('./stories/three-little-pigs/thumbnail.webp'),
    loadModule: () => import('./stories/three-little-pigs/index.js'),
  },
  pinocchio: {
    ...storyMetadata.pinocchio,
    thumbnail: asset('./stories/pinocchio/thumbnail.webp'),
    loadModule: () => import('./stories/pinocchio/index.js'),
  },
  'jack-and-the-beanstalk': {
    ...storyMetadata['jack-and-the-beanstalk'],
    thumbnail: asset('./stories/jack-and-the-beanstalk/thumbnail.webp'),
    loadModule: () => import('./stories/jack-and-the-beanstalk/index.js'),
  },
  rapunzel: {
    ...storyMetadata.rapunzel,
    thumbnail: asset('./stories/rapunzel/thumbnail.webp'),
    loadModule: () => import('./stories/rapunzel/index.js'),
  },
  'ugly-duckling': {
    ...storyMetadata['ugly-duckling'],
    thumbnail: asset('./stories/ugly-duckling/thumbnail.webp'),
    loadModule: () => import('./stories/ugly-duckling/index.js'),
  },
  'malin-kundang': {
    ...storyMetadata['malin-kundang'],
    thumbnail: asset('./stories/malin-kundang/thumbnail.webp'),
    loadModule: () => import('./stories/malin-kundang/index.js'),
  },
  'danau-toba': {
    ...storyMetadata['danau-toba'],
    thumbnail: asset('./stories/danau-toba/thumbnail.webp'),
    loadModule: () => import('./stories/danau-toba/index.js'),
  },
  prambanan: {
    ...storyMetadata.prambanan,
    thumbnail: asset('./stories/prambanan/thumbnail.webp'),
    loadModule: () => import('./stories/prambanan/index.js'),
  },
  'abc-land': {
    ...storyMetadata['abc-land'],
    thumbnail: asset('./stories/abc-land/thumbnail.webp'),
    loadModule: () => import('./stories/abc-land/index.js'),
  },
  // In development (stories/monkey-king/PLAN.md): not listed in Choose Story until it is
  // ready; ?story=monkey-king opens it.
  'monkey-king': {
    ...storyMetadata['monkey-king'],
    hidden: true,
    loadModule: () => import('./stories/monkey-king/index.js'),
  },
};

export function startStory(root) {
  return createStoryShell({ root, loadThree, stories });
}

const root = document.querySelector('#story');
if (root) registerServiceWorker({ root }).catch(error => console.warn('Offline mode is unavailable', error));
if (root) startStory(root).then(shell => { globalThis.kidsStory = shell; }).catch(error => {
  console.error(error);
  root.dataset.state = 'error';
  const notice = root.querySelector('#notice');
  notice.hidden = false;
  notice.textContent = 'The story could not be loaded. Reload the page to try again.';
});
