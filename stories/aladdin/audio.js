import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

// Sounds of "Aladdin and the Magic Lamp".
export const SOUNDS = Object.freeze({
  bazaar: [noise(62, 66, 1.6, .016, 0, .7, .5), tone(74, 75, .14, .016, .3), tone(78, 74, .22, .016, .5), tone(69, 70, .16, .014, 1.1), ...bell([86, 90], .012, { step: .2, duration: .5 })],
  hello: bell([67, 71, 74], .026, { step: .16, duration: .4 }),
  cheer: bell([67, 71, 74, 79, 83], .026, { step: .13, duration: .45 }),
  steps: Array.from({ length: 9 }, (_, i) => noise(58, 50, .08, .022, i * .3, 1.8)),
  thud: [0, .16, .32].flatMap(at => [noise(56, 48, .14, .034, at, 1), tone(50, 44, .1, .026, at, .01)]),
  silk: [noise(70, 90, 1.3, .03, 0, .8, .4), noise(88, 74, 1.1, .02, 1, .8, .3), ...bell([74, 75, 78, 79, 81, 86], .018, { step: .2, duration: .6 })],
  flap: [noise(54, 70, .5, .042, 0, .8, .05), noise(66, 52, .6, .028, .6, .8, .1), noise(56, 66, .5, .02, 1.5, .8, .1)],
  fold: [noise(80, 66, .4, .026, 0, 1.1, .05), tone(64, 76, .14, .024, .3, .01)],
  coins: bell([91, 96, 93, 98, 95], .024, { step: .13, duration: .3 }),
  juggle: Array.from({ length: 13 }, (_, i) => tone([74, 78, 81][i % 3], [78, 81, 86][i % 3], .1, .024, i * .38, .01)),
  spices: [noise(84, 92, .5, .024, 0, 1.4, .06), tone(70, 82, .12, .024, .1), noise(90, 80, .7, .016, .5, 1.2, .1), tone(74, 88, .1, .02, .7)],
  glow: bell([62, 66, 69, 74, 78, 81, 86], .022, { step: .16, duration: .9 }),
  fruit: Array.from({ length: 8 }, (_, i) => tone(58 + i * 2, 72 + i * 2, .08, .026, i * .15, .01)),
  water: [noise(62, 76, 1.2, .026, 0, .7, .1), ...Array.from({ length: 10 }, (_, i) => tone(72 + i * 4 % 9, 80 + i * 3 % 8, .06, .016, .1 + i * .13, .01))],
  wings: Array.from({ length: 9 }, (_, i) => noise(64, 58, .12, .022, i * .16, 1)),
  bubbles: Array.from({ length: 14 }, (_, i) => tone(52 + i * 7 % 13, 60 + i * 5 % 12, .09, .024, i * .13, .01)),
  bread: [noise(50, 66, .6, .03, 0, .8, .15), tone(60, 78, .12, .026, .3), tone(63, 81, .12, .026, .6), noise(56, 50, .12, .026, 1.5)],
  pots: [62, 66, 69, 67, 70, 74, 69, 62].map((pitch, i) => tone(pitch, pitch - 1, .2, .036, i * .2, .006)),
  camel: [tone(45, 50, .5, .036, 0, .08), tone(50, 43, .7, .034, .45, .06), ...bell([88, 91, 88], .016, { step: .22, duration: .4 })],
  oud: [0, 1, 4, 5, 7, 5, 4, 1, 0].flatMap((step, i) => [tone(62 + step, 62 + step, .24, .032, i * .22, .004), ...(i % 4 ? [] : [tone(50, 50, .5, .026, i * .22, .004)])]),
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
