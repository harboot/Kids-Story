import { checkARSupport } from './core/ar/ar-engine.js';
import { createStoryShell } from './core/story-shell.js';
import { storyMetadata } from './stories/catalog.js';
import { storyActivities } from './stories/activities.js';
import { storyTitles } from './stories/titles.js';
import { registerServiceWorker } from './core/pwa.js';
import { canWarmModules, createStoryPreloader, recentStory } from './core/story-preloader.js';
import { initLanguage, t, translatePage } from './core/i18n.js';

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
  'dinosaur-world': {
    ...storyMetadata['dinosaur-world'],
    thumbnail: asset('./stories/dinosaur-world/thumbnail.webp'),
    loadModule: () => import('./stories/dinosaur-world/index.js'),
  },
  'monkey-king': {
    ...storyMetadata['monkey-king'],
    thumbnail: asset('./stories/monkey-king/thumbnail.webp'),
    loadModule: () => import('./stories/monkey-king/index.js'),
  },
  nezha: {
    ...storyMetadata.nezha,
    thumbnail: asset('./stories/nezha/thumbnail.webp'),
    loadModule: () => import('./stories/nezha/index.js'),
  },
  thor: {
    ...storyMetadata.thor,
    thumbnail: asset('./stories/thor/thumbnail.webp'),
    loadModule: () => import('./stories/thor/index.js'),
  },
  'when-i-grow-up': {
    ...storyMetadata['when-i-grow-up'],
    thumbnail: asset('./stories/when-i-grow-up/thumbnail.webp'),
    loadModule: () => import('./stories/when-i-grow-up/index.js'),
  },
  'seed-to-rice': {
    ...storyMetadata['seed-to-rice'],
    thumbnail: asset('./stories/seed-to-rice/thumbnail.webp'),
    loadModule: () => import('./stories/seed-to-rice/index.js'),
  },
  'egg-to-butterfly': {
    ...storyMetadata['egg-to-butterfly'],
    thumbnail: asset('./stories/egg-to-butterfly/thumbnail.webp'),
    loadModule: () => import('./stories/egg-to-butterfly/index.js'),
  },
  'water-drop': {
    ...storyMetadata['water-drop'],
    thumbnail: asset('./stories/water-drop/thumbnail.webp'),
    loadModule: () => import('./stories/water-drop/index.js'),
  },
  newton: {
    ...storyMetadata.newton,
    thumbnail: asset('./stories/newton/thumbnail.webp'),
    loadModule: () => import('./stories/newton/index.js'),
  },
  'apple-journey': {
    ...storyMetadata['apple-journey'],
    thumbnail: asset('./stories/apple-journey/thumbnail.webp'),
    loadModule: () => import('./stories/apple-journey/index.js'),
  },
  'bees-and-honey': {
    ...storyMetadata['bees-and-honey'],
    thumbnail: asset('./stories/bees-and-honey/thumbnail.webp'),
    loadModule: () => import('./stories/bees-and-honey/index.js'),
  },
  columbus: {
    ...storyMetadata.columbus,
    thumbnail: asset('./stories/columbus/thumbnail.webp'),
    loadModule: () => import('./stories/columbus/index.js'),
  },
  leonardo: {
    ...storyMetadata.leonardo,
    thumbnail: asset('./stories/leonardo/thumbnail.webp'),
    loadModule: () => import('./stories/leonardo/index.js'),
  },
  'wright-brothers': {
    ...storyMetadata['wright-brothers'],
    thumbnail: asset('./stories/wright-brothers/thumbnail.webp'),
    loadModule: () => import('./stories/wright-brothers/index.js'),
  },
  robots: {
    ...storyMetadata.robots,
    thumbnail: asset('./stories/robots/thumbnail.webp'),
    loadModule: () => import('./stories/robots/index.js'),
  },
  electricity: {
    ...storyMetadata.electricity,
    thumbnail: asset('./stories/electricity/thumbnail.webp'),
    loadModule: () => import('./stories/electricity/index.js'),
  },
  edison: {
    ...storyMetadata.edison,
    thumbnail: asset('./stories/edison/thumbnail.webp'),
    loadModule: () => import('./stories/edison/index.js'),
  },
  nusantara: {
    ...storyMetadata.nusantara,
    thumbnail: asset('./stories/nusantara/thumbnail.webp'),
    loadModule: () => import('./stories/nusantara/index.js'),
  },
  armstrong: {
    ...storyMetadata.armstrong,
    thumbnail: asset('./stories/armstrong/thumbnail.webp'),
    loadModule: () => import('./stories/armstrong/index.js'),
  },
  'good-habits': {
    ...storyMetadata['good-habits'],
    thumbnail: asset('./stories/good-habits/thumbnail.webp'),
    loadModule: () => import('./stories/good-habits/index.js'),
  },
  aladdin: {
    ...storyMetadata.aladdin,
    thumbnail: asset('./stories/aladdin/thumbnail.webp'),
    loadModule: () => import('./stories/aladdin/index.js'),
  },
  cinderella: {
    ...storyMetadata.cinderella,
    thumbnail: asset('./stories/cinderella/thumbnail.webp'),
    loadModule: () => import('./stories/cinderella/index.js'),
  },
  'snow-white': {
    ...storyMetadata['snow-white'],
    thumbnail: asset('./stories/snow-white/thumbnail.webp'),
    loadModule: () => import('./stories/snow-white/index.js'),
  },
};

for (const [id, story] of Object.entries(stories)) story.titles = storyTitles[id];

export function startStory(root, preloader, options) {
  return createStoryShell({ root, loadThree: preloader?.loadThree ?? loadThree, stories, preloader, activities: storyActivities, ...options });
}

// Only actual story artwork belongs in the welcome slideshow. The shared
// branding can be a temporary gallery cover, but must never become a slide.
export function getOpeningStoryCovers(catalog = stories) {
  return Object.entries(catalog)
    .filter(([id, story]) => !story.hidden && story.thumbnail === asset(`./stories/${id}/thumbnail.webp`))
    .map(([, story]) => story);
}

function startOpeningSlideshow(screen) {
  const preview = screen?.querySelector('.startup-preview');
  if (!preview) return () => {};
  const image = preview.querySelector('img');
  const covers = getOpeningStoryCovers();
  if (!covers.length) return () => {};
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let next = 0, objectUrl, timer, stopped = false;

  async function showNext() {
    try {
      const cacheNames = (await globalThis.caches?.keys() ?? []).reverse()
        .filter(name => name.startsWith('kids-story-'));
      for (let offset = 0; offset < covers.length; offset++) {
        const index = (next + offset) % covers.length;
        const cover = covers[index];
        let response;
        for (const cacheName of cacheNames) {
          response = await caches.match(cover.thumbnail, { cacheName });
          if (response) break;
        }
        if (!response && cacheNames.length) continue;
        if (!response && screen.querySelector('#startup-enter')?.hidden) continue;
        const blob = response && await response.blob();
        if (stopped) return;
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        objectUrl = blob ? URL.createObjectURL(blob) : undefined;
        image.src = objectUrl ?? cover.thumbnail;
        if (image.animate && !reducedMotion.matches) image.animate([{ opacity: .4 }, { opacity: 1 }], 350);
        preview.hidden = false;
        next = (index + 1) % covers.length;
        if (reducedMotion.matches) return;
        break;
      }
    } catch {
      // Preview availability never blocks the opening screen.
    }
    if (!stopped) timer = setTimeout(showNext, preview.hidden ? 800 : 3200);
  }

  showNext();
  return () => {
    stopped = true;
    clearTimeout(timer);
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  };
}

const root = globalThis.document?.querySelector('#story');
async function openStory() {
  const screen = document.querySelector('#startup-update');
  initLanguage();
  translatePage(document);
  const stopSlideshow = startOpeningSlideshow(screen);
  const offline = registerServiceWorker({ root });
  await offline.ready;
  // Cached readers never wait for the update check or background installation.
  const enter = screen?.querySelector('#startup-enter');
  const preloader = createStoryPreloader({ stories, loadThree,
    canWarm: kind => canWarmModules(kind, { registration: offline.registration }) });
  const linked = new URL(location.href).searchParams.get('story');
  const target = Object.hasOwn(stories, linked) ? linked : recentStory(stories);
  const warmWelcome = () => preloader.warm(target ? [target] : [], { three: true });
  // Warm only when a complete, quiet service worker controls the app.
  // This never delays Start Reading and is skipped if the install is still running.
  warmWelcome();
  document.addEventListener('visibilitychange', warmWelcome);
  navigator.serviceWorker?.addEventListener('controllerchange', warmWelcome);
  /** Resolves to what the reader chooses on the homepage: 'read', 'ar' or 'coloring'. */
  function chooseStart() {
    const buttons = [...screen?.querySelectorAll('[data-start]') ?? []];
    if (!buttons.length) return Promise.resolve('read');
    for (const button of buttons) button.hidden = false;
    // From now on the rotating covers are the picture on the reading card.
    const preview = screen.querySelector('.startup-preview');
    if (preview) enter?.prepend(preview);
    // A device without AR learns it here, not after a story has loaded.
    const arCard = buttons.find(button => button.dataset.start === 'ar');
    checkARSupport().then(supported => {
      if (supported || !arCard) return;
      arCard.setAttribute('aria-disabled', 'true');
      const note = arCard.querySelector('.startup-note');
      if (note) note.hidden = false;
    });
    enter?.focus({ preventScroll: true });
    return new Promise(resolve => {
      const chosen = new AbortController();
      for (const button of buttons) button.addEventListener('click', () => {
        if (button.getAttribute('aria-disabled') === 'true' || !offline.beginReading()) return;
        chosen.abort();
        resolve(button.dataset.start);
      }, { signal: chosen.signal });
    });
  }
  const start = await chooseStart();
  document.removeEventListener('visibilitychange', warmWelcome);
  navigator.serviceWorker?.removeEventListener('controllerchange', warmWelcome);
  preloader.pause();
  stopSlideshow();
  if (screen) screen.hidden = true;
  root.inert = false;
  /** The house on Choose Story: the homepage again, over the story, which waits (inert). */
  async function goHome() {
    root.inert = true;
    translatePage(screen);
    screen.hidden = false;
    const stop = startOpeningSlideshow(screen);
    const next = await chooseStart();
    stop();
    screen.hidden = true;
    root.inert = false;
    shell.enter(next);
  }
  const shell = await startStory(root, preloader, { start, onHome: screen ? goHome : null });
  return shell;
}

if (root) openStory().then(shell => { globalThis.kidsStory = shell; }).catch(error => {
  console.error(error);
  root.dataset.state = 'error';
  const notice = root.querySelector('#notice');
  notice.hidden = false;
  notice.textContent = t('story.failed');
});
