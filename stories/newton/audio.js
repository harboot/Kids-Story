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
  rock: [0, .8, 1.6].flatMap(at => [noise(48, 44, .2, .022, at, 1.4, .04), tone(55, 53, .12, .014, at + .05, .03)]),
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
