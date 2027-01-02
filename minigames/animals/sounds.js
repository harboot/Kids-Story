// The farm's own sounds and tune, made with ../shared/synth.js: every animal has its own voice.
import { bubble, finish, note, rush, stereo, TAU, voice } from '../shared/synth.js';
import { CHORDS, bass, blocks, plucks, ripple, shaker, strum } from '../../core/band.js';
import { lead, play, second, theme } from '../../core/score-parts.js';

const arch = t => Math.sin(Math.PI * Math.min(1, t * 1.02)) ** .6, soft = t => Math.sin(Math.PI * t) ** .8;
const call = (seconds, peak, draw) => () => { const out = stereo(seconds); draw(out); return finish(out, peak); };
/** Munching: three crunches and a bright note on top; five right foods in a row climb a scale. */
const yum = pitch => call(1.1, .42, out => {
  [0, .14, .28].forEach((at, i) => { rush3(out, at, 31 + i); bubble(out, .01 + at, 300 - 40 * i, .22, 0, false, 46); });
  note(out, 'marimba', pitch, .06, .2); note(out, 'glockenspiel', pitch + 12, .16, .06, { pan: .25 });
});
function rush3(out, at, seed) { const from = at / (out[0].length / 32000); rush(out, { low: 900, high: 4200, level: .55, seed, envelope: t => t < from ? 0 : Math.min(1, (t - from) * 300) * Math.exp(-(t - from) * 46) }); }
export const SCALE = Object.freeze([67, 69, 72, 74, 76]);

/** name: renders the sound as [left, right]. An animal's own name is its "I am hungry!". */
export const SOUNDS = Object.freeze({
  rabbit: call(.6, .2, out => { [0, .13, .3].forEach((at, i) => voice(out, .01 + at, .1, .14, t => 880 + 160 * i + 220 * Math.sin(Math.PI * t), soft, 2300)); }),
  chicken: call(.62, .26, out => { for (const [at, pitch, long] of [[.01, 430, .1], [.19, 410, .1], [.36, 480, .18]]) voice(out, at, long, .2, t => pitch * (1.12 - .34 * t), arch, 1150); }),
  cow: call(1.1, .34, out => voice(out, .01, .98, .22, t => 150 + 52 * Math.sin(Math.PI * Math.min(1, t * 1.15)) - 18 * t, t => Math.min(1, t * 9) * Math.min(1, (1 - t) * 4), 480)),
  cat: call(.85, .26, out => voice(out, .01, .72, .2, t => 520 + 330 * Math.sin(Math.PI * Math.min(1, t * 1.2)) - 90 * t, t => Math.min(1, t * 12) * (1 - t) ** .7, 1500)),
  duck: call(.7, .28, out => { [0, .2, .38].forEach((at, i) => voice(out, .01 + at, .14, .2, t => (330 - 14 * i) * (1.1 - .3 * t), arch, 1750)); }),
  sheep: call(.95, .28, out => voice(out, .01, .82, .2, t => 330 - 30 * t + 15 * Math.sin(TAU * 7.5 * t), t => Math.min(1, t * 14) * Math.min(1, (1 - t) * 5) * (.68 + .32 * Math.sin(TAU * 7.5 * t)), 950)),
  tortoise: call(.8, .26, out => { voice(out, .01, .26, .2, t => 215 + 30 * t, soft, 620); voice(out, .34, .36, .2, t => 250 - 50 * t, soft, 620); }),
  heron: call(.7, .24, out => { [0, .24].forEach(at => voice(out, .01 + at, .2, .2, t => 560 * (1.08 - .36 * t) + 26 * Math.sin(TAU * 9 * t), arch, 1350)); }),
  // A food flies through the air.
  toss: call(.45, .22, out => { rush(out, { low: 400, high: 2400, level: .5, seed: 41, envelope: t => Math.sin(Math.PI * t) ** 2 }); voice(out, .01, .3, .05, t => 420 + 520 * t, soft, 1200); }),
  ...Object.fromEntries(SCALE.map((pitch, i) => ['yum' + (i + 1), yum(pitch)])),
  // "Uh-uh": not this one. Friendly, never a buzzer.
  nope: call(.8, .26, out => { voice(out, .28, .15, .18, t => 300 - 20 * t, soft, 800); voice(out, .47, .2, .18, t => 245 - 30 * t, soft, 800); note(out, 'pizzicato', 55, .28, .1); note(out, 'pizzicato', 51, .47, .1); }),
  hop: call(.5, .24, out => { for (const [at, pitch] of [[.005, 72], [.13, 79]]) note(out, 'marimba', pitch, at, .16); bubble(out, .01, 240, .2, 0, false, 34); }),
  cheer: call(3.2, .5, out => {
    [60, 64, 67, 72, 76, 79].forEach((pitch, i) => note(out, 'marimba', pitch, .005 + i * .09, .15 + i * .012, { pan: -.4 + i * .16 }));
    for (const pitch of [60, 64, 67, 72]) note(out, 'guitar', pitch, .62, .14, { seconds: 1.2 });
    [84, 88, 91, 96].forEach((pitch, i) => note(out, 'glockenspiel', pitch, .62 + i * .11, .07, { pan: .5 - i * .3 }));
  }),
  ohno: call(1.8, .36, out => { for (const [pitch, at, seconds] of [[67, .005, .26], [65, .3, .26], [64, .6, .75]]) { note(out, 'clarinet', pitch, at, .2, { seconds }); note(out, 'pizzicato', pitch - 12, at, .14); } }),
  sparkle: call(1.6, .2, out => [84, 88, 91, 96].forEach((pitch, i) => note(out, 'musicBox', pitch, .005 + i * .07, .1, { pan: i * .3 - .45 }))),
});

// Dinner at the Barn: a bouncy tune of the game's own.
const { C, Dm, F, G, Am } = CHORDS;
const TROT = theme(4, [C, F, C, G, C, F, G, C],
  '72:.5 76:.5 79 76 72 | 77:.5 76:.5 74 72 69 | 72:.5 76:.5 79 76 79 | 74:2 - 79 | 76:.5 79:.5 84 79 76 | 81:.5 79:.5 77 74 72 | 71 74:.5 77:.5 76 74 | 72:3 -');
const MEADOW = theme(4, [Am, F, C, G, Am, Dm, G, C],
  '76:1.5 74:.5 72 69 | 72:1.5 69:.5 65 - | 67 72 76 79 | 74:3 - | 81:1.5 79:.5 76 72 | 77:1.5 74:.5 69 - | 71:.5 74:.5 79 77 74 | 72:3 -');
export const BARN_DINNER = Object.freeze({ beat: .43, beatsPerBar: 4, room: .12, loudness: .02, sections: [
  play(TROT, lead('guitar', .85), strum(.16), bass(.42), blocks(.07)),
  play(MEADOW, lead('whistle', .28), second('clarinet', .13), ripple('guitar', .22), bass(.42), shaker(.06)),
  play(TROT, lead('marimba', .72), plucks(.28), strum(.1), bass(.42), shaker(.07)),
] });
