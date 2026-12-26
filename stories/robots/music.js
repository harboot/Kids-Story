import { CHORDS, bass, blocks, pad, plucks, ripple, shaker, strum, twinkle } from '../../core/band.js';
import { lead, play, second, theme } from '../../core/score-parts.js';

// The background music of "Meet the Robots" (core/score.js), one piece per scene. All tunes are new.
const { C, Dm, F, G, Am } = CHORDS;

// Tobo's tune: little square steps, like a wind-up toy.
const TOBO = theme(4, [C, G, Am, F, C, G, F, C],
  '72:.5 72:.5 76 79:.5 79:.5 76 | 74:.5 74:.5 79 83:2 | 81:.5 81:.5 84 81 76 | 77:2 81 -:1 | 84:.5 84:.5 79 76:.5 76:.5 72 | 74 79:.5 77:.5 74:2 | 77 81 79 74 | 72:3 -:1');
// Sweeping and whirring, round and round.
const ROUND = theme(4, [F, C, Dm, G, F, C, G, C],
  '77:.5 79:.5 81:.5 84:.5 81:2 | 76:.5 77:.5 79:.5 84:.5 79:2 | 74:.5 76:.5 77:.5 81:.5 86 81 | 79:3 -:1 | 81:.5 79:.5 77:.5 81:.5 84:2 | 79:.5 76:.5 72:.5 76:.5 79:2 | 83 81 79 74 | 72:3 -:1');

const piece = score => Object.freeze({ beatsPerBar: 4, room: .16, ...score });

export const MUSIC = Object.freeze({
  home: piece({ beat: .37, sections: [
    play(TOBO, lead('pizzicato', .6), plucks(.24), bass(.4), blocks(.1)),
    play(ROUND, lead('clarinet', .36), ripple('harp', .24), bass(.4), shaker(.08)),
    play(TOBO, lead('glockenspiel', .26), second('clarinet', .14), strum(.24), bass(.42)),
    play(ROUND, lead('flute', .36), lead('glockenspiel', .1, { pan: .35 }), ripple('guitar', .22), pad(.12), bass(.4)),
    play(TOBO, lead('clarinet', .36), second('flute', .13), plucks(.26), bass(.44), blocks(.1), twinkle(.08)),
  ] }),
});
