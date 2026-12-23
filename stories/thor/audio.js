import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

// Sounds of "Thor and the Missing Hammer": the hammer, soft thunder, goats and horns.
export const SOUNDS = Object.freeze({
  morning: bell([62, 69, 74, 77], .022, { step: .34, duration: .9 }),
  hello: [tone(50, 55, .22, .034), tone(55, 62, .3, .03, .22)],
  steps: Array.from({ length: 6 }, (_, i) => noise(i % 2 ? 50 : 47, 40, .1, .034, i * .44, 2)),
  swing: [noise(54, 72, .9, .026, 0, .9, .25)],
  throw: [noise(62, 84, .5, .036, 0, 1.1), tone(57, 69, .3, .022)],
  spin: Array.from({ length: 5 }, (_, i) => noise(72, 66, .3, .018, i * .5, 1.2, .1)),
  knock: [noise(60, 46, .22, .042, 0, 2.4), noise(56, 44, .14, .032, .2, 2.4), noise(58, 45, .12, .026, .42, 2.4)],
  clang: [...bell([74, 81, 86], .028, { step: .015, duration: .9, wave: 'triangle' }), noise(70, 60, .1, .034, 0, 2)],
  thunder: [noise(74, 58, .35, .03, 0, .8), noise(46, 36, 1.7, .045, .12, .7, .15), tone(38, 33, 1.4, .03, .15)],
  spark: bell([86, 91, 93, 98], .018, { step: .07, duration: .3 }),
  laugh: [tone(50, 46, .18, .038), tone(52, 47, .18, .036, .27), tone(53, 48, .18, .034, .54), tone(50, 45, .3, .032, .81)],
  cheer: bell([69, 74, 77, 81], .026, { step: .13, duration: .42 }),
  giggle: [tone(76, 84, .1, .028), tone(78, 86, .1, .028, .17), tone(79, 88, .12, .028, .34)],
  stack: [0, .3, .6].map((at, i) => noise(52 + i * 4, 48 + i * 4, .1, .03, at, 3)),
  bleat: [tone(66, 63, .14, .03), tone(65, 62, .14, .03, .15), tone(66, 61, .32, .028, .3)],
  goatBell: bell([88, 86, 88], .022, { step: .2, duration: .4 }),
  horn: [tone(45, 50, 1.1, .036, 0, .15), tone(50, 57, 1, .032, .9, .12)],
  runes: bell([57, 62, 64, 69, 74], .026, { step: .2, duration: .9, wave: 'triangle' }),
  apple: bell([79, 81, 86, 90], .02, { step: .13, duration: .5 }),
  raven: [noise(68, 60, .2, .034, 0, 3.4), noise(69, 60, .24, .032, .34, 3.4)],
  snore: [noise(44, 50, 1, .036, 0, 1.6, .35), noise(56, 48, .8, .02, 1.05, 1.2, .2)],
  yawn: [tone(48, 55, .5, .03), tone(55, 43, .8, .032, .5)],
  pat: [0, .48, .96].map(at => noise(50, 44, .09, .036, at, 2)),
  gasp: [noise(66, 80, .28, .032, 0, 1.2), tone(57, 69, .26, .03, .05)],
  huh: [tone(48, 47, .2, .032), tone(50, 58, .34, .032, .26)],
  hmm: [tone(47, 45, .5, .03), tone(45, 49, .5, .028, .55)],
  shout: [tone(50, 59, .4, .04), tone(59, 52, .7, .038, .4), noise(44, 36, .9, .03, .3, .8, .1)],
  rustle: [0, .3, .62, .95].map((at, i) => noise(72 + i % 2 * 4, 66, .24, .024, at, 1, .06)),
  plop: [tone(69, 57, .14, .032), noise(56, 46, .12, .03, .42, 2.4)],
  clink: bell([88, 93], .024, { step: .4, duration: .35 }),
  chirp: [tone(88, 95, .09, .026), tone(91, 98, .09, .026, .14), tone(88, 96, .12, .024, .3)],
  creak: [tone(43, 46, .35, .028), noise(52, 48, .25, .024, .3, 3)],
  empty: bell([81, 76, 72], .024, { step: .22, duration: .6 }),
  curtain: [noise(70, 78, .6, .022, 0, .9, .15), ...bell([81, 86], .016, { step: .2, duration: .5 })],
  chest: [tone(41, 47, .4, .03), ...bell([79, 84, 88], .02, { step: .12, duration: .4 }).map(([p, o, at]) => [p, o, at + .35])],
  fire: [noise(62, 70, .7, .028, 0, .8, .15), noise(80, 76, .06, .03, .3, 3), noise(82, 78, .06, .026, .62, 3)],
  shield: bell([64, 69, 74], .026, { step: .16, duration: .8, wave: 'triangle' }),
  mug: [noise(66, 60, .08, .034, 0, 3), noise(68, 60, .08, .03, .26, 3), ...bell([84], .016, { duration: .4 })],
  candles: bell([74, 78, 81, 86], .018, { step: .14, duration: .6 }),
  hen: [0, .16, .32, .5].map((at, i) => tone(i === 3 ? 79 : 72, i === 3 ? 86 : 75, i === 3 ? .26 : .08, .026, at)),
  wings: [0, .34, .68, 1.02].map(at => noise(60, 50, .24, .032, at, 1, .08)),
  soar: [noise(58, 74, 1.4, .026, 0, .8, .4), ...bell([74, 78, 81, 86], .02, { step: .2, duration: .6 }).map(([p, o, at]) => [p, o, at + .3])],
  hey: [tone(60, 67, .16, .032), tone(67, 64, .3, .03, .18)],
  well: [tone(45, 49, .5, .026), noise(74, 60, .3, .026, .9, 1.4)],
  bees: [tone(58, 60, .9, .018), tone(60, 57, .9, .016, .5)],
  rainbow: bell([62, 66, 69, 74, 78, 81, 86], .022, { step: .13, duration: .7 }),
});

// A steady, brave tune in D dorian over an open fifth, like a lyre by the fire.
export const music = Object.freeze({
  beat: .46,
  beatsPerBar: 4,
  bars: [
    { chord: [50, 57, 62], melody: [[0, 74], [1, 77], [2, 76], [3, 74]] },
    { chord: [48, 55, 60], melody: [[0, 72], [1, 76], [2, 79]] },
    { chord: [53, 57, 60], melody: [[0, 77], [1, 76], [2, 74], [3, 72]] },
    { chord: [50, 57, 62], melody: [[0, 74], [2, 69], [3, 74]] },
  ],
  accompaniment: [
    { voices: [0], duration: .5, level: .03, wave: 'triangle' },
    { voices: [1, 2], offset: 2, spread: .46, duration: .34, level: .018, wave: 'sine' },
  ],
  melody: [{ duration: .4, level: .028, wave: 'triangle', attack: .02 }],
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
