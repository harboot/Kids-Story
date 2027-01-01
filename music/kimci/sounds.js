// Sound effects for the opening and the ending, made by this code (user, 2027-01-01): wind, little bells, leaves,
// a soft landing and a take-off. No melody and no recording; nothing sounds under the song.
import { seededRandom } from '../../core/random.js';
import { smooth } from '../../core/story-timeline.js';
import { AIR } from './dance.js';
import { CLIP, FILM } from './song.js';

const RATE = 24000, TURN = Math.PI * 2, BELLS = [1319, 1480, 1760, 1976, 2349, 2637, 2960];
/** One stretch of the film's silence as samples; times are the film's seconds. */
function stretch(from, to, seed) {
  const samples = new Float32Array(Math.round((to - from) * RATE)), random = seededRandom(seed);
  const each = (at, long, write) => {
    const first = Math.round((at - from) * RATE), count = Math.round(long * RATE);
    for (let i = 0; i < count; i++) if (first + i >= 0 && first + i < samples.length) samples[first + i] += write(i / count, i / RATE);
  };
  return {
    from, rate: RATE, samples, random,
    /** Moving air: noise round a pitch. `pitch` and `level` are functions of 0 to 1. */
    air(at, long, pitch, level, sharp = .5) {
      let low = 0, band = 0;
      each(at, long, u => {
        const f = 2 * Math.sin(Math.PI * pitch(u) / RATE), high = random() * 2 - 1 - low - sharp * band;
        band += f * high; low += f * band;
        return band * level(u);
      });
    },
    tone(at, long, pitch, level) { let phase = 0; each(at, long, u => { phase += pitch(u) / RATE; return Math.sin(phase * TURN) * level(u); }); },
    bell(at, pitch, level, ring = .9) {
      each(at, ring * 1.6, (u, s) => Math.min(1, s * 400) * (1 - u) * level * (Math.sin(TURN * pitch * s) * Math.exp(-s * 4 / ring) + .35 * Math.sin(TURN * pitch * 2.76 * s) * Math.exp(-s * 9 / ring)));
    },
    finish(loud, fade) {
      let peak = 0;
      for (const v of samples) peak = Math.max(peak, Math.abs(v));
      const n = fade * RATE;
      for (let i = 0; i < samples.length; i++) samples[i] *= loud / peak * Math.min(1, i / 400, (samples.length - 1 - i) / n);
      return { from, rate: RATE, samples };
    },
  };
}
const swell = (rise, fall) => u => smooth(u / rise) * smooth((1 - u) / fall);

/** [{ from, rate, samples }]: the opening and the ending. */
export function createSounds() {
  const open = stretch(FILM.from, CLIP.from, 31), close = stretch(CLIP.to, FILM.to, 32);
  const twinkle = (sound, from, to) => { for (let t = from; t < to; t += .22 + sound.random() * .4) sound.bell(t, BELLS[Math.floor(sound.random() * BELLS.length)], .05 + sound.random() * .07, .8); };

  // She floats down through the wind, lands, and goes into the leaves.
  const fall = AIR.land - FILM.from, gust = swell(.12, .1);
  open.air(FILM.from, fall + .3, u => 480 + 170 * Math.sin(u * 17) + 60 * Math.sin(u * 41), u => gust(u) * (.16 + .05 * Math.sin(u * 23)));
  twinkle(open, FILM.from + .5, AIR.land - .5);
  open.tone(AIR.cut + .4, AIR.land - AIR.cut - .4, u => 830 - 330 * u + 9 * Math.sin(u * 130), u => .045 * swell(.25, .2)(u));
  open.tone(AIR.land, .22, u => 150 - 85 * u, u => .5 * (1 - u) ** 2);
  open.air(AIR.land, .18, () => 700, u => .25 * (1 - u) ** 2);
  for (const [late, long, loud] of [[0, .2, .5], [.16, .16, .7], [.3, .2, .6], [.47, .14, .45], [.6, .22, .35]]) open.air(AIR.hide + late, long, u => 3100 + 900 * Math.sin(u * 9 + late * 20), u => loud * .5 * swell(.25, .7)(u), .8);
  [0, 2, 4, 6].forEach((n, i) => open.bell(AIR.hide + .36 + i * .06, BELLS[n], .13, .5));

  // The flower opens, she takes off, and the heart closes round her.
  BELLS.forEach((pitch, i) => close.bell(AIR.bloom + .1 + i * .11, pitch, .11, .9));
  close.air(AIR.bloom, .9, u => 500 + 1500 * u, u => .14 * swell(.6, .35)(u));
  close.air(AIR.off - .1, 1.1, u => 300 + 1100 * u, u => .42 * swell(.35, .6)(u));
  close.tone(AIR.off + .1, 2.6, u => 500 + 330 * u + 9 * Math.sin(u * 110), u => .045 * swell(.2, .35)(u));
  close.air(AIR.off + .3, FILM.to - AIR.off - .3, u => 500 + 160 * Math.sin(u * 15) + 60 * Math.sin(u * 37), u => swell(.15, .25)(u) * (.15 + .05 * Math.sin(u * 21)));
  twinkle(close, AIR.off + .6, FILM.to - 1.8);
  close.bell(FILM.to - 1.1, BELLS[0], .16, 1.1);
  close.bell(FILM.to - .9, BELLS[3], .13, 1.1);
  return [open.finish(.72, .05), close.finish(.6, .4)];
}
