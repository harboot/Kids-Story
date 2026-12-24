import { lead, play, second, theme } from '../../core/score-parts.js';
import { CHORDS, bass, blocks, pad, plucks, ripple, shaker, strum, twinkle } from '../../core/band.js';

// The background music of "An Apple's Journey Through the Body" (core/score.js), one piece
// per scene. Pipo's own tune, a skipping walk, travels along through every scene. All tunes are new.
const { C, Dm, Em, F, G, Am, D } = CHORDS;

// Pipo's tune: hop, hop, and off he goes.
const PIPO = theme(4, [G, C, G, D, Em, C, D, G],
  '74:.5 79:.5 78:.5 79:.5 83 79 | 76:.5 79:.5 84 83 79 | 74:.5 79:.5 78:.5 79:.5 83 86 | 81:3 -:1 | 83:.5 81:.5 79 76 79 | 84:.5 83:.5 81 79 76 | 74:.5 76:.5 78 81 78 | 79:3 -:1');
// A sunny morning in the orchard.
const ORCHARD = theme(4, [C, G, Am, F, C, Em, Dm, G],
  '76:2 79:2 | 83:1.5 81:.5 79:2 | 76 72 76 81 | 77:3 76 | 72:2 76:2 | 79:1.5 76:.5 71:2 | 74 77 81 77 | 74:3 -:1');

const up = { transpose: 12 }, right = { pan: .35 };
const piece = score => Object.freeze({ beatsPerBar: 4, room: .14, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  bite: piece({ beat: .33, sections: [
    play(ORCHARD, lead('flute', .48), ripple('harp', .3), pad(.16), bass(.4)),
    play(PIPO, lead('marimba', .85), plucks(.36), bass(), shaker(.08)),
    play(PIPO, lead('clarinet', .44), second('flute', .18), strum(.28), bass(), blocks(.1), shaker(.08)),
    play(ORCHARD, lead('fiddle', .4), ripple('guitar', .26), pad(.16), bass(), twinkle(.08)),
    play(PIPO, lead('flute', .42), lead('glockenspiel', .15, { ...up, ...right }), plucks(.34), pad(.14), bass(), shaker(.09)),
  ] }),
});
