import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

// Sounds of "Thomas Edison and the Bright Idea".
export const SOUNDS = Object.freeze({
  hello: [tone(69, 74, .18, .028), tone(74, 79, .28, .026, .2)],
  giggle: [0, .16, .32, .48].map((at, i) => tone(80 + i % 2 * 4, 84 + i % 2 * 3, .1, .024, at, .01)),
  steps: Array.from({ length: 6 }, (_, i) => noise(i % 2 ? 58 : 55, 46, .08, .024, i * .38, 2)),
  honk: [0, .34].flatMap(at => [tone(66, 61, .22, .032, at, .02), noise(74, 66, .18, .018, at, 3, .02)]),
  straw: [0, .2, .42].map((at, i) => noise(80 + i * 3, 68, .16, .022, at, 1.3, .02)),
  crack: [...[0, .12].map(at => noise(96, 86, .05, .026, at, 2.4, .003)), tone(91, 96, .14, .016, .28, .01)],
  peep: [0, .18, .44, .6].map((at, i) => tone(97 + i % 2 * 3, 101 + i % 2 * 2, .08, .02, at, .006)),
  gasp: [tone(64, 76, .35, .024, 0, .08), tone(68, 80, .35, .022, .25, .08)],
  glow: bell([84, 88, 91, 96], .016, { step: .14, duration: .6 }),
  cluck: [0, .2, .36, .7].map((at, i) => tone(i === 3 ? 76 : 70, i === 3 ? 68 : 66, i === 3 ? .24 : .08, .026, at, .008)),
  crow: [tone(70, 76, .2, .026, 0, .02), tone(76, 79, .18, .026, .24, .02), tone(81, 72, .7, .028, .46, .04)],
  moo: [tone(46, 50, .5, .034, 0, .08), tone(50, 43, .9, .034, .45, .1)],
  purr: Array.from({ length: 9 }, (_, i) => tone(40, 38, .09, .03, i * .1, .02)),
  horn: [0, .7].map(at => tone(50, 50, .55, .026, at, .08)),
  splash: [noise(70, 58, .4, .026, 0, .8, .06), noise(82, 66, .3, .016, .15, 1, .05)],
  bubble: Array.from({ length: 12 }, (_, i) => tone(72 + i * 5 % 17, 84 + i * 5 % 17, .07, .02, i * .12, .006)),
  fizz: [noise(92, 80, .9, .016, 0, 1.4, .1), noise(84, 96, .6, .012, .5, 1.6, .15)],
  page: [noise(84, 74, .18, .02, 0, 1.2, .02), noise(78, 86, .16, .018, .5, 1.2, .02)],
  chirp: [0, .16, .42, .56].map((at, i) => tone(98 + i % 2 * 3, 103 - i % 2 * 4, .08, .02, at, .006)),
  clink: [0, .22, .5].map((at, i) => tone(96 + i % 2 * 5, 95 + i % 2 * 5, .12, .02, at, .002)),
  bark: [0, .28].flatMap(at => [tone(64, 58, .1, .034, at, .006), noise(70, 60, .08, .02, at, 1.6, .005)]),
  chug: Array.from({ length: 12 }, (_, i) => noise(56 + (i % 4 ? 0 : 8), 46, .1, i % 4 ? .016 : .028, i * .2, 1.8, .01)),
  whistle: [0, .7].flatMap(at => [tone(77, 79, .5, .02, at, .06), tone(81, 83, .5, .016, at, .06), noise(82, 86, .5, .01, at, .8, .06)]),
  press: [0, .55].flatMap(at => [noise(48, 40, .14, .032, at, 2, .006), tone(43, 38, .16, .03, at + .02, .01), noise(84, 74, .16, .014, at + .2, 1.2, .02)]),
  coin: [tone(96, 96, .1, .026, 0, .003), tone(101, 101, .35, .02, .09, .003)],
  bell: [0, .3, .6, .9].map(at => tone(91, 91, .4, .022, at, .003)),
  run: Array.from({ length: 10 }, (_, i) => noise(i % 2 ? 60 : 57, 48, .06, .022, i * .15, 1.8, .004)),
  hop: [0, .14].map(at => tone(72, 80, .14, .022, at, .01)),
  tik: [0, .16, .42, .72, .88, 1.04].map((at, i) => tone(88, 88, i === 2 ? .2 : .07, .024, at, .003)),
  phew: [noise(84, 68, .8, .018, 0, 1, .02), ...bell([72, 76, 79], .02, { step: .14, duration: .6 })],
  night: bell([67, 74, 79, 83], .018, { step: .32, duration: 1 }),
  fire: Array.from({ length: 10 }, (_, i) => noise(70 + i * 7 % 13, 58, .06, .02, i * .14, 1.6, .004)),
  crank: Array.from({ length: 8 }, (_, i) => noise(i % 2 ? 60 : 68, 52, .07, .022, i * .16, 2.4, .005)),
  chime: bell([79, 83, 86, 91], .02, { step: .22, duration: .8 }),
  lamp: [noise(78, 90, .3, .02, 0, 1, .05), ...bell([81, 88], .018, { step: .15, duration: .5 })],
  scratch: [0, .22, .4, .72].map((at, i) => noise(82 + i * 2, 78, .13, .018, at, 2.4, .01)),
  // "Mary had a little lamb": spoken into the machine, then given back thin and crackly.
  lamb: [76, 74, 72, 74, 76, 76, 76].map((note, i) => tone(note, note, i === 6 ? .5 : .24, .03, i * .28, .02)),
  playback: [76, 74, 72, 74, 76, 76, 76].flatMap((note, i) => [tone(note + 12, note + 11.7, i === 6 ? .5 : .22, .02, i * .28, .01), noise(88, 82, .12, .008, i * .28, 2, .01)]),
  fizzle: [noise(96, 60, .5, .03, 0, 2, .01), tone(72, 48, .4, .018, .05, .02)],
  baa: [0, .45].flatMap(at => [tone(71, 70, .09, .028, at, .02), tone(70, 71, .09, .028, at + .09, .01), tone(71, 67, .18, .026, at + .18, .01)]),
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
