// The garden's own sounds and tune, made with ../shared/synth.js.
import { bubbles, clamp, finish, note, rush, stereo, voice } from '../shared/synth.js';
import { CHORDS, bass, plucks, ripple, shaker, twinkle } from '../../core/band.js';
import { lead, play, second, theme } from '../../core/score-parts.js';

// A shower from a watering can: a light rush with many small drops on leaves and soil.
function shower(out, seed, level = 1) {
  const fade = t => clamp(t / .12, 0, 1) * clamp((1 - t) / .45, 0, 1);
  rush(out, { low: 1100, high: 5200, level: .32 * level, seed, envelope: fade });
  bubbles(out, { count: 90, low: 700, high: 3000, level: .16 * level, seed: seed + 2, when: r => .04 + .8 * r });
}
// Taps climb a small scale: one, two, and the bloom on top.
const pour = (pitch, seed) => () => { const out = stereo(1); shower(out, seed); note(out, 'marimba', pitch, .01, .2); return finish(out, .36); };

export const SOUNDS = Object.freeze({
  pour1: pour(67, 61),
  pour2: pour(72, 67),
  bloom() {
    const out = stereo(1.9);
    shower(out, 71, .7); note(out, 'marimba', 76, .01, .2);
    [72, 76, 79, 84].forEach((pitch, i) => note(out, 'harp', pitch, .12 + i * .07, .13, { seconds: .9, pan: i * .25 - .4 }));
    [88, 91, 96].forEach((pitch, i) => note(out, 'glockenspiel', pitch, .4 + i * .09, .055, { pan: .4 - i * .4 }));
    return finish(out, .46);
  },
  // A flower in bloom giggles when it is tickled.
  giggle() {
    const out = stereo(.6);
    [0, .11, .22, .34].forEach((at, i) => voice(out, .01 + at, .085, .13, t => 760 + 90 * (i % 2) + 190 * Math.sin(Math.PI * t), t => Math.sin(Math.PI * t) ** 1.2, 1900));
    return finish(out, .22);
  },
  // "I am thirsty": two soft falling notes.
  thirsty() { const out = stereo(.9); note(out, 'clarinet', 76, .01, .16, { seconds: .16 }); note(out, 'clarinet', 71, .2, .16, { seconds: .32 }); return finish(out, .2); },
  // A flower has withered.
  wither() { const out = stereo(1.1); for (const [pitch, at] of [[69, 0], [65, .17], [62, .34]]) note(out, 'pizzicato', pitch, at + .005, .2); note(out, 'clarinet', 57, .36, .13, { seconds: .4 }); return finish(out, .32); },
  // Rain from the friendly cloud.
  rain() {
    const out = stereo(4);
    rush(out, { low: 700, high: 4200, level: .4, seed: 83, envelope: t => clamp(t / .15, 0, 1) * clamp((1 - t) / .3, 0, 1) });
    bubbles(out, { count: 620, low: 600, high: 2600, level: .2, seed: 89, when: r => .03 + .85 * r, spread: .95 });
    return finish(out, .36);
  },
  // Two flowers have withered: one more and the game is over.
  warning() { const out = stereo(.9); for (const [pitch, at] of [[77, 0], [72, .16], [77, .32], [72, .48]]) note(out, 'marimba', pitch, at + .005, .2, { seconds: .1 }); return finish(out, .34); },
  cheer() {
    const out = stereo(3.2);
    [65, 69, 72, 77, 81, 84].forEach((pitch, i) => note(out, 'marimba', pitch, .005 + i * .09, .15 + i * .012, { pan: -.4 + i * .16 }));
    for (const pitch of [65, 69, 72, 77]) note(out, 'harp', pitch, .62, .12, { seconds: 1.2 });
    [89, 93, 96, 101].forEach((pitch, i) => note(out, 'glockenspiel', pitch, .62 + i * .11, .07, { pan: .5 - i * .3 }));
    return finish(out, .5);
  },
  ohno() {
    const out = stereo(1.8);
    for (const [pitch, at, seconds] of [[69, .005, .26], [67, .3, .26], [65, .6, .75]]) { note(out, 'clarinet', pitch, at, .2, { seconds }); note(out, 'pizzicato', pitch - 12, at, .14); }
    return finish(out, .36);
  },
  sparkle() { const out = stereo(1.6); [89, 93, 96, 101].forEach((pitch, i) => note(out, 'musicBox', pitch, .005 + i * .07, .1, { pan: i * .3 - .45 })); return finish(out, .2); },
});

// Sunny Garden: a light walking tune of the game's own.
const { C, Dm, F, G, Am } = CHORDS;
const GROW = theme(4, [F, C, Dm, G, F, C, G, C],
  '69:.5 72:.5 77 76 72 | 72:.5 76:.5 79 76 - | 74:.5 77:.5 81 77 74 | 79:1.5 77:.5 74 - | 77:.5 76:.5 77 81 84 | 79:.5 76:.5 72 76 - | 74 77:.5 76:.5 74 71 | 72:3 -');
const BREEZE = theme(4, [Am, F, C, G, Am, F, G, C],
  '76:1.5 72:.5 69 - | 77:1.5 72:.5 69 - | 76 79 76 72 | 74:3 - | 76:.5 77:.5 76 72 - | 81:.5 79:.5 77 72 - | 79 77:.5 74:.5 71 74 | 72:3 -');
export const SUNNY_GARDEN = Object.freeze({ beat: .46, beatsPerBar: 4, room: .14, loudness: .02, sections: [
  play(GROW, lead('pizzicato', .8), ripple('guitar', .2), bass(.4), shaker(.05)),
  play(BREEZE, lead('whistle', .3), second('clarinet', .12), ripple('harp', .24), bass(.4), twinkle(.06)),
  play(GROW, lead('marimba', .75), plucks(.3), bass(.42), shaker(.06), twinkle(.06)),
] });
