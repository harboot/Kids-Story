import test from 'node:test';
import assert from 'node:assert/strict';
import { createAudio } from '../core/audio.js';
import { createNarration, isNarrationOn, sentences } from '../core/narration.js';

function withSpeech(voices, run) {
  const before = [globalThis.speechSynthesis, globalThis.SpeechSynthesisUtterance];
  const speech = { queue: [], cancels: 0, getVoices: () => voices, speak(words) { this.queue.push(words); }, cancel() { this.cancels++; } };
  globalThis.speechSynthesis = speech;
  globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  try { return run(speech); }
  finally { [globalThis.speechSynthesis, globalThis.SpeechSynthesisUtterance] = before; }
}

test('narration is on only with ?voice=1', () => {
  assert.equal(isNarrationOn('?story=thor&voice=1'), true);
  assert.equal(isNarrationOn('?story=thor'), false);
});

test('a text is read sentence by sentence, and a quote keeps its speaker', () => {
  assert.deepEqual(sentences("She found a box. 'Who made these?' she wondered. 'Me!' Then she left."),
    ['She found a box.', "'Who made these?' she wondered.", "'Me!'", 'Then she left.']);
});

test('narration waits for playing and for late voices, then reads the text once', () => {
  const voices = [];
  withSpeech(voices, speech => {
    const audio = createAudio(), narration = createNarration(audio);
    narration.start('One day. Two days.');
    narration.update(.1);
    audio.setPlaying(true);
    narration.update(.1);
    assert.equal(speech.queue.length, 0);
    voices.push({ lang: 'id-ID' }, { lang: 'en_GB' });
    narration.update(.1);
    narration.update(.1);
    assert.deepEqual(speech.queue.map(words => [words.text, words.lang]), [['One day.', 'en_GB'], ['Two days.', 'en_GB']]);
  });
});

test('without an English voice narration gives up instead of starting late', () => {
  const voices = [];
  withSpeech(voices, speech => {
    const audio = createAudio(), narration = createNarration(audio);
    audio.setPlaying(true);
    narration.start('Hello.');
    for (let i = 0; i < 50; i++) narration.update(.1);
    assert.equal(narration.waiting, false);
    voices.push({ lang: 'en-US' });
    narration.update(.1);
    assert.equal(speech.queue.length, 0);
  });
});

test('leaving the scene or hiding the page stops the voice; a finished voice is not cancelled', () => {
  withSpeech([{ lang: 'en-US' }], speech => {
    const audio = createAudio(), narration = createNarration(audio);
    audio.setPlaying(true);
    const read = () => { narration.start('Hello there. Bye.'); narration.update(.1); };
    read();
    narration.stop();
    assert.equal(speech.cancels, 1);
    read();
    speech.queue.at(-1).onend();
    narration.stop();
    assert.equal(speech.cancels, 1);
    read();
    audio.setPlaying(false);
    assert.ok(speech.cancels > 1);
  });
});

test('the music is turned down while the voice reads, and comes back even if the voice never reports its end', () => {
  const ducks = [], audio = { narrate: () => { ducks.push('read'); return true; }, stopNarration: () => ducks.push('stop') };
  const narration = createNarration(audio);
  narration.start('Three short words.');
  narration.update(.1);
  assert.equal(ducks.at(-1), 'read');
  for (let i = 0; i < 100; i++) narration.update(.1);
  assert.equal(ducks.at(-1), 'stop');
});

test('narration is silent when it is not enabled', () => {
  withSpeech([{ lang: 'en-US' }], speech => {
    const audio = createAudio(), narration = createNarration(audio, { enabled: false });
    audio.setPlaying(true);
    narration.start('Hello.');
    narration.update(.1);
    assert.equal(speech.queue.length, 0);
  });
});
