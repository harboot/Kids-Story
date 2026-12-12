import { note, noise, tone, bell } from '../../core/audio-cues.js';

// Procedural sounds and the background music of "The Little Mermaid".
// Cues use the core/audio.js note format; levels stay low so taps never startle.
export const SOUNDS = Object.freeze({
  bubbles: [tone(74, 86, .09, .05), tone(79, 91, .08, .045, .07), tone(72, 84, .09, .04, .15), tone(81, 93, .07, .035, .22)],
  dart: [tone(67, 84, .16, .055), noise(80, 92, .18, .02, .02, 2)],
  loop: [tone(64, 76, .3, .05), tone(76, 64, .3, .045, .28), tone(74, 86, .08, .03, .55)],
  crab: [0, .09, .18, .27].map(t => noise(92, 96, .035, .07, t, 7, .004)),
  crabDance: [...[0, .12, .24].map(t => noise(92, 96, .035, .06, t, 7, .004)), ...bell([72, 76, 79], .04, { step: .12 }).map(n => [n[0], n[1], n[2] + .36])],
  starfish: bell([84, 88, 91, 96], .04, { step: .07, duration: .3 }),
  clam: bell([76, 81, 85, 88], .05, { step: .1, duration: .45 }),
  pearl: [tone(72, 84, .2, .05), ...bell([88, 93], .04, { step: .15 }).map(n => [n[0], n[1], n[2] + .25])],
  jelly: [tone(60, 72, .2, .07), tone(72, 64, .25, .05, .18)],
  jellyGlow: bell([69, 73, 76, 81], .04, { step: .09, duration: .5, wave: 'triangle' }),
  octopus: [noise(58, 76, .55, .04, 0, 1.2), tone(55, 67, .35, .05, .05), tone(67, 60, .3, .04, .32)],
  octopusSpin: [noise(60, 84, .7, .04, 0, 1.4), ...bell([67, 71, 74, 79], .04, { step: .1 }).map(n => [n[0], n[1], n[2] + .2])],
  mermaid: bell([72, 76, 79, 84, 88], .045, { step: .08, duration: .35 }),
  cheer: [tone(72, 84, .25, .05), ...bell([79, 84, 88, 91], .045, { step: .07 }).map(n => [n[0], n[1], n[2] + .2])],
  sister: bell([67, 71, 74, 79], .045, { step: .09, duration: .35 }),
  twirl: bell([79, 76, 74, 71, 74, 79], .035, { step: .07, duration: .3, wave: 'triangle' }),
  kelp: [noise(72, 62, .45, .04, 0, 1.5, .05)],
  coral: [note(83, .4, .04, 0, { wave: 'sine' }), note(88, .4, .03, .12, { wave: 'sine' })],
});

// A slow, gentle underwater waltz in F major: soft bass, warm harmony, a bell melody.
export const music = Object.freeze({
  beat: .5,
  beatsPerBar: 3,
  bars: [
    { chord: [53, 57, 60], melody: [[0, 72], [1, 69], [2, 72]] },
    { chord: [50, 53, 57], melody: [[0, 74], [1.5, 72], [2, 69]] },
    { chord: [46, 50, 53], melody: [[0, 70], [1, 74], [2, 77]] },
    { chord: [48, 52, 55], melody: [[0, 76], [1.5, 74], [2, 72]] },
    { chord: [53, 57, 60], melody: [[0, 72], [1, 77], [2, 81]] },
    { chord: [50, 53, 57], melody: [[0, 79], [1, 77], [2, 74]] },
    { chord: [46, 50, 53], melody: [[0, 74], [1.5, 72], [2, 70]] },
    { chord: [48, 52, 55], melody: [[0, 72], [2, 67]] },
  ],
  accompaniment: [
    { voices: [0], transpose: -12, duration: 1.4, level: .06, wave: 'sine', attack: .03 },
    { voices: [1, 2], offset: 1, spread: .5, duration: .7, level: .028, wave: 'triangle', attack: .03 },
  ],
  melody: [
    { duration: .9, level: .06, wave: 'sine', attack: .02 },
    { transpose: 12, duration: .25, level: .012, attack: .01 },
  ],
  rhythm: [
    { notes: [[0, 96], [1.5, 93]], duration: .08, level: .006, attack: .004 },
  ],
});

/** play(key): plays a cue through the shell's audio, if there is one. */
export function createStorySound(audio) {
  return key => audio?.playCue?.(SOUNDS[key]) ?? false;
}
