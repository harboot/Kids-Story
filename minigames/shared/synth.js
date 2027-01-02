// What every mini game's sounds.js makes its sounds from: stereo samples, rendered by code
// without a browser.
import { createNoise, INSTRUMENTS } from '../../core/instruments.js';

export const SOUND_RATE = 32000;
export const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const stereo = seconds => [0, 1].map(() => new Float32Array(Math.round(seconds * SOUND_RATE)));

// One bubble: a ringing that fades faster the smaller the bubble and rises a little
// (after van den Doel's model of liquid sounds). In a loop the end rings on over the start.
export function bubble(out, at, frequency, level, pan, loop, fade = .1 * frequency + .0014 * frequency ** 1.5) {
  const length = Math.min(Math.ceil(6 / fade * SOUND_RATE), SOUND_RATE);
  const total = out[0].length, start = Math.round(at * SOUND_RATE), decay = Math.exp(-fade / SOUND_RATE), rise = .12 * fade / SOUND_RATE;
  const left = level * Math.cos((pan + 1) * Math.PI / 4), right = level * Math.sin((pan + 1) * Math.PI / 4), ramp = 24;
  for (let i = 0, phase = 0, strength = 1; i < length; i++, strength *= decay) {
    let k = start + i;
    if (k >= total) { if (!loop) break; k -= total; }
    phase += TAU * frequency * (1 + rise * i) / SOUND_RATE;
    const value = Math.sin(phase) * strength * Math.min(1, i / ramp);
    out[0][k] += value * left; out[1][k] += value * right;
  }
}
// A soft rush: noise between two pitches, breathing slowly; each ear hears its own.
export function rush(out, { low, high, level, seed, envelope = null }) {
  const n = out[0].length, blend = envelope ? 0 : Math.round(.25 * SOUND_RATE), a = 1 - Math.exp(-TAU * high / SOUND_RATE), b = 1 - Math.exp(-TAU * low / SOUND_RATE);
  out.forEach((channel, ear) => {
    const noise = createNoise(seed + ear * 17), raw = new Float32Array(n + blend);
    let soft = 0, softer = 0, under = 0;
    for (let i = 0; i < raw.length; i++) { soft += (noise() - soft) * a; softer += (soft - softer) * a; under += (softer - under) * b; raw[i] = softer - under; }
    for (let i = 0; i < n; i++) {
      const t = i / n, k = i < blend ? i / blend : 1; // the loop's start is a fade from what follows its end
      const value = k < 1 ? raw[i] * Math.sqrt(k) + raw[n + i] * Math.sqrt(1 - k) : raw[i];
      channel[i] += value * level * (envelope ? envelope(t) : 1 + .16 * Math.sin(TAU * (3 * t + ear * .2)) + .1 * Math.sin(TAU * (7 * t + .3)));
    }
  });
}
export function bubbles(out, { count, low, high, level, seed, loop = false, when = r => r, spread = .7 }) {
  const noise = createNoise(seed), random = () => (noise() + 1) / 2, seconds = out[0].length / SOUND_RATE;
  for (let i = 0; i < count; i++) {
    const at = when(random()) * seconds, size = random();
    const frequency = low * (high / low) ** random();
    // Many small ones, a few that stand out; a lower one is a bigger one.
    bubble(out, at, frequency, level * (.15 + .85 * size ** 4) * (low / frequency) ** .35, (random() * 2 - 1) * spread, loop);
  }
}
/** An instrument's note added at a time, with a place between the ears. */
export function note(out, instrument, pitch, at, level, { seconds = .4, pan = 0 } = {}) {
  const sample = INSTRUMENTS[instrument](pitch, seconds, SOUND_RATE, createNoise(pitch)), start = Math.round(at * SOUND_RATE);
  const l = level * Math.cos((pan + 1) * Math.PI / 4), r = level * Math.sin((pan + 1) * Math.PI / 4);
  for (let i = 0; i < sample.length && start + i < out[0].length; i++) { out[0][start + i] += sample[i] * l; out[1][start + i] += sample[i] * r; }
}
/** A voice with overtones on a gliding pitch: `glide` and `shape` go from 0 to 1. */
export function voice(out, at, seconds, level, glide, shape, formant) {
  const start = Math.round(at * SOUND_RATE), n = Math.round(seconds * SOUND_RATE);
  for (let i = 0, phase = 0; i < n && start + i < out[0].length; i++) {
    const t = i / n, frequency = glide(t);
    phase += TAU * frequency / SOUND_RATE;
    let value = 0;
    for (let h = 1; h <= 9 && h * frequency < SOUND_RATE * .42; h++) value += Math.sin(phase * h) / h * (.25 + Math.exp(-(((h * frequency - formant) / 900) ** 2)));
    value *= level * shape(t);
    out[0][start + i] += value; out[1][start + i] += value;
  }
}
/** Evens out a sound: its loudest sample becomes `peak`; a one-shot ends in silence. */
export function finish(out, peak, oneShot = true) {
  let top = 0;
  for (const channel of out) for (const value of channel) top = Math.max(top, Math.abs(value));
  const gain = top ? peak / top : 0, tail = Math.round(.03 * SOUND_RATE);
  for (const channel of out) for (let i = 0; i < channel.length; i++) channel[i] *= gain * (oneShot ? Math.min(1, (channel.length - 1 - i) / tail) : 1);
  return out;
}
