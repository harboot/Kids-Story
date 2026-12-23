import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

export const SOUNDS = Object.freeze({
  // Ducks and ducklings.
  quack: [noise(64, 60, .14, .03, 0, 3), noise(64, 58, .14, .03, .22, 3)],
  peep: [tone(91, 96, .09, .026), tone(93, 98, .09, .024, .15)],
  cheep: [tone(84, 88, .12, .028), tone(86, 82, .16, .026, .2)],
  peeps: Array.from({ length: 6 }, (_, i) => tone(90 + (i % 3) * 2, 95 + (i % 2) * 3, .08, .022, i * .13)),
  // Eggs: a knock of the beak, a crack and the shell popping off.
  knock: [noise(70, 66, .06, .036, 0, 4), noise(70, 66, .06, .034, .28, 4)],
  crack: [noise(88, 76, .08, .03, 0, 5), noise(86, 74, .1, .028, .14, 5)],
  pop: [tone(76, 88, .12, .03), ...bell([88, 91], .02, { step: .1, duration: .2 })],
  hatch: [noise(84, 72, .12, .034, 0, 5), noise(82, 70, .14, .032, .3, 5), noise(80, 68, .16, .03, .62, 5), ...bell([72, 76, 79], .024, { step: .18, duration: .4 }).map(n => [n[0], n[1], n[2] + .9])],
  wonder: bell([79, 77, 74], .022, { step: .22, duration: .4 }),
  welcome: bell([72, 76, 79, 84], .024, { step: .2, duration: .5 }),
  // The water's edge.
  croak: [tone(52, 49, .18, .036), tone(53, 49, .22, .034, .3)],
  buzz: [noise(86, 90, .7, .016, 0, 6, .1)],
  rustle: [noise(80, 66, .5, .03, 0, 1.2, .08), ...bell([79, 84], .02, { step: .15 })],
  splash: [noise(84, 60, .5, .032, 0, 1.4), ...bell([84, 88], .02, { step: .1 })],
  bloom: bell([84, 88, 91, 96], .02, { step: .12, duration: .3 }),
  // The first swim: little ones plopping in, the big splash, a smooth glide and a dive.
  plop: [noise(80, 60, .16, .03, 0, 2), tone(70, 84, .12, .026, .05)],
  bigSplash: [noise(82, 52, .8, .042, 0, .9), noise(90, 66, .5, .028, .12, 1.3), tone(58, 76, .25, .026, .04)],
  glide: [noise(76, 82, 1.3, .016, 0, 1.2, .3), ...bell([72, 76, 79, 84, 88], .022, { step: .22, duration: .45 })],
  bubbles: Array.from({ length: 7 }, (_, i) => tone(74 + (i % 3) * 5, 84 + (i % 3) * 5, .07, .022, .1 + i * .12)),
  // The farmyard.
  laugh: Array.from({ length: 6 }, (_, i) => noise(66 - (i % 2) * 3, 60, .1, .03, i * .16, 3)),
  giggle: Array.from({ length: 5 }, (_, i) => tone(92 - i, 96 - i, .07, .022, i * .12)),
  crow: [tone(67, 74, .2, .03), tone(74, 79, .25, .03, .22), tone(79, 70, .55, .028, .5)],
  gobble: Array.from({ length: 5 }, (_, i) => noise(62 + (i % 2) * 4, 58, .08, .032, i * .1, 4)),
  oink: [noise(55, 50, .16, .036, 0, 3), noise(56, 50, .16, .034, .26, 3)],
  cluck: [noise(70, 64, .07, .03, 0, 4), noise(70, 64, .07, .03, .16, 4), noise(72, 62, .12, .03, .34, 4)],
  sad: bell([69, 67, 64, 62], .022, { step: .34, duration: .6 }),
  comfort: bell([65, 69, 72, 77], .024, { step: .26, duration: .6 }),
  slosh: [noise(78, 62, .45, .03, 0, 1.2), noise(74, 60, .35, .026, .4, 1.2)],
  stumble: [noise(60, 54, .12, .032, 0, 2), tone(79, 72, .2, .022, .1)],
  flutter: Array.from({ length: 8 }, (_, i) => noise(76, 70, .1, .026, i * .1, 1.5)),
  longing: bell([72, 69, 65, 64], .024, { step: .32, duration: .6 }),
  creak: [tone(55, 62, .5, .02), tone(62, 53, .45, .018, .5)],
  hello: bell([67, 72, 76], .026, { step: .18, duration: .4 }),
  crackle: Array.from({ length: 7 }, (_, i) => noise(84 - (i % 3) * 4, 70, .05, .03, i * .14 + (i % 2) * .05, 5)),
  boing: [tone(60, 72, .2, .03), tone(62, 74, .2, .026, .3)],
  // Swans: a soft trumpet call; the scene's wing beats reuse `flutter`.
  trumpet: [tone(62, 67, .3, .03), tone(64, 60, .4, .028, .34), tone(67, 64, .35, .022, .8)],
  // Winter: footsteps crunching in the snow and a little fox's yip.
  crunch: Array.from({ length: 6 }, (_, i) => noise(72, 64, .1, .026, i * .32, 2)),
  yip: [tone(84, 90, .08, .026), tone(86, 92, .08, .024, .16)],
  // Spring: a lamb's bleat.
  baa: [noise(66, 62, .35, .026, 0, 2.5, .12), noise(68, 62, .3, .022, .4, 2.5, .12)],
  // Home: the flock lifting off together, and a paper boat bobbing.
  takeoff: [...Array.from({ length: 7 }, (_, i) => noise(78, 64, .16, .03, i * .17, 1.4)), ...bell([67, 72, 76, 79, 84], .022, { step: .2, duration: .5 })],
  bob: [tone(72, 78, .14, .024), tone(76, 82, .14, .022, .22), noise(80, 70, .3, .016, .1, 1.4)],
  // The park: children clapping and cheering.
  clap: [...Array.from({ length: 8 }, (_, i) => noise(90, 80, .05, .03, i * .2 + (i % 2) * .06, 6)), ...bell([79, 84, 88], .02, { step: .16, duration: .4 })],
  purr: [noise(50, 48, .9, .02, 0, 2, .15), noise(50, 48, .9, .018, .95, 2, .15)],
});

// A light, rocking tune in F major (6/8 feel), different from the other stories' scores.
export const music = Object.freeze({
  beat: .42,
  beatsPerBar: 6,
  bars: [
    { chord: [53, 57, 60], melody: [[0, 72], [2, 69], [3, 70], [5, 72]] },
    { chord: [50, 53, 57], melody: [[0, 74], [2, 72], [3, 69]] },
    { chord: [46, 50, 53], melody: [[0, 70], [2, 69], [3, 67], [5, 65]] },
    { chord: [48, 52, 55], melody: [[0, 67], [3, 64]] },
  ],
  accompaniment: [
    { voices: [0], duration: .4, level: .028, wave: 'triangle' },
    { voices: [1, 2], offset: 1.5, spread: .5, duration: .3, level: .018, wave: 'sine' },
  ],
  melody: [{ duration: .36, level: .03, wave: 'sine', attack: .03 }],
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
