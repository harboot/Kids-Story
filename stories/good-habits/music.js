import { lead, play, second, theme } from '../../core/score-parts.js';
import { CHORDS, bass, blocks, pad, plucks, ripple, shaker, twinkle } from '../../core/band.js';

// The background music of "Kirana and Momo: One Good Day" (core/score.js), one piece per scene.
// Momo's tune, a waddle with a surprise in it, comes back all day long. All tunes are new.
const { C, D, Dm, Em, F, G, Am } = CHORDS;

// Momo's tune: two steps, a stumble, and a giggle at the end.
const MOMO = theme(4, [C, F, G, C, Am, Dm, G, C],
  '72 67 72:.5 76:.5 74 | 77 72 77:.5 81:.5 79 | 79:.5 77:.5 74 71:2 | 72:.5 76:.5 79 -:2 | 76 72 76:.5 81:.5 79 | 77:.5 74:.5 77 81:2 | 79:.5 83:.5 81:.5 79:.5 77 74 | 72:3 -:1');
// The sun comes up: a slow climb that stretches its arms.
const SUNRISE = theme(4, [G, Em, C, D, G, C, D, G],
  '67:2 71 74 | 79:3 76:1 | 76:1.5 74:.5 72 76 | 74:3 -:1 | 71 74 79 83 | 84:1.5 83:.5 79:2 | 81 78 74 78 | 79:3 -:1');

const piece = score => Object.freeze({ beatsPerBar: 4, room: .16, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  'good-morning': piece({ beat: .37, sections: [
    play(SUNRISE, lead('flute', .36), ripple('harp', .26), pad(.14)),
    play(MOMO, lead('pizzicato', .62), plucks(.26), bass(.4), blocks(.1)),
    play(SUNRISE, lead('clarinet', .36), second('flute', .13), ripple('guitar', .24), bass(.36), twinkle(.08)),
    play(MOMO, lead('glockenspiel', .26), second('clarinet', .14), plucks(.28), bass(.42), shaker(.08)),
  ] }),
});
