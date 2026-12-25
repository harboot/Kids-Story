import { bass3, CHORDS, oomPah3, pad, tambourine3 } from '../../core/band.js';
import { lead, play, second, theme } from '../../core/score-parts.js';

// The background music of "The Wright Brothers Learn to Fly" (core/score.js), one piece per
// scene, for a small American parlour band: accordion (the family's pump organ), fiddle,
// whistle (Dot), guitar and pizzicato. All tunes are new.
const { C, D, Em, G, Am } = CHORDS;

// The brothers' tune: every line climbs a little higher, like something taking off.
const RISE = theme(3, [G, G, C, G, Am, D, G, D],
  '67 71 74 | 79:2 74 | 76 79 84 | 83:3 | 81 76 72 | 74 78 81 | 79:2 71 | 74:3');
// An evening at home, a slow turn round the lamp.
const PARLOUR = theme(3, [C, G, Am, Em, C, G, D, G],
  '84:2 79 | 83:2 79 | 81 84 81 | 79:3 | 76 79 84 | 83:1.5 81:.5 79 | 78 81 78 | 79:3');
// Dot the sparrow, who never needs a machine.
const SPARROW = theme(3, [G, C, G, D, Em, C, D, G],
  '86:.5 83:.5 86:.5 83:.5 79 | 84:.5 88:.5 84 79 | 83:.5 86:.5 83:.5 79:.5 74 | 81:3 | 83 79 76 | 84:.5 83:.5 81 79 | 78:.5 81:.5 86 81 | 79:3');

// A windy day on the hill: running feet, then a long string let out.
const BREEZY = theme(3, [G, C, D, G, Em, C, D, G],
  '74:.5 76:.5 79 83 | 84:2 79 | 78:.5 81:.5 86 81 | 83:3 | 79:.5 83:.5 88 83 | 84:1 88:2 | 86 81 78 | 79:3');

const piece = score => Object.freeze({ beatsPerBar: 3, room: .16, ...score });

export const MUSIC = Object.freeze({
  toy: piece({ beat: .37, sections: [
    play(PARLOUR, lead('accordion', .4), oomPah3('guitar', .26), bass3(.42)),
    play(RISE, lead('musicBox', .5), oomPah3('pizzicato', .3), bass3(.36)),
    play(SPARROW, lead('whistle', .34), oomPah3('guitar', .26), bass3(.44), tambourine3(.06)),
    play(RISE, lead('fiddle', .4), second('accordion', .16), oomPah3('guitar', .28), bass3(.48), tambourine3(.08)),
    play(PARLOUR, lead('accordion', .36), lead('musicBox', .16, { pan: .35 }), oomPah3('pizzicato', .28), pad(.1), bass3(.4)),
  ] }),
  kites: piece({ beat: .3, sections: [
    play(BREEZY, lead('whistle', .4), oomPah3('guitar', .3), bass3(.5), tambourine3(.1)),
    play(BREEZY, lead('fiddle', .42), oomPah3('mandolin', .22), bass3(.5), tambourine3(.1)),
    play(RISE, lead('mandolin', .5), second('whistle', .14), oomPah3('guitar', .28), bass3(.46)),
    play(SPARROW, lead('whistle', .38), lead('glockenspiel', .12, { pan: .35 }), oomPah3('pizzicato', .32), bass3(.44)),
    play(RISE, lead('fiddle', .42), second('accordion', .16), oomPah3('guitar', .3), bass3(.52), tambourine3(.12)),
    play(BREEZY, lead('accordion', .36), lead('whistle', .2, { pan: .3 }), oomPah3('mandolin', .24), bass3(.52), tambourine3(.12)),
  ] }),
});
