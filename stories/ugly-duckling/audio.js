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
