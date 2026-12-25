import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

// Sounds of "The Wright Brothers Learn to Fly".
export const SOUNDS = Object.freeze({
  night: bell([67, 74, 79, 83], .018, { step: .32, duration: 1 }),
  hello: [tone(67, 72, .18, .028), tone(72, 77, .28, .026, .2)],
  giggle: [0, .16, .32, .48].map((at, i) => tone(80 + i % 2 * 4, 84 + i % 2 * 3, .1, .024, at, .01)),
  steps: Array.from({ length: 6 }, (_, i) => noise(i % 2 ? 58 : 55, 46, .08, .026, i * .4, 2)),
  secret: bell([74, 78, 81, 86], .022, { step: .13, duration: .6 }),
  // The rubber band lets go: a purring whirr that climbs, and one that sinks again.
  whirr: [...Array.from({ length: 22 }, (_, i) => noise(66 + i * .5 + i % 2 * 5, 74 + i * .5, .07, .026, i * .085, 1.6, .01)), tone(57, 76, 1.8, .012, 0, .15)],
  sink: [...Array.from({ length: 14 }, (_, i) => noise(76 - i * .6 + i % 2 * 4, 70 - i * .6, .08, .018, i * .12, 1.6, .02)), tone(74, 57, 1.7, .01, 0, .15)],
  bump: [tone(64, 58, .09, .034, 0, .004), noise(66, 56, .06, .022, 0, 2, .004)],
  land: [tone(72, 69, .1, .03, 0, .004), noise(62, 52, .08, .02, 0, 2, .004)],
  gasp: [tone(64, 76, .35, .024, 0, .08), tone(68, 80, .35, .022, .25, .08)],
  cheer: bell([67, 71, 74, 79, 83], .024, { step: .13, duration: .45 }),
  chirp: [0, .16, .42, .56].map((at, i) => tone(98 + i % 2 * 3, 103 - i % 2 * 4, .08, .02, at, .006)),
  fire: Array.from({ length: 12 }, (_, i) => noise(70 + i * 7 % 13, 58, .06, .022, i * .14, 1.6, .004)),
  lamp: [noise(78, 90, .3, .02, 0, 1, .05), ...bell([81, 88], .018, { step: .15, duration: .5 })],
  clock: [0, .5, 1, 1.5].map((at, i) => tone(i % 2 ? 84 : 89, i % 2 ? 83 : 88, .05, .03, at, .003)).concat([tone(67, 67, 1.1, .024, .1, .01), tone(63, 63, 1.2, .024, 1, .01)]),
  organ: [[67, 0], [71, .3], [74, .6], [79, .9]].flatMap(([note, at]) => [tone(note, note, .6, .018, at, .05), tone(note + 12, note + 12, .5, .007, at, .05)]),
  page: [noise(84, 74, .18, .02, 0, 1.2, .02), noise(78, 86, .16, .018, .5, 1.2, .02)],
  globe: Array.from({ length: 9 }, (_, i) => noise(72 + i % 2 * 4, 66, .06, .016, i * .15, 1.8, .01)),
  horse: [0, .7, 1.4].flatMap(at => [noise(50, 45, .16, .026, at, 1.6, .03), tone(57, 54, .1, .014, at + .05, .02)]),
  train: [...Array.from({ length: 8 }, (_, i) => noise(60 + i % 2 * 5, 52, .08, .022, i * .2, 1.8, .01)), tone(79, 79, .3, .018, .1, .03), tone(83, 83, .3, .016, .1, .03)],
  breeze: [noise(66, 84, 1.8, .024, 0, .6, .6), noise(80, 70, 1.4, .016, 1, .7, .4)],
  kite: [noise(62, 84, 1.2, .026, 0, .7, .35), noise(74, 68, .5, .014, 1, 1, .1)],
  paper: [0, .3, .7].map((at, i) => noise(80 + i * 3, 70, .16, .022, at, 1.3, .01)),
  run: Array.from({ length: 11 }, (_, i) => noise(i % 2 ? 60 : 57, 48, .06, .022, i * .19, 1.8, .004)),
  coin: [tone(96, 96, .1, .026, 0, .003), tone(101, 101, .35, .02, .09, .003), tone(93, 92, .12, .02, .62, .003), noise(84, 76, .06, .014, .62, 2, .003)],
  up: bell([67, 71, 74, 79, 83, 86, 91], .022, { step: .13, duration: .6 }),
  whistle: [0, .75].flatMap(at => [tone(79, 81, .5, .02, at, .05), tone(83, 85, .5, .016, at, .05), noise(82, 86, .5, .01, at, .8, .06)]),
  leaves: [noise(74, 86, .5, .022, 0, .8, .1), noise(82, 70, .6, .02, .35, .8, .1)],
  flap: Array.from({ length: 6 }, (_, i) => noise(66 + i % 2 * 6, 58, .12, .026, i * .2, 1.1, .02)),
  moo: [tone(46, 50, .5, .034, 0, .08), tone(50, 43, .9, .034, .45, .1)],
  bark: [0, .28].flatMap(at => [tone(64, 58, .1, .034, at, .006), noise(70, 60, .08, .02, at, 1.6, .005)]),
  cloud: bell([84, 79, 76, 79], .018, { step: .2, duration: .9 }),
  purr: Array.from({ length: 9 }, (_, i) => tone(40, 38, .09, .03, i * .1, .02)),
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
