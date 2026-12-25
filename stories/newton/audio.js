import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

// Sounds of "Isaac Newton and the Falling Apple".
export const SOUNDS = Object.freeze({
  night: bell([72, 76, 79, 84], .018, { step: .34, duration: 1 }),
  baby: [tone(76, 81, .22, .026, 0, .04), tone(81, 74, .3, .024, .24, .03), tone(78, 83, .2, .022, .62, .03)],
  giggle: [0, .16, .32, .48].map((at, i) => tone(81 + i % 2 * 4, 85 + i % 2 * 3, .1, .024, at, .01)),
  hello: [tone(69, 74, .18, .028), tone(74, 78, .28, .026, .2)],
  steps: Array.from({ length: 5 }, (_, i) => noise(i % 2 ? 60 : 57, 48, .08, .024, i * .42, 2)),
  mug: [tone(84, 82, .12, .03, 0, .004), tone(91, 89, .3, .018, .02, .004), noise(60, 54, .08, .022, 0, 2)],
  dream: bell([76, 79, 83, 86, 91, 95], .018, { step: .18, duration: .9 }),
  fire: Array.from({ length: 12 }, (_, i) => noise(70 + i * 7 % 13, 58, .06, .022, i * .14, 1.6, .004)),
  lamb: [0, .55].flatMap(at => [tone(66, 70, .12, .03, at, .02), tone(70, 63, .32, .028, at + .12, .02)]),
  squeak: [0, .14, .3].map(at => tone(94, 99, .07, .022, at, .006)),
  snow: [noise(86, 92, 1.4, .016, 0, .7, .4), ...bell([88, 93, 91, 96], .014, { step: .24, duration: .7 })],
  candle: [noise(78, 90, .3, .022, 0, 1, .05), ...bell([83, 88], .018, { step: .15, duration: .5 })],
  whirl: Array.from({ length: 10 }, (_, i) => noise(66 + i % 2 * 8, 74, .14, .02, i * .17, .9, .05)),
  stop: [tone(67, 55, .7, .026, 0, .1), tone(55, 50, .4, .02, .7, .08)],
  idea: bell([79, 83, 86, 91], .024, { step: .11, duration: .6 }),
  wheel: Array.from({ length: 14 }, (_, i) => noise(58 + i % 2 * 7, 50, .06, .026, i * .16, 2, .004)),
  cheer: bell([67, 71, 74, 79, 83], .024, { step: .13, duration: .45 }),
  smoke: [noise(58, 76, 1.2, .022, 0, .7, .4)],
  sundial: bell([74, 79, 86], .02, { step: .3, duration: .8 }),
  rooster: [tone(74, 81, .16, .026, 0, .02), tone(81, 78, .14, .026, .18, .02), tone(83, 74, .5, .028, .36, .04)],
  tools: Array.from({ length: 6 }, (_, i) => noise(i % 2 ? 72 : 84, 62, .07, .03, i * .24, 2.2, .003)),
  spinner: Array.from({ length: 12 }, (_, i) => noise(60 + i % 2 * 6, 66, .1, .018, i * .16, 2, .02)),
  light: [noise(80, 92, .25, .022, 0, 1.4, .03), ...bell([79, 86], .022, { step: .14, duration: .6 })],
  kite: [noise(60, 82, 1.3, .026, 0, .7, .4), noise(72, 66, .5, .016, 1.1, 1, .1)],
  gasp: [tone(62, 74, .35, .024, 0, .08), tone(66, 78, .35, .022, .3, .08)],
  comet: bell([72, 79, 84, 88, 91, 96], .018, { step: .2, duration: 1 }),
  hoot: [tone(62, 60, .25, .032, 0, .05), tone(62, 57, .55, .032, .36, .08)],
  well: [noise(56, 50, .2, .022, 0, 2, .01), tone(74, 66, .12, .022, .6, .005), noise(70, 84, .5, .02, .66, 1, .05)],
  hay: [noise(68, 80, .5, .026, 0, .8, .1), noise(80, 66, .6, .022, .4, .8, .1)],
  star: bell([91, 88, 84, 91, 96], .018, { step: .12, duration: .7 }),
  rock: [0, .8, 1.6].flatMap(at => [noise(48, 44, .2, .022, at, 1.4, .04), tone(55, 53, .12, .014, at + .05, .03)]),
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
