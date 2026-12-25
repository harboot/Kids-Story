import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

// Sounds of "Kirana and Momo: One Good Day".
export const SOUNDS = Object.freeze({
  hello: bell([74, 79, 83], .026, { step: .14, duration: .35 }),
  cheer: bell([67, 71, 74, 79, 83], .026, { step: .13, duration: .45 }),
  giggle: [0, .17, .34, .56, .72].map((at, i) => tone(79 + i % 2 * 4, 75 + i % 2 * 4, .12, .024, at, .01)),
  steps: Array.from({ length: 10 }, (_, i) => noise(58 + i % 2 * 5, 50, .08, .024, i * .22, 1.2, .008)),
  morning: [...bell([67, 72, 76, 79, 84], .016, { step: .32, duration: 1.2 }), noise(70, 78, 1.6, .008, .2, .7, .5)],
  sun: bell([72, 76, 79, 84, 88], .022, { step: .16, duration: .8 }),
  crow: [tone(67, 72, .2, .034, 0, .03), tone(72, 74, .18, .034, .24, .02), tone(74, 81, .34, .036, .46, .04), tone(81, 69, .7, .034, .8, .05)],
  rustle: [noise(76, 84, .7, .02, 0, .7, .2), noise(82, 72, .9, .018, .6, .7, .2)],
  fold: [noise(66, 78, .34, .028, 0, .8, .06), noise(56, 48, .14, .028, .4, 1, .01)],
  roll: [noise(58, 76, .8, .024, 0, .7, .2), tone(55, 67, .8, .018, 0, .1)],
  hop: [tone(60, 77, .2, .03, 0, .008), noise(48, 42, .12, .028, .34, 1, .008)],
  boing: [tone(50, 74, .26, .034, 0, .008), tone(74, 60, .34, .024, .26, .02)],
  dizzy: Array.from({ length: 7 }, (_, i) => tone(i % 2 ? 72 : 67, i % 2 ? 67 : 72, .15, .02, i * .15, .02)),
  yawn: [tone(62, 70, .8, .026, 0, .2), tone(70, 55, 1.1, .024, .8, .08)],
  bloom: [...bell([72, 76, 79, 83, 86, 91], .026, { step: .11, duration: .8 }), tone(60, 72, .5, .016, 0, .1)],
  pillow: [noise(52, 44, .22, .034, 0, .8, .01), noise(60, 50, .24, .026, .7, .8, .02), ...bell([79, 84], .014, { step: .2, duration: .5 })],
  alarm: Array.from({ length: 9 }, (_, i) => tone(i % 2 ? 88 : 84, i % 2 ? 88 : 84, .1, .022, i * .12, .004)),
  bubble: [0, .22, .4, .66].map((at, i) => tone(66 + i * 4, 80 + i * 4, .14, .024, at, .01)),
  purr: [...Array.from({ length: 14 }, (_, i) => noise(44, 42, .07, .03, i * .1, 1, .02)), tone(74, 79, .22, .024, 1.5, .05), tone(79, 71, .3, .022, 1.72, .03)],
  elephant: [tone(64, 76, .3, .03, 0, .04), tone(76, 72, .55, .03, .3, .03)],
  gallop: Array.from({ length: 9 }, (_, i) => noise(64 + (i % 3) * 4, 56, .06, .03, Math.floor(i / 3) * .62 + (i % 3) * .14, 1.6, .005)),
  xylophone: bell([72, 74, 76, 79, 81, 84, 88], .03, { step: .17, duration: .5 }),
  page: [noise(78, 88, .3, .026, 0, .9, .05), ...bell([84, 88, 91], .016, { step: .2, duration: .6 }).map(([pitch, options, at]) => [pitch, options, at + .4])],
  cranes: bell([86, 91, 88, 93, 89], .016, { step: .24, duration: .9 }),
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
