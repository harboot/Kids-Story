import assert from 'node:assert/strict';
import { test } from 'node:test';
import { INSTRUMENTS, createNoise } from '../core/instruments.js';
import { isBandScore, renderScore, renderScoreAside, scoreNotes, scoreSeconds, SCORE_RATE } from '../core/score.js';
import { createAudio } from '../core/audio.js';

const score = {
  beat: .25, beatsPerBar: 3, sections: [
    { chords: [[48, 52, 55], [43, 47, 50]], tunes: { song: [[[0, 72, 2]], [[0, 71, 3]]] }, parts: [
      { instrument: 'flute', tune: 'song', transpose: 12 },
      { instrument: 'harp', pattern: [[0, 0, 1], [1, 3, 1, .5]], pan: .5 },
      { instrument: 'drum', hits: [[0, 43]], every: 2 },
    ] },
  ],
};

test('every instrument plays a clean note that starts and ends in silence', () => {
  for (const [name, voice] of Object.entries(INSTRUMENTS)) for (const pitch of [41, 72, 96]) {
    const samples = voice(pitch, .5, SCORE_RATE, createNoise(3));
    const peak = samples.reduce((most, value) => Math.max(most, Math.abs(value)), 0);
    assert.ok(samples.every(Number.isFinite) && peak > .05 && peak < 4, `${name} ${pitch} peak ${peak}`);
    assert.ok(Math.abs(samples[0]) < .02 && Math.abs(samples.at(-1)) < .02, `${name} ${pitch} has no click`);
  }
});

test('a score becomes notes: tunes, chord figures and fixed hits', () => {
  assert.equal(scoreSeconds(score), 1.5);
  const notes = scoreNotes(score), of = name => notes.filter(note => note.instrument === name);
  assert.deepEqual(of('flute').map(note => [note.at, note.pitch, note.seconds]), [[0, 84, .5], [.75, 83, .75]]);
  assert.deepEqual(of('harp').map(note => note.pitch), [48, 60, 43, 55], 'voice 3 is the lowest pitch an octave up');
  assert.equal(of('drum').length, 1, 'only every second bar');
  assert.throws(() => scoreNotes({ ...score, sections: [{ chords: [[60]], parts: [{ instrument: 'kazoo', hits: [] }] }] }), /kazoo/);
});

test('the rendered loop is stereo, gentle, repeatable and has no seam', async () => {
  const { left, right } = renderScore(score);
  assert.equal(left.length, 1.5 * SCORE_RATE);
  assert.notDeepEqual(left, right);
  const rms = Math.sqrt([...left, ...right].reduce((sum, value) => sum + value ** 2, 0) / (2 * left.length));
  assert.ok(Math.abs(rms - .022) < .002, `average level ${rms}`);
  assert.ok(left.every(value => Math.abs(value) <= .5));
  let step = 0;
  for (let i = 1; i < left.length; i++) step = Math.max(step, Math.abs(left[i] - left[i - 1]));
  assert.ok(Math.abs(left[0] - left.at(-1)) <= step, 'the end runs on into the start');
  assert.deepEqual(await renderScoreAside(score), { left, right }, 'without a worker the page renders the same');
});

test('the audio plays a band score as a looping stereo buffer, without an offline context', async t => {
  const started = [];
  const param = () => ({ value: 0, setTargetAtTime() {} });
  class FakeContext {
    state = 'running'; currentTime = 0; destination = {};
    addEventListener() {}
    createGain() { return { gain: param(), connect: next => next, disconnect() {} }; }
    createBuffer(channels, length, rate) {
      const data = Array.from({ length: channels }, () => new Float32Array(length));
      return { channels, length, rate, getChannelData: c => data[c] };
    }
    createBufferSource() { return { connect: next => next, disconnect() {}, start() { started.push(this); }, stop() {} }; }
  }
  globalThis.AudioContext = FakeContext;
  t.after(() => { delete globalThis.AudioContext; });
  const audio = createAudio();
  assert.ok(isBandScore(score));
  audio.setScore(score);
  audio.setPlaying(true);
  audio.unlock();
  for (let i = 0; i < 200 && !started.length; i++) await new Promise(resolve => setTimeout(resolve, 20));
  assert.equal(started.length, 1);
  assert.ok(started[0].loop && started[0].buffer.channels === 2);
  assert.ok(started[0].buffer.getChannelData(0).some(value => value !== 0));
});
