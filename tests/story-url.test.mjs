import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

test('the scene-change callback shares the active story and scene without adding history entries', () => {
  const shell = readFileSync(new URL('../core/story-shell.js', import.meta.url), 'utf8');
  const start = shell.indexOf('    onChange(scene, index, count, reason)');
  const end = shell.indexOf('    onError(error)', start);
  const [, callback] = shell.slice(start, end).match(/onChange\(scene, index, count, reason\) \{([\s\S]*)\},/);
  const noop = () => {};
  let readingMode = false, renderCount = 0, filmStarts = 0;
  const arSceneChanges = [];
  const context = {
    URL, location: { href: 'https://story.harboot.com/?fps=1#view' },
    active: null, firstRenderedScene: null, debugFPS: false, document: { hidden: false }, pageSuspended: false, ar: { busy: false }, display: { lost: false }, drone: null, storyId: 'prambanan', index: 0, count: 4, scene: null, reason: null, series: null,
    refreshARButton() { arSceneChanges.push(context.active?.id ?? null); },
    taps: { setScene: noop }, badge: { hide: noop }, applyFraming: noop, view: { sceneChanged: noop, prepareScene: noop },
    audio: { setScore: noop }, focus: { stop: noop }, moment: { stop: noop },
    root: { toggleAttribute(_name, value) { readingMode = value; } },
    readingPanel: { hidden: true, focus: noop, scrollTop: 100 }, readingContent: { replaceChildren: noop },
    showWords() { if (context.active?.reading) renderCount++; }, syncPlayback: noop,
    cancelWatchHint: noop, watchHintPending: false, reducedMotion: () => false,
    stopWatching: noop, labelWatch: noop, labelSeries: noop, startWatching() { filmStarts++; }, shadeWatch: noop, fadeBack: 0,
    intro: { setIntro: noop, stop: noop }, playIntro: noop, cardTitle: {}, description: { setScene: noop }, nav: {}, counter: {},
  };
  const updates = [];
  const state = { existing: true };
  context.history = {
    state,
    replaceState(nextState, _title, url) {
      assert.equal(nextState, state);
      updates.push(url.href);
      context.location.href = url.href;
    },
  };
  const changeScene = (id, reading, watch) => {
    context.scene = id ? { id, config: {}, reading, watch } : null;
    runInNewContext(`(() => {${callback}})()`, context);
  };

  changeScene(null);
  assert.equal(updates.length, 0);
  changeScene('thousand-temples', false, true);
  assert.equal(context.watchHintPending, true, 'new Watch scene queues the hint');
  changeScene('false-dawn');
  assert.equal(context.watchHintPending, false, 'ordinary scene never queues the hint');
  changeScene('false-dawn');
  context.storyId = 'malin-kundang';
  changeScene('farewell');
  context.storyId = 'danau-toba';
  changeScene('full-story', { title: 'The Legend of Lake Toba' });
  assert.equal(readingMode, true);
  assert.equal(context.readingPanel.hidden, false);
  assert.equal(context.readingPanel.scrollTop, 0);
  assert.equal(renderCount, 1);
  context.reducedMotion = () => true;
  changeScene('lake', false, true);
  assert.equal(context.watchHintPending, false, 'reduced motion skips the hint');
  assert.equal(readingMode, false);
  assert.equal(context.readingPanel.hidden, true);
  assert.deepEqual(arSceneChanges, [null, 'thousand-temples', 'false-dawn', 'false-dawn', 'farewell', 'full-story', 'lake']);
  assert.deepEqual(updates, [
    'https://story.harboot.com/?fps=1&story=prambanan&scene=thousand-temples#view',
    'https://story.harboot.com/?fps=1&story=prambanan&scene=false-dawn#view',
    'https://story.harboot.com/?fps=1&story=malin-kundang&scene=farewell#view',
    'https://story.harboot.com/?fps=1&story=danau-toba&scene=full-story#view',
    'https://story.harboot.com/?fps=1&story=danau-toba&scene=lake#view',
  ]);
  context.reducedMotion = () => false;
  context.series = { playing: true };
  context.reason = 'watch-series';
  changeScene('next-film', false, true);
  assert.equal(context.watchHintPending, false, 'whole-story navigation does not queue a Read hint');
  assert.equal(filmStarts, 1, 'the next film starts from its own beginning');
  assert.equal(updates.at(-1), 'https://story.harboot.com/?fps=1&story=danau-toba&scene=next-film#view');
});
