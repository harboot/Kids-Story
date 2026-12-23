import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

// Sounds of "When I Grow Up".
export const SOUNDS = Object.freeze({
  hello: bell([67, 72, 76], .026, { step: .16, duration: .4 }),
  giggle: [tone(76, 84, .1, .03), tone(78, 86, .1, .03, .16), tone(80, 88, .12, .03, .32)],
  cheer: bell([67, 72, 76, 79, 84], .026, { step: .13, duration: .45 }),
  hop: [tone(60, 74, .18, .03), noise(56, 48, .08, .03, .3, 2)],
  alarm: bell([81, 81, 81, 81, 81], .04, { step: .24, duration: .4, wave: 'triangle' }),
  slide: [noise(82, 62, 1.1, .03, 0, 1.2, .1), tone(79, 60, 1.1, .018)],
  engine: [tone(36, 43, 1.8, .034, 0, .3), noise(44, 50, 1.8, .022, 0, 1.4, .3)],
  siren: [tone(69, 76, .5, .022, 0, .1), tone(76, 69, .5, .022, .5, .1), tone(69, 76, .5, .022, 1, .1), tone(76, 69, .5, .022, 1.5, .1)],
  spray: [noise(80, 84, 1.8, .034, 0, .7, .15)],
  sizzle: [noise(94, 86, .9, .024, 0, 1.4, .05)],
  ladder: [tone(50, 62, 1.1, .022, 0, .15), noise(70, 72, .06, .022, .2, 4), noise(70, 72, .06, .022, .5, 4), noise(70, 72, .06, .022, .8, 4)],
  meow: [tone(74, 81, .22, .03), tone(81, 72, .36, .028, .2)],
  purr: Array.from({ length: 8 }, (_, i) => noise(46, 44, .09, .026, i * .14, 2)),
  bark: [noise(64, 56, .12, .036, 0, 2), tone(62, 52, .12, .03), noise(66, 58, .12, .034, .32, 2), tone(64, 54, .12, .03, .32)],
  splash: [noise(84, 62, .5, .032, 0, 1.4), ...bell([84, 88, 91], .02, { step: .1 })],
  rainbow: bell([72, 76, 79, 84, 88, 91], .022, { step: .11, duration: .6 }),
  clang: bell([64, 71], .03, { step: .02, duration: .5, wave: 'triangle' }),
  doorbell: bell([79, 75], .03, { step: .32, duration: .7 }),
  wheels: [noise(66, 68, 1.6, .014, 0, 3, .3), tone(84, 86, .1, .012, .3), tone(84, 86, .1, .012, .9)],
  heartbeat: [0, .9].flatMap(at => [tone(43, 38, .16, .05, at, .02), tone(40, 35, .2, .04, at + .24, .02)]),
  sticker: [noise(76, 84, .16, .03, 0, 1.4), ...bell([84, 88, 91], .024, { step: .09, duration: .4 })],
  teddy: [tone(55, 62, .25, .034), tone(62, 57, .35, .03, .26)],
  aah: [tone(64, 66, .3, .03), tone(66, 65, .7, .032, .28)],
  click: [noise(92, 92, .04, .03, 0, 5)],
  tock: [tone(70, 58, .09, .045, 0, .005), noise(74, 66, .05, .024, 0, 3)],
  pop: [tone(66, 86, .1, .04, 0, .01), ...bell([83, 88], .022, { step: .08, duration: .3 })],
  creak: [tone(57, 62, .3, .024), tone(62, 57, .3, .022, .5), tone(57, 62, .3, .02, 1)],
  chime: bell([79, 84, 88, 91, 96], .024, { step: .16, duration: .6 }),
  bubbles: [tone(72, 84, .12, .026), tone(76, 88, .1, .022, .16), tone(79, 91, .1, .02, .3)],
  bones: [noise(84, 78, .06, .034, 0, 4), noise(86, 80, .06, .034, .16, 4), noise(82, 76, .06, .034, .32, 4), noise(88, 82, .06, .03, .48, 4)],
  ding: bell([84, 91], .03, { step: .1, duration: .6 }),
  boing: [tone(55, 74, .3, .03), tone(74, 60, .35, .024, .3)],
  whistle: [0, .32].flatMap(at => [tone(96, 97, .26, .03, at, .02), noise(98, 98, .26, .018, at, 6)]),
  brakes: [tone(88, 80, .5, .012), noise(60, 48, .7, .024, 0, 1.4)],
  quack: [tone(67, 60, .14, .036), tone(66, 59, .14, .034, .22), tone(79, 74, .1, .02, .5), tone(80, 75, .1, .02, .64), tone(78, 73, .1, .02, .8)],
  copter: Array.from({ length: 12 }, (_, i) => noise(48, 42, .08, .036, i * .13, 1.6)),
  prop: [tone(34, 45, 1.6, .034, 0, .3), noise(46, 58, 1.6, .024, 0, 1.2, .3)],
  takeoff: [tone(38, 52, 3.4, .034, 0, .5), noise(48, 66, 3.6, .028, 0, .9, .6)],
  whoosh: [noise(56, 78, 1.1, .034, 0, .9, .35), noise(78, 60, 1.2, .024, .9, .9, .2)],
  radio: [noise(80, 80, .1, .02, 0, 3), tone(74, 74, .1, .024, .14), tone(79, 79, .14, .024, .28), noise(80, 80, .1, .018, .5, 3)],
  baa: [tone(62, 60, .16, .034), tone(63, 59, .16, .034, .17), tone(62, 57, .3, .032, .34)],
  whale: [tone(50, 62, .8, .034, 0, .2), tone(62, 53, .9, .032, .8, .1)],
  geese: [tone(65, 70, .16, .026), tone(66, 71, .16, .024, .3), tone(63, 68, .2, .022, .62)],
  honk: [tone(65, 65, .16, .034), tone(69, 69, .28, .034, .24)],
  burner: [noise(70, 78, 1.3, .034, 0, .8, .2)],
  flutter: Array.from({ length: 9 }, (_, i) => noise(78, 70, .07, .026, i * .13, 1.6)),
  rustle: [noise(78, 84, .3, .028, 0, 1.2, .08), noise(82, 74, .4, .024, .35, 1.2, .08)],
});

// A bright, marching tune.
export const music = Object.freeze({
  beat: .4,
  beatsPerBar: 4,
  bars: [
    { chord: [48, 55, 64], melody: [[0, 72], [1, 76], [2, 79], [3, 76]] },
    { chord: [53, 57, 60], melody: [[0, 77], [1, 76], [2, 72]] },
    { chord: [55, 59, 62], melody: [[0, 74], [1, 79], [2, 77], [3, 74]] },
    { chord: [48, 55, 64], melody: [[0, 76], [2, 72], [3, 67]] },
  ],
  accompaniment: [
    { voices: [0], duration: .3, level: .026, wave: 'triangle' },
    { voices: [1, 2], offset: 1, spread: .04, duration: .22, level: .016, wave: 'sine' },
  ],
  melody: [{ duration: .32, level: .026, wave: 'triangle', attack: .02 }],
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
