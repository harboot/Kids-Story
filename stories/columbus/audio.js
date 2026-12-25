import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

// Sounds of "Christopher Columbus: Across the Ocean".
export const SOUNDS = Object.freeze({
  harbour: [noise(58, 70, 1.6, .022, 0, .7, .6), noise(64, 54, 1.8, .02, 1.4, .7, .6), ...bell([74, 79], .016, { step: .5, duration: 1 })],
  horn: [tone(50, 50, .7, .034, 0, .08), tone(57, 57, 1, .03, .55, .08)],
  steps: Array.from({ length: 12 }, (_, i) => noise(58 + i % 2 * 5, 50, .08, .026, i * .24, 1.2, .008)),
  hello: bell([74, 79, 83], .026, { step: .14, duration: .35 }),
  cheer: bell([67, 71, 74, 79, 83], .026, { step: .13, duration: .45 }),
  boat: [noise(66, 78, 1.4, .02, 0, .8, .4), ...bell([72, 76, 79, 84, 79, 76], .02, { step: .35, duration: .6 })],
  gulls: Array.from({ length: 9 }, (_, i) => tone(88 + i % 3 * 2, 80 + i % 3 * 2, .16, .022, i * .32 + (i % 2) * .08, .02)),
  flap: Array.from({ length: 6 }, (_, i) => noise(70, 58, .12, .026, i * .2, 1, .02)),
  splash: [noise(74, 60, .4, .034, 0, 1, .02), ...Array.from({ length: 6 }, (_, i) => tone(70 + i * 5 % 13, 79 + i * 5 % 13, .07, .02, .15 + i * .12, .01))],
  loom: Array.from({ length: 10 }, (_, i) => tone(i % 2 ? 52 : 47, i % 2 ? 50 : 45, .07, .032, i * .22, .005)),
  wool: Array.from({ length: 6 }, (_, i) => tone(62 + i * 3 % 8, 70 + i * 3 % 8, .12, .024, i * .18, .02)),
  donkey: [0, .7].flatMap(at => [tone(64, 72, .24, .026, at, .03), tone(52, 45, .36, .028, at + .26, .03)]),
  purr: [...Array.from({ length: 14 }, (_, i) => noise(44, 42, .07, .03, i * .1, 1, .02)), tone(74, 79, .22, .024, 1.5, .05), tone(79, 71, .3, .022, 1.72, .03)],
  barrels: Array.from({ length: 6 }, (_, i) => tone([43, 47, 50][i % 3], [40, 44, 47][i % 3], .18, .036, i * .26, .008)),
  lamp: bell([76, 80, 83, 88, 92], .022, { step: .16, duration: .5 }),
  sea: [noise(50, 66, 2.2, .026, 0, .6, .8), noise(62, 48, 2.4, .024, 2, .6, .8)],
  swim: Array.from({ length: 10 }, (_, i) => noise(68 + i % 2 * 6, 56, .22, .024, i * .55, 1, .05)),
  wave: [noise(56, 80, .7, .034, 0, .8, .3), noise(80, 52, 1.1, .036, .65, .8, .05)],
  dolphin: Array.from({ length: 6 }, (_, i) => tone(84 + i % 3 * 4, 96 + i % 2 * 3, .13, .022, i * .19, .02)),
  crab: Array.from({ length: 10 }, (_, i) => noise(90 + i % 2 * 4, 86, .04, .026, i * .14, 2, .004)),
  shell: [noise(60, 66, 2, .018, 0, 3, .7), ...bell([79, 83, 86], .016, { step: .45, duration: .9 })],
  warm: bell([71, 74, 79, 83, 86], .02, { step: .2, duration: .8 }),
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
