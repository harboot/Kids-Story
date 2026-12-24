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

// Struck and plucked instruments. `gain` evens them out with the flute and strings. `ring`: how far the note rings on past its written length;
// `lowRing`: how much longer low notes ring than high ones.
const STRUCK = {
  guitar: { gain: 1.3, attack: .003, ring: 0, lowRing: .4, partials: [[1, 1, 1.1], [2, .7, .8], [3, .45, .55], [4, .3, .4], [5, .16, .3], [6, .1, .2], [7, .07, .15]] },
  mandolin: { gain: 1.1, attack: .002, ring: 0, lowRing: .3, partials: [[1, 1, .7], [2.004, .8, .5], [3, .5, .4], [4.01, .35, .3], [5, .22, .22], [6, .14, .15], [8, .08, .1]] },
  pizzicato: { gain: 1.5, attack: .004, ring: 1, lowRing: .4, partials: [[1, 1, .42], [2, .5, .28], [3, .28, .18], [4, .14, .12], [5, .08, .08]] },
  talempong: { gain: 1.25, attack: .003, ring: 1, lowRing: .3, partials: [[1, 1, 1], [2.02, .4, .55], [2.74, .26, .35], [4.2, .14, .16], [5.6, .07, .09]] }, // small bossed gongs
  gong: { gain: 1, attack: .012, ring: 1, lowRing: 0, partials: [[1, 1, 3.6], [1.008, .5, 3.6], [2, .55, 2.6], [2.76, .24, 1.6], [3.7, .14, 1], [5.2, .08, .5]] },
  gongAgeng: { gain: 1, attack: .012, ring: 2.4, lowRing: 0, partials: [[1, 1, 3.6], [1.008, .5, 3.6], [2, .55, 2.6], [2.76, .24, 1.6], [3.7, .14, 1], [5.2, .08, .5]] }, // the big gong, which rings on
  kenong: { gain: 1.2, attack: .004, ring: 1.4, lowRing: 0, partials: [[1, 1, 2], [1.52, .3, 1], [2.72, .22, .6], [4.1, .1, .25]] },
  kethuk: { gain: 1.8, attack: .002, ring: 1, lowRing: 0, partials: [[1, 1, .17], [1.52, .5, .12], [2.7, .2, .06]] },
  saron: { gain: 1.3, attack: .002, ring: .3, lowRing: .3, partials: [[1, 1, 1.2], [1.004, .5, 1.2], [2.76, .34, .4], [2.78, .2, .4], [5.4, .16, .14]] }, // bronze bars, damped after the note
  gender: { gain: 1.35, attack: .008, ring: 1, lowRing: .3, partials: [[1, 1, 2.2], [2.02, .1, .9], [4.1, .05, .3]] }, // soft bronze bars over tubes
  hasapi: { gain: 1.35, attack: .002, ring: 0, lowRing: .35, partials: [[1, 1, .8], [2.003, .8, .55], [3.01, .6, .4], [4.02, .3, .28], [5.03, .24, .2], [6.05, .12, .14]] }, // a small two-stringed lute
  garantung: { gain: 1.9, attack: .002, ring: 1, lowRing: .35, partials: [[1, 1, .38], [2.7, .32, .13], [5.3, .12, .05]] }, // a wooden xylophone
  taganing: { gain: 2.2, attack: .003, ring: 1, lowRing: .3, partials: [[1, 1, .34], [1.59, .5, .2], [2.14, .3, .13], [2.9, .16, .08]] }, // tuned drums
  hesek: { gain: 1.4, attack: .001, ring: 1, lowRing: 0, partials: [[1, 1, .13], [2.32, .5, .08], [3.9, .2, .05]] }, // a tapped bottle or iron
  angklung: { gain: 1.7, attack: .003, ring: 0, lowRing: .3, partials: [[1, 1, .34], [2, .6, .26], [3.02, .1, .1], [5.1, .06, .05]] }, // bamboo tubes in octaves, shaken
  anvil: { gain: 1.1, attack: .001, ring: 1, lowRing: 0, partials: [[1, 1, .8], [1.58, .7, .55], [2.9, .5, .35], [4.2, .3, .2]] },
  woodblock: { gain: 2.2, attack: .002, ring: 1, lowRing: 0, partials: [[1, 1, .09], [2.42, .5, .06], [4.1, .2, .03]] },
  guzheng: { gain: 1.2, attack: .002, ring: 1, lowRing: .45, partials: [[1, 1, 1.5], [2.002, .75, 1.1], [3.006, .5, .8], [4.012, .3, .5], [5.02, .2, .36], [6.03, .14, .26], [7.04, .1, .18]] }, // a long zither
  yangqin: { gain: 1.15, attack: .002, ring: .6, lowRing: .35, partials: [[1, 1, 1.1], [1.004, .6, 1.1], [2.005, .6, .7], [3.01, .3, .45], [4.02, .26, .32], [6.04, .12, .18]] }, // strings struck with bamboo
  luo: { gain: 1.3, attack: .003, ring: 1, lowRing: 0, partials: [[1, 1, .9], [1.51, .55, .6], [2.3, .4, .5], [3.1, .25, .35], [4.3, .14, .2]] }, // the small gong of the opera
  cymbals: { gain: .9, attack: .002, ring: 1, lowRing: 0, partials: [[1, .3, .5], [1.47, .5, .6], [2.09, .6, .7], [2.56, .6, .6], [3.17, .5, .5], [3.93, .4, .4], [4.71, .3, .3]] },
  harp: { gain: 1.25, attack: .004, ring: 1, lowRing: .5, partials: [[1, 1, 1.7], [2, .55, 1.2], [3, .3, .8], [4, .16, .55], [5, .1, .4], [6, .05, .3], [7, .03, .2]] },
  marimba: { gain: 1.7, attack: .003, ring: 1, lowRing: .4, partials: [[1, 1, .65], [3.93, .22, .16], [9.2, .06, .05]] },
  musicBox: { gain: 1.5, attack: .002, ring: 1, lowRing: .3, partials: [[1, 1, 1.5], [2, .12, .8], [3, .2, .5], [5.4, .12, .2]] },
  glockenspiel: { gain: 1.6, attack: .002, ring: 1, lowRing: .3, partials: [[1, 1, 1.3], [2.76, .3, .5], [5.4, .12, .2]] },
  bass: { gain: 1, attack: .014, ring: 0, lowRing: .2, partials: [[1, 1, 1.5], [2, .5, 1], [3, .25, .6], [4, .1, .35]] },
};

function struck({ gain, attack, ring, lowRing, partials }, pitch, seconds, rate) {
  const frequency = pitchToFrequency(pitch), stretch = (440 / frequency) ** lowRing;
  const longest = Math.max(...partials.map(([, , fade]) => fade)) * stretch;
  const release = .08, end = ring ? Math.min(longest, seconds + 1.6 * ring) : Math.min(longest, seconds + release);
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

// A breathy bamboo flute, for the saluang and other end-blown flutes: longer notes
// slide up into their pitch.
function saluang(pitch, seconds, rate, noise) {
  const frequency = pitchToFrequency(pitch), release = .13, slide = seconds > .4 ? .055 : .015;
  const out = new Float32Array(Math.ceil((seconds + release) * rate));
  let phase = 0, breath = 0, low = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate, sway = Math.min(1, Math.max(0, (t - .3) / .5)) * Math.sin(TAU * 5.3 * t);
    phase += TAU * frequency * (1 - slide * Math.exp(-t * 26) + .008 * sway) / rate;
    breath += (noise() - breath) * .5;
    low += (breath - low) * .12;
    out[i] = (.74 + .07 * sway) * (Math.sin(phase) + .16 * Math.sin(2 * phase) + .16 * Math.sin(3 * phase))
      + (breath - low) * (.14 + .2 * Math.exp(-t * 22));
  }
  shape(out, .06, release, rate);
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

// A long note of a mandolin or a shaken angklung is many quick strokes, `gap` seconds apart.
const tremolo = (table, gap) => (pitch, seconds, rate) => {
  const strokes = seconds < .4 ? 1 : Math.floor(seconds / gap), out = new Float32Array(Math.ceil((seconds + .5) * rate));
  const stroke = struck(table, pitch, strokes > 1 ? .2 : seconds, rate);
  for (let s = 0; s < strokes; s++) {
    const start = Math.round(s * gap * rate), level = strokes === 1 || !s ? 1 : s % 2 ? .42 : .55;
    for (let i = 0; i < Math.min(stroke.length, out.length - start); i++) out[start + i] += stroke[i] * level;
  }
  return out;
};
const mandolin = tremolo(STRUCK.mandolin, .095), angklung = tremolo(STRUCK.angklung, .08);

// One bowed or blown instrument: its strongest overtones, a vibrato that comes in on
// long notes, a soft start and a little bow or breath noise. `twin`: a second reed
// slightly apart in pitch.
const SUNG = {
  fiddle: { gain: .62, attack: .05, release: .1, vibrato: .006, hiss: .05, overtones: [1, .62, .5, .3, .26, .15, .1, .06] },
  clarinet: { gain: .9, attack: .035, release: .09, vibrato: .0015, hiss: .02, overtones: [1, .04, .42, .04, .2, .03, .09] },
  whistle: { gain: .8, attack: .03, release: .08, vibrato: .005, hiss: .05, overtones: [1, .14, .07, .02] },
  oboe: { gain: .56, attack: .04, release: .09, vibrato: .004, hiss: .01, overtones: [.6, .95, 1, .5, .36, .26, .16, .1, .06] },
  tuba: { gain: .75, attack: .05, release: .1, vibrato: .001, hiss: .02, overtones: [1, .75, .5, .3, .18, .1, .06] },
  voice: { gain: .82, attack: .09, release: .16, vibrato: .008, hiss: .035, overtones: [1, .42, .16, .05, .03] }, // hums, without words
  choir: { gain: .5, attack: .5, release: .9, vibrato: .006, hiss: .05, twin: .005, overtones: [1, .42, .2, .07, .03] }, // many soft voices, swelling slowly
  men: { gain: .5, attack: .04, release: .2, vibrato: .002, hiss: .1, twin: .008, overtones: [.7, 1, .8, .4, .22, .12, .06] }, // deep voices: ho!
  horn: { gain: .8, attack: .05, release: .12, vibrato: .001, hiss: .015, overtones: [1, .72, .42, .2, .1, .05] },
  cello: { gain: .56, attack: .06, release: .13, vibrato: .005, hiss: .03, overtones: [1, .8, .55, .4, .22, .18, .1, .07, .05] },
  rabab: { gain: .56, attack: .06, release: .12, vibrato: .008, hiss: .06, overtones: [.7, 1, .72, .6, .36, .3, .16, .1] },
  sulim: { gain: .74, attack: .045, release: .1, vibrato: .009, hiss: .06, overtones: [1, .26, .3, .1, .08] },
  erhu: { gain: .6, attack: .07, release: .13, vibrato: .009, hiss: .035, overtones: [1, .75, .9, .4, .42, .2, .16, .08] }, // two strings, bowed
  dizi: { gain: .66, attack: .03, release: .08, vibrato: .006, hiss: .05, overtones: [1, .5, .3, .24, .2, .16, .1, .05] }, // a bamboo flute with a buzzing skin
  sarune: { gain: .46, attack: .03, release: .07, vibrato: .007, hiss: .02, overtones: [.55, .8, 1, .85, .62, .46, .3, .2, .12] },
  accordion: { gain: .42, attack: .03, release: .07, vibrato: 0, hiss: .01, twin: .006, overtones: [1, .7, .6, .45, .3, .25, .16, .1, .07] },
  trumpet: { gain: .6, attack: .03, release: .08, vibrato: .003, hiss: .015, overtones: [.75, .9, .8, .55, .4, .26, .16, .09] },
  bassoon: { gain: .52, attack: .03, release: .08, vibrato: .002, hiss: .02, overtones: [.7, 1, .75, .5, .28, .2, .12, .08, .05] },
};
function sung({ gain, attack, release, vibrato, hiss, twin = 0, overtones }, pitch, seconds, rate, noise) {
  const frequency = pitchToFrequency(pitch), size = 1024, wave = new Float32Array(size + 1);
  overtones.forEach((strength, h) => {
    if (frequency * (h + 1) > rate * .42) return;
    for (let i = 0; i <= size; i++) wave[i] += strength * Math.sin(TAU * (h + 1) * i / size);
  });
  const out = new Float32Array(Math.ceil((seconds + release) * rate));
  const read = place => wave[place | 0] + (wave[(place | 0) + 1] - wave[place | 0]) * (place % 1);
  let at = 0, other = size * .4, air = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate, sway = Math.min(1, Math.max(0, (t - .15) / .3)) * Math.sin(TAU * 5.4 * t);
    air += (noise() - air) * .4;
    out[i] = gain * (read(at) + (twin ? read(other) : 0)) * (.85 + .15 * Math.exp(-t * 6)) + air * hiss;
    const step = size * frequency * (1 + vibrato * sway) / rate;
    at = (at + step) % size;
    other = (other + step * (1 + twin)) % size;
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

// A two-headed hand drum (gandang, kendang): low pitches are the deep head, pitches from
// 50 the small sharp one.
function gandang(pitch, seconds, rate, noise) {
  const deep = pitch < 50, frequency = pitchToFrequency(pitch), out = new Float32Array(Math.ceil((deep ? .42 : .16) * rate));
  let phase = 0, skin = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate;
    phase += TAU * frequency * (1 + (deep ? .5 : .15) * Math.exp(-t * 30)) / rate;
    skin += (noise() - skin) * (deep ? .25 : .7);
    out[i] = deep
      ? Math.exp(-t * 11) * (1.8 * Math.sin(phase) + .7 * Math.sin(phase * 1.59)) + .7 * skin * Math.exp(-t * 60)
      : Math.exp(-t * 38) * (1.1 * Math.sin(phase) + .6 * Math.sin(phase * 2.14)) + 1.1 * skin * Math.exp(-t * 85);
  }
  shape(out, .003, .04, rate);
  return out;
}

// A drum as big as a barrel: it booms and rings on.
function bigDrum(pitch, seconds, rate, noise) {
  const frequency = pitchToFrequency(pitch), out = new Float32Array(Math.ceil(1.1 * rate));
  let phase = 0, skin = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate;
    phase += TAU * frequency * (1 + 1.1 * Math.exp(-t * 26)) / rate;
    skin += (noise() - skin) * .22;
    out[i] = Math.exp(-t * 4.5) * (1.7 * Math.sin(phase) + .8 * Math.sin(phase * 1.59) * Math.exp(-t * 4) + .5 * Math.sin(phase * 2.3) * Math.exp(-t * 9)) + 1.6 * skin * Math.exp(-t * 40);
  }
  shape(out, .002, .1, rate);
  return out;
}

// Several people clap, never quite together.
function clap(pitch, seconds, rate, noise) {
  const out = new Float32Array(Math.ceil(.16 * rate)), hands = [0, .008, .019, .027];
  let low = 0, high = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate, value = noise();
    low += (value - low) * .5;
    high += (low - high) * .12;
    out[i] = (low - high) * 1.6 * hands.reduce((sum, start) => sum + (t < start ? 0 : Math.exp(-(t - start) * 55)), 0);
  }
  shape(out, .001, .03, rate);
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

// A tambourine: a short shake with small ringing jingles.
function tambourine(pitch, seconds, rate, noise) {
  const out = new Float32Array(Math.ceil(.2 * rate));
  let last = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate, value = noise();
    const jingles = Math.sin(TAU * 6130 * t) + Math.sin(TAU * 7420 * t) + Math.sin(TAU * 8870 * t);
    out[i] = (value - last) * 1.2 * Math.exp(-t * 36) + jingles * .22 * Math.exp(-t * 20);
    last = value;
  }
  shape(out, .004, .03, rate);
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
  mandolin, angklung, flute, saluang, strings, drum, bigDrum, gandang, clap, shaker, tambourine, wave,
});
