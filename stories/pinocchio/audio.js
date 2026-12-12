import { note, noise, tone, bell } from '../../core/audio-cues.js';

// Procedural sounds and the background music of "Pinocchio".
// Cues use the core/audio.js note format; levels stay low so taps never startle.
export const SOUNDS = Object.freeze({
  // Wood shavings curling off the bench: a soft scrape, then a light wooden knock.
  shavings: [noise(80, 70, .35, .03, 0, 2, .02), noise(84, 74, .3, .025, .3, 2, .02), note(72, .12, .04, .62, { wave: 'triangle' })],
  // The round window lights up: a warm rising chime.
  window: bell([69, 73, 76, 81], .035, { step: .13, duration: .45 }),
  // The tall cypress sways: a breezy rustle.
  cypress: [noise(62, 70, .9, .03, 0, .8, .2), noise(70, 64, .7, .02, .5, .8, .15)],
  // The workshop itself: two wooden knocks and a little whistle.
  knock: [tone(67, 64, .1, .04), tone(67, 64, .1, .04, .22), tone(79, 84, .25, .025, .5), tone(84, 79, .25, .025, .8)],
});

// A gentle Italian waltz (tarantella-like lilt, slowed down) in D major.
export const music = Object.freeze({
  beat: .4,
  beatsPerBar: 3,
  bars: [
    { chord: [50, 54, 57], melody: [[0, 74], [1, 76], [2, 78]] },
    { chord: [55, 59, 62], melody: [[0, 79], [2, 76]] },
    { chord: [57, 61, 64], melody: [[0, 76], [1, 73], [2, 69]] },
    { chord: [50, 54, 57], melody: [[0, 74]] },
  ],
  accompaniment: [
    { voices: [0], transpose: -12, duration: .5, level: .045, wave: 'triangle', attack: .01 },
    { voices: [1, 2], offset: 1, spread: .4, duration: .25, level: .02, wave: 'triangle', attack: .01 },
  ],
  melody: [{ duration: .38, level: .045, wave: 'triangle', attack: .01 }],
  rhythm: [{ notes: [[1, 96], [2, 96]], duration: .04, level: .004, attack: .003 }],
});

/** play(key): plays a cue through the shell's audio, if there is one. */
export function createStorySound(audio) {
  return key => audio?.playCue?.(SOUNDS[key]) ?? false;
}
