import { bass, bass3, blocks, CHORDS, clinks, drum, oomPah3, pad, plucks, shaker, strum, tambourine3, wind } from '../../core/band.js';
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

// The town in the morning: a jaunty, uneven step, as people whistled in the 1890s.
const TOWN = theme(4, [C, G, C, G, Am, D, G, C],
  '72:.5 76:1 79:.5 84:1 79 | 83:.5 79:1 74:.5 79:2 | 76:.5 79:1 84:.5 88:1 84 | 86:3 -:1 | 84:.5 81:1 76:.5 81:1 84 | 78:.5 81:1 86:.5 84:1 81 | 83:.5 79:1 83:.5 86:1 83 | 84:3 -:1');
// The brothers' tune at work, four steps to the bar.
const RISE4 = theme(4, [G, C, G, D, Em, C, D, G],
  '67 71 74 79 | 76 79 84:2 | 83:1.5 81:.5 79 74 | 78:3 -:1 | 79 83 88 83 | 84:1.5 83:.5 79 76 | 74 78 81 86 | 79:3 -:1');

// A long summer afternoon: a wide-winged bird that hardly needs to beat its wings.
const SUMMER = theme(3, [G, Em, C, D, G, C, D, G],
  '74:1.5 79:.5 83 | 86:2 83 | 88:1.5 84:.5 79 | 81:3 | 83:1.5 86:.5 91 | 88 84 79 | 78:.5 81:.5 86 81 | 79:3');

// By the sea: a hauling song, with a pull on the first step of every bar.
const SHORE = theme(4, [G, D, Em, C, G, C, D, G],
  '79:1.5 83:.5 86 83 | 81:1.5 78:.5 74:2 | 76:1.5 79:.5 83 88 | 84:3 -:1 | 86:1.5 83:.5 79 83 | 84:.5 86:.5 88 84 79 | 78 81 86 81 | 79:3 -:1');

// Work by lamplight: small, careful steps, and a question at the end of the line.
const PUZZLE = theme(3, [Em, C, G, D, Em, Am, D, G],
  '76:.5 79:.5 83 79 | 84:1.5 83:.5 79 | 83:.5 86:.5 83 79 | 81:2 78 | 79:.5 83:.5 88 83 | 84 81 76 | 78:.5 81:.5 86 84 | 83:2 86');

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
  bicycles: piece({ beatsPerBar: 4, beat: .29, sections: [
    play(TOWN, lead('clarinet', .44), plucks(.32), bass(.5), blocks(.12), clinks(.07)),
    play(TOWN, lead('mandolin', .5), strum(.24), bass(.5), blocks(.12)),
    play(RISE4, lead('fiddle', .42), second('accordion', .14), strum(.24), bass(.5), clinks(.09)),
    play(TOWN, lead('whistle', .36), lead('clarinet', .2, { pan: .3 }), plucks(.32), bass(.52), blocks(.14)),
    play(RISE4, lead('accordion', .36), lead('glockenspiel', .12, { pan: .35 }), strum(.24), bass(.52), clinks(.09)),
  ] }),
  box: piece({ beat: .36, sections: [
    play(SUMMER, lead('whistle', .38), oomPah3('guitar', .26), pad(.12), bass3(.42)),
    play(SPARROW, lead('clarinet', .4), oomPah3('pizzicato', .32), bass3(.42)),
    play(RISE, lead('fiddle', .42), second('accordion', .14), oomPah3('guitar', .28), bass3(.48)),
    play(SUMMER, lead('fiddle', .4), lead('glockenspiel', .1, { pan: .35 }), oomPah3('mandolin', .22), pad(.12), bass3(.46), tambourine3(.07)),
    play(RISE, lead('mandolin', .48), lead('whistle', .18, { pan: .3 }), oomPah3('guitar', .28), bass3(.48), tambourine3(.09)),
  ] }),
  camp: piece({ beatsPerBar: 4, beat: .32, sections: [
    play(SHORE, lead('accordion', .4), strum(.24), bass(.5), wind(.16)),
    play(SHORE, lead('fiddle', .42), second('accordion', .14), strum(.26), bass(.52), drum(.12)),
    play(RISE4, lead('whistle', .38), plucks(.32), bass(.48), wind(.16), shaker(.06)),
    play(SHORE, lead('mandolin', .48), lead('whistle', .18, { pan: .3 }), strum(.24), bass(.52), drum(.14)),
    play(RISE4, lead('fiddle', .42), second('accordion', .16), strum(.28), bass(.54), drum(.14), wind(.14)),
  ] }),
  wind: piece({ beat: .33, sections: [
    play(PUZZLE, lead('clarinet', .4), oomPah3('pizzicato', .32), bass3(.42)),
    play(PUZZLE, lead('musicBox', .46), second('accordion', .12), oomPah3('pizzicato', .28), bass3(.4)),
    play(RISE, lead('fiddle', .4), oomPah3('guitar', .28), pad(.12), bass3(.46)),
    play(PUZZLE, lead('whistle', .34), lead('clarinet', .2, { pan: .3 }), oomPah3('guitar', .26), bass3(.46), tambourine3(.06)),
    play(RISE, lead('accordion', .36), lead('glockenspiel', .12, { pan: .35 }), oomPah3('guitar', .28), bass3(.5), tambourine3(.08)),
  ] }),
  'first-flight': piece({ beatsPerBar: 4, beat: .3, sections: [
    play(RISE4, lead('clarinet', .36), plucks(.3), bass(.46), wind(.18)),
    play(RISE4, lead('fiddle', .42), second('accordion', .14), strum(.26), bass(.52), drum(.14)),
    play(RISE, lead('whistle', .34), oomPah3('guitar', .28), pad(.14), bass3(.46)),
    play(RISE4, lead('accordion', .4), lead('glockenspiel', .14, { pan: .35 }), strum(.28), bass(.54), drum(.16)),
    play(RISE, lead('fiddle', .44), lead('mandolin', .3, { pan: -.3 }), oomPah3('guitar', .3), pad(.14), bass3(.52), tambourine3(.09)),
  ] }),
  circle: piece({ beat: .31, sections: [
    play(SUMMER, lead('accordion', .38), oomPah3('guitar', .28), bass3(.44)),
    play(SUMMER, lead('fiddle', .4), second('accordion', .12), oomPah3('mandolin', .24), pad(.12), bass3(.46)),
    play(RISE, lead('whistle', .34), oomPah3('guitar', .28), bass3(.46), tambourine3(.07)),
    play(SUMMER, lead('clarinet', .4), lead('glockenspiel', .1, { pan: .35 }), oomPah3('guitar', .26), pad(.12), bass3(.46)),
    play(RISE, lead('fiddle', .42), lead('mandolin', .3, { pan: -.3 }), oomPah3('guitar', .3), pad(.12), bass3(.5), tambourine3(.09)),
  ] }),
  france: piece({ beat: .3, sections: [
    play(PARLOUR, lead('accordion', .42), oomPah3('guitar', .3), bass3(.46)),
    play(BREEZY, lead('clarinet', .4), oomPah3('pizzicato', .3), bass3(.46)),
    play(PARLOUR, lead('accordion', .4), second('fiddle', .14), oomPah3('guitar', .28), pad(.12), bass3(.46)),
    play(RISE, lead('fiddle', .42), lead('whistle', .18, { pan: .3 }), oomPah3('guitar', .3), bass3(.5), tambourine3(.09)),
    play(BREEZY, lead('accordion', .4), lead('glockenspiel', .12, { pan: .35 }), oomPah3('mandolin', .26), pad(.12), bass3(.48), tambourine3(.07)),
  ] }),
  higher: piece({ beat: .34, sections: [
    play(PARLOUR, lead('musicBox', .46), second('accordion', .12), pad(.12), bass3(.4)),
    play(PARLOUR, lead('fiddle', .38), oomPah3('guitar', .26), pad(.14), bass3(.44)),
    play(RISE, lead('accordion', .38), oomPah3('guitar', .28), pad(.14), bass3(.46)),
    play(RISE, lead('fiddle', .42), lead('whistle', .18, { pan: .3 }), oomPah3('guitar', .28), bass3(.5), tambourine3(.08)),
    play(PARLOUR, lead('clarinet', .36), lead('glockenspiel', .12, { pan: .35 }), oomPah3('mandolin', .22), pad(.12), bass3(.44)),
  ] }),
});
