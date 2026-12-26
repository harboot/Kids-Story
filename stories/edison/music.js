import { bass3, CHORDS, oomPah3, pad, tambourine3 } from '../../core/band.js';
import { lead, play, second, theme } from '../../core/score-parts.js';

// The background music of "Thomas Edison and the Bright Idea" (core/score.js), one piece per
// scene, for a small country band. All tunes are new.
const { C, D, Em, G, Am } = CHORDS;

// Al's tune: it keeps stopping on a high note, like a question.
const WHY = theme(3, [G, C, G, D, Em, C, D, G],
  '74 79 83 | 84:2 88 | 83 79 74 | 81:3 | 83 88 91 | 88:2 84 | 81 78 81 | 79:3');
// The farmyard: little waddling steps.
const YARD = theme(3, [C, G, Am, Em, C, G, D, G],
  '76:.5 79:.5 84 79 | 83:.5 79:.5 74 79 | 81:.5 84:.5 88 84 | 83:3 | 84 88 91 | 86:2 83 | 81 78 74 | 79:3');

const piece = score => Object.freeze({ beatsPerBar: 3, room: .16, ...score });

export const MUSIC = Object.freeze({
  eggs: piece({ beat: .34, sections: [
    play(WHY, lead('whistle', .38), oomPah3('guitar', .26), bass3(.42)),
    play(YARD, lead('clarinet', .42), oomPah3('pizzicato', .3), bass3(.44)),
    play(WHY, lead('fiddle', .4), second('accordion', .14), oomPah3('guitar', .28), bass3(.46)),
    play(YARD, lead('accordion', .36), lead('glockenspiel', .1, { pan: .35 }), oomPah3('mandolin', .22), pad(.1), bass3(.44), tambourine3(.07)),
    play(WHY, lead('whistle', .34), second('clarinet', .14), oomPah3('pizzicato', .3), bass3(.48), tambourine3(.08)),
    play(YARD, lead('fiddle', .38), lead('accordion', .16, { pan: .3 }), oomPah3('guitar', .28), bass3(.48), tambourine3(.09)),
    play(WHY, lead('accordion', .36), lead('whistle', .18, { pan: .3 }), oomPah3('mandolin', .22), pad(.1), bass3(.46)),
  ] }),
});
