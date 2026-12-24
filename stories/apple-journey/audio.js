import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

// Sounds of "An Apple's Journey Through the Body".
export const SOUNDS = Object.freeze({
  morning: bell([67, 71, 74, 79, 83], .022, { step: .24, duration: .9 }),
  rustle: Array.from({ length: 8 }, (_, i) => noise(78 + i * 5 % 9, 70, .16, .022, i * .13, 1.5, .02)),
  pick: [noise(72, 84, .12, .034, 0, 1.4, .005), tone(60, 79, .14, .034, .03, .01), noise(80, 72, .4, .02, .12, 1.2, .03)],
  steps: Array.from({ length: 9 }, (_, i) => noise(56 + i % 2 * 5, 48, .09, .026, i * .2, 1.2, .008)),
  splash: [noise(74, 60, .4, .034, 0, 1, .02), ...Array.from({ length: 8 }, (_, i) => tone(70 + i * 5 % 13, 79 + i * 5 % 13, .07, .02, .15 + i * .12, .01))],
  crunch: [noise(82, 62, .11, .06, 0, 1.6, .003), noise(88, 70, .09, .044, .07, 2, .003), noise(76, 58, .16, .04, .14, 1.3, .004)],
  pop: [tone(58, 86, .13, .04, 0, .006), ...bell([79, 84, 88, 91], .024, { step: .1, duration: .5 })],
  land: [tone(62, 48, .14, .034, 0, .008), noise(60, 50, .12, .022, 0, 1, .006)],
  hello: bell([74, 79, 83], .026, { step: .14, duration: .35 }),
  cheer: bell([67, 71, 74, 79, 83], .026, { step: .13, duration: .45 }),
  juggle: Array.from({ length: 14 }, (_, i) => tone(67 + [0, 4, 7, 12, 7, 4][i % 6], 74 + [0, 4, 7, 12, 7, 4][i % 6], .1, .024, i * .28, .01)),
  petals: bell([71, 74, 78, 81, 86, 90], .02, { step: .2, duration: .9 }),
  flutter: [noise(78, 92, 1.2, .022, 0, .8, .3), ...bell([90, 86, 83, 86, 91], .016, { step: .2, duration: .5 })],
  glow: [tone(55, 79, 1.2, .026, 0, .15), ...bell([72, 76, 79, 84, 88], .02, { step: .2, duration: .8 })],
  boing: [tone(50, 74, .32, .034, 0, .01), tone(74, 66, .22, .018, .28, .03)],
  duck: [0, .4].flatMap(at => [tone(79, 88, .1, .034, at, .01), tone(88, 76, .16, .03, at + .11, .01)]),
  basket: Array.from({ length: 7 }, (_, i) => tone(52 + i * 5 % 9, 47 + i * 5 % 9, .1, .032, i * .16, .006)),
  hedgehog: Array.from({ length: 8 }, (_, i) => noise(76 + i % 2 * 6, 72, .08, .026, i * .16, 1.8, .01)),
  pony: [...Array.from({ length: 7 }, (_, i) => tone(80 - i * 2, 77 - i * 2, .1, .026, i * .1, .015)), ...[0, .18, .5, .68].map(at => noise(54, 46, .08, .034, 1 + at, 1, .005))],
  windmill: [tone(50, 55, .5, .024, 0, .05), noise(60, 72, 1, .022, .1, .9, .3), tone(55, 50, .5, .022, .8, .05)],
  tweet: Array.from({ length: 8 }, (_, i) => tone(90 + i * 4 % 7, 95 - i * 3 % 5, .08, .022, i * .15 + (i > 3 ? .2 : 0), .01)),
  purr: [...Array.from({ length: 14 }, (_, i) => noise(44, 42, .07, .03, i * .1, 1, .02)), tone(74, 79, .22, .024, 1.5, .05), tone(79, 71, .3, .022, 1.72, .03)],
  pumpkins: Array.from({ length: 6 }, (_, i) => tone([43, 47, 50][i % 3], [40, 44, 47][i % 3], .18, .036, i * .26, .008)),
  warm: bell([71, 74, 79, 83, 86], .02, { step: .2, duration: .8 }),
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
