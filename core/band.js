// Chords and accompaniment for the scores of core/score.js: a small Western band that a
// new story can use as it is. Names ending in 3 are for three beats in a bar, the others
// for four. (Gamelan: core/gamelan.js. Chinese ensemble: core/chinese-band.js.)
import { second } from './score-parts.js';

export const CHORDS = Object.freeze({
  C: [48, 55, 64], D: [50, 57, 66], Dm: [50, 57, 65], E: [40, 56, 59], Em: [40, 55, 59], F: [41, 57, 60], G: [43, 55, 59],
  Gm: [43, 58, 62], A: [45, 57, 61], Am: [45, 60, 64], Bb: [46, 58, 65],
});

export const pad = (level = .18) => second('strings', level);
export const bass = (level = .55) => ({ instrument: 'bass', level, pattern: [[0, 0, .9], [2, 1, .9, .8]] });
/** Broken chords on any plucked or struck instrument. */
export const ripple = (instrument = 'harp', level = .3) => ({ instrument, level, pan: .35, pattern: [[0, 0, 1], [.5, 1, 1, .8], [1, 2, 1, .9], [1.5, 3, 1, .8], [2, 4, 1], [2.5, 3, 1, .8], [3, 2, 1, .9], [3.5, 1, .5, .7]] });
export const strum = (level = .28) => ({ instrument: 'guitar', level, pan: .35, pattern: [1, 3].flatMap(beat => [[beat, 1, .5], [beat + .03, 2, .5], [beat + .06, 3, .5]]) });
export const plucks = (level = .45) => ({ instrument: 'pizzicato', level, pan: .3, pattern: [[1, 1, .4], [1, 2, .4], [2.5, 2, .4, .6], [3, 1, .4], [3, 2, .4]] });

export const drum = (level = .26) => ({ instrument: 'drum', level, hits: [[0, 43], [2, 47, .5, .7], [3.5, 50, .5, .4]] });
export const gallop = (level = .28) => ({ instrument: 'drum', level, hits: [0, 1, 2, 3].flatMap(beat => [[beat, 43, .5, beat % 2 ? .75 : 1], [beat + .5, 50, .5, .4], [beat + .75, 50, .5, .5]]) });
export const snare = (level = .16) => ({ instrument: 'gandang', level, pan: .2, hits: [[0, 60, .5, .6], [1, 60], [1.5, 60, .5, .5], [1.75, 60, .5, .5], [2, 60, .5, .6], [3, 60], [3.5, 60, .5, .6]] });
export const shaker = (level = .1) => ({ instrument: 'shaker', level, pan: .5, hits: [[1, 60], [1.5, 60, .5, .4], [3, 60], [3.5, 60, .5, .4]] });
export const blocks = (level = .16) => ({ instrument: 'woodblock', level, pan: .55, hits: [[.5, 84, .5, .7], [1, 79], [2.5, 84, .5, .7], [3, 79]] });
/** Metal on metal: an anvil, a tool or a bicycle bell far away. */
export const clinks = (level = .16) => ({ instrument: 'hesek', level, pan: -.5, hits: [[1, 88], [2.5, 88, .5, .6], [3, 91, .5, .8]] });
export const twinkle = (level = .12) => ({ instrument: 'glockenspiel', level, pan: .6, every: 2, transpose: 12, pattern: [[1, 1, .5], [1.5, 2, .5, .8], [2, 3, 1, .6]] });
export const wind = (level = .4) => ({ instrument: 'wave', level, pan: -.4, every: 2, hits: [[0, 60, 5.8]] });

export const bass3 = (level = .55) => ({ instrument: 'bass', level, pattern: [[0, 0, 1.6]] });
export const oomPah3 = (instrument = 'guitar', level = .3) => ({ instrument, level, pan: .3, pattern: [1, 2].flatMap(beat => [[beat, 1, .5], [beat, 2, .5]]) });
export const tambourine3 = (level = .1) => ({ instrument: 'tambourine', level, pan: .5, hits: [[0, 60, .5, .6], [1, 60], [2, 60, .5, .7]] });
