import { note, noise, tone, bell } from '../../core/audio-cues.js';

// Procedural sounds and the background music of "The Three Little Pigs".
// Cues use the core/audio.js note format; levels stay low so taps never startle.
export const SOUNDS = Object.freeze({
  cottage: [noise(66, 58, .5, .03, 0, 1.2, .05), ...bell([72, 76, 79, 84], .035, { step: .14, duration: .4, wave: 'sine' }).map(n => [n[0], n[1], n[2] + .3])],
  apples: [0, .18, .36].map((t, k) => tone(72 + k * 4, 67 + k * 4, .12, .04, t)),
  appleDrop: [tone(79, 67, .2, .04), note(84, .3, .025, .35, { wave: 'sine' })],
});

// A bright, bouncy country tune in G major.
export const music = Object.freeze({
  beat: .42,
  beatsPerBar: 4,
  bars: [
    { chord: [43, 47, 50], melody: [[0, 67], [1, 71], [2, 74], [3, 71]] },
    { chord: [48, 52, 55], melody: [[0, 72], [1, 76], [2, 72], [3, 69]] },
    { chord: [50, 54, 57], melody: [[0, 69], [1, 74], [2, 72], [3, 71]] },
    { chord: [43, 47, 50], melody: [[0, 67], [2, 62]] },
  ],
  accompaniment: [
    { voices: [0], transpose: -12, duration: .5, level: .05, wave: 'triangle', attack: .01 },
    { voices: [1, 2], offset: 1, spread: .5, duration: .3, level: .022, wave: 'triangle', attack: .01 },
  ],
  melody: [{ duration: .35, level: .05, wave: 'triangle', attack: .01 }],
  rhythm: [{ notes: [[1, 96], [3, 96]], duration: .05, level: .005, attack: .003 }],
});

/** play(key): plays a cue through the shell's audio, if there is one. */
export function createStorySound(audio) {
  return key => audio?.playCue?.(SOUNDS[key]) ?? false;
}
