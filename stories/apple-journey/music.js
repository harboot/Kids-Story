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

// Munching in time: short bites, then a slippery run.
const MUNCH = theme(4, [G, Em, Am, D, G, Em, C, D],
  '67 71 74:.5 71:.5 67 | 64 67 71:.5 67:.5 64 | 69:.5 71:.5 72:.5 74:.5 76 72 | 74:2 -:2 | 79 74 71:.5 74:.5 79 | 76 71 67:.5 71:.5 76 | 72:.5 74:.5 76:.5 79:.5 84 79 | 78:3 -:1');

// Down the slide: long falling runs.
const GLIDE = theme(4, [D, G, Em, C, D, G, Am, D],
  '86:.5 83:.5 81:.5 78:.5 81 74 | 83:.5 79:.5 78:.5 74:.5 79 71 | 79:.5 76:.5 74:.5 71:.5 76 79 | 84:2 79:2 | 74:.5 78:.5 81:.5 86:.5 81 78 | 79:1.5 83:.5 86:2 | 84 81 76 72 | 74:3 -:1');

// Rocking on the warm pool: round, wobbly steps.
const SLOSH = theme(4, [F, C, Dm, C, F, Am, G, C],
  '69:1.5 72:.5 77 72 | 67:1.5 72:.5 76 72 | 65:1.5 69:.5 74 69 | 72:3 -:1 | 77:1.5 76:.5 74 72 | 76:1.5 72:.5 69 72 | 71:.5 74:.5 79 74 71 | 72:3 -:1');

// In the maze: winding steps, up and round.
const MAZE = theme(4, [Am, F, C, G, Am, Dm, G, C],
  '69:.5 72:.5 76:.5 72:.5 81 76 | 65:.5 69:.5 72:.5 69:.5 77 72 | 67:.5 72:.5 76:.5 72:.5 79 76 | 74:2 -:2 | 81:.5 79:.5 76:.5 72:.5 76 81 | 77:.5 74:.5 69:.5 74:.5 77 81 | 79 74 71 74 | 72:3 -:1');

// Sailing on the red river: long, rowing swings.
const SAIL = theme(4, [C, F, G, C, Am, F, G, C],
  '72:1.5 74:.5 76 79 | 81:2 77:2 | 74:1.5 76:.5 79 83 | 84:3 -:1 | 76:1.5 79:.5 81 76 | 77:1.5 81:.5 84 81 | 79 74 71 74 | 72:3 -:1');

// The heart: a steady march with a skip in it.
const DRUM = theme(4, [G, D, Em, C, G, C, D, G],
  '67:.5 67:.5 71 74 71 | 66:.5 66:.5 69 74 69 | 64:.5 64:.5 67 71 76 | 72:2 67:2 | 74:.5 74:.5 79 83 79 | 76:.5 76:.5 79 84 79 | 78 76 74 69 | 67:3 -:1');

// Night in the brain: slow, twinkling leaps.
const NIGHT = theme(4, [Em, C, G, D, Em, Am, C, D],
  '76:1.5 79:.5 83 79 | 72:1.5 76:.5 79:2 | 74:1.5 79:.5 83 86 | 81:3 -:1 | 88:1.5 83:.5 79 76 | 81:1.5 84:.5 81 76 | 79 84 83 79 | 78:3 -:1');

// The quiet garden: an easy, unhurried stroll.
const STROLL = theme(4, [F, Am, Dm, C, F, Dm, G, C],
  '77:1.5 76:.5 72 69 | 76:1.5 74:.5 72:2 | 74 77 81 77 | 79:3 -:1 | 81:1.5 79:.5 77 72 | 74:1.5 77:.5 81:2 | 79 74 71 74 | 72:3 -:1');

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
  mouth: piece({ beat: .32, sections: [
    play(MUNCH, lead('marimba', .85), plucks(.36), blocks(.14), bass()),
    play(MUNCH, lead('clarinet', .44), ripple('harp', .26), blocks(.12), bass(), shaker(.08)),
    play(PIPO, lead('flute', .46), second('clarinet', .18), plucks(.34), bass(), blocks(.12)),
    play(ORCHARD, lead('glockenspiel', .28), ripple('marimba', .28), pad(.16), bass(.45)),
    play(MUNCH, lead('fiddle', .38), lead('marimba', .5, right), plucks(.32), blocks(.14), bass(), shaker(.09)),
  ] }),
  slide: piece({ beat: .31, sections: [
    play(GLIDE, lead('flute', .46), ripple('harp', .3), pad(.16), bass()),
    play(PIPO, lead('marimba', .82), plucks(.34), bass(), shaker(.08)),
    play(GLIDE, lead('clarinet', .44), second('flute', .18), strum(.26), bass(), blocks(.1)),
    play(GLIDE, lead('glockenspiel', .28), ripple('marimba', .28), pad(.16), bass(.45), twinkle(.08)),
    play(PIPO, lead('fiddle', .4), lead('flute', .2, right), plucks(.32), blocks(.12), bass(), shaker(.09)),
  ] }),
  stomach: piece({ beat: .33, sections: [
    play(SLOSH, lead('clarinet', .46), ripple('harp', .3), pad(.16), bass()),
    play(PIPO, lead('marimba', .82), plucks(.34), bass(), blocks(.1)),
    play(SLOSH, lead('flute', .44), second('clarinet', .18), strum(.26), bass(), shaker(.08)),
    play(SLOSH, lead('glockenspiel', .28), ripple('marimba', .28), pad(.16), bass(.45), twinkle(.08)),
    play(PIPO, lead('fiddle', .4), lead('flute', .2, right), plucks(.32), blocks(.12), bass(), shaker(.09)),
  ] }),
  'small-intestine': piece({ beat: .32, sections: [
    play(MAZE, lead('marimba', .82), plucks(.34), bass(), blocks(.12)),
    play(MAZE, lead('flute', .46), ripple('harp', .28), pad(.16), bass()),
    play(PIPO, lead('clarinet', .44), second('flute', .18), strum(.26), bass(), shaker(.08)),
    play(MAZE, lead('glockenspiel', .28), ripple('marimba', .28), pad(.16), bass(.45), twinkle(.1)),
    play(PIPO, lead('fiddle', .4), lead('glockenspiel', .14, right), plucks(.32), blocks(.12), bass(), shaker(.09)),
  ] }),
  blood: piece({ beat: .32, sections: [
    play(SAIL, lead('flute', .46), ripple('harp', .3), pad(.16), bass()),
    play(PIPO, lead('marimba', .82), plucks(.34), bass(), shaker(.08)),
    play(SAIL, lead('fiddle', .4), ripple('guitar', .26), pad(.16), bass(), blocks(.1)),
    play(SAIL, lead('glockenspiel', .28), ripple('marimba', .28), pad(.16), bass(.45), twinkle(.08)),
    play(PIPO, lead('clarinet', .44), second('flute', .18), strum(.26), bass(), shaker(.09)),
  ] }),
  heart: piece({ beat: .3, sections: [
    play(DRUM, lead('marimba', .82), plucks(.34), bass(.45), blocks(.16)),
    play(DRUM, lead('clarinet', .44), ripple('harp', .28), bass(), blocks(.14)),
    play(PIPO, lead('flute', .46), second('clarinet', .18), strum(.26), bass(), shaker(.09)),
    play(DRUM, lead('glockenspiel', .28), ripple('marimba', .28), pad(.16), bass(.45), twinkle(.08)),
    play(PIPO, lead('fiddle', .4), lead('flute', .2, right), plucks(.32), blocks(.14), bass(), shaker(.09)),
  ] }),
  brain: piece({ beat: .35, sections: [
    play(NIGHT, lead('glockenspiel', .3), ripple('harp', .28), pad(.18), bass(.4)),
    play(NIGHT, lead('flute', .44), ripple('marimba', .26), pad(.16), bass()),
    play(PIPO, lead('marimba', .8), plucks(.32), bass(), twinkle(.1)),
    play(NIGHT, lead('clarinet', .42), second('flute', .18), pad(.16), bass(), twinkle(.1)),
    play(PIPO, lead('flute', .42), lead('glockenspiel', .14, right), plucks(.3), pad(.14), bass()),
  ] }),
  'large-intestine': piece({ beat: .34, sections: [
    play(STROLL, lead('clarinet', .46), ripple('guitar', .28), pad(.16), bass()),
    play(PIPO, lead('marimba', .8), plucks(.32), bass(), blocks(.1)),
    play(STROLL, lead('flute', .44), second('clarinet', .18), strum(.26), bass(), shaker(.07)),
    play(STROLL, lead('glockenspiel', .28), ripple('harp', .26), pad(.16), bass(.45), twinkle(.08)),
    play(PIPO, lead('fiddle', .4), lead('flute', .2, right), plucks(.3), blocks(.1), bass(), shaker(.08)),
  ] }),
  play: piece({ beat: .31, sections: [
    play(PIPO, lead('flute', .46), plucks(.34), bass(), shaker(.09)),
    play(ORCHARD, lead('fiddle', .4), ripple('guitar', .26), pad(.16), bass()),
    play(PIPO, lead('marimba', .85), second('clarinet', .18), strum(.28), bass(), blocks(.12)),
    play(ORCHARD, lead('glockenspiel', .28), ripple('harp', .28), pad(.16), bass(.45), twinkle(.1)),
    play(PIPO, lead('clarinet', .44), lead('glockenspiel', .15, { ...up, ...right }), plucks(.34), pad(.14), bass(), shaker(.09)),
  ] }),
});
