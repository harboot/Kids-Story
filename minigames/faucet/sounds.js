// Every sound of the game, rendered once while the first card is open. Water is what makes
// real water sound like water: thousands of small ringing bubbles over a soft rush, not plain noise.
import { createNoise } from '../../core/instruments.js';
import { CHORDS, bass, plucks, ripple, shaker, twinkle } from '../../core/band.js';
import { lead, play, second, theme } from '../../core/score-parts.js';
import { bubble, bubbles, clamp, finish, note, rush, SOUND_RATE, stereo, voice } from '../shared/synth.js';

// The handle: a short metal tick and the rub of the thread.
function handle(out, pitch, level) {
  for (const [ratio, strength, fade] of [[1, 1, 70], [1.51, .6, 95], [2.63, .45, 130], [4.1, .2, 170]])
    bubble(out, .004, pitch * ratio, level * strength, 0, false, fade);
  rush(out, { low: 700, high: 2600, level: level * 2.2, seed: pitch, envelope: t => Math.sin(Math.PI * clamp(t * out[0].length / SOUND_RATE / .11, 0, 1)) ** 2 });
}
const pop = t => Math.sin(Math.PI * Math.min(1, t * 1.02)) ** .6;
/** name: renders the sound as [left, right]. Loops: stream, trickle and pour. */
export const SOUNDS = Object.freeze({
  // A faucet wide open into the sink.
  stream() {
    const out = stereo(5);
    rush(out, { low: 500, high: 3600, level: .5, seed: 3 });
    bubbles(out, { count: 1500, low: 420, high: 2600, level: .16, seed: 5, loop: true, spread: .5 });
    return finish(out, .5, false);
  },
  // The thin stream of a faucet that is nearly shut: single drops and bubbles.
  trickle() {
    const out = stereo(5);
    rush(out, { low: 900, high: 3000, level: .07, seed: 11 });
    bubbles(out, { count: 210, low: 520, high: 1900, level: .3, seed: 13, loop: true, spread: .4 });
    return finish(out, .42, false);
  },
  // Water over the rim and onto the floor.
  pour() {
    const out = stereo(5);
    rush(out, { low: 160, high: 2400, level: .7, seed: 19 });
    bubbles(out, { count: 1300, low: 210, high: 1300, level: .2, seed: 23, loop: true, spread: .9 });
    return finish(out, .6, false);
  },
  // The handle turns, and a marimba counts the taps up: one, two, three.
  turn1() { const out = stereo(.7); handle(out, 1150, .12); note(out, 'marimba', 67, .012, .2); return finish(out, .4); },
  turn2() { const out = stereo(.7); handle(out, 1290, .12); note(out, 'marimba', 72, .012, .2); return finish(out, .4); },
  closed() {
    const out = stereo(1.3);
    handle(out, 980, .16); note(out, 'marimba', 76, .012, .2); note(out, 'marimba', 64, .012, .12);
    note(out, 'glockenspiel', 88, .1, .07, { pan: .3 }); note(out, 'glockenspiel', 91, .2, .07, { pan: -.3 });
    return finish(out, .46);
  },
  // A faucet springs open: a squeak of the handle and the first gush.
  open() {
    const out = stereo(.6);
    voice(out, .01, .13, .07, t => 620 + 420 * t, t => Math.sin(Math.PI * t) ** 1.5, 1500);
    rush(out, { low: 400, high: 3200, level: .5, seed: 29, envelope: t => clamp((t - .12) / .1, 0, 1) * (1 - t) ** 2 });
    bubbles(out, { count: 40, low: 500, high: 1800, level: .18, seed: 31, when: r => .15 + .6 * r });
    return finish(out, .3);
  },
  // The last water runs down the drain.
  drain() {
    const out = stereo(1.7);
    bubbles(out, { count: 85, low: 170, high: 620, level: .5, seed: 37, when: r => r ** .8 * .9, spread: .3 });
    rush(out, { low: 200, high: 900, level: .35, seed: 41, envelope: t => Math.sin(Math.PI * t) ** 2 });
    return finish(out, .3);
  },
  // The sink is nearly full.
  warning() {
    const out = stereo(.9);
    for (const [pitch, at] of [[79, 0], [74, .16], [79, .32], [74, .48]]) note(out, 'marimba', pitch, at, .2, { seconds: .1 });
    return finish(out, .34);
  },
  // A rubber duck, squeezed twice.
  quack() {
    const out = stereo(.5);
    for (const [at, top, seconds] of [[.005, 1180, .13], [.19, 1320, .2]])
      voice(out, at, seconds, .2, t => top * (.72 + .28 * Math.sin(Math.PI * Math.min(1, t * 1.5))), pop, 2300);
    return finish(out, .34);
  },
  plop() {
    const out = stereo(1.1);
    bubble(out, .01, 190, .8, 0); bubble(out, .05, 310, .5, -.2); bubble(out, .09, 430, .35, .3);
    rush(out, { low: 250, high: 3400, level: 1.1, seed: 43, envelope: t => Math.min(1, t * 40) * Math.exp(-t * 9) });
    bubbles(out, { count: 70, low: 380, high: 1700, level: .3, seed: 47, when: r => .04 + .75 * r * r });
    return finish(out, .5);
  },
  cheer() {
    const out = stereo(3.2);
    [60, 64, 67, 72, 76, 79].forEach((pitch, i) => note(out, 'marimba', pitch, i * .09, .15 + i * .012, { pan: -.4 + i * .16 }));
    for (const pitch of [60, 67, 72, 76]) note(out, 'harp', pitch, .62, .12, { seconds: 1.2 });
    [84, 88, 91, 96].forEach((pitch, i) => note(out, 'glockenspiel', pitch, .62 + i * .11, .075, { pan: .5 - i * .3 }));
    return finish(out, .5);
  },
  ohno() {
    const out = stereo(1.8);
    for (const [pitch, at, seconds] of [[67, 0, .26], [66, .3, .26], [65, .6, .75]]) { note(out, 'clarinet', pitch, at, .2, { seconds }); note(out, 'pizzicato', pitch - 12, at, .14); }
    return finish(out, .36);
  },
  sparkle() { const out = stereo(1.6); [91, 96, 100, 103].forEach((pitch, i) => note(out, 'musicBox', pitch, i * .07, .1, { pan: i * .3 - .45 })); return finish(out, .2); },
});

/** The echo of a tiled room, as an impulse for a ConvolverNode. */
export function renderRoom() {
  const out = stereo(.9);
  out.forEach((channel, ear) => {
    const noise = createNoise(53 + ear);
    for (let i = 0, soft = 0; i < channel.length; i++) {
      const t = i / SOUND_RATE, open = .75 * Math.exp(-t * 2.2) + .12; // the highs fade first
      soft += (noise() - soft) * open;
      channel[i] = soft * Math.exp(-t * 7.6) * Math.min(1, t * 90);
    }
    for (const ms of [11, 17, 23, 31]) channel[Math.round((ms + ear * 1.7) / 1000 * SOUND_RATE)] += .5 * Math.exp(-ms / 30);
  });
  return out;
}

// Bath time: a light, bouncing tune of the game's own, under the water and the taps.
const { C, Dm, F, G, Am } = CHORDS;
const SPLASH = theme(4, [C, Am, F, G, C, Am, Dm, G],
  '72:.5 76:.5 79 76 - | 81:.5 79:.5 76 72 - | 77:.5 76:.5 77 81 77 | 79:2 - 74 | 76:.5 79:.5 84 79 - | 81:.5 84:.5 81 76 - | 77 74:.5 77:.5 81 77 | 79:3 -');
const FLOAT = theme(4, [F, C, Dm, Am, F, C, G, C],
  '81:1.5 79:.5 77 - | 79:1.5 77:.5 76 - | 77 81 77 74 | 76:3 - | 81:.5 84:.5 81 77 - | 79:.5 84:.5 79 76 - | 74:.5 77:.5 79 77 74 | 72:3 -');
export const BATH_TIME = Object.freeze({ beat: .43, beatsPerBar: 4, room: .16, loudness: .02, sections: [
  play(SPLASH, lead('marimba', .8), plucks(.34), bass(.4), twinkle(.07)),
  play(FLOAT, lead('clarinet', .42), second('musicBox', .16), ripple('harp', .24), bass(.42), shaker(.06)),
  play(SPLASH, lead('pizzicato', .72), ripple('marimba', .16), bass(.42), shaker(.07), twinkle(.07)),
] });
