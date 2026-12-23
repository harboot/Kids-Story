// Chords and accompaniment for scores in a Chinese style (core/score.js), shared by the
// Chinese stories: a guzheng, pipa and yangqin over soft bass, with opera percussion. The
// chords leave out the notes that the five-note scale (C D E G A) does not have.
import { second } from './score-parts.js';

export const CHORDS = Object.freeze({ C: [48, 55, 64], D: [50, 57, 62], F: [41, 57, 60], G: [43, 50, 62], Am: [45, 52, 60] });

export const pad = (level = .18) => second('strings', level);
export const bass = (level = .5) => ({ instrument: 'bass', level, pattern: [[0, 0, .9], [2, 1, .9, .8]] });
/** Zither runs up and down the chord. */
export const zither = (level = .3) => ({ instrument: 'guzheng', level, pan: .35, pattern: [[0, 0, 1], [.5, 1, 1, .8], [1, 2, 1, .9], [1.5, 3, 1, .8], [2, 4, 1], [2.5, 3, 1, .8], [3, 2, 1, .9], [3.5, 1, .5, .7]] });
/** One slow chord, spread like a wave, every bar. */
export const sweep = (level = .3) => ({ instrument: 'guzheng', level, pan: .35, pattern: [[0, 0, 3], [.12, 1, 3, .8], [.24, 2, 3, .85], [.36, 3, 3, .9], [2, 4, 2, .7]] });
/** Quick notes of the hammered yangqin. */
export const hammers = (level = .26) => ({ instrument: 'yangqin', level, pan: -.4, pattern: [[0, 0, .5], [.5, 2, .5, .7], [1, 1, .5, .8], [1.5, 2, .5, .7], [2, 3, .5], [2.5, 2, .5, .7], [3, 1, .5, .8], [3.5, 2, .5, .7]] });
export const plucks = (level = .45) => ({ instrument: 'pizzicato', level, pan: .3, pattern: [[1, 1, .4], [1, 2, .4], [2.5, 2, .4, .6], [3, 1, .4], [3, 2, .4]] });

/** Big drum: calm steps, or rolling for races and storms. */
export const drum = (level = .3) => ({ instrument: 'drum', level, hits: [[0, 43], [2, 47, .5, .7], [3.5, 50, .5, .4]] });
export const rolling = (level = .32) => ({ instrument: 'gandang', level, hits: [[0, 43], [.5, 58, .5, .5], [.75, 58, .5, .5], [1, 45, .5, .7], [1.5, 58, .5, .6], [2, 43, .5, .9], [2.5, 58, .5, .5], [2.75, 58, .5, .5], [3, 58, .5, .7], [3.5, 45, .5, .6]] });
export const muyu = (level = .16) => ({ instrument: 'woodblock', level, pan: .55, hits: [[0, 76, .5, .8], [1, 81, .5, .6], [2, 76], [2.5, 81, .5, .6], [3, 81]] });
/** The opera's small gong and cymbals answer each other. */
export const opera = (level = .2) => [
  { instrument: 'luo', level, pan: -.45, hits: [[0, 72], [2, 72, .5, .7], [3, 74, .5, .8]] },
  { instrument: 'cymbals', level: level * .7, pan: .45, hits: [[1, 88], [2.5, 88, .5, .6], [3.5, 88, .5, .7]] },
];
export const gong = (level = .4) => ({ instrument: 'gong', level, every: 4, hits: [[0, 48, 6]] });
export const chimes = (level = .16) => ({ instrument: 'kenong', level, pan: .55, every: 2, transpose: 24, pattern: [[2, 1, 1], [2.5, 2, 1, .8], [3, 1, 1, .6]] });
export const water = (level = .45) => ({ instrument: 'wave', level, pan: -.4, every: 2, hits: [[0, 60, 7.5]] });
