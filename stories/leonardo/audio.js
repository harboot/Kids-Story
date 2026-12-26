import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

// Sounds of "Leonardo da Vinci: Painter and Inventor".
export const SOUNDS = Object.freeze({
  morning: [...bell([74, 79, 83], .016, { step: .5, duration: 1.1 }), noise(58, 70, 1.8, .018, 0, .6, .7)],
  kite: [tone(91, 96, .22, .022, 0, .03), tone(96, 86, .5, .022, .24, .05)],
  steps: Array.from({ length: 12 }, (_, i) => noise(58 + i % 2 * 5, 50, .08, .024, i * .26, 1.2, .008)),
  hello: bell([74, 79, 83], .026, { step: .14, duration: .35 }),
  cheer: bell([67, 71, 74, 79, 83], .026, { step: .13, duration: .45 }),
  glide: [noise(60, 82, 1.4, .028, 0, .7, .4), noise(82, 60, 1.6, .024, 1.3, .7, .4), ...bell([79, 83, 86, 91], .018, { step: .4, duration: .7 })],
  draw: Array.from({ length: 10 }, (_, i) => noise(92 - i % 3 * 3, 86, .07, .018, i * .17 + (i % 2) * .04, 2, .006)),
  magic: bell([79, 83, 86, 91, 95], .02, { step: .14, duration: .8 }),
  flutter: bell([91, 95, 93, 98, 96], .014, { step: .18, duration: .5 }),
  lizard: [0, .14, .28].map((at, i) => tone(86 + i * 3, 90 + i * 3, .08, .022, at, .008)),
  water: Array.from({ length: 16 }, (_, i) => tone(76 + i * 7 % 15, 70 + i * 7 % 15, .07, .014, i * .1, .006)),
  baa: [tone(66, 62, .5, .026, 0, .08), tone(70, 64, .6, .022, .5, .08)],
  cluck: Array.from({ length: 6 }, (_, i) => tone(76 + i % 3 * 3, 70, .08, .026, i * .2, .008)),
  leaves: [noise(74, 86, .5, .022, 0, .8, .1), noise(82, 70, .6, .02, .35, .8, .1)],
  basket: [0, .25, .5].map(at => tone(62, 57, .12, .026, at, .008)),
  bells: [0, .55, 1.1].flatMap(at => [tone(79, 79, .5, .022, at, .005), tone(86, 86, .4, .014, at + .02, .005)]),
  dab: Array.from({ length: 8 }, (_, i) => noise(84 - i % 3 * 4, 76, .08, .02, i * .24, 1.8, .008)),
  roar: [tone(46, 55, .5, .032, 0, .08), tone(55, 41, .8, .03, .45, .06), noise(48, 40, 1.1, .022, .1, 1, .2)],
  boo: [tone(62, 79, .18, .034, 0, .01), ...[.3, .46, .62].map(at => tone(81, 77, .1, .022, at, .008))],
  giggle: [0, .16, .32, .48].map((at, i) => tone(80 + i % 2 * 4, 84 + i % 2 * 3, .1, .024, at, .01)),
  cricket: Array.from({ length: 12 }, (_, i) => tone(98, 96, .04, .016, i * .09 + Math.floor(i / 4) * .25, .003)),
  bat: [0, .2, .4].flatMap(at => [noise(76, 66, .1, .022, at, 1.2, .02), tone(100, 103, .07, .012, at + .08, .006)]),
  creak: [0, .5].map(at => tone(70, 73, .3, .014, at, .08)),
  curtain: [noise(62, 80, .8, .03, 0, .8, .2)],
  jars: [0, .22, .5].map((at, i) => tone(96 + i * 3, 95 + i * 3, .2, .02, at, .002)),
  flame: [noise(70, 84, .6, .018, 0, .8, .2), ...bell([84, 88], .014, { step: .2, duration: .6 })],
  evening: bell([67, 70, 74, 79], .014, { step: .5, duration: 1.2 }),
  grind: Array.from({ length: 10 }, (_, i) => noise(52 + i % 2 * 6, 46, .14, .022, i * .26, 1.4, .02)),
  chisel: [0, .34, .68, 1.2, 1.54].flatMap(at => [tone(86, 74, .07, .022, at, .003), noise(78, 66, .05, .016, at, 2, .003)]),
  angel: bell([79, 83, 86, 91, 95, 98], .02, { step: .22, duration: 1.3 }),
  egg: [noise(90, 80, .06, .024, 0, 2, .003), noise(70, 58, .2, .016, .12, 1, .02)],
  clay: [0, .24, .5].map(at => tone(55, 50, .12, .026, at, .006)),
  bark: [0, .3].flatMap(at => [tone(62, 52, .13, .032, at, .008), noise(60, 50, .08, .018, at, 1, .005)]),
  heave: [0, .5].flatMap(at => [tone(48, 55, .28, .03, at, .02), noise(52, 46, .2, .016, at, 1.2, .01)]),
  chime: bell([72, 67, 76, 72, 79, 76], .026, { step: .3, duration: 1.2 }),
  warm: bell([72, 76, 79, 84], .018, { step: .3, duration: 1 }),
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
