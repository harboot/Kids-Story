import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

// Sounds of "Meet the Robots".
export const SOUNDS = Object.freeze({
  hello: bell([74, 79, 83], .026, { step: .14, duration: .35 }),
  cheer: bell([67, 71, 74, 79, 83], .026, { step: .13, duration: .45 }),
  giggle: [0, .17, .34, .56].map((at, i) => tone(79 + i % 2 * 4, 75 + i % 2 * 4, .12, .024, at, .01)),
  boot: [tone(48, 72, .7, .022, 0, .1), ...bell([72, 79, 84], .022, { step: .13, duration: .4 }).map(([pitch, options, at]) => [pitch, options, at + .7])],
  toot: [tone(76, 76, .12, .026, 0, .008), tone(83, 83, .16, .026, .17, .008)],
  beep: bell([86, 91], .028, { step: .14, duration: .25 }),
  whirr: [...Array.from({ length: 10 }, (_, i) => tone(52 + i % 2, 53 + i % 2, .22, .016, i * .2, .04)), noise(72, 76, 2, .012, 0, .7, .3)],
  crunch: [0, .09, .2].map((at, i) => noise(88 - i * 5, 74, .08, .032, at, 1.6, .004)),
  sweep: [0, .34, .68, 1.02].map(at => noise(78, 86, .24, .024, at, .9, .06)),
  uhoh: [tone(67, 65, .2, .026, 0, .02), tone(60, 57, .4, .026, .3, .03)],
  charge: bell([72, 76, 79, 84], .024, { step: .12, duration: .6 }),
  sparkle: bell([84, 88, 91, 96], .016, { step: .12, duration: .6 }),
  alert: [0, .3, .6].map(at => tone(81, 81, .14, .024, at, .008)),
  meow: [tone(76, 84, .18, .028, 0, .03), tone(84, 72, .38, .028, .18, .03)],
  pop: [tone(67, 79, .12, .028, 0, .008), ...bell([84], .016, { duration: .4 })],
  click: [noise(84, 78, .05, .034, 0, 2, .003), tone(84, 84, .1, .018, .06, .004)],
  rustle: [noise(76, 84, .7, .02, 0, .7, .2)],
  chime: bell([76, 72, 74, 67], .024, { step: .3, duration: .9 }),
  creak: [tone(70, 78, .6, .018, 0, .15), tone(78, 70, .7, .018, .7, .15)],
  belt: [...Array.from({ length: 10 }, (_, i) => noise(52 + i % 2 * 4, 48, .1, .022, i * .2, 1.2, .02)), tone(40, 42, 2, .012, 0, .2)],
  servo: [tone(60, 72, .5, .018, 0, .08), tone(72, 66, .4, .016, .5, .06)],
  clunk: [noise(48, 40, .18, .034, 0, .8, .008), ...bell([72], .018, { duration: .3 })],
  zap: [0, .09, .16, .3, .37].map((at, i) => noise(94 - i % 2 * 8, 80, .06, .026, at, 2.4, .003)),
  honk: [0, .3].flatMap(at => [tone(67, 67, .2, .026, at, .02), tone(71, 71, .2, .022, at, .02)]),
  spray: [noise(84, 80, 1.6, .02, 0, .7, .15)],
  tumble: [0, .14, .3].map(at => noise(62, 46, .1, .028, at, 1.1, .006)),
  lift: [tone(52, 67, .6, .022, 0, .08), ...bell([84], .016, { duration: .4 }).map(([pitch, options, at]) => [pitch, options, at + .6])],
  boing: [tone(50, 74, .26, .034, 0, .008), tone(74, 60, .34, .024, .26, .02)],
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
