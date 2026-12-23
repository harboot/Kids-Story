// The instruments of the background music (core/score.js), made by code: no recordings
// and no downloads. Each voice returns one mono note as samples; every story may use
// them all. A struck or plucked instrument is a table of partials
// [frequency ratio, strength, seconds until it has faded]: add an instrument here, not
// in a story.
const TAU = Math.PI * 2;
export const pitchToFrequency = pitch => 440 * 2 ** ((pitch - 69) / 12);

/** Repeatable noise in -1..1, so a score always renders the same samples. */
export function createNoise(seed = 1) {
  let state = (seed * 2654435761) >>> 0 || 1;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2147483648 - 1;
  };
}

// Struck and plucked instruments. `gain` evens them out with the flute and strings. `ring`: the note rings on past its written length;
// `lowRing`: how much longer low notes ring than high ones.
const STRUCK = {
  guitar: { gain: 1.3, attack: .003, ring: 0, lowRing: .4, partials: [[1, 1, 1.1], [2, .7, .8], [3, .45, .55], [4, .3, .4], [5, .16, .3], [6, .1, .2], [7, .07, .15]] },
  woodblock: { gain: 2.2, attack: .002, ring: 1, lowRing: 0, partials: [[1, 1, .09], [2.42, .5, .06], [4.1, .2, .03]] },
  harp: { gain: 1.25, attack: .004, ring: 1, lowRing: .5, partials: [[1, 1, 1.7], [2, .55, 1.2], [3, .3, .8], [4, .16, .55], [5, .1, .4], [6, .05, .3], [7, .03, .2]] },
  marimba: { gain: 1.7, attack: .003, ring: 1, lowRing: .4, partials: [[1, 1, .65], [3.93, .22, .16], [9.2, .06, .05]] },
  musicBox: { gain: 1.5, attack: .002, ring: 1, lowRing: .3, partials: [[1, 1, 1.5], [2, .12, .8], [3, .2, .5], [5.4, .12, .2]] },
  glockenspiel: { gain: 1.6, attack: .002, ring: 1, lowRing: .3, partials: [[1, 1, 1.3], [2.76, .3, .5], [5.4, .12, .2]] },
  bass: { gain: 1, attack: .014, ring: 0, lowRing: .2, partials: [[1, 1, 1.5], [2, .5, 1], [3, .25, .6], [4, .1, .35]] },
};

function struck({ gain, attack, ring, lowRing, partials }, pitch, seconds, rate) {
  const frequency = pitchToFrequency(pitch), stretch = (440 / frequency) ** lowRing;
  const longest = Math.max(...partials.map(([, , fade]) => fade)) * stretch;
  const release = .08, end = ring ? Math.min(longest, seconds + 1.6) : Math.min(longest, seconds + release);
  const out = new Float32Array(Math.ceil(end * rate));
  for (const [ratio, strength, fade] of partials) {
    const step = TAU * frequency * ratio / rate;
    if (step > Math.PI * .9) continue; // above what the sample rate can hold
    const count = Math.min(out.length, Math.ceil(fade * stretch * rate));
    const decay = Math.exp(-6.9 / (fade * stretch * rate)); // to -60 dB
    for (let i = 0, level = strength * gain; i < count; i++, level *= decay) out[i] += level * Math.sin(step * i);
  }
  shape(out, attack, release, rate);
  return out;
}

// A straight fade in and out, so no note starts or ends with a click.
function shape(out, attack, release, rate) {
  const a = Math.max(1, Math.round(attack * rate)), r = Math.max(1, Math.round(release * rate));
  for (let i = 0; i < Math.min(a, out.length); i++) out[i] *= i / a;
  for (let i = 0; i < Math.min(r, out.length); i++) out[out.length - 1 - i] *= i / r;
}

function flute(pitch, seconds, rate, noise) {
  const frequency = pitchToFrequency(pitch), release = .14;
  const out = new Float32Array(Math.ceil((seconds + release) * rate));
  let phase = 0, breath = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate, vibrato = Math.min(1, Math.max(0, (t - .22) / .4)) * Math.sin(TAU * 4.9 * t);
    phase += TAU * frequency * (1 + .0045 * vibrato) / rate;
    breath += (noise() - breath) * .35;
    out[i] = (.8 + .06 * vibrato) * (Math.sin(phase) + .26 * Math.sin(2 * phase) + .09 * Math.sin(3 * phase))
      + breath * (.04 + .13 * Math.exp(-t * 28));
  }
  shape(out, .055, release, rate);
  return out;
}

// Three soft bowed strings, slightly apart in pitch.
function strings(pitch, seconds, rate) {
  const frequency = pitchToFrequency(pitch), release = .45, size = 1024;
  const wave = new Float32Array(size + 1);
  for (let h = 1; h <= 9 && frequency * h < rate * .42; h++) {
    const strength = 1 / h / (1 + (frequency * h / 1500) ** 2);
    for (let i = 0; i <= size; i++) wave[i] += strength * Math.sin(TAU * h * i / size);
  }
  const out = new Float32Array(Math.ceil((seconds + release) * rate));
  for (const [detune, start] of [[-.0028, 0], [0, .37], [.0031, .71]]) {
    const step = size * frequency * (1 + detune) / rate;
    for (let i = 0, at = start * size; i < out.length; i++, at += step) {
      if (at >= size) at -= size;
      const k = at | 0;
      out[i] += (wave[k] + (wave[k + 1] - wave[k]) * (at - k)) * .55;
    }
  }
  shape(out, Math.min(.35, seconds * .4), release, rate);
  return out;
}

// One bowed or blown instrument: its strongest overtones, a vibrato that comes in on
// long notes, a soft start and a little bow or breath noise.
const SUNG = {
  fiddle: { gain: .62, attack: .05, release: .1, vibrato: .006, hiss: .05, overtones: [1, .62, .5, .3, .26, .15, .1, .06] },
  clarinet: { gain: .9, attack: .035, release: .09, vibrato: .0015, hiss: .02, overtones: [1, .04, .42, .04, .2, .03, .09] },
  bassoon: { gain: .52, attack: .03, release: .08, vibrato: .002, hiss: .02, overtones: [.7, 1, .75, .5, .28, .2, .12, .08, .05] },
};
function sung({ gain, attack, release, vibrato, hiss, overtones }, pitch, seconds, rate, noise) {
  const frequency = pitchToFrequency(pitch), size = 1024, wave = new Float32Array(size + 1);
  overtones.forEach((strength, h) => {
    if (frequency * (h + 1) > rate * .42) return;
    for (let i = 0; i <= size; i++) wave[i] += strength * Math.sin(TAU * (h + 1) * i / size);
  });
  const out = new Float32Array(Math.ceil((seconds + release) * rate));
  let at = 0, air = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate, sway = Math.min(1, Math.max(0, (t - .15) / .3)) * Math.sin(TAU * 5.4 * t);
    air += (noise() - air) * .4;
    const k = at | 0;
    out[i] = gain * (wave[k] + (wave[k + 1] - wave[k]) * (at - k)) * (.85 + .15 * Math.exp(-t * 6)) + air * hiss;
    at += size * frequency * (1 + vibrato * sway) / rate;
    if (at >= size) at -= size;
  }
  shape(out, attack, release, rate);
  return out;
}

// A soft hand drum: a tone that drops a little, with a light touch of the skin.
function drum(pitch, seconds, rate, noise) {
  const frequency = pitchToFrequency(pitch), out = new Float32Array(Math.ceil(.34 * rate));
  let phase = 0, skin = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate;
    phase += TAU * frequency * (1 + .7 * Math.exp(-t * 38)) / rate;
    skin += (noise() - skin) * .3;
    out[i] = Math.exp(-t * 14) * (2 * Math.sin(phase) + .6 * Math.sin(phase * 1.6)) + .7 * skin * Math.exp(-t * 70);
  }
  shape(out, .003, .04, rate);
  return out;
}

function shaker(pitch, seconds, rate, noise) {
  const out = new Float32Array(Math.ceil(.11 * rate));
  let last = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate, value = noise();
    out[i] = (value - last) * 2 * Math.exp(-t * 42);
    last = value;
  }
  shape(out, .014, .02, rate);
  return out;
}

// A wave that rolls in and out over the note's whole length.
function wave(pitch, seconds, rate, noise) {
  const out = new Float32Array(Math.ceil(seconds * rate));
  let low = 0, lower = 0;
  for (let i = 0; i < out.length; i++) {
    const swell = Math.sin(Math.PI * i / out.length) ** 2, open = .03 + .11 * swell;
    low += (noise() - low) * open;
    lower += (low - lower) * open;
    out[i] = lower * swell * 2;
  }
  return out;
}

export const INSTRUMENTS = Object.freeze({
  ...Object.fromEntries(Object.entries(STRUCK).map(([name, table]) => [name, (pitch, seconds, rate) => struck(table, pitch, seconds, rate)])),
  ...Object.fromEntries(Object.entries(SUNG).map(([name, voice]) => [name, (pitch, seconds, rate, noise) => sung(voice, pitch, seconds, rate, noise)])),
  flute, strings, drum, shaker, wave,
});
