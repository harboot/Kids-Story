import test from 'node:test';
import assert from 'node:assert/strict';
import { createARGuide, guideText, ADJUST_SEARCH_MS, SLOW_SEARCH_MS } from '../core/ar/ar-guide.js';

function fixture() {
  const steps = [], timers = new Map(), delays = [];
  let id = 0;
  const guide = createARGuide({ onStep: step => steps.push(step),
    setTimer(run, ms) { delays.push(ms); timers.set(id, run); return id++; },
    clearTimer: key => timers.delete(key) });
  return { guide, steps, timers, delays, wait() { for (const [key, run] of [...timers]) { timers.delete(key); run(); } } };
}

test('the hint goes from searching to tapping and leaves once the model stands', () => {
  const f = fixture();
  f.guide.sync(null);
  assert.deepEqual(f.steps, []);
  f.guide.sync('scanning');
  f.guide.sync('scanning');
  assert.equal(f.timers.size, 1, 'one timer per search');
  f.guide.sync('ready');
  assert.equal(f.timers.size, 0, 'a found surface stops the slow-search timer');
  f.guide.sync('placed');
  assert.deepEqual(f.steps, ['search', 'tap', null]);
});

test('a long search suggests a better place, until a surface is found; a new search starts over', () => {
  const f = fixture();
  f.guide.sync('scanning');
  f.wait();
  f.guide.sync('scanning');
  assert.equal(f.guide.step, 'adjust');
  assert.equal(f.timers.size, 1);
  f.wait();
  assert.deepEqual(f.delays, [ADJUST_SEARCH_MS, SLOW_SEARCH_MS - ADJUST_SEARCH_MS]);
  assert.equal(f.guide.step, 'slow');
  assert.equal(f.timers.size, 0);
  f.guide.sync('ready');
  f.guide.sync('scanning');
  assert.deepEqual(f.steps, ['search', 'adjust', 'slow', 'tap', 'search']);
  assert.equal(f.timers.size, 1);
});

test('leaving AR or an error hides the hint and stops its timer', () => {
  for (const status of [null, 'error', 'idle']) {
    const f = fixture();
    f.guide.sync('scanning');
    f.guide.sync(status);
    assert.equal(f.timers.size, 0);
    assert.equal(f.guide.step, null);
  }
});

test('the words name the character, and Move has its own', () => {
  assert.match(guideText('search'), /floor.*slowly.*circle/);
  assert.match(guideText('adjust'), /different area/);
  assert.match(guideText('slow'), /brighter.*pattern.*reflections/);
  assert.equal(guideText('tap', { character: 'Rapunzel' }), 'Tap to place Rapunzel.');
  assert.equal(guideText('tap'), 'Tap to place your character.');
  assert.equal(guideText('tap', { character: 'Rapunzel', moving: true }), 'Tap to move here.');
});

test('surface found after the intermediate hint cancels the final hint', () => {
  const f = fixture();
  f.guide.sync('scanning');
  f.wait();
  assert.equal(f.guide.step, 'adjust');
  f.guide.sync('ready');
  f.wait();
  assert.deepEqual(f.steps, ['search', 'adjust', 'tap']);
  assert.equal(f.timers.size, 0);
});
