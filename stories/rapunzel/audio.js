import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

export const SOUNDS = Object.freeze({
  greet: bell([67, 71, 74], .026, { step: .2, duration: .4 }),
  longing: bell([72, 69, 65, 64], .026, { step: .3, duration: .6 }),
  climb: [noise(62, 55, .25, .03), noise(60, 52, .25, .03, .4), noise(64, 56, .25, .028, .8)],
  rustle: [noise(80, 66, .5, .03, 0, 1.2, .08), ...bell([79, 84], .02, { step: .15 })],
  caught: bell([62, 58, 55, 50], .034, { step: .26, duration: .7, wave: 'triangle' }),
  sorry: bell([67, 64, 62], .026, { step: .32, duration: .55 }),
  wag: [tone(70, 66, .14, .028), tone(70, 66, .14, .028, .3)],
  leaves: [noise(82, 70, .4, .024, 0, 1.3, .06), ...bell([84, 88, 91], .02, { step: .12, duration: .3 })],
  meow: [tone(76, 82, .16, .032), tone(82, 72, .4, .03, .15)],
  crow: [noise(66, 60, .2, .035, 0, 2), noise(66, 58, .22, .033, .32, 2)],
  scarecrow: [noise(70, 60, .5, .025, 0, .9), ...bell([64, 67], .022, { step: .3 })],
  well: [noise(58, 72, .35, .037), noise(81, 69, .18, .04, 1.1), tone(78, 73, .19, .031, 1.15)],
  sing: bell([72, 76, 79, 76, 74, 72], .024, { step: .26, duration: .42 }),
  call: [tone(67, 72, .3, .03), tone(72, 69, .35, .03, .35), tone(69, 74, .5, .03, .75)],
  braid: [noise(76, 60, 1.6, .026, 0, 1.1, .2), ...bell([79, 76, 72, 67], .024, { step: .4, duration: .5 })],
  chirp: [tone(88, 94, .1, .026), tone(90, 96, .1, .026, .18), tone(89, 95, .12, .026, .36)],
  nibble: bell([86, 84, 86, 84], .018, { step: .12, duration: .1 }),
  boing: [tone(60, 72, .2, .03), tone(62, 74, .2, .026, .3)],
  bell: bell([64, 71, 76], .03, { step: .06, duration: 1 }),
  hooves: Array.from({ length: 8 }, (_, i) => noise(i % 2 ? 66 : 60, 52, .09, .03, i * .27, 2)),
  neigh: [tone(76, 84, .25, .03), tone(84, 70, .6, .028, .22)],
  quack: [noise(64, 60, .14, .03, 0, 3), noise(64, 58, .14, .03, .22, 3)],
  splash: [noise(84, 60, .5, .032, 0, 1.4), ...bell([84, 88], .02, { step: .1 })],
  owl: [tone(64, 61, .32, .032), tone(64, 60, .5, .028, .46)],
  gasp: [tone(72, 79, .18, .03), ...bell([79, 74], .02, { step: .2, duration: .3 })],
  weave: bell([76, 79, 83, 79, 76], .022, { step: .16, duration: .22 }),
  spin: [noise(66, 70, 1.2, .022, 0, .9, .2), tone(60, 62, .9, .016, .1)],
  page: [noise(86, 74, .25, .028, 0, 1.4), noise(84, 72, .2, .024, .3, 1.4)],
  snip: [noise(90, 80, .08, .04, 0, 4), noise(90, 78, .1, .04, .22, 4)],
  gate: [tone(58, 66, .5, .022), tone(66, 57, .4, .02, .9)],
  baa: [tone(67, 64, .5, .034), tone(69, 65, .6, .03, .6)],
  tears: bell([84, 88, 91, 96], .022, { step: .22, duration: .7 }),
  cradle: bell([79, 76, 72, 76, 79], .02, { step: .3, duration: .6 }),
  hammer: Array.from({ length: 6 }, (_, i) => noise(70, 58, .08, .034, i * .42, 3)),
  breeze: [noise(74, 82, 1.1, .024, 0, .8, .3), noise(82, 70, .9, .02, .7, .8, .2)],
  lanterns: bell([72, 76, 79, 84, 88], .02, { step: .22, duration: .8 }),
  joy: bell([67, 71, 74, 79, 83], .026, { step: .18, duration: .5 }),
});

// A gentle waltz for the story.
export const music = Object.freeze({
  beat: .5,
  beatsPerBar: 3,
  bars: [
    { chord: [50, 53, 57], melody: [[0, 69], [1, 72], [2, 74]] },
    { chord: [46, 50, 53], melody: [[0, 74], [1.5, 72]] },
    { chord: [48, 52, 55], melody: [[0, 72], [1, 76], [2, 74]] },
    { chord: [45, 49, 52], melody: [[0, 73], [1, 69], [2, 64]] },
  ],
  accompaniment: [
    { voices: [0], duration: .46, level: .03, wave: 'triangle' },
    { voices: [1, 2], offset: 1, spread: .5, duration: .36, level: .02, wave: 'sine' },
  ],
  melody: [{ duration: .42, level: .033, wave: 'sine', attack: .04 }],
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
