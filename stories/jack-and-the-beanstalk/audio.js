import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

export const SOUNDS = Object.freeze({
  podPop: bell([76, 84, 79], .035, { step: .18 }),
  frogCroak: [tone(58, 48, .22, .035, .42), tone(59, 51, .19, .03, .75)],
  cloudSneeze: [noise(75, 59, .39, .045, .49), ...bell([88, 84, 86], .022, { step: .11 }).map(([p, o, t]) => [p, o, t + .9])],
  tapeZip: [noise(70, 83, .68, .027, .08), noise(85, 59, .52, .025, 1.12)],
  wormPop: bell([72, 81], .033, { step: .16 }),
  bootTalk: [.24, .58, 1.24, 1.56].map((t, i) => tone(i < 2 ? 60 : 49, 43, .16, .035, t)),
  armorChirp: [tone(65, 58, .16, .036, .17), tone(85, 91, .13, .036, .53), tone(88, 81, .17, .031, .78)],
  teaHiccup: [.31, .68, 1.06].map((t, i) => tone(61 + i * 5, 72 + i * 4, .15, .033, t)),
  signSpin: [noise(65, 78, .56, .033, .22), ...bell([71, 76], .026, { step: .22 })],
  sleepyBells: [0, 1, 2].map(i => tone(73 + i * 4, 69 + i * 4, .43, .034, .25 + i * .28)),
  goldHen: [tone(73, 64, .16, .033, .16), tone(75, 68, .17, .036, .39), tone(76, 68, .18, .025, .59)],
  goldEgg: bell([77, 81, 89], .041, { step: .14, duration: .37 }),
  goldHarp: bell([65, 69, 72, 77, 81, 77, 72, 69, 65], .037, { step: .39, duration: .78 }),
  giantSnore: [tone(45, 37, .66, .04, .12, .19), noise(52, 43, .64, .028, .62, .85, .13), tone(42, 36, .58, .026, 1.28, .19)],
  teaSteam: [noise(72, 83, .53, .042, .05, .93, .17), tone(81, 85, .29, .028, .29)],
  skyLeaf: [noise(80, 66, .47, .032, .12), tone(64, 70, .18, .026, .35)],
  skyPuff: [noise(73, 90, .63, .032, .06, .8, .12), ...bell([84, 88], .022, { step: .17 })],
  skyReveal: bell([65, 69, 72, 77, 81], .038, { step: .22, duration: .49 }),
  skyKnock: [tone(43, 36, .21, .045, .23), tone(45, 37, .27, .04, .66)],
  beanToss: [noise(79, 65, .27, .03), ...bell([74, 77, 81], .034, { step: .19 })],
  soilCrack: [noise(57, 47, .22, .052), noise(62, 43, .36, .04, .18)],
  stalkRise: [noise(59, 78, 1.75, .04, .16, .9, .22), ...bell([60, 65, 69, 72, 77, 81], .04, { step: .25 })],
  windowLight: bell([77, 81], .026, { step: .12 }),
  beans: bell([76, 81, 84], .042, { step: .15, duration: .38 }),
  pocket: [noise(73, 64, .18, .027), tone(81, 74, .24, .032, .1)],
  cart: [noise(59, 48, .32, .035), tone(61, 55, .22, .022, .33)],
  pail: [tone(74, 73, .28, .035), tone(81, 77, .2, .02, .1)],
  rope: [noise(70, 62, .24, .024)],
  moo: [tone(47, 44, .63, .047), tone(59, 54, .4, .014, .12)],
  steps: [0, .42, .85, 1.28, 1.71, 2.1].map(t => noise(56, 44, .1, .022, t, 1, .015)),
  wave: bell([67, 72, 76], .032, { step: .16 }),
  door: [noise(58, 67, .21, .03), noise(65, 51, .15, .035, 1.35)],
  feed: [
    noise(81, 67, .34, .029, .02, 1, .017),
    tone(73, 68, .13, .025, .71), tone(71, 67, .12, .025, .93), tone(72, 65, .12, .028, 1.12),
  ],
  waterBed: [noise(78, 65, .75, .037, .34, 1, .12), ...bell([76, 81, 88], .03, { step: .13 }).map(([pitch, options, offset]) => [pitch, options, 1.06 + offset])],
  sparrow: [tone(89, 95, .13, .033, .15), tone(93, 87, .15, .03, .34), tone(90, 95, .21, .03, .93)],
  well: [noise(58, 72, .35, .037), noise(81, 69, .18, .04, 1.47), tone(78, 73, .19, .031, 1.52)],
  mill: [noise(69, 58, 1.15, .036, .15, .85, .29), tone(55, 52, .21, .019, .47)],
  cloth: [noise(79, 63, .67, .033, .15, .75, .1), noise(75, 65, .39, .023, .85, .8, .085)],
  apples: bell([69, 73, 76], .034, { step: .17, duration: .21, wave: 'triangle' }),
  cluck: [tone(70, 64, .15, .035), tone(71, 66, .12, .031, .19), tone(73, 65, .18, .039, .39)],
  garden: [noise(82, 67, .55, .024, .13, 1.2, .1), tone(83, 86, .17, .021, .39)],
  leaves: [noise(77, 62, 1.1, .025, .2, 1.3, .2)],
});

export const music = Object.freeze({
  beat: .53,
  beatsPerBar: 3,
  bars: [
    { chord: [48, 52, 55], melody: [[0, 67], [1, 72], [2, 74]] },
    { chord: [45, 48, 52], melody: [[0, 76], [1.5, 72]] },
    { chord: [41, 45, 48], melody: [[0, 69], [1, 72], [2, 69]] },
    { chord: [43, 47, 50], melody: [[0, 67], [1, 65], [2, 62]] },
  ],
  accompaniment: [
    { voices: [0], duration: .49, level: .033, wave: 'triangle' },
    { voices: [1, 2], offset: 1, spread: .55, duration: .38, level: .022, wave: 'sine' },
  ],
  melody: [{ duration: .42, level: .036, wave: 'sine', attack: .04 }],
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
