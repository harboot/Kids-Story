import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

// Sounds of "The Journey of a Water Drop".
export const SOUNDS = Object.freeze({
  waves: [noise(56, 66, 1.4, .026, 0, .7, .5), noise(64, 52, 1.6, .024, 1.2, .7, .4)],
  sunrise: bell([60, 64, 67, 72, 76, 79], .022, { step: .28, duration: 1.1 }),
  yawn: [tone(74, 81, .35, .024, 0, .1), tone(81, 69, .6, .024, .35, .05)],
  hello: bell([76, 81, 84], .026, { step: .14, duration: .35 }),
  giggle: [tone(81, 89, .09, .028), tone(83, 91, .09, .028, .15), tone(85, 93, .12, .028, .3)],
  swell: [noise(48, 70, 1.5, .036, 0, .7, .7), noise(70, 54, 1, .024, 1.4, .7, .1)],
  splash: [noise(74, 60, .35, .034, 0, 1, .02), tone(60, 72, .14, .022, .04)],
  plop: [tone(58, 76, .09, .036, 0, .01), noise(80, 72, .12, .018, .03, 1.4)],
  warm: bell([72, 76, 79, 84, 88], .02, { step: .2, duration: .8 }),
  shine: bell([79, 83, 86, 91, 95], .024, { step: .1, duration: .6 }),
  rainbow: bell([60, 64, 67, 72, 76, 79, 84], .024, { step: .14, duration: .7 }),
  split: Array.from({ length: 8 }, (_, i) => tone(67 + i * 3, 79 + i * 3, .09, .028, i * .07, .01)),
  dance: [0, 4, 7, 12, 7, 4, 7, 12, 16, 12, 7, 4].map((n, i) => tone(72 + n, 74 + n, .1, .024, i * .22, .01)),
  join: [...Array.from({ length: 6 }, (_, i) => tone(88 - i * 4, 82 - i * 4, .08, .026, i * .06, .01)), tone(55, 74, .2, .04, .42, .01)],
  cheer: bell([67, 72, 76, 79, 84], .026, { step: .13, duration: .45 }),
  dolphin: Array.from({ length: 6 }, (_, i) => tone(88 + i % 3 * 3, 96 + i % 2 * 4, .09, .024, i * .14, .01)),
  turtle: [tone(55, 60, .25, .03, 0, .05), noise(70, 62, .5, .02, .2, .8, .1), tone(60, 55, .3, .028, .7, .05)],
  whale: [tone(43, 55, .9, .04, 0, .2), noise(62, 84, 1.1, .034, .7, .8, .05), tone(55, 41, .9, .034, 1, .1)],
  shipbell: bell([79, 79, 84], .03, { step: .32, duration: .8 }),
  gull: [tone(84, 78, .2, .026, 0, .03), tone(85, 78, .2, .026, .3, .03), tone(86, 77, .34, .024, .6, .03)],
  fish: Array.from({ length: 6 }, (_, i) => [tone(64 + i * 2, 80 + i * 2, .08, .024, i * .2, .01), noise(82, 72, .1, .014, i * .2 + .1, 1.4)]).flat(),
  crab: Array.from({ length: 8 }, (_, i) => noise(88 + i % 2 * 5, 82, .05, .03, i * .17, 3, .005)),
  octopus: Array.from({ length: 7 }, (_, i) => tone([60, 64, 67][i % 3], [67, 72, 76][i % 3], .12, .028, i * .24, .01)),
  palms: [noise(76, 84, .5, .022, 0, .8, .15), tone(74, 50, .5, .024, .35), tone(48, 42, .14, .04, .9)],
  twirl: Array.from({ length: 9 }, (_, i) => tone(74 + [0, 3, 5, 8, 10, 12, 15, 17, 20][i], 76 + [0, 3, 5, 8, 10, 12, 15, 17, 20][i], .1, .022, i * .15, .02)),
  flip: [tone(64, 88, .8, .028, .2, .08), tone(88, 67, .8, .026, 1, .05), tone(58, 76, .1, .034, 2, .01)],
  vapour: [noise(70, 92, 1.6, .028, 0, .7, .4), ...bell([76, 79, 83, 86, 91], .018, { step: .22, duration: .7 })],
  whoosh: [noise(56, 80, 1.8, .034, 0, .8, .6), noise(76, 62, 1.2, .02, 1.6, .8, .2)],
  breeze: [noise(74, 86, 1.2, .024, 0, .9, .4), noise(84, 70, 1.4, .022, 1, .9, .3)],
  shiver: Array.from({ length: 9 }, (_, i) => tone(86 + i % 2 * 3, 84 + i % 2 * 3, .06, .02, i * .09, .008)),
  shapes: bell([72, 79, 76, 83, 79, 86], .024, { step: .24, duration: .6 }),
  burner: [noise(50, 62, 1.1, .036, 0, .8, .2), noise(52, 64, .8, .03, 1.3, .8, .15)],
  kite: [noise(80, 88, .5, .022, 0, 1.2, .1), tone(72, 84, .5, .022, .1, .1), tone(84, 74, .6, .022, .7, .08)],
  propeller: Array.from({ length: 18 }, (_, i) => tone(45 + i % 2 * 4, 43, .09, .026, i * .11, .01)),
  cloudy: [noise(66, 74, .7, .024, 0, .7, .2), tone(69, 76, .3, .024, .1, .08), tone(76, 72, .4, .024, .5, .08)],
  lighthouse: [tone(48, 48, .7, .034, 0, .08), tone(55, 55, .7, .024, 0, .08), ...bell([79, 86, 91], .018, { step: .2, duration: .6 })],
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
