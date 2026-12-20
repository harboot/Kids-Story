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
