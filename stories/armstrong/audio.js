import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

/** A motor whose hum glides from one pitch to another. */
const engine = (from, to, seconds, level) => {
  const beats = Math.round(seconds / .16), pitch = i => from + (to - from) * i / beats;
  return Array.from({ length: beats }, (_, i) => tone(pitch(i), pitch(i) - 2, .17, level, i * .16, .02));
};

// Sounds of "Neil Armstrong and the Friendly Moon".
export const SOUNDS = Object.freeze({
  takeoff: [...engine(36, 48, 5, .034), noise(48, 74, 3.4, .026, 0, .6, .8), noise(74, 60, 3, .02, 3.2, .6, .6)],
  landing: [...engine(46, 37, 2.6, .028), noise(66, 48, 1.6, .026, .6, .6, .4)],
  engine: [...engine(38, 45, 1.8, .034), noise(50, 62, 1.7, .02, 0, .6, .3)],
  steps: Array.from({ length: 10 }, (_, i) => noise(58 + i % 2 * 5, 50, .08, .026, i * .23, 1.2, .008)),
  hello: bell([74, 79, 83], .026, { step: .14, duration: .35 }),
  cheer: bell([67, 71, 74, 79, 83], .026, { step: .13, duration: .45 }),
  wobble: Array.from({ length: 8 }, (_, i) => tone(i % 2 ? 62 : 58, i % 2 ? 58 : 62, .13, .026, i * .15, .02)),
  no: [tone(55, 50, .3, .03, 0, .03), tone(50, 45, .42, .03, .34, .03)],
  yes: bell([72, 76, 79, 84, 88], .03, { step: .16, duration: .7 }),
  whoosh: [noise(56, 82, .9, .028, 0, .7, .3), noise(82, 58, 1, .026, .9, .7, .3)],
  moon: [...bell([67, 72, 79], .024, { step: .3, duration: 1.2 }), ...bell([84, 91], .014, { step: .3, duration: 1 }).map(([pitch, options, at]) => [pitch, options, at + 1])],
  wind: [noise(54, 72, 1.3, .026, 0, .6, .5), noise(70, 52, 1.4, .024, .9, .6, .3)],
  moo: [tone(48, 52, .5, .036, 0, .1), tone(52, 43, .9, .036, .5, .05)],
  bark: [0, .3, .9].flatMap(at => [tone(62, 52, .13, .036, at, .008), noise(60, 50, .08, .02, at, 1, .005)]),
  honk: [0, .4].flatMap(at => [tone(57, 57, .24, .03, at, .01), tone(61, 61, .24, .026, at, .01)]),
  pour: [...Array.from({ length: 12 }, (_, i) => tone(72 + i % 4 * 3 + i, 78 + i, .08, .018, i * .1, .006)), ...bell([88, 93], .018, { step: .14, duration: .4 })],
  picnic: Array.from({ length: 6 }, (_, i) => tone(62 + i * 3 % 8, 70 + i * 3 % 8, .12, .026, i * .18, .02)),
  kite: [noise(66, 80, 1.8, .018, 0, .8, .6), ...bell([79, 83, 86, 83], .018, { step: .3, duration: .6 })],
  cluck: Array.from({ length: 7 }, (_, i) => tone(76 + i % 3 * 3, 70, .08, .026, i * .19, .008)),
  night: [...bell([67, 74, 79], .014, { step: .7, duration: 1.4 }), noise(46, 52, 2.6, .012, 0, .6, 1)],
  tinker: Array.from({ length: 9 }, (_, i) => noise(84 + i % 3 * 4, 78, .06, .024, i * .19 + (i % 2) * .05, 2, .005)),
  pop: [tone(67, 79, .12, .028, 0, .008), ...bell([84], .018, { duration: .4 })],
  glide: [noise(62, 78, 1.8, .024, 0, .7, .7), noise(78, 60, 2, .022, 1.8, .7, .7)],
  fan: [...Array.from({ length: 14 }, (_, i) => tone(45, 46, .17, .018, i * .15, .04)), noise(60, 68, 2.2, .024, 0, .5, .6)],
  lamp: [noise(90, 84, .04, .03, 0, 2, .003), ...bell([79, 86], .018, { step: .1, duration: .5 })],
  radio: [noise(80, 70, .5, .016, 0, 1, .1), ...[72, 76, 79, 76, 81, 79].map((pitch, i) => tone(pitch, pitch, .2, .022, .4 + i * .22, .02))],
  purr: [...Array.from({ length: 14 }, (_, i) => noise(44, 42, .07, .03, i * .1, 1, .02)), tone(74, 79, .22, .024, 1.5, .05), tone(79, 71, .3, .022, 1.72, .03)],
  toys: Array.from({ length: 7 }, (_, i) => tone(64 + i * 5 % 12, 62 + i * 5 % 12, .09, .028, i * .16, .006)),
  sweep: [0, .5, 1, 1.5].map(at => noise(72, 58, .32, .024, at, .8, .06)),
  coins: [0, .4, .8].flatMap(at => bell([91, 96], .024, { step: .06, duration: .4 }).map(([pitch, options, start]) => [pitch, options, start + at])),
  bicycle: [0, .28].flatMap(at => bell([88, 88, 88], .024, { step: .06, duration: .4 }).map(([pitch, options, start]) => [pitch, options, start + at])),
  pedal: Array.from({ length: 14 }, (_, i) => noise(80, 76, .03, .018, i * .15, 2, .003)),
  tractor: Array.from({ length: 13 }, (_, i) => tone(34 + i % 2 * 3, 30, .11, .036, i * .17, .01)),
  caw: [0, .4, .95].flatMap(at => [tone(66, 57, .24, .026, at, .02), noise(68, 58, .22, .016, at, 1, .02)]),
  quack: [0, .22, .7].map(at => tone(64, 57, .15, .034, at, .012)),
  rustle: [noise(76, 84, .7, .022, 0, .7, .2), noise(82, 72, .9, .02, .6, .7, .2)],
  ignite: [...engine(30, 58, 3.4, .036), noise(44, 80, 2.8, .032, 0, .6, .3), noise(78, 52, 2, .024, 2.6, .6, .5)],
  release: [noise(76, 56, .5, .03, 0, 1, .02), tone(60, 48, .4, .03, .05, .02)],
  heli: Array.from({ length: 16 }, (_, i) => noise(52, 46, .09, .028, i * .13, 1.2, .01)),
  beep: [0, .5, 1].flatMap(at => bell([86], .022, { step: .06, duration: .3 }).map(([pitch, options]) => [pitch, options, at])),
  skitter: Array.from({ length: 8 }, (_, i) => tone(82 + i % 3 * 2, 88, .05, .02, i * .09, .004)),
  hop: [0, .34, .68].map(at => tone(60, 79, .18, .03, at, .008)),
  jet: [...engine(52, 62, 1.6, .024), noise(70, 82, 1.6, .02, 0, .8, .4)],
  stars: bell([79, 84, 88, 91, 96, 91, 88], .016, { step: .28, duration: 1.2 }),
  dock: [tone(45, 40, .25, .036, 0, .005), noise(70, 50, .18, .03, 0, 1, .004), ...bell([72, 79, 84], .022, { step: .12, duration: .6 }).map(([pitch, options, at]) => [pitch, options, at + .35])],
  spin: [...engine(52, 74, 3, .022), noise(60, 82, 3, .016, 0, .7, .8)],
  thrust: [0, .4, .8, 1.2].flatMap(at => [noise(74, 62, .28, .03, at, .9, .02)]),
  buttons: [0, .2, .4, .7].map((at, i) => tone(76 + i * 3, 76 + i * 3, .08, .026, at, .004)),
  radiotalk: Array.from({ length: 8 }, (_, i) => tone(64 + i * 5 % 9, 66 + i * 3 % 7, .1, .016, i * .14, .01)),
  comet: [noise(90, 66, 1.6, .02, 0, .7, .4), ...bell([91, 96], .014, { step: .2, duration: .8 })],
  lift: [...engine(34, 52, 2.6, .034), noise(48, 72, 2.4, .028, 0, .6, .6)],
  alarm: [0, .3, .6, .9].flatMap(at => bell([90], .024, { step: .06, duration: .2 }).map(([pitch, options]) => [pitch, options, at])),
  eject: [noise(92, 60, .5, .04, 0, 1, .01), tone(52, 70, .4, .03, 0, .02)],
  chute: [noise(66, 54, .7, .036, 0, .8, .05), ...bell([72, 79, 84], .02, { step: .2, duration: .8 }).map(([pitch, options, at]) => [pitch, options, at + .4])],
  puff: [noise(50, 38, 1.1, .038, 0, .7, .02), tone(38, 30, .6, .03, 0, .01)],
  siren: Array.from({ length: 10 }, (_, i) => tone(i % 2 ? 76 : 81, i % 2 ? 76 : 81, .26, .022, i * .28, .02)),
  spray: [noise(84, 74, 1.8, .024, 0, .7, .2)],
  ticket: [noise(80, 70, .2, .024, 0, 1.4, .01), ...bell([84, 84], .022, { step: .35, duration: .4 })],
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
