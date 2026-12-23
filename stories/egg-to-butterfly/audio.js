import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

// Sounds of "From Egg to Butterfly".
export const SOUNDS = Object.freeze({
  morning: [tone(81, 86, .16, .018), tone(85, 90, .16, .016, .24), tone(83, 88, .2, .016, .9), tone(86, 81, .22, .014, 1.2)],
  flutter: Array.from({ length: 6 }, (_, i) => noise(70, 62, .12, .014, i * .22, .9, .04)),
  lay: [tone(67, 79, .3, .03), ...bell([79, 84], .024, { step: .14, duration: .5 }).map(([p, o, at]) => [p, o, at + .25])],
  shimmer: bell([74, 78, 81, 86, 90, 93], .02, { step: .1, duration: .7 }),
  hello: bell([74, 78, 81], .024, { step: .15, duration: .4 }),
  giggle: [tone(80, 88, .1, .026), tone(82, 90, .1, .026, .16), tone(84, 92, .12, .026, .32)],
  drip: [tone(92, 76, .12, .03, 0, .005), tone(88, 98, .14, .018, .12, .005)],
  splash: [noise(84, 70, .35, .03), tone(86, 74, .14, .026, .02, .005), tone(93, 81, .12, .018, .16, .005)],
  rainbow: bell([62, 66, 69, 74, 78, 81, 86], .022, { step: .11, duration: .8 }),
  breeze: [noise(70, 82, 1.6, .022, 0, .8, .5)],
  bells: bell([86, 81, 78, 83, 79, 74], .022, { step: .2, duration: .8 }),
  buzz: [tone(52, 57, .5, .022), tone(57, 53, .6, .022, .45), tone(53, 59, .4, .018, 1)],
  chirp: Array.from({ length: 6 }, (_, i) => noise(98, 100, .07, .016, i * .14, 4, .005)),
  roll: Array.from({ length: 8 }, (_, i) => noise(56 + i, 50, .09, .02, i * .17, 1.6)),
  wriggle: [tone(55, 67, .3, .035), tone(67, 60, .3, .028, .4), tone(60, 69, .3, .028, .8)],
  march: Array.from({ length: 10 }, (_, i) => tone(i % 2 ? 84 : 79, i % 2 ? 82 : 77, .05, .02, i * .16, .004)),
  boing: [tone(48, 64, .3, .045), tone(64, 57, .4, .025, .24)],
  puff: [noise(80, 92, 1, .022, 0, .8, .15), ...bell([90, 88, 93], .012, { step: .24, duration: .6 })],
  crack: [noise(94, 80, .07, .034, 0, 2.4, .004), noise(90, 78, .06, .026, .22, 2.4, .004), noise(97, 84, .08, .03, .5, 2.4, .004)],
  munch: Array.from({ length: 5 }, (_, i) => noise(82 - i % 2 * 5, 68, .09, .026, i * .26, 1.8, .006)),
  pop: [tone(62, 82, .12, .045, 0, .005), ...bell([81, 86, 90], .02, { step: .1, duration: .4 })],
  crawl: Array.from({ length: 12 }, (_, i) => tone(76 + i % 4 * 2, 78 + i % 4 * 2, .06, .013, i * .2, .006)),
  silk: [tone(90, 69, 1, .022, 0, .08), tone(69, 86, 1.1, .02, 2.6, .08)],
  scale: bell([62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86], .026, { step: .24, duration: .6 }),
  whirr: [noise(60, 66, .6, .02, 0, 3, .08), noise(66, 58, .8, .02, .5, 3, .08)],
  sprinkle: Array.from({ length: 14 }, (_, i) => noise(90 - i % 2 * 6, 82, .07, .014, i * .12, 1.2)),
  picnic: [...bell([79, 83, 86, 91], .022, { step: .13, duration: .5 }), noise(72, 66, .2, .014, .6, 1)],
  pour: Array.from({ length: 12 }, (_, i) => noise(88 - i % 3 * 4, 78, .1, .014, .2 + i * .13, .9)),
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
