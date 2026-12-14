import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

export const SOUNDS = Object.freeze({
  beans: bell([76, 81, 84], .042, { step: .15, duration: .38 }),
  pocket: [noise(73, 64, .18, .027), tone(81, 74, .24, .032, .1)],
  cart: [noise(59, 48, .32, .035), tone(61, 55, .22, .022, .33)],
  pail: [tone(74, 73, .28, .035), tone(81, 77, .2, .02, .1)],
  rope: [noise(70, 62, .24, .024)],
  moo: [tone(47, 44, .63, .047), tone(59, 54, .4, .014, .12)],
  steps: [0, .42, .85, 1.28, 1.71, 2.1].map(t => noise(56, 44, .1, .022, t, 1, .015)),
  wave: bell([67, 72, 76], .032, { step: .16 }),
  door: [noise(58, 67, .21, .03), noise(65, 51, .15, .035, 1.35)],
  leaves: [noise(77, 62, 1.1, .025, .2, 1.3, .2)],
});

export const music = Object.freeze({
  beat: .53,
  beatsPerBar: 3,
  bars: [
    { chord: [48, 52, 55], melody: [[0, 67], [1, 72], [2, 74]] },
    { chord: [45, 48, 52], melody: [[0, 76], [1.5, 72]] },
    { chord: [41, 45, 48], melody: [[0, 69], [1, 72], [2, 69]] },
    { chord: [43, 47, 50], melody: [[0, 67], [1, 65], [2, 62]] },
  ],
  accompaniment: [
    { voices: [0], duration: .49, level: .033, wave: 'triangle' },
    { voices: [1, 2], offset: 1, spread: .55, duration: .38, level: .022, wave: 'sine' },
  ],
  melody: [{ duration: .42, level: .036, wave: 'sine', attack: .04 }],
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
