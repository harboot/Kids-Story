import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

// Sounds of "Cinderella": the kitchen, the mice and her two noisy stepsisters.
export const SOUNDS = Object.freeze({
  morning: bell([64, 69, 72, 76], .02, { step: .32, duration: .9 }),
  hello: [tone(69, 74, .18, .03), tone(74, 78, .28, .028, .2)],
  curtsy: [...bell([76, 81], .018, { step: .16, duration: .4 }), noise(66, 58, .5, .018, .05, .9, .1)],
  broom: [0, 1.9].flatMap(at => [noise(76, 68, .55, .026, at, .9, .15), noise(70, 78, .55, .022, at + .95, .9, .15)]),
  steps: Array.from({ length: 5 }, (_, i) => noise(i % 2 ? 60 : 57, 48, .08, .026, i * .42, 2)),
  heels: Array.from({ length: 7 }, (_, i) => noise(i % 2 ? 80 : 77, 70, .05, .026, i * .25, 3)),
  bells: bell([86, 90, 88, 93, 86, 90], .02, { step: .16, duration: .4 }),
  faster: [tone(70, 76, .14, .034), tone(76, 72, .2, .034, .17), tone(77, 66, .42, .034, .45)],
  hmph: [tone(66, 60, .16, .03), noise(68, 58, .2, .022, .14, 1.2)],
  titter: [0, .15, .3, .5, .65].map((at, i) => tone(80 - i, 84 - i, .09, .026, at)),
  fan: Array.from({ length: 5 }, (_, i) => noise(72, 78, .2, .018, i * .3, .8, .06)),
  whoosh: [noise(58, 76, .5, .028, 0, .9, .15)],
  flop: [noise(56, 44, .24, .036, 0, 1.2), noise(66, 58, .2, .016, .1, .8)],
  scurry: Array.from({ length: 14 }, (_, i) => noise(84 + i % 3 * 2, 78, .035, .016, i * .12, 3)),
  squeak: [0, .16, .4].map((at, i) => tone(92 + i, 98 + i, .08, .02, at)),
  nibble: Array.from({ length: 8 }, (_, i) => noise(82, 74, .045, .018, i * .17, 2.6)),
  kind: bell([72, 76, 79, 84], .022, { step: .16, duration: .6 }),
  waltz: bell([69, 76, 76, 74, 77, 77, 72, 76, 81], .022, { step: .36, duration: .5, wave: 'triangle' }),
  dream: bell([76, 79, 84, 88, 91, 96], .016, { step: .2, duration: .9 }),
  sigh: [tone(76, 69, .8, .024, 0, .12), noise(66, 56, .8, .012, 0, .8, .2)],
  tower: bell([67, 71, 74, 79], .022, { step: .5, duration: .4, wave: 'triangle' }),
  hooray: [...bell([79, 84, 88, 91], .022, { step: .1, duration: .45 }), tone(92, 98, .1, .016, .1), tone(94, 100, .1, .016, .3)],
  fire: [noise(62, 70, .7, .028, 0, .8, .15), noise(80, 76, .06, .03, .3, 3), noise(82, 78, .06, .026, .62, 3)],
  robin: [tone(90, 96, .09, .02), tone(93, 88, .1, .02, .13), tone(91, 98, .14, .02, .3), tone(95, 90, .16, .018, .5)],
  pump: [tone(50, 56, .3, .022), noise(70, 60, .4, .024, .3, 1.4), tone(50, 56, .3, .022, 1), noise(72, 60, .4, .024, 1.3, 1.4)],
  clock: bell([69, 65, 67, 60], .028, { step: .42, duration: 1.1, wave: 'triangle' }),
  pans: bell([72, 77, 81, 86], .024, { step: .16, duration: .7, wave: 'triangle' }),
  table: [0, .34, .68].map((at, i) => noise(56 + i * 2, 50, .26, .026, at, 1.8)),
  pumpkin: [tone(45, 57, .7, .028), ...bell([76, 81, 88], .018, { step: .2, duration: .6 }).map(([p, o, at]) => [p, o, at + .4])],
  plates: bell([84, 88, 86, 91, 88], .018, { step: .12, duration: .3 }),
  laundry: [noise(64, 72, .3, .024, 0, .9, .08), ...[.2, .4, .6].map((at, i) => tone(64 + i * 4, 71 + i * 4, .12, .022, at))],
  meow: [tone(70, 79, .22, .028), tone(79, 68, .42, .028, .22)],
  purr: Array.from({ length: 9 }, (_, i) => noise(40 + i % 2 * 2, 38, .11, .026, i * .15, 1.6)),
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
