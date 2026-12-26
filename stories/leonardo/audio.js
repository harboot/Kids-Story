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
  warm: bell([72, 76, 79, 84], .018, { step: .3, duration: 1 }),
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
