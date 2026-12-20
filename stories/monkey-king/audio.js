import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

// Sounds of "The Monkey King": magic chimes, monkey giggles, a gong, a ringed staff.
export const SOUNDS = Object.freeze({
  hello: bell([67, 72, 76], .026, { step: .18, duration: .4 }),
  flip: [tone(62, 74, .25, .03), ...bell([79, 84], .022, { step: .14, duration: .3 })],
  giggle: [tone(76, 84, .1, .03), tone(78, 86, .1, .03, .16), tone(80, 88, .12, .03, .32)],
  puff: [noise(70, 84, .45, .034, 0, 1.2, .1), ...bell([84, 91], .02, { step: .1, duration: .35 })],
  whoosh: [noise(60, 80, .8, .03, 0, .8, .2), tone(67, 79, .6, .016, .1)],
  grow: [tone(55, 79, 1.1, .03), ...bell([79, 83, 86], .02, { step: .3, duration: .5 })],
  shrink: [tone(79, 55, .9, .028), ...bell([91], .02, { duration: .4 })],
  twirl: [noise(72, 76, .9, .022, 0, .9, .15), noise(72, 76, .9, .02, .5, .9, .15)],
  clones: [noise(70, 84, .4, .03, 0, 1.2, .1), ...bell([72, 76, 79, 84, 88], .022, { step: .1, duration: .3 })],
  gong: bell([43, 50], .045, { step: .02, duration: 2.2, wave: 'triangle' }),
  ring: bell([88, 91, 88, 93], .02, { step: .09, duration: .5 }),
  bow: bell([69, 72, 76], .022, { step: .3, duration: .6 }),
  oink: [noise(60, 56, .18, .034, 0, 3), noise(62, 56, .2, .032, .28, 3)],
  yawn: [tone(70, 58, 1.1, .03), tone(58, 62, .4, .02, 1.1)],
  munch: [noise(76, 70, .12, .03, 0, 3), noise(76, 70, .12, .03, .25, 3), noise(76, 70, .12, .03, .5, 3)],
  heave: [tone(50, 55, .4, .034), ...bell([67, 72], .02, { step: .2, duration: .4 })],
  hum: [tone(55, 57, .8, .024), tone(57, 55, .8, .022, .8)],
  neigh: [tone(76, 84, .25, .03), tone(84, 70, .6, .028, .22)],
  hooves: Array.from({ length: 8 }, (_, i) => noise(i % 2 ? 66 : 60, 52, .09, .03, i * .27, 2)),
  sparkle: bell([84, 88, 91, 96], .02, { step: .08, duration: .4 }),
  cheer: bell([67, 72, 76, 79, 84], .026, { step: .14, duration: .45 }),
  morning: bell([72, 76, 79, 84], .022, { step: .35, duration: .8 }),
  stone: [tone(48, 52, .6, .03), ...bell([76, 83], .02, { step: .2, duration: .6 })],
  crack: [noise(78, 70, .12, .034, 0, 3), noise(80, 72, .12, .03, .35, 3), noise(82, 74, .14, .03, .75, 3)],
  pop: [noise(60, 80, .3, .04, 0, 1.4), ...bell([79, 84, 88, 91], .026, { step: .08, duration: .4 })],
  shine: bell([84, 88, 91, 96, 100], .022, { step: .12, duration: .6 }),
  chatter: [tone(80, 88, .08, .028), tone(78, 86, .08, .028, .14), tone(82, 90, .1, .028, .3), tone(80, 86, .08, .026, .5)],
  crane: [tone(74, 79, .22, .03), tone(76, 81, .3, .03, .3)],
  deer: [tone(70, 76, .18, .028), tone(72, 66, .25, .024, .2)],
  splash: [noise(84, 60, .5, .032, 0, 1.4), ...bell([84, 88, 91], .02, { step: .1 })],
  peach: [tone(72, 60, .3, .03), noise(66, 60, .08, .03, .32, 3), noise(66, 60, .06, .024, .52, 3)],
  drum: Array.from({ length: 6 }, (_, i) => noise(i % 2 ? 50 : 46, 40, .12, .045, i * .22, 2)),
  leap: [noise(64, 82, .5, .03, 0, 1, .1), noise(84, 60, .5, .03, .5, 1.4)],
  crown: bell([72, 76, 79, 84, 88, 91], .026, { step: .12, duration: .5 }),
  echo: [tone(76, 76, .3, .03), tone(76, 76, .3, .016, .35), tone(76, 76, .3, .008, .7)],
  bell: bell([48, 55, 60], .04, { step: .01, duration: 2.6, wave: 'triangle' }),
  hiya: [noise(66, 78, .22, .032, 0, 1.2), tone(50, 45, .16, .036, .2)],
  chime: bell([79, 83, 86, 91], .02, { step: .16, duration: .7 }),
  bubble: [tone(72, 84, .12, .026), tone(76, 88, .1, .022, .16), tone(79, 91, .1, .02, .3)],
  laugh: [tone(55, 52, .16, .034), tone(57, 53, .16, .032, .24), tone(59, 55, .18, .03, .48)],
  clack: [noise(84, 78, .06, .034, 0, 4), noise(84, 78, .06, .034, .2, 4), noise(86, 80, .06, .03, .4, 4)],
  boing: [tone(55, 79, .35, .032), tone(79, 60, .4, .026, .35)],
  treasure: bell([76, 79, 84, 88, 91, 96], .022, { step: .09, duration: .5 }),
  gasp: [noise(74, 86, .25, .03, 0, 1.2), tone(76, 84, .2, .024, .05)],
  roar: [noise(48, 60, .8, .034, 0, 1.4, .2), tone(48, 55, .9, .026, .1), tone(67, 74, .5, .014, .6)],
  achoo: [tone(72, 79, .5, .02), noise(84, 66, .25, .04, .55, 1.4), tone(76, 70, .2, .024, .58)],
  wood: [noise(72, 64, .08, .036, 0, 3), noise(74, 66, .08, .03, .3, 3), noise(76, 68, .08, .024, .6, 3)],
});

// A bright pentatonic tune (C D E G A) with a plucked, zither-like accompaniment.
export const music = Object.freeze({
  beat: .42,
  beatsPerBar: 4,
  bars: [
    { chord: [48, 55, 60], melody: [[0, 76], [1, 79], [2, 81], [3, 79]] },
    { chord: [45, 52, 57], melody: [[0, 76], [1, 74], [2, 72]] },
    { chord: [43, 50, 55], melody: [[0, 74], [1, 76], [2, 79], [3, 74]] },
    { chord: [48, 55, 60], melody: [[0, 72], [2, 69], [3, 72]] },
  ],
  accompaniment: [
    { voices: [0], duration: .4, level: .028, wave: 'triangle' },
    { voices: [1, 2], offset: 1, spread: .5, duration: .3, level: .018, wave: 'sine' },
  ],
  melody: [{ duration: .36, level: .03, wave: 'triangle', attack: .02 }],
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
