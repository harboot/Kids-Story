// Warm ES modules only (never call a story's load() or build a scene here).
export const LAST_STORY_KEY = 'kids-story-last-opened';
export const MAX_SPECULATIVE_STORIES = 3;

export function recentStory(stories, storage) {
  try {
    const id = (storage ?? globalThis.localStorage)?.getItem(LAST_STORY_KEY);
    return Object.hasOwn(stories, id) && !stories[id].hidden ? id : null;
  } catch { return null; }
}

export function rememberStory(id, storage) {
  try { (storage ?? globalThis.localStorage)?.setItem(LAST_STORY_KEY, id); } catch { /* private storage */ }
}

// No speculative network requests on an incomplete install, slow connection,
// data-saver mode or a hidden tab. Low-memory devices only warm the renderer.
export function canWarmModules(kind, { registration, navigator = globalThis.navigator,
  document = globalThis.document } = {}) {
  if (document?.hidden || !registration?.active || registration.active.state !== 'activated' ||
    !navigator?.serviceWorker?.controller || registration.installing || registration.waiting) return false;
  const connection = navigator.connection;
  if (connection?.saveData || /^(slow-)?2g$/.test(connection?.effectiveType ?? '')) return false;
  return kind !== 'story' || !(navigator.deviceMemory > 0 && navigator.deviceMemory <= 2);
}

export function scheduleIdle(callback) {
  if (typeof globalThis.requestIdleCallback === 'function' && typeof globalThis.cancelIdleCallback === 'function') {
    const id = globalThis.requestIdleCallback(callback);
    return () => globalThis.cancelIdleCallback(id);
  }
  const id = setTimeout(callback, 250);
  return () => clearTimeout(id);
}

// The same promise is used by preloading and by a reader's actual selection.
// Imported modules are naturally retained by the browser for the entire page;
// only speculative imports are budgeted. Foreground loads never wait for a queue.
export function createStoryPreloader({ stories, loadThree, canWarm = () => false,
  schedule = scheduleIdle, maxStories = MAX_SPECULATIVE_STORIES }) {
  const loaded = new Map(), speculative = new Set(), renderer = Symbol('three');
  let wanted = [], warmRenderer = false, cancel = null, running = false;
  function load(key, importer) {
    if (loaded.has(key)) return loaded.get(key);
    const promise = Promise.resolve().then(importer);
    loaded.set(key, promise);
    promise.catch(() => { if (loaded.get(key) === promise) loaded.delete(key); });
    return promise;
  }
  const loadEngine = () => load(renderer, loadThree);
  const loadStory = id => Object.hasOwn(stories, id)
    ? load(id, () => stories[id].loadModule()) : Promise.reject(new Error('Unknown story: ' + id));
  function next() {
    if (warmRenderer && !loaded.has(renderer) && canWarm('three')) return renderer;
    if (speculative.size >= maxStories || !canWarm('story')) return null;
    return wanted.find(id => Object.hasOwn(stories, id) && !loaded.has(id) && !speculative.has(id)) ?? null;
  }
  function queue() {
    if (running || cancel || next() === null) return;
    cancel = schedule(() => {
      cancel = null;
      const key = next(); // recheck visibility, connection and update state at execution
      if (key === null) return;
      running = true;
      if (key === renderer) warmRenderer = false; // do not retry speculation endlessly on failure
      else speculative.add(key);
      (key === renderer ? loadEngine() : loadStory(key))
        .catch(() => {}) // preloading failure never shows a reader an error
        .finally(() => { running = false; queue(); });
    });
  }
  function pause() {
    cancel?.(); cancel = null;
    wanted = []; warmRenderer = false;
    // A dynamic import already started cannot be cancelled. Its promise stays reusable.
  }
  function warm(ids = [], { three = false } = {}) {
    cancel?.(); cancel = null;
    wanted = [...new Set(ids)].filter(id => Object.hasOwn(stories, id));
    warmRenderer = three;
    queue();
  }
  return { warm, pause, loadStory, loadThree: loadEngine };
}

// Use cards actually visible within the scrollable library, not the entire category.
export function visibleStoryIds(list) {
  const bounds = list.getBoundingClientRect();
  return [...list.querySelectorAll('[data-story]')].filter(card => {
    const box = card.getBoundingClientRect();
    return box.width > 0 && box.height > 0 && box.bottom > bounds.top && box.top < bounds.bottom &&
      box.right > bounds.left && box.left < bounds.right;
  }).map(card => card.dataset.story);
}
