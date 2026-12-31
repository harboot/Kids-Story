import test from 'node:test';
import assert from 'node:assert/strict';
import { createAudio } from '../core/audio.js';

const cue = [[60, { duration: 1, level: .05 }]];
function harness(t) {
  const before = Object.fromEntries(['AudioContext', 'speechSynthesis', 'SpeechSynthesisUtterance', 'localStorage'].map(key => [key, globalThis[key]]));
  t.after(() => { for (const [key, value] of Object.entries(before)) {
    if (value === undefined) delete globalThis[key]; else globalThis[key] = value;
  } });
  const voices = [], spoken = [], stored = new Map(), events = new Map();
  const param = () => ({ value: 0, setTargetAtTime() {}, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
  class Node {
    gain = param(); frequency = param();
    connect(next) { return next; }
    disconnect() { this.disconnected = true; }
    start() {}
    stop(at) { this.stoppedAt = at; }
  }
  let context, blocked = true;
  globalThis.AudioContext = class {
    state = 'suspended'; currentTime = 0; destination = {};
    constructor() { context = this; }
    addEventListener() {}
    resume() { if (blocked) return Promise.reject(new Error('autoplay blocked')); this.state = 'running'; return Promise.resolve(); }
    createGain() { return new Node(); }
    createOscillator() { const node = new Node(); voices.push(node); return node; }
  };
  globalThis.speechSynthesis = {
    getVoices: () => [{lang: 'en-US', localService: true}],
    cancel() {}, speak: words => spoken.push(words),
  };
  globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  globalThis.localStorage = { getItem: key => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value) };
  const button = { setAttribute() {}, addEventListener: (name, fn) => events.set(name, fn) };
  const audio = createAudio(button);
  return { audio, voices, spoken, stored, button, click: () => events.get('click')(), allow: () => { blocked = false; }, get context() { return context; } };
}

test('unlock retries after autoplay rejection; hidden story and inactive AR cannot emit cues', async t => {
  const h = harness(t), { audio } = h;
  audio.setPlaying(true);
  audio.unlock();
  await Promise.resolve();
  assert.equal(audio.playCue(cue), false);
  assert.equal(h.button.hidden, false);
  h.allow(); audio.unlock(); await Promise.resolve();
  assert.equal(audio.playCue(cue), true);
  audio.setPlaying(false);
  assert.equal(h.voices[0].stoppedAt, 0);
  assert.equal(h.voices[0].disconnected, true);
  assert.equal(audio.playCue(cue), false);
  audio.setARActive(true);
  assert.equal(audio.playCue(cue), true);
  assert.equal(audio.createAmbientChannel().play(cue), false);
  assert.equal(audio.speak('A'), false);
  audio.setARActive(false);
  assert.equal(h.voices[1].stoppedAt, 0);
  assert.equal(audio.playCue(cue), false);
});

test('scene changes with the same score and replay cancel old cues and delayed speech', async t => {
  const h = harness(t), { audio } = h;
  h.allow(); audio.unlock(); audio.setPlaying(true);
  audio.setScore(null);
  const transitions = [
    () => audio.setScore(null),
    () => audio.resetTransient(),
    () => { audio.setPlaying(false); audio.setPlaying(true); },
    () => { h.click(); h.click(); },
  ];
  for (const transition of transitions) {
    assert.equal(audio.playCue(cue), true);
    assert.equal(audio.speak('old scene', { delay: .03 }), true);
    transition();
    assert.equal(h.voices.at(-1).disconnected, true);
  }
  await new Promise(resolve => setTimeout(resolve, 60));
  assert.equal(h.spoken.length, 0);
  assert.equal(audio.speak('new scene'), true);
  assert.equal(h.spoken.at(-1).text, 'new scene');
  h.click();
  assert.equal(h.stored.get('kids-story-muted'), '1');
  assert.equal(audio.playCue(cue), false);
  assert.equal(audio.speak('muted'), false);
});

test('cue voices are bounded globally and released slots can play again', t => {
  const h = harness(t), { audio } = h;
  h.allow(); audio.unlock(); audio.setPlaying(true);
  for (let i = 0; i < 96; i++) assert.equal(audio.playCue(cue), true);
  assert.equal(audio.playCue(cue), false);
  assert.equal(h.voices.length, 96);
  h.voices[0].onended();
  assert.equal(audio.playCue(cue), true);
  audio.resetTransient();
  assert.equal(audio.playCue(cue), true);
});

test('speech respects zero and low volume', t => {
  const { audio, spoken } = harness(t);
  audio.setPlaying(true);
  audio.setVolume(0);
  assert.equal(audio.speak('silent'), false);
  audio.setVolume(5);
  assert.equal(audio.speak('quiet'), true);
  assert.equal(spoken[0].volume, .05);
});
