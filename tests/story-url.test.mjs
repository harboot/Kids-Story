import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

test('the scene-change callback shares the active story and scene without adding history entries', () => {
  const shell = readFileSync(new URL('../core/story-shell.js', import.meta.url), 'utf8');
  const start = shell.indexOf('    onChange(scene, index, count)');
  const end = shell.indexOf('    onError(error)', start);
  const [, callback] = shell.slice(start, end).match(/onChange\(scene, index, count\) \{([\s\S]*)\},/);
  const noop = () => {};
  const context = {
    URL, location: { href: 'https://story.harboot.com/?fps=1#view' },
    active: null, drone: null, storyId: 'prambanan', index: 0, count: 4, scene: null,
    taps: { setScene: noop }, applyFraming: noop, view: { sceneChanged: noop },
    audio: { setScore: noop }, focus: { stop: noop }, moment: { stop: noop },
    intro: { setIntro: noop }, playIntro: noop, cardTitle: {}, cardText: {}, nav: {}, counter: {},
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
  const changeScene = id => {
    context.scene = id ? { id, config: {} } : null;
    runInNewContext(`(() => {${callback}})()`, context);
  };

  changeScene(null);
  assert.equal(updates.length, 0);
  changeScene('thousand-temples');
  changeScene('false-dawn');
  changeScene('false-dawn');
  context.storyId = 'malin-kundang';
  changeScene('farewell');
  assert.deepEqual(updates, [
    'https://story.harboot.com/?fps=1&story=prambanan&scene=thousand-temples#view',
    'https://story.harboot.com/?fps=1&story=prambanan&scene=false-dawn#view',
    'https://story.harboot.com/?fps=1&story=malin-kundang&scene=farewell#view',
  ]);
});
