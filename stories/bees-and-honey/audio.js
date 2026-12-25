import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

// Sounds of "Bees and Honey". A bee's buzz is a low, wavering tone, always soft.
const buzz = (from, to, seconds, at = 0, level = .022) => [tone(from, to, seconds, level, at, .06), tone(from + 12, to + 12, seconds, level * .4, at, .06)];

export const SOUNDS = Object.freeze({
  snore: [noise(48, 56, .9, .02, 0, 1.2, .3), tone(62, 55, .6, .012, 1, .1)],
  dawn: bell([60, 64, 67, 72, 76, 79], .02, { step: .22, duration: 1 }),
  yawn: [tone(64, 76, .5, .026, 0, .12), tone(76, 60, .7, .024, .48, .05)],
  hello: bell([72, 76, 79], .026, { step: .14, duration: .4 }),
  giggle: [tone(79, 86, .1, .026), tone(81, 88, .1, .026, .16), tone(83, 91, .12, .026, .32)],
  buzz: [...buzz(52, 58, .5), ...buzz(58, 53, .6, .46), ...buzz(54, 60, .4, 1.02)],
  takeoff: [...buzz(48, 62, .8, 0, .026), ...buzz(62, 57, 1.1, .78, .02)],
  land: [tone(67, 55, .16, .034, 0, .006), ...bell([79, 84], .018, { step: .1, duration: .35 })],
  queen: [...bell([67, 72, 76, 79, 84], .026, { step: .15, duration: .6 }), tone(60, 60, 1, .014, .1, .1)],
  organ: bell([60, 64, 67, 72, 76, 79, 84, 79, 76, 81, 79, 76, 72, 74, 76, 72], .022, { step: .3, duration: .9 }),
  sniff: [noise(74, 84, .35, .02, 0, 1.4, .08), noise(76, 87, .35, .022, .6, 1.4, .08), noise(78, 91, .5, .024, 1.2, 1.4, .1)],
  sneeze: [noise(96, 66, .32, .05, 0, .9, .004), tone(84, 62, .22, .034, 0, .006), ...bell([88, 84, 91, 86], .014, { step: .13, duration: .5 }).map(([p, o, at]) => [p, o, at + .3])],
  shake: Array.from({ length: 8 }, (_, i) => noise(84 - i % 2 * 7, 74, .09, .018, i * .12, 1.2, .01)),
  whirl: [noise(60, 82, 1.8, .018, 0, 1, .4), ...buzz(55, 67, 1.6, 0, .02), ...bell([72, 76, 79, 84, 88], .018, { step: .24, duration: .6 })],
  bubble: [tone(50, 62, .16, .036, 0, .01), tone(53, 67, .16, .032, .4, .01), tone(48, 64, .2, .034, .86, .01)],
  babies: [tone(84, 91, .12, .022, 0, .01), tone(88, 95, .12, .02, .22, .01), tone(86, 93, .14, .02, .46, .01), tone(91, 84, .2, .018, .74, .01)],
  hops: Array.from({ length: 6 }, (_, i) => tone(67 + i * 3, 74 + i * 3, .09, .024, i * .18, .006)),
  sweep: Array.from({ length: 4 }, (_, i) => noise(72 + i % 2 * 8, 84 - i % 2 * 8, .3, .018, i * .42, .9, .08)),
  breeze: [noise(68, 82, 1.7, .024, 0, .8, .5), ...buzz(55, 58, 1.4, .1, .012)],
  bloom: bell([74, 78, 81, 86], .022, { step: .16, duration: .7 }),
  swing: [tone(64, 71, .4, .022, 0, .08), tone(71, 64, .5, .02, .45, .08), tone(64, 72, .5, .02, 1, .08)],
  march: Array.from({ length: 8 }, (_, i) => tone(i % 2 ? 79 : 74, i % 2 ? 77 : 72, .06, .02, i * .2, .004)),
  patter: Array.from({ length: 7 }, (_, i) => tone(i % 2 ? 74 : 70, i % 2 ? 72 : 68, .05, .02, i * .22, .004)),
  gulp: [tone(70, 50, .3, .03, 0, .01), tone(52, 64, .16, .03, .42, .01)],
  one: bell([72], .034, { duration: .4 }), two: bell([76], .034, { duration: .4 }), three: bell([79, 84], .034, { step: .08, duration: .5 }),
  soar: [noise(66, 84, 2.4, .02, 0, .8, .6), ...bell([72, 76, 79, 84, 88, 91], .018, { step: .26, duration: .9 })],
  loop: [noise(62, 86, 1.6, .02, 0, 1, .3), tone(60, 84, 1.1, .02, 0, .1), tone(84, 67, .9, .018, 1.1, .05)],
  boing: [tone(48, 67, .3, .042, 0, .008), tone(67, 58, .4, .022, .26, .02)],
  puff: [noise(72, 84, .9, .024, 0, .8, .2), ...bell([79, 84, 88], .014, { step: .14, duration: .6 })],
  formation: bell([72, 74, 76, 79, 81, 84, 88, 91, 88, 84], .02, { step: .3, duration: .7 }),
  knock: [tone(50, 47, .1, .05, 0, .004), tone(50, 47, .1, .05, .22, .004), ...buzz(50, 60, 1.2, .5)],
  hum: [...buzz(48, 52, 1, 0, .024), ...buzz(52, 50, 1.2, .9, .024), ...bell([60, 64, 67], .014, { step: .4, duration: 1 })],
  salute: [tone(72, 72, .12, .028, 0, .01), tone(72, 72, .12, .028, .18, .01), tone(79, 79, .4, .03, .36, .01)],
  whirr: [noise(80, 90, 1.2, .016, 0, 2, .2), ...buzz(66, 72, 1.1, 0, .012)],
  croak: [noise(50, 46, .22, .04, 0, 2.6, .02), noise(52, 47, .26, .04, .34, 2.6, .02)],
  burner: [noise(52, 60, 1.2, .032, 0, .8, .2), tone(74, 79, .9, .014, .4, .2)],
  chime: bell([67, 72, 76, 74, 72], .024, { step: .24, duration: .8 }),
  tweet: [tone(88, 95, .1, .024, 0, .01), tone(95, 90, .12, .022, .16, .01), tone(88, 97, .1, .022, .6, .01), tone(97, 91, .16, .02, .76, .01)],
  drip: [tone(88, 70, .16, .03, 0, .005), tone(76, 86, .2, .02, .5, .01), tone(64, 58, .24, .02, .72, .01)],
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
