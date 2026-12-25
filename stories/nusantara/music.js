import { CHORDS, bass, ripple, shaker } from '../../core/band.js';
import { lead, play, second, theme } from '../../core/score-parts.js';

// The background music of "Nara's Island Journey" (core/score.js), one piece per scene. Each
// province plays its own instruments; the tune of the magic door comes along everywhere.
const { C, F, G, Am } = CHORDS;

// The magic door: a step up, a leap, and down again on the other side.
const DOOR = theme(4, [C, F, C, G, C, F, G, C],
  '67 72 76:2 | 77 76 72:2 | 79:1.5 84:.5 83 79 | 74:3 -:1 | 67 72 76 79 | 84:1.5 83:.5 81 77 | 79 77 74 71 | 72:3 -:1');
// West Java: hockets of bamboo on C E F G B, close to the degung scale.
const BAMBOO = theme(4, [C, C, F, G, C, C, G, C],
  '79:.5 76:.5 79 84:2 | 83:.5 79:.5 76 72:2 | 77:.5 76:.5 77 84 83 | 79:3 -:1 | 84:.5 83:.5 84 79 76 | 77:.5 79:.5 76 72:2 | 71 74:.5 76:.5 77 71 | 72:3 -:1');
const HOME = theme(4, [Am, F, C, G, Am, F, G, C],
  '76:3 72:1 | 77:2 76 72 | 79:3 76:1 | 71:4 | 72 76 81:2 | 84:1.5 81:.5 77:2 | 79 77 76 71 | 72:4');

const right = { pan: .35 }, kecapi = (level = .26) => ripple('hasapi', level);
const kendang = (level = .2) => ({ instrument: 'gandang', level, pan: .1, hits: [[0, 43], [.75, 60, .5, .5], [1.5, 60, .5, .7], [2, 45, .5, .8], [2.75, 60, .5, .5], [3.25, 60, .5, .7]] });
const gong = (level = .34) => ({ instrument: 'gong', level, every: 4, hits: [[0, 48, 6]] });
/** The players answer each other: high tubes on the beat, low ones after it. */
const hocket = (level = .24) => ({ instrument: 'angklung', level, pan: -.35, pattern: [[0, 2, .5], [.5, 1, .5, .8], [1.5, 3, .5], [2, 2, .5], [2.5, 1, .5, .8], [3.5, 3, .5]] });

const piece = score => Object.freeze({ beatsPerBar: 4, room: .12, ...score });

export const MUSIC = Object.freeze({
  westJava: piece({ beat: .36, sections: [
    play(BAMBOO, lead('angklung', .78), kecapi(.2), gong()),
    play(DOOR, lead('sulim', .5), hocket(), bass(.4), kendang(.16)),
    play(HOME, lead('hasapi', .8), second('strings', .12), bass(.42), gong()),
    play(BAMBOO, lead('angklung', .66), lead('sulim', .3, right), kecapi(), bass(.44), kendang(), shaker(.06), gong()),
  ] }),
});
