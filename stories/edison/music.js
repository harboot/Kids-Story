import { bass3, CHORDS, oomPah3, pad, tambourine3 } from '../../core/band.js';
import { lead, play, second, theme } from '../../core/score-parts.js';

// The background music of "Thomas Edison and the Bright Idea" (core/score.js), one piece per
// scene, for a small country band. All tunes are new.
const { C, D, Dm, Em, F, G, Am } = CHORDS;

// Al's tune: it keeps stopping on a high note, like a question.
const WHY = theme(3, [G, C, G, D, Em, C, D, G],
  '74 79 83 | 84:2 88 | 83 79 74 | 81:3 | 83 88 91 | 88:2 84 | 81 78 81 | 79:3');
// The farmyard: little waddling steps.
const YARD = theme(3, [C, G, Am, Em, C, G, D, G],
  '76:.5 79:.5 84 79 | 83:.5 79:.5 74 79 | 81:.5 84:.5 88 84 | 83:3 | 84 88 91 | 86:2 83 | 81 78 74 | 79:3');

// Reading by the window, then small careful steps at the table.
const BOOKS = theme(3, [C, Am, G, D, C, Em, D, G],
  '76:2 79 | 81:2 84 | 83 79 74 | 78:3 | 76 79 84 | 83:2 79 | 81 78 74 | 79:3');
const BUBBLES = theme(3, [G, C, D, G, Em, Am, D, G],
  '79:.5 83:.5 86 83 | 84:.5 88:.5 91 88 | 86:.5 81:.5 78 81 | 79:3 | 88:.5 83:.5 79 83 | 84:.5 81:.5 76 81 | 78:.5 81:.5 86 84 | 83:3');

// Rolling along the line: an even, busy step, and a whistle of a tune on top.
const ROLL = theme(3, [G, G, C, G, Em, C, D, G],
  '74:.5 74:.5 79 79 | 83:.5 83:.5 86 83 | 84:.5 84:.5 88 84 | 83:3 | 79:.5 79:.5 83 88 | 84:.5 84:.5 81 76 | 78:.5 78:.5 81 86 | 79:3');
const SELL = theme(3, [C, G, D, G, Am, D, G, G],
  '76 79 84 | 83:2 79 | 81 78 74 | 79:3 | 84 81 76 | 78 81 86 | 83 79 74 | 79:3');

// A summer afternoon at the station, a hurry in the middle, and relief.
const STATION = theme(3, [G, Em, C, D, G, C, D, G],
  '74 79 83 | 88:2 83 | 84 79 76 | 78:3 | 83 86 91 | 88:2 84 | 81 78 74 | 79:3');
const HURRY = theme(3, [Em, Em, Am, D, Em, C, D, G],
  '76:.5 79:.5 83:.5 79:.5 76 | 83:.5 88:.5 83:.5 79:.5 76 | 81:.5 84:.5 88:.5 84:.5 81 | 78:.5 81:.5 86:2 | 88:.5 83:.5 79:.5 83:.5 88 | 84:.5 88:.5 91:2 | 86 81 78 | 79:3');

// Lamplight and busy hands: a tune that keeps winding itself up.
const WORKSHOP = theme(3, [D, G, D, Am, D, G, Am, D],
  '74 78 81 | 83:2 79 | 81 86 81 | 84:3 | 78 81 86 | 83 86 91 | 88 84 81 | 86:3');
const MIDNIGHT = theme(3, [G, Em, C, D, G, Em, Am, D],
  '83:2 86 | 88:2 83 | 84 88 91 | 86:3 | 79:.5 83:.5 86 83 | 79:.5 83:.5 88 83 | 81 84 88 | 86:3');

// A snowy morning: a music-box tune that answers itself, as the machine does.
const ECHO = theme(3, [C, C, G, C, Am, C, G, C],
  '76 74 72 | 76 76 76 | 74 74 74 | 76 79 79 | 81 79 76 | 84:2 79 | 77 74 71 | 72:3');
const WONDER = theme(3, [G, Em, C, D, G, C, D, G],
  '83:2 86 | 88:3 | 84:2 88 | 86:3 | 91 86 83 | 84 88 91 | 90 86 81 | 79:3');

// Night after night at the bench: a patient tune that tries again, then one that shines.
const TRYING = theme(3, [Am, Am, Em, Em, Am, D, G, G],
  '69 72 76 | 74:2 72 | 71 74 79 | 76:3 | 72 76 81 | 78:2 74 | 79 78 74 | 79:3');
const SHINING = theme(3, [G, C, G, D, Em, C, D, G],
  '79 83 86 | 88:2 84 | 86 83 79 | 81:3 | 83 88 91 | 88 84 91 | 90:2 86 | 91:3');

// Pearl Street at dusk: the big machine marches, then the windows sparkle one by one.
const AVENUE = theme(3, [C, F, C, G, C, F, G, C],
  '76 79 84 | 81:2 77 | 79 76 72 | 74:3 | 76 79 84 | 86 84 81 | 79 74 77 | 72:3');
const WINDOWS = theme(3, [F, C, G, Am, F, C, G, C],
  '81 84 89 | 88:2 84 | 86 83 79 | 84:3 | 89 86 81 | 88 84 79 | 86 83 86 | 84:3');

// The first moving pictures: a fairground waltz, with a tip-toe before the sneeze.
const SHOWTIME = theme(3, [C, G, G, C, C, G, D, G],
  '76 76 79 | 74:2 71 | 74 76 77 | 76:3 | 79 79 84 | 83:2 79 | 81 78 74 | 79:3');
const TIPTOE = theme(3, [Am, Em, F, C, Am, Em, D, G],
  '69:2 72 | 71:2 67 | 69:2 72 | 76:3 | 81:2 76 | 79:2 76 | 78:2 81 | 79:3');

// Fifty years later: a slow, warm waltz that ends where it began, with a curious boy.
const MEMORY = theme(3, [C, Am, F, G, C, F, G, C],
  '76:2 79 | 81:2 76 | 77:2 81 | 79:3 | 84:2 79 | 81 84 81 | 79:2 74 | 72:3');
const GOLDEN = theme(3, [F, C, Dm, G, Em, Am, G, C],
  '81 84 86 | 88:2 84 | 86:2 89 | 86:3 | 83 86 88 | 88:2 84 | 86 83 79 | 84:3');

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
  cellar: piece({ beat: .35, sections: [
    play(BOOKS, lead('musicBox', .46), oomPah3('guitar', .24), bass3(.4)),
    play(BOOKS, lead('clarinet', .4), oomPah3('pizzicato', .28), bass3(.42)),
    play(BUBBLES, lead('glockenspiel', .3), oomPah3('pizzicato', .34), bass3(.44)),
    play(BUBBLES, lead('whistle', .34), second('clarinet', .14), oomPah3('guitar', .26), bass3(.46), tambourine3(.07)),
    play(BOOKS, lead('fiddle', .38), second('accordion', .14), oomPah3('guitar', .26), pad(.1), bass3(.44)),
    play(BUBBLES, lead('accordion', .34), lead('glockenspiel', .12, { pan: .35 }), oomPah3('mandolin', .22), bass3(.46)),
  ] }),
  train: piece({ beat: .3, sections: [
    play(ROLL, lead('accordion', .4), oomPah3('guitar', .28), bass3(.5), tambourine3(.09)),
    play(ROLL, lead('fiddle', .42), oomPah3('mandolin', .22), bass3(.5), tambourine3(.09)),
    play(SELL, lead('whistle', .36), oomPah3('pizzicato', .32), bass3(.46)),
    play(SELL, lead('clarinet', .4), second('accordion', .14), oomPah3('guitar', .28), bass3(.48)),
    play(ROLL, lead('mandolin', .48), lead('whistle', .18, { pan: .3 }), oomPah3('guitar', .28), bass3(.52), tambourine3(.11)),
    play(SELL, lead('fiddle', .4), lead('glockenspiel', .1, { pan: .35 }), oomPah3('mandolin', .22), pad(.1), bass3(.46)),
    play(ROLL, lead('accordion', .36), second('clarinet', .14), oomPah3('guitar', .3), bass3(.52), tambourine3(.11)),
  ] }),
  rescue: piece({ beat: .33, sections: [
    play(STATION, lead('accordion', .38), oomPah3('guitar', .26), bass3(.42)),
    play(HURRY, lead('fiddle', .44), oomPah3('pizzicato', .34), bass3(.5), tambourine3(.09)),
    play(STATION, lead('clarinet', .4), oomPah3('mandolin', .22), bass3(.44)),
    play(STATION, lead('whistle', .36), second('clarinet', .14), oomPah3('guitar', .26), pad(.1), bass3(.44)),
    play(HURRY, lead('mandolin', .46), lead('glockenspiel', .12, { pan: .35 }), oomPah3('pizzicato', .3), bass3(.48)),
    play(STATION, lead('fiddle', .4), second('accordion', .14), oomPah3('guitar', .28), bass3(.46), tambourine3(.07)),
  ] }),
  menlo: piece({ beat: .32, sections: [
    play(WORKSHOP, lead('clarinet', .42), oomPah3('pizzicato', .32), bass3(.46)),
    play(WORKSHOP, lead('fiddle', .42), oomPah3('guitar', .26), bass3(.48), tambourine3(.07)),
    play(MIDNIGHT, lead('musicBox', .44), oomPah3('guitar', .22), bass3(.4)),
    play(MIDNIGHT, lead('accordion', .36), second('clarinet', .14), oomPah3('mandolin', .22), pad(.1), bass3(.44)),
    play(WORKSHOP, lead('mandolin', .46), lead('glockenspiel', .12, { pan: .35 }), oomPah3('pizzicato', .3), bass3(.48)),
    play(MIDNIGHT, lead('whistle', .34), second('accordion', .14), oomPah3('guitar', .26), bass3(.44)),
    play(WORKSHOP, lead('accordion', .36), oomPah3('guitar', .28), bass3(.5), tambourine3(.09)),
  ] }),
  phonograph: piece({ beat: .33, sections: [
    play(ECHO, lead('musicBox', .48), oomPah3('pizzicato', .28), bass3(.4)),
    play(ECHO, lead('clarinet', .4), oomPah3('guitar', .26), bass3(.44)),
    play(WONDER, lead('glockenspiel', .3), oomPah3('guitar', .22), pad(.1), bass3(.4)),
    play(WONDER, lead('whistle', .36), second('clarinet', .14), oomPah3('mandolin', .22), bass3(.44)),
    play(ECHO, lead('fiddle', .42), second('accordion', .14), oomPah3('guitar', .28), bass3(.48), tambourine3(.07)),
    play(WONDER, lead('accordion', .36), lead('glockenspiel', .12, { pan: .35 }), oomPah3('pizzicato', .3), bass3(.46)),
    play(ECHO, lead('mandolin', .46), lead('whistle', .18, { pan: .3 }), oomPah3('guitar', .28), bass3(.48), tambourine3(.09)),
  ] }),
  bulb: piece({ beat: .33, sections: [
    play(TRYING, lead('clarinet', .4), oomPah3('pizzicato', .26), bass3(.4)),
    play(TRYING, lead('musicBox', .46), oomPah3('guitar', .24), bass3(.42)),
    play(SHINING, lead('glockenspiel', .3), oomPah3('guitar', .22), pad(.11), bass3(.42)),
    play(SHINING, lead('accordion', .36), second('clarinet', .14), oomPah3('mandolin', .22), bass3(.46)),
    play(TRYING, lead('fiddle', .42), oomPah3('guitar', .26), bass3(.46), tambourine3(.06)),
    play(SHINING, lead('mandolin', .44), lead('glockenspiel', .13, { pan: .35 }), oomPah3('pizzicato', .28), bass3(.48)),
    play(SHINING, lead('whistle', .34), second('accordion', .14), oomPah3('guitar', .28), bass3(.48), tambourine3(.09)),
  ] }),
  city: piece({ beat: .33, sections: [
    play(AVENUE, lead('accordion', .36), oomPah3('guitar', .28), bass3(.44)),
    play(AVENUE, lead('clarinet', .4), oomPah3('pizzicato', .28), bass3(.46), tambourine3(.06)),
    play(WINDOWS, lead('glockenspiel', .3), oomPah3('guitar', .22), pad(.11), bass3(.42)),
    play(WINDOWS, lead('musicBox', .46), second('clarinet', .14), oomPah3('mandolin', .22), bass3(.42)),
    play(AVENUE, lead('fiddle', .42), second('accordion', .14), oomPah3('guitar', .28), bass3(.48), tambourine3(.08)),
    play(WINDOWS, lead('whistle', .34), lead('glockenspiel', .13, { pan: .35 }), oomPah3('pizzicato', .28), bass3(.46)),
    play(AVENUE, lead('mandolin', .46), oomPah3('guitar', .3), bass3(.5), tambourine3(.09)),
  ] }),
  movies: piece({ beat: .31, sections: [
    play(SHOWTIME, lead('accordion', .36), oomPah3('guitar', .28), bass3(.46)),
    play(SHOWTIME, lead('clarinet', .4), oomPah3('pizzicato', .3), bass3(.46), tambourine3(.07)),
    play(TIPTOE, lead('pizzicato', .46), oomPah3('guitar', .2), bass3(.38)),
    play(TIPTOE, lead('clarinet', .4), second('musicBox', .14), oomPah3('mandolin', .22), bass3(.42)),
    play(SHOWTIME, lead('fiddle', .42), second('accordion', .14), oomPah3('guitar', .28), bass3(.48), tambourine3(.09)),
    play(TIPTOE, lead('glockenspiel', .3), oomPah3('guitar', .22), pad(.1), bass3(.42)),
    play(SHOWTIME, lead('whistle', .34), lead('mandolin', .24, { pan: .3 }), oomPah3('pizzicato', .28), bass3(.48)),
    play(SHOWTIME, lead('mandolin', .46), oomPah3('guitar', .3), bass3(.5), tambourine3(.09)),
  ] }),
  jubilee: piece({ beat: .36, sections: [
    play(MEMORY, lead('musicBox', .46), oomPah3('pizzicato', .24), bass3(.38)),
    play(MEMORY, lead('clarinet', .4), oomPah3('guitar', .26), pad(.1), bass3(.42)),
    play(GOLDEN, lead('fiddle', .42), oomPah3('guitar', .26), bass3(.46)),
    play(GOLDEN, lead('accordion', .36), second('clarinet', .14), oomPah3('mandolin', .22), bass3(.48), tambourine3(.07)),
    play(MEMORY, lead('glockenspiel', .3), oomPah3('guitar', .22), pad(.12), bass3(.4)),
    play(GOLDEN, lead('mandolin', .44), lead('glockenspiel', .13, { pan: .35 }), oomPah3('pizzicato', .28), bass3(.48)),
    play(MEMORY, lead('musicBox', .42), second('accordion', .12), oomPah3('guitar', .24), bass3(.42)),
  ] }),
});
