import { lead, play, second, theme } from '../../core/score-parts.js';
import { CHORDS, bass, blocks, pad, plucks, ripple, shaker, strum, twinkle } from '../../core/band.js';

// The background music of "Christopher Columbus: Across the Ocean" (core/score.js), one
// piece per scene. Christopher's own tune, a rocking sea song, travels on. All tunes are new.
const { C, Dm, Em, F, G, Am, D, A } = CHORDS;

// Christopher's tune: rising like a wave.
const SAILOR = theme(4, [G, C, G, D, Em, C, D, G],
  '74:1.5 79:.5 83 79 | 84:1.5 83:.5 79 76 | 74:1.5 79:.5 83 86 | 81:3 -:1 | 83:1.5 81:.5 79 76 | 79:1.5 76:.5 72 76 | 74 78 81 78 | 79:3 -:1');
// Morning on the quay: water and gulls.
const QUAY = theme(4, [C, G, Am, F, C, Em, Dm, G],
  '76:2 79:2 | 83:1.5 81:.5 79:2 | 76 72 76 81 | 77:3 76 | 72:2 76:2 | 79:1.5 76:.5 71:2 | 74 77 81 77 | 74:3 -:1');
// The weaver's busy loom: clack, clack.
const LOOM = theme(4, [Am, Dm, G, C, Am, Dm, Em, Am],
  '69:.5 72:.5 76 72 69 | 74:.5 77:.5 81 77 74 | 71:.5 74:.5 79 74 71 | 72:2 -:2 | 76:.5 74:.5 72 69 76 | 77:.5 74:.5 69 74 77 | 76 71 67 71 | 69:3 -:1');

const up = { transpose: 12 }, right = { pan: .35 };
const piece = score => Object.freeze({ beatsPerBar: 4, room: .14, ...score });

// The long swim: slow rolling water, then the happy shore.
const SWELL = theme(4, [Dm, Am, C, G, Dm, F, C, G],
  '74:2 77 74 | 76:2 72:2 | 72 76 79:2 | 74:3 -:1 | 77:2 81 77 | 81:1.5 79:.5 77:2 | 76 72 74 76 | 74:3 -:1');

// A quiet night over the charts: slow thoughts, then a bright idea.
const IDEA = theme(4, [Am, Em, F, C, Dm, Am, G, Am],
  '69:2 72 76 | 71:3 67 | 69 72 77:2 | 76:3 -:1 | 74:1.5 77:.5 81:2 | 76:1.5 72:.5 69:2 | 71 74 79 74 | 69:3 -:1');

// A proud court dance, then the joyful yes.
const PAVANE = theme(4, [D, A, G, D, Em, G, A, D],
  '74:2 74:1 76 | 76:2 73 69 | 71:2 74 79 | 78:3 -:1 | 76:2 79 76 | 74:1.5 71:.5 67:2 | 69 73 76 73 | 74:3 -:1');

// Anchors up at sunrise: a bold, broad tune.
const DEPART = theme(4, [C, G, F, C, Am, F, G, C],
  '72:1.5 76:.5 79:2 | 79:1.5 74:.5 71:2 | 77 76 74 72 | 76:3 -:1 | 81:1.5 79:.5 76:2 | 77:1.5 76:.5 72:2 | 74 79 77 74 | 72:3 -:1');

// A long night at sea: slow, wondering, a little lonely.
const NIGHT = theme(4, [Am, F, C, G, Am, Dm, F, G],
  '69 72 76:2 | 77:1.5 76:.5 72:2 | 76 79 76 72 | 74:3 -:1 | 69 72 76 81 | 77:1.5 74:.5 69:2 | 72 77 76 72 | 74:3 -:1');

// Morning on the island: warm and round, over soft drums and wooden bars.
const ISLAND = theme(4, [C, F, C, G, Am, F, Dm, C],
  '76 79 81 79 | 77:1.5 81:.5 84:2 | 76 79 76 72 | 74:3 -:1 | 81 79 76 72 | 77 81 79 77 | 74 77 76 74 | 72:3 -:1');

// Friends at night: a kind, steady tune that pulls like paddles.
const HELP = theme(4, [F, C, Dm, C, F, G, Em, C],
  '69 72 77 76 | 76:2 72 67 | 69 74 77 74 | 76:3 -:1 | 77:1.5 76:.5 72 69 | 71 74 79 74 | 76 79 76 71 | 72:3 -:1');

// What was lost: very slow and simple.
const SORROW = theme(4, [Am, Em, F, C, Dm, Am, F, Em],
  '76:2 72:2 | 71:3 -:1 | 69:2 72:2 | 76:3 -:1 | 77:2 74:2 | 72:2 69:2 | 69 72 77 76 | 71:3 -:1');

// The areíto in the city today: bouncing and bright.
const BATU = theme(4, [G, C, D, G, Em, C, D, G],
  '74:.5 79:.5 -:.5 79:.5 83 81 | 79 76 79:2 | 78:.5 81:.5 -:.5 81:.5 86 81 | 83:3 -:1 | 76:.5 79:.5 -:.5 79:.5 83 79 | 84 83 79 76 | 74 78 81 78 | 79:3 -:1');

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  harbour: piece({ beat: .34, sections: [
    play(QUAY, lead('flute', .48), ripple('harp', .3), pad(.16), bass(.4)),
    play(SAILOR, lead('clarinet', .46), strum(.28), bass(), shaker(.08)),
    play(LOOM, lead('marimba', .82), plucks(.34), bass(), blocks(.12)),
    play(SAILOR, lead('fiddle', .4), second('flute', .18), ripple('guitar', .26), bass(), blocks(.1)),
    play(QUAY, lead('glockenspiel', .28), lead('flute', .2, { ...up, ...right }), ripple('marimba', .28), pad(.16), bass(.45), twinkle(.08)),
  ] }),
  shore: piece({ beat: .36, sections: [
    play(SWELL, lead('clarinet', .46), ripple('harp', .3), pad(.18), bass(.45)),
    play(SWELL, lead('flute', .46), second('clarinet', .18), ripple('guitar', .26), pad(.14), bass()),
    play(SAILOR, lead('fiddle', .4), strum(.28), bass(), shaker(.08)),
    play(SWELL, lead('glockenspiel', .28), ripple('marimba', .28), pad(.16), bass(.45), twinkle(.08)),
    play(SAILOR, lead('marimba', .82), plucks(.34), bass(), blocks(.12)),
  ] }),
  idea: piece({ beat: .36, sections: [
    play(IDEA, lead('clarinet', .44), ripple('harp', .3), pad(.18), bass(.4)),
    play(IDEA, lead('flute', .44), second('clarinet', .18), ripple('guitar', .24), pad(.14), bass()),
    play(SAILOR, lead('glockenspiel', .28), ripple('marimba', .28), pad(.16), bass(.45), twinkle(.08)),
    play(IDEA, lead('fiddle', .4), plucks(.3), bass(), blocks(.08)),
    play(SAILOR, lead('marimba', .78), plucks(.34), bass(), shaker(.07)),
  ] }),
  court: piece({ beat: .35, sections: [
    play(PAVANE, lead('clarinet', .44), ripple('harp', .28), pad(.16), bass(.45)),
    play(PAVANE, lead('flute', .46), second('clarinet', .18), ripple('guitar', .24), pad(.14), bass(), blocks(.08)),
    play(SAILOR, lead('glockenspiel', .28), ripple('marimba', .28), pad(.16), bass(.45), twinkle(.08)),
    play(PAVANE, lead('fiddle', .4), strum(.24), bass(), blocks(.1)),
    play(SAILOR, lead('marimba', .78), plucks(.34), bass(), shaker(.08)),
  ] }),
  sail: piece({ beat: .33, sections: [
    play(DEPART, lead('flute', .46), ripple('harp', .3), pad(.16), bass(.45)),
    play(DEPART, lead('clarinet', .46), second('flute', .18), strum(.28), bass(), blocks(.1)),
    play(SAILOR, lead('fiddle', .4), ripple('guitar', .26), bass(), shaker(.09)),
    play(DEPART, lead('glockenspiel', .28), ripple('marimba', .28), pad(.16), bass(.45), twinkle(.08)),
    play(SAILOR, lead('marimba', .8), plucks(.34), bass(), shaker(.08)),
  ] }),
  deck: piece({ beat: .37, sections: [
    play(NIGHT, lead('clarinet', .44), ripple('harp', .28), pad(.18), bass(.4)),
    play(NIGHT, lead('flute', .42), second('clarinet', .18), ripple('guitar', .22), bass(.4)),
    play(NIGHT, lead('glockenspiel', .28), ripple('harp', .26), pad(.18), twinkle(.1)),
    play(SAILOR, lead('fiddle', .38), ripple('guitar', .24), bass(), shaker(.07)),
    play(NIGHT, lead('marimba', .7), plucks(.3), pad(.14), bass(.38)),
  ] }),
  island: piece({ beat: .36, sections: [
    play(ISLAND, lead('flute', .42), ripple('marimba', .28), bass(.4), shaker(.07)),
    play(ISLAND, lead('marimba', .78), plucks(.3), pad(.15), blocks(.09)),
    play(SAILOR, lead('clarinet', .42), ripple('guitar', .22), bass(.4)),
    play(ISLAND, lead('glockenspiel', .28), ripple('marimba', .28), bass(.4), twinkle(.08)),
    play(ISLAND, lead('flute', .4), ripple('harp', .26), pad(.15), shaker(.08)),
  ] }),
  reef: piece({ beat: .37, sections: [
    play(HELP, lead('clarinet', .42), ripple('harp', .26), pad(.16), bass(.42)),
    play(HELP, lead('flute', .4), ripple('marimba', .26), bass(.4), shaker(.07)),
    play(SAILOR, lead('fiddle', .36), ripple('guitar', .22), bass(.4)),
    play(HELP, lead('marimba', .74), plucks(.3), pad(.15), blocks(.09)),
    play(HELP, lead('glockenspiel', .28), ripple('harp', .26), pad(.16), twinkle(.08)),
  ] }),
  unfair: piece({ beat: .44, sections: [
    play(SORROW, lead('clarinet', .4), pad(.18)),
    play(SORROW, lead('flute', .38), ripple('harp', .24), bass(.34)),
    play(NIGHT, lead('clarinet', .36), ripple('guitar', .18), pad(.14)),
    play(SORROW, lead('glockenspiel', .2), ripple('harp', .22), pad(.16)),
  ] }),
  today: piece({ beat: .33, sections: [
    play(BATU, lead('marimba', .76), strum(.26), bass(), shaker(.1)),
    play(BATU, lead('flute', .4), ripple('marimba', .26), bass(), blocks(.1)),
    play(SAILOR, lead('fiddle', .38), ripple('guitar', .22), bass(), shaker(.09)),
    play(BATU, lead('glockenspiel', .28), strum(.24), bass(.45), twinkle(.08)),
    play(BATU, lead('clarinet', .42), second('flute', .18), plucks(.28), bass(), shaker(.1)),
  ] }),
});
