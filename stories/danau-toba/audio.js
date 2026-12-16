import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

export const SOUNDS = Object.freeze({
  splash: [noise(78, 55, .45, .043), ...bell([76, 81, 79], .023, { step: .12 })],
  magic: bell([69, 74, 78, 81, 86], .035, { step: .22, duration: .62 }),
  promise: bell([62, 69, 74], .034, { step: .27, duration: .69 }),
  frog: bell([54, 48, 54], .032, { step: .19, duration: .21 }),
  wrap: [noise(69, 55, .22, .028), noise(64, 51, .31, .02, .47)],
  sniff: bell([67, 72, 76], .026, { step: .20, duration: .23 }),
  cluck: [noise(78, 66, .13, .035), noise(84, 73, .14, .036, .22), noise(75, 63, .22, .035, .79)],
  bite: [noise(79, 63, .12, .028), ...bell([71, 76], .024, { step: .13, duration: .18 })],
  outburst: [tone(54, 43, .39, .041), ...bell([53, 48], .022, { step: .22, duration: .39 })],
  dragonfly: bell([81, 86, 83], .022, { step: .18, duration: .20 }),
  greet: bell([67, 71, 74], .024, { step: .21 }),
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);

// An original quiet plucked loop for the valley scenes.
export const music = Object.freeze({
  beat: .64,
  bars: [
    { chord: [50, 57, 62], melody: [[.5, 69], [1.5, 74], [2.6, 71]] },
    { chord: [55, 62, 67], melody: [[.5, 67], [1.5, 69], [2.5, 74]] },
    { chord: [47, 54, 59], melody: [[.5, 71], [1.5, 69], [2.5, 66]] },
    { chord: [50, 57, 62], melody: [[.5, 64], [1.5, 66], [2.5, 62]] },
  ],
  accompaniment: [{ voices: [0, 1, 2], spread: .64, wave: 'sine', duration: 1.48, level: .045 }],
  melody: [{ wave: 'triangle', duration: 1, level: .037, attack: .018 }],
});
