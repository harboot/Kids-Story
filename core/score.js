import { siteUrl } from './site-url.js';
import { INSTRUMENTS, createNoise } from './instruments.js';

// Background music for several instruments. A score is plain data:
//
//   { beat, beatsPerBar, transpose?, room?, loudness?, sections: [section, …] }
//   section: { chords, tunes?, parts }
//     chords  one chord per bar: its pitches from low to high
//     tunes   { name: one list of [beat, pitch, beats] per bar }
//     parts   what each instrument plays in this section, one of
//       { instrument, tune: 'name' }                 a tune
//       { instrument, pattern: [[beat, voice, beats, accent?], …] }
//                    the same figure in every bar; voice 0 is the chord's lowest pitch,
//                    voices past its last pitch go on an octave higher
//       { instrument, hits: [[beat, pitch, beats?, accent?], …] }   fixed pitches
//     each with level (1 = normal), and optionally transpose, pan (-1 to 1) and every
//     (play only in each nth bar).
//
// The sections play in order and then loop; the last notes and the room's echo ring on
// over the start, so the loop has no seam. Rendering needs no browser.
export const SCORE_RATE = 24000;
const TAIL = 4; // seconds that may ring past the loop's end
const defaultLoudness = .022, peakLimit = .5;

export const isBandScore = score => Array.isArray(score?.sections);
export const scoreSeconds = score => score.beat * score.beatsPerBar * score.sections.reduce((bars, s) => bars + s.chords.length, 0);

const voicePitch = (chord, voice) => chord[voice % chord.length] + 12 * Math.floor(voice / chord.length);

/** Every note of a score: { instrument, at, seconds, pitch, level, pan }, times in seconds. */
export function scoreNotes(score) {
  const { beat, beatsPerBar, sections, transpose = 0 } = score, notes = [];
  let bar = 0;
  for (const { chords, tunes = {}, parts } of sections) {
    for (const { instrument, tune, pattern, hits, level = 1, pan = 0, every = 1, transpose: shift = 0 } of parts) {
      if (!INSTRUMENTS[instrument]) throw new Error(`Unknown instrument: ${instrument}`);
      if (tune && !tunes[tune]) throw new Error(`Unknown tune: ${tune}`);
      chords.forEach((chord, index) => {
        if (index % every) return;
        const add = (offset, pitch, beats, accent = 1) => notes.push({
          instrument, pitch, pan, at: ((bar + index) * beatsPerBar + offset) * beat, seconds: beats * beat, level: level * accent,
        });
        for (const [offset, pitch, beats, accent] of tune ? tunes[tune][index] ?? [] : []) add(offset, pitch + shift + transpose, beats, accent);
        for (const [offset, voice, beats, accent] of pattern ?? []) add(offset, voicePitch(chord, voice) + shift + transpose, beats, accent);
        for (const [offset, pitch, beats = .5, accent] of hits ?? []) add(offset, pitch, beats, accent);
      });
    }
    bar += chords.length;
  }
  return notes;
}

// A small room: four echoes with different lengths per ear, softened a little each time.
const ROOMS = [[.0297, .0371, .0411, .0437], [.0307, .0361, .0419, .0447]];
function addRoom(dry, wet, out, delays, rate) {
  for (const seconds of delays) {
    const line = new Float32Array(Math.round(seconds * rate));
    const back = 10 ** (-3 * seconds / 1.7);
    let soft = 0;
    for (let i = 0, k = 0; i < dry.length; i++) {
      const echo = line[k];
      soft += (echo - soft) * .6;
      line[k] = dry[i] + soft * back;
      out[i] += echo * wet;
      if (++k === line.length) k = 0;
    }
  }
}

/** Renders in small steps, so a page without workers can spread them out; returns { left, right }. */
export function* renderSteps(score, rate = SCORE_RATE) {
  const length = Math.round(scoreSeconds(score) * rate), total = length + Math.round(TAIL * rate);
  const left = new Float32Array(total), right = new Float32Array(total), send = new Float32Array(total);
  const samples = new Map(), human = createNoise(7);
  for (const { instrument, pitch, seconds, at, level, pan } of scoreNotes(score)) {
    const key = `${instrument} ${pitch} ${seconds.toFixed(3)}`;
    let sample = samples.get(key);
    if (!sample) {
      samples.set(key, sample = INSTRUMENTS[instrument](pitch, seconds, rate, createNoise(samples.size + 1)));
      yield;
    }
    // Players are never exactly equal: a few milliseconds and a touch of strength.
    const start = Math.max(0, Math.round((at + .006 + human() * .006) * rate)), gain = level * (1 + human() * .08);
    const angle = (pan + 1) * Math.PI / 4, l = gain * Math.cos(angle), r = gain * Math.sin(angle);
    for (let i = 0, n = Math.min(sample.length, total - start); i < n; i++) {
      const value = sample[i];
      left[start + i] += value * l;
      right[start + i] += value * r;
      send[start + i] += value * gain;
    }
  }
  yield;
  // Every score ends up equally loud: `loudness` is its average level, below the tap sounds.
  const { room = .1, loudness = defaultLoudness } = score, channels = [left, right];
  for (let c = 0; c < 2; c++) {
    addRoom(send, room, channels[c], ROOMS[c], rate);
    yield;
  }
  let energy = 0, peak = 0;
  for (const channel of channels) {
    for (let i = length; i < total; i++) channel[i - length] += channel[i];
    for (let i = 0; i < length; i++) {
      energy += channel[i] ** 2;
      peak = Math.max(peak, Math.abs(channel[i]));
    }
  }
  const gain = peak ? Math.min(loudness / Math.sqrt(energy / (2 * length)), peakLimit / peak) : 0;
  const finish = channel => channel.slice(0, length).map(value => value * gain);
  return { left: finish(left), right: finish(right) };
}

/** The opening bars of a score, about `seconds` long, as a small score of its own. */
export function excerpt(score, seconds = 5) {
  const [{ chords, tunes = {}, parts }] = score.sections, bars = Math.max(1, Math.round(seconds / (score.beat * score.beatsPerBar)));
  const cut = Object.fromEntries(Object.entries(tunes).map(([name, tune]) => [name, tune.slice(0, bars)]));
  return { ...score, sections: [{ chords: chords.slice(0, bars), tunes: cut, parts }] };
}

export function renderScore(score, rate) {
  const steps = renderSteps(score, rate);
  for (;;) {
    const { done, value } = steps.next();
    if (done) return value;
  }
}

async function renderInSteps(score) {
  const steps = renderSteps(score);
  for (let until = performance.now() + 6; ;) {
    const { done, value } = steps.next();
    if (done) return value;
    if (performance.now() < until) continue;
    await new Promise(resolve => setTimeout(resolve, 12));
    until = performance.now() + 6;
  }
}

function renderInWorker(score) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(siteUrl('./core/score-worker.js'), { type: 'module' });
    const finish = (settle, value) => { worker.terminate(); settle(value); };
    worker.onmessage = ({ data }) => (data.error ? finish(reject, new Error(data.error)) : finish(resolve, data));
    worker.onerror = event => finish(reject, new Error(event.message || 'The music worker failed'));
    worker.postMessage(score);
  });
}

/** Renders beside the page in a worker, so the scene never stutters; without one, in short steps. */
export async function renderScoreAside(score) {
  if (globalThis.Worker) try { return await renderInWorker(score); } catch { /* an old browser: render here */ }
  return renderInSteps(score);
}
