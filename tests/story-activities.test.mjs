import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { stories } from '../story.js';
import { storyActivities, storyCounts } from '../stories/activities.js';
import { miniGames } from '../minigames/catalog.js';
import en from '../core/lang/en.js';
import id from '../core/lang/id.js';
import { watchSeriesScenes } from '../core/story-watch.js';
import { createStoryGallery } from '../core/story-picker.js';

test('the AR, coloring and puzzle lists name exactly the stories that offer them, at the first scene that does', async () => {
  const ar = {}, coloring = {}, puzzle = {}, counts = { ar: {}, coloring: {}, puzzle: {} };
  for (const [id, story] of Object.entries(stories)) {
    if (story.hidden) continue;
    const { arModels = {}, coloring: pages = {}, puzzle: puzzles = {} } = (await story.loadModule()).default;
    const first = models => story.scenes.find(scene => typeof models[scene.id] === 'function')?.id;
    if (first(arModels)) ar[id] = first(arModels);
    if (first(pages)) coloring[id] = first(pages);
    if (first(puzzles)) puzzle[id] = first(puzzles);
    for (const [kind, models] of [['ar', arModels], ['coloring', pages], ['puzzle', puzzles]]) {
      const count = story.scenes.filter(scene => typeof models[scene.id] === 'function').length;
      if (count > 1) counts[kind][id] = count;
    }
  }
  assert.deepEqual({ ar: { ...storyCounts.ar }, coloring: { ...storyCounts.coloring }, puzzle: { ...storyCounts.puzzle } }, counts);
  assert.deepEqual({ ...storyActivities.ar }, ar);
  assert.deepEqual({ ...storyActivities.coloring }, coloring);
  assert.deepEqual({ ...storyActivities.puzzle }, puzzle);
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
  // The arrows go round the categories that have a story to color, and no other.
  const seen = [];
  do { next.listeners.click(); seen.push(label.dataset.category); } while (label.dataset.category !== 'all' && seen.length < 9);
  const offered = new Set(Object.keys(storyActivities.coloring).map(id => stories[id].category));
  assert.equal(seen.length, offered.size + 1);
  previous.listeners.click();
  assert.equal(label.dataset.category, seen.at(-2));
  purpose = 'read';
  do next.listeners.click(); while (shown().some(id => id in storyActivities.coloring)); // a category without coloring
  purpose = 'coloring';
  gallery.render();
  assert.equal(label.dataset.category, 'all', 'never opens on an empty category');
  assert.equal(shown().length, Object.keys(storyActivities.coloring).length);
  purpose = 'puzzle';
  gallery.render();
  assert.deepEqual(shown(), Object.keys(storyActivities.puzzle).sort());
  next.listeners.click();
  assert.equal(label.dataset.category, 'fairy-tales');
  next.listeners.click();
  assert.equal(label.dataset.category, 'all');
});

test('the Mini Games list shows the games, also after a story category was chosen', () => {
  const make = () => ({ children: [], dataset: {}, listeners: {}, append(...nodes) { this.children.push(...nodes); }, replaceChildren(...nodes) { this.children = nodes; },
    setAttribute() {}, addEventListener(type, run) { this.listeners[type] = run; } });
  const list = Object.assign(make(), { ownerDocument: { createElement: make } }), next = make(), chosen = [];
  let purpose = 'read';
  const gallery = createStoryGallery({ list, previous: make(), next, label: make(), stories, games: miniGames, current: () => null, select: id => chosen.push(id), purpose: () => purpose });
  next.listeners.click();
  purpose = 'games';
  gallery.render();
  assert.deepEqual(list.children.map(card => card.dataset.story), Object.keys(miniGames));
  list.children[0].listeners.click();
  assert.deepEqual(chosen, ['faucet']);
  for (const [game, { title, titles, thumbnail, page }] of Object.entries(miniGames)) {
    assert.deepEqual([title, titles.id], [en[`${game}.title`], id[`${game}.title`]]);
    for (const file of [thumbnail, page + 'index.html']) assert.ok(existsSync(new URL('../' + file, import.meta.url)), file);
  }
  const shell = readFileSync(new URL('../core/story-shell.js', import.meta.url), 'utf8');
  assert.match(shell, /if \(purpose === 'games'\) \{ location\.assign\(new URL\(games\[id\]\.page, location\.href\)\); return; \}/);
});

test('the homepage has its ways in, stories first and largest, and Choose Story the way back', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const home = html.slice(html.indexOf('id="startup-update"'), html.indexOf('<main'));
  assert.deepEqual([...home.matchAll(/data-start="(\w+)"/g)].map(match => match[1]), ['read', 'watch', 'puzzle', 'ar', 'coloring', 'games']);
  assert.match(html.slice(html.indexOf('<dialog id="story-picker"'), html.indexOf('</dialog>')), /id="go-home"/);
  assert.equal([...home.matchAll(/class="startup-art(?: [^"]*)?"/g)].length, 6, 'every card has its picture');
  const art = [...home.matchAll(/class="startup-art" src="\.\/([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(art).size, 6, 'each homepage activity has its own artwork');
  for (const file of art) assert.ok(existsSync(new URL('../' + file, import.meta.url)), file);
  assert.ok(art.includes('assets/homepage/watch.webp'));
  assert.equal([...home.matchAll(/class="startup-label"/g)].length, 6);
  assert.doesNotMatch(home, /startup-label-icon|startup-watch-art/);
  const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
  assert.match(css, /\.startup-label\s*\{[^}]*position:\s*absolute/);

  assert.match(home, /id="language"[\s\S]*id="fullscreen"/);
  assert.doesNotMatch(html.slice(html.indexOf('<dialog id="story-picker"')), /id="(language|fullscreen)"/);
  assert.match(home, /data-i18n="home.arUnsupported" hidden/);
});


test('direct activities keep the story covered until the activity is ready, including an expired AR tap', async () => {
  const shell = readFileSync(new URL('../core/story-shell.js', import.meta.url), 'utf8');
  const code = shell.slice(shell.indexOf('  function showActivityCover('), shell.indexOf('  const gallery = createStoryGallery('));
  const element = () => ({ hidden: true, focus() {}, addEventListener(_type, handler) { this.click = handler; } });
  const events = [];
  let painted;
  const context = {
    activityEntry: null, activityCover: element(), activityMessage: element(),
    activityContinueAR: element(), activityBack: element(),
    root: { dataset: { state: 'choosing' }, inert: false }, picker: { open: true },
    audio: { unlock() {} }, leaveSeries() {}, stories, activities: storyActivities, purpose: 'puzzle', openedFor: 'read',
    arSupported: true, navigator: { userActivation: { isActive: false } },
    t: key => key, syncPlayback() {},
    async openStory(_id, scene) {
      assert.equal(context.activityCover.hidden, false, 'cover precedes closing the gallery');
      assert.equal(scene, 'full-story');
      context.picker.open = false;
      context.root.dataset.state = 'playing';
      events.push('story-ready');
      return true;
    },
    async openStoryPuzzle() { assert.equal(context.activityCover.hidden, false); events.push('puzzle-open'); return true; },
    afterPaint() { return new Promise(resolve => { painted = resolve; }); },
    async openColoring() { assert.equal(context.activityCover.hidden, false); events.push('coloring-open'); return true; },
    async openAR() { assert.equal(context.activityCover.hidden, false); events.push('ar-open'); return true; },
    openPicker() { assert.equal(context.activityCover.hidden, false); context.picker.open = true; },
  };
  runInNewContext(code, context);
  const choose = () => runInNewContext("choose('little-mermaid')", context);
  const pending = choose();
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(events, ['story-ready', 'puzzle-open']);
  assert.equal(context.root.dataset.activityOpening, 'puzzle', 'do not reveal the old shared canvas');
  assert.equal(context.activityCover.hidden, false);
  painted(); await pending;
  assert.equal(context.activityCover.hidden, true);
  assert.equal(context.root.dataset.activityOpening, undefined);

  context.purpose = 'coloring'; context.picker.open = true;
  await choose();
  assert.equal(events.at(-1), 'coloring-open');
  assert.equal(context.activityCover.hidden, true);

  context.purpose = 'ar'; context.picker.open = true;
  await choose();
  assert.equal(events.includes('ar-open'), false, 'require a new gesture when activation expired');
  assert.equal(context.activityCover.hidden, false);
  assert.equal(context.activityContinueAR.hidden, false);
  context.navigator.userActivation.isActive = true;
  await runInNewContext('launchActivity(activityEntry)', context);
  assert.equal(events.at(-1), 'ar-open');
  assert.equal(context.activityCover.hidden, true);

  context.purpose = 'ar'; context.picker.open = true;
  context.navigator.userActivation.isActive = false;
  await choose();
  context.activityBack.click();
  assert.equal(context.picker.open, true);
  assert.equal(context.activityCover.hidden, true, 'Back reveals the gallery, not the story');
});

test('Watch Stories offers exactly the completed captioned films, not the reading pages', () => {
  const eligible = Object.entries(stories).filter(([, story]) => !story.hidden && watchSeriesScenes(story).length).map(([id]) => id);
  assert.deepEqual(Object.keys(storyActivities.watch).sort(), eligible.sort());
  for (const id of eligible) {
    const chapters = watchSeriesScenes(stories[id]);
    assert.equal(chapters.length, 10, id);
    assert.ok(!chapters.includes('full-story'), id);
  }
  for (const id of ['abc-land', 'when-i-grow-up', 'robots']) assert.ok(!storyActivities.watch[id]);
});

test('Watch Stories jumps and restarts from zero, advances only through movie chapters, and stops at the last', () => {
  const shell = readFileSync(new URL('../core/story-shell.js', import.meta.url), 'utf8');
  const controller = shell.slice(shell.indexOf('  let watching = null, series = null;'), shell.indexOf('  // Only a newly mounted Watch scene'));
  const updater = shell.slice(shell.indexOf('  function updateWatch(dt)'), shell.indexOf('  let arSupported'));
  const make = () => ({ children: [], dataset: {}, attributes: {}, hidden: false, disabled: false,
    replaceChildren(...nodes) { this.children = nodes; }, setAttribute(key, value) { this.attributes[key] = value; },
    removeAttribute(key) { delete this.attributes[key]; }, addEventListener(type, fn) { this[type] = fn; } });
  const root = make(); root.dataset.state = 'playing';
  const steps = [], scene = id => ({ id, watch: { duration: 70, shots: [], update() {} } });
  const story = { scenes: ['a', 'b', 'c'].map(id => ({ id, narration: ['text'] })).concat({ id: 'full-story', kind: 'reading' }) };
  let pending, timer = null;
  const fade = { active: false, start(fn) { this.active = true; pending = fn; }, cancel() { this.active = false; pending = null; } };
  const context = {
    root, picker: { open: false }, setTimeout(fn, delay) { assert.equal(delay, 5000); timer = fn; return 1; },
    clearTimeout() { timer = null; },
    stories: { demo: story }, story, active: scene('a'), fade, watchSeriesScenes, fadeBack: 0,
    seriesToggle: make(), seriesNumbers: make(), seriesBack: make(), seriesControls: make(),
    audio: { unlock() {} }, document: { createElement: make }, t: key => key,
    watchCaption: { textContent: '' }, watchNarration: { sync() {} }, CUT: .45,
    captionAt: () => '', cutShade: () => 0, shadeWatch() {}, poseCamera() {},
    syncPlayback() {}, playIntro() { steps.push('reset'); }, labelWatch() {}, fail() { assert.fail('unexpected scene failure'); },
    openPicker() { run('pauseSeries()'); },
    manager: { select(index, reason) { assert.equal(reason, 'watch-series'); context.active = scene(story.scenes[index].id); steps.push('mount:' + context.active.id); run('startWatching()'); return true; } },
  };
  const run = code => runInNewContext(code, context);
  run(controller + updater + `
    function stopWatching(replay) { if (!watching) return; watching = null; steps.push('stop'); if (replay) playIntro(); }
    function startWatching() { watching = { clock: 0, captions: [] }; steps.push('play:' + active.id); }
  `.replaceAll('steps', 'events'));
  context.events = steps;
  run("openSeries('demo'); playSeries(); updateWatch(25)");
  assert.equal(run('watching.clock'), 25);
  assert.equal(typeof timer, 'function');
  timer();
  assert.ok('data-watch-series-controls-hidden' in root.attributes);
  assert.equal(run('watching.clock'), 25, 'hiding controls never pauses the movie');
  run('showSeriesControls()');
  assert.ok(!('data-watch-series-controls-hidden' in root.attributes));
  assert.equal(run('watching.clock'), 25, 'revealing controls never restarts the movie');
  context.seriesToggle.click();
  assert.equal(timer, null, 'paused controls never auto-hide');
  assert.ok(!('data-watch-series-controls-hidden' in root.attributes));
  assert.equal(run('watching'), null);
  assert.equal(context.seriesToggle.dataset.playing, 'false');
  context.seriesToggle.click();
  assert.equal(run('watching.clock'), 0);
  const beforeAuto = timer;
  run('updateWatch(70)');
  assert.equal(timer, beforeAuto, 'automatic chapters do not reveal or re-arm controls');
  assert.equal(context.active.id, 'a');
  assert.equal(fade.active, true);
  assert.equal(context.seriesToggle.disabled, true);
  pending(); fade.active = false; run('labelSeries()');
  assert.equal(context.active.id, 'b');
  assert.equal(run('watching.clock'), 0);
  context.seriesNumbers.children[2].click();
  pending(); fade.active = false; run('labelSeries()');
  assert.equal(context.active.id, 'c');
  assert.equal(context.seriesNumbers.children[2].attributes['aria-current'], 'step');
  run('updateWatch(70)');
  assert.equal(run('series.playing'), false);
  assert.equal(run('watching'), null);
  assert.deepEqual(steps.filter(x => x.startsWith('mount:')), ['mount:b','mount:c']);
  context.seriesToggle.click();
  assert.equal(run('watching.clock'), 0);
  assert.equal(context.active.id, 'c');
  context.seriesBack.click();
  assert.equal(run('series.playing'), false);
  run('leaveSeries()');
  assert.equal(run('series'), null);
  assert.equal(context.seriesControls.hidden, true);
  assert.equal(timer, null);
  assert.ok(!('data-watch-series-controls-hidden' in root.attributes));
});
