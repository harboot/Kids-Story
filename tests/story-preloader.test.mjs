import test from 'node:test';
import assert from 'node:assert/strict';
import { canWarmModules, createStoryPreloader, recentStory, rememberStory, visibleStoryIds, LAST_STORY_KEY } from '../core/story-preloader.js';

function fixture({ maxStories = 3, canWarm = () => true, importStory } = {}) {
  const calls = [], jobs = new Set();
  const schedule = callback => { jobs.add(callback); return () => jobs.delete(callback); };
  const stories = Object.fromEntries(['a', 'b', 'c', 'd', 'e'].map(id => [id, {
    loadModule() { calls.push(id); return importStory ? importStory(id) : { default: { load() { throw new Error('preloading must not build scenes'); } } }; },
  }]));
  const loader = createStoryPreloader({ stories, loadThree: () => { calls.push('three'); return {}; }, schedule, canWarm, maxStories });
  async function idle() {
    const job = jobs.values().next().value;
    if (!job) return false;
    jobs.delete(job);
    job();
    await new Promise(resolve => setImmediate(resolve));
    return true;
  }
  return { loader, jobs, calls, stories, idle };
}

test('idle welcome warms the renderer then the linked/recent story, and shares promises with actual opens', async () => {
  const { loader, calls, idle } = fixture();
  loader.warm(['c'], { three: true });
  assert.deepEqual(calls, []);
  await idle();
  assert.deepEqual(calls, ['three']);
  await idle();
  assert.deepEqual(calls, ['three', 'c']);
  assert.equal(loader.loadStory('c'), loader.loadStory('c'));
  await loader.loadStory('c');
  await loader.loadThree();
  assert.deepEqual(calls, ['three', 'c']);
});

test('the gallery replaces pending priority, warms at most three stories, and never limits real selections', async () => {
  const { loader, idle, calls } = fixture();
  loader.warm(['a', 'b']);
  loader.warm(['d', 'c', 'a', 'b']);
  while (await idle()) {}
  assert.deepEqual(calls, ['d', 'c', 'a']);
  loader.warm(['e']);
  assert.equal(await idle(), false);
  await loader.loadStory('e');
  assert.deepEqual(calls, ['d', 'c', 'a', 'e']);
});

test('an in-flight module is shared by a foreground click and pausing cancels the remaining queue', async () => {
  let finish;
  const delayed = new Promise(resolve => { finish = resolve; });
  const { loader, calls, idle, jobs } = fixture({ importStory: () => delayed });
  loader.warm(['a', 'b']);
  await idle();
  assert.deepEqual(calls, ['a']);
  loader.pause();
  const opening = loader.loadStory('a');
  finish({ default: 'story' });
  assert.deepEqual(await opening, { default: 'story' });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(jobs.size, 0);
  assert.deepEqual(calls, ['a']);
  loader.warm(['b']);
  loader.pause();
  assert.equal(await idle(), false);
});

test('a foreground selection is not blocked by another speculative import', async () => {
  let finish;
  const slow = new Promise(resolve => { finish = resolve; });
  const { loader, calls, idle } = fixture({ importStory: id => id === 'a' ? slow : { default: id } });
  loader.warm(['a', 'b']);
  await idle();
  loader.pause();
  assert.deepEqual(await loader.loadStory('c'), { default: 'c' });
  assert.deepEqual(calls, ['a', 'c']);
  finish({});
});

test('a failed speculation is silent and clears its promise for a foreground retry', async () => {
  let attempts = 0;
  const { loader, idle } = fixture({ importStory: () => {
    if (++attempts === 1) throw new Error('network');
    return { default: 'retried' };
  } });
  loader.warm(['a']);
  await idle();
  assert.deepEqual(await loader.loadStory('a'), { default: 'retried' });
  assert.equal(attempts, 2);
});

test('rechecks the idle gate when an update starts or the page is hidden', async () => {
  let allowed = true;
  const { loader, idle, calls } = fixture({ canWarm: () => allowed });
  loader.warm(['a']);
  allowed = false;
  await idle();
  assert.deepEqual(calls, []);
  allowed = true;
  loader.warm(['b']);
  await idle();
  assert.deepEqual(calls, ['b']);
});

test('speculative work is conservative about updates, network and memory', () => {
  const registration = { active: { state: 'activated' } };
  const navigator = { serviceWorker: { controller: {} }, deviceMemory: 4, connection: { effectiveType: '4g' } };
  const document = { hidden: false };
  const check = (kind = 'story') => canWarmModules(kind, { registration, navigator, document });
  assert.ok(check());
  document.hidden = true; assert.equal(check(), false); document.hidden = false;
  registration.installing = {}; assert.equal(check(), false); registration.installing = null;
  registration.waiting = {}; assert.equal(check(), false); registration.waiting = null;
  navigator.connection.saveData = true; assert.equal(check(), false); navigator.connection.saveData = false;
  navigator.connection.effectiveType = 'slow-2g'; assert.equal(check(), false); navigator.connection.effectiveType = '4g';
  navigator.deviceMemory = 2; assert.equal(check(), false); assert.ok(check('three'));
  navigator.serviceWorker.controller = null; assert.equal(check('three'), false);
  assert.equal(canWarmModules('story', { navigator, document }), false);
});

test('last story storage is local, ignores missing/hidden stories and tolerates blocked storage', () => {
  const stories = { a: {}, b: { hidden: true } };
  const store = new Map(), storage = { getItem: key => store.get(key), setItem: (key, value) => store.set(key, value) };
  rememberStory('a', storage);
  assert.equal(store.get(LAST_STORY_KEY), 'a');
  assert.equal(recentStory(stories, storage), 'a');
  rememberStory('b', storage); assert.equal(recentStory(stories, storage), null);
  rememberStory('constructor', storage); assert.equal(recentStory(stories, storage), null);
  const blocked = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  assert.equal(recentStory(stories, blocked), null);
  assert.doesNotThrow(() => rememberStory('a', blocked));
});

test('visible candidates exclude cards scrolled out of view', () => {
  const card = (id, top, bottom) => ({ dataset: { story: id }, getBoundingClientRect: () => ({ top, bottom, left: 0, right: 100, width: 100, height: bottom - top }) });
  const list = { getBoundingClientRect: () => ({ top: 20, bottom: 120, left: 0, right: 200 }),
    querySelectorAll: () => [card('a', -100, 20), card('b', 10, 70), card('c', 70, 130), card('d', 120, 180)] };
  assert.deepEqual(visibleStoryIds(list), ['b', 'c']);
});
