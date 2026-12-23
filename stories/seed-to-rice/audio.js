import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

// Sounds of "From Seed to Rice".
export const SOUNDS = Object.freeze({
  morning: [tone(79, 84, .16, .02), tone(83, 88, .16, .018, .24), tone(81, 86, .2, .018, .9), tone(84, 79, .22, .016, 1.2)],
  hello: bell([67, 72, 76], .026, { step: .16, duration: .4 }),
  giggle: [tone(76, 84, .1, .03), tone(78, 86, .1, .03, .16), tone(80, 88, .12, .03, .32)],
  cheer: bell([67, 72, 76, 79, 84], .026, { step: .13, duration: .45 }),
  steps: Array.from({ length: 7 }, (_, i) => noise(56, 48, .1, .022, i * .4, 1.8)),
  scoop: [noise(78, 88, .5, .03, 0, 1.1, .1)],
  seeds: Array.from({ length: 12 }, (_, i) => noise(92 - i % 4, 86, .07, .018, i * .1, 3)),
  coins: bell([91, 96, 93, 98], .024, { step: .13, duration: .3 }),
  tray: [tone(52, 48, .14, .034), noise(76, 70, .3, .022, .05, 1.2)],
  sprout: bell([72, 74, 76, 79, 81, 84], .022, { step: .16, duration: .4 }),
  whoosh: [noise(58, 78, .8, .032, 0, .9, .3)],
  pop: [tone(66, 86, .1, .04, 0, .01), ...bell([83, 88], .022, { step: .08, duration: .3 })],
  rustle: [noise(78, 84, .3, .028, 0, 1.2, .08), noise(82, 74, .4, .024, .35, 1.2, .08)],
  creak: [tone(57, 62, .3, .024), tone(62, 57, .3, .022, .5), tone(57, 62, .3, .02, 1)],
  ding: bell([84, 91], .03, { step: .1, duration: .6 }),
  bike: bell([88, 91, 88, 91], .026, { step: .1, duration: .35 }),
  cluck: [tone(66, 60, .09, .03), tone(67, 61, .09, .03, .2), tone(68, 76, .24, .03, .42)],
  honk: [tone(62, 62, .16, .03), tone(62, 62, .24, .03, .26)],
  coconut: [noise(76, 84, .3, .024), tone(74, 50, .5, .026, .2), tone(48, 42, .14, .044, .75)],
  splash: [noise(74, 60, .35, .034, 0, 1, .02), tone(60, 72, .14, .022, .04)],
  plop: [tone(58, 76, .09, .036, 0, .01), noise(80, 72, .12, .018, .03, 1.4)],
  patter: Array.from({ length: 7 }, (_, i) => tone(60 + i * 2, 74 + i * 2, .08, .026, i * .17, .01)),
  moo: [tone(48, 44, .5, .04, 0, .08), tone(44, 42, .6, .036, .45, .05)],
  quack: [tone(66, 60, .1, .034), tone(66, 60, .1, .034, .2), tone(74, 68, .08, .022, .42), tone(75, 69, .08, .022, .56)],
  croak: [tone(46, 50, .12, .038), tone(46, 52, .12, .038, .2), tone(50, 57, .2, .032, .5)],
  wings: Array.from({ length: 6 }, (_, i) => noise(64, 58, .14, .022, i * .22, 1)),
  wheel: [tone(52, 56, .3, .022), noise(76, 68, .9, .024, .1, .8, .2), tone(56, 52, .3, .02, .6)],
  knock: [tone(67, 66, .1, .04), tone(67, 66, .1, .036, .2), tone(72, 71, .12, .036, .5), tone(67, 66, .14, .032, .8)],
  rain: [noise(80, 78, 3.6, .026, 0, .7, .8), ...Array.from({ length: 10 }, (_, i) => tone(84 + i * 5 % 9, 80, .06, .012, .4 + i * .3))],
  rainbow: bell([60, 64, 67, 72, 76, 79, 84], .024, { step: .14, duration: .6 }),
  reap: [noise(70, 88, .26, .034, 0, 1.4, .06), noise(84, 72, .2, .02, .2, 1.4)],
  engine: Array.from({ length: 16 }, (_, i) => tone(40 + i % 2 * 3, 38, .09, .03, i * .13, .01)),
  grain: Array.from({ length: 20 }, (_, i) => noise(90 - i % 5, 82, .08, .018, i * .1, 2.6)),
  sieve: [noise(80, 86, .3, .026, 0, 1.6, .06), noise(86, 78, .3, .024, .5, 1.6, .06)],
  chirp: Array.from({ length: 7 }, (_, i) => tone(92 + i * 5 % 7, 97 + i * 3 % 5, .07, .02, i * .13)),
  squeak: [tone(88, 95, .1, .026), tone(90, 98, .12, .024, .18)],
  gold: bell([64, 67, 71, 74, 76, 79, 83, 86], .02, { step: .22, duration: .8 }),
  thump: [tone(50, 40, .16, .044), noise(62, 54, .16, .024)],
  rumble: Array.from({ length: 12 }, (_, i) => noise(40 + i % 3 * 3, 36, .26, .034, i * .22, 1)),
  toot: [tone(67, 67, .3, .034, 0, .03), tone(71, 71, .3, .026, 0, .03), tone(67, 67, .5, .034, .42, .03), tone(71, 71, .5, .026, .42, .03)],
  whirr: [noise(60, 80, 1.6, .028, 0, .9, .5)],
  crack: [noise(82, 60, .12, .04, 0, 1.2, .01), noise(86, 64, .1, .03, .16, 1.2, .01), tone(64, 88, .14, .03, .3, .01)],
  shine: bell([79, 83, 86, 91, 95], .024, { step: .1, duration: .6 }),
  meow: [tone(76, 82, .16, .028, 0, .04), tone(82, 72, .36, .028, .16, .02)],
  coo: [tone(58, 62, .2, .03, 0, .05), tone(62, 57, .34, .03, .22, .05), tone(58, 62, .2, .026, .75, .05), tone(62, 57, .34, .026, .97, .05)],
  millsong: [0, 4, 7, 4, 9, 7, 4, 7, 12, 9, 7, 4, 2, 4, 0].flatMap((n, i) => [tone(60 + n, 60 + n, .2, .03, i * .3, .01), noise(i % 2 ? 80 : 46, i % 2 ? 76 : 40, .12, .024, i * .3, 1.2)]),
  breeze: [noise(72, 82, 1.4, .02, 0, .8, .5)],
});

// A calm village tune on five notes.
export const music = Object.freeze({
  beat: .46,
  beatsPerBar: 4,
  bars: [
    { chord: [48, 55, 60], melody: [[0, 76], [1, 79], [2, 81], [3, 79]] },
    { chord: [45, 52, 60], melody: [[0, 76], [2, 74], [3, 72]] },
    { chord: [43, 50, 59], melody: [[0, 74], [1, 76], [2, 79]] },
    { chord: [48, 55, 60], melody: [[0, 76], [1, 74], [2, 72]] },
  ],
  accompaniment: [
    { voices: [0], duration: .6, level: .026, wave: 'sine' },
    { voices: [1, 2], offset: 1, spread: .12, duration: .3, level: .015, wave: 'triangle' },
  ],
  melody: [{ duration: .5, level: .026, wave: 'sine', attack: .015 }],
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
