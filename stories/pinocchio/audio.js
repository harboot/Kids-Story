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
  // Characters.
  creak: [noise(52, 58, .35, .03, 0, 4, .05), tone(76, 74, .12, .02, .45)], // the puppet's head tilts by itself
  clack: [0, .16, .32, .48].map((t, k) => tone(74 + (k % 2) * 5, 70, .06, .045, t, .005)), // wooden joints, "klotak"
  giggle: [0, .14, .28, .42].map((t, k) => tone(81 - k, 79 - k, .1, .03, t, .01)),
  boing: [tone(55, 79, .35, .045, 0, .01), tone(79, 72, .25, .025, .3, .01)],
  pop: [tone(84, 60, .12, .05, 0, .003), noise(90, 80, .08, .02, .02, 3, .003)],
  sparrow: [0, .12, .24].map(t => tone(91, 96, .08, .025, t, .005)),
  sneeze: [noise(64, 80, .45, .02, 0, 1, .35), noise(78, 58, .3, .06, .5, .8, .01)],
  whistle: [[76, 0], [79, .25], [83, .5], [81, .75], [79, 1]].map(([p, t]) => note(p, .22, .03, t, { wave: 'sine', attack: .04 })),
  scratch: [0, .15, .3, .45].map(t => noise(74, 70, .1, .02, t, 3, .01)),
  saw: [0, .25, .5, .75, 1].map(t => noise(84, 76, .2, .03, t, 2, .02)), // "zrrt, zrrt"
  chirp: [0, .1, .4, .5].map(t => tone(98, 100, .06, .025, t, .005)), // "cri-cri"
  fairy: bell([84, 88, 91, 96, 100], .03, { step: .09, duration: .5 }),
  sob: [0, .35, .7].map(t => tone(62, 57, .25, .035, t, .02)),
  spout: [noise(50, 76, 1, .05, 0, .6, .2), noise(76, 70, .8, .025, .8, .6, .1)],
  yawn: [tone(48, 43, 1.4, .05, 0, .3)],
  tailSlap: [noise(60, 46, .5, .06, 0, .6, .01)],
  yawnSmall: [tone(64, 58, .8, .035, 0, .2), tone(70, 74, .2, .02, .9)],
  happyDance: [[72, 0], [76, .2], [79, .4], [84, .6], [79, .8], [84, 1]].map(([p, t]) => note(p, .18, .035, t, { wave: 'triangle' })),
  heart: bell([79, 83, 86, 91], .03, { step: .15, duration: .5, wave: 'triangle' }),
  awaken: [...bell([72, 76, 79, 84, 88, 91, 96], .03, { step: .1, duration: .6 }), noise(80, 96, 1, .015, 0, 1, .3)],
  // Things in the workshop.
  cuckoo: [note(79, .3, .05, 0, { wave: 'sine' }), note(76, .4, .05, .35, { wave: 'sine' }), note(79, .3, .04, .9, { wave: 'sine' }), note(76, .4, .04, 1.25, { wave: 'sine' })],
  sleepyCuckoo: [note(76, .5, .04, 0, { wave: 'sine' }), note(72, .7, .035, .55, { wave: 'sine' })],
  rock: [0, .8, 1.6].map(t => noise(50, 56, .4, .025, t, 4, .1)),
  sails: [noise(70, 78, .5, .025, 0, 1, .1), ...bell([74, 78, 81], .025, { step: .12 }).map(n => [n[0], n[1], n[2] + .4])],
  fire: [0, .2, .45, .7, 1].map((t, k) => noise(80 + k * 2, 70, .1, .03, t, 2, .005)),
  swirl: [noise(66, 82, 1, .03, 0, 1, .3)],
  swish: [noise(70, 62, .5, .025, 0, 1, .1), note(88, .2, .02, .45, { wave: 'sine' })],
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
