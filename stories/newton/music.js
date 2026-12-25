import { lead, play, second, theme } from '../../core/score-parts.js';
import { CHORDS, bass, pad, plucks, ripple, twinkle } from '../../core/band.js';

// The background music of "Isaac Newton and the Falling Apple" (core/score.js), one piece
// per scene. Isaac's own tune, a little rising question, travels along. All tunes are new.
const { C, D, Dm, Em, F, G, Am } = CHORDS;

// Isaac's tune: it climbs at the end, like "why?".
const WHY = theme(4, [C, G, Am, F, C, Em, Dm, G],
  '72:1 76 79 76 | 74:2 71 74 | 72 76 81 79 | 77:3 -:1 | 76:1 79 84 79 | 83:2 79 76 | 74 77 81 77 | 79:3 -:1');
// A winter night by the fire: slow and rocking.
const CRADLE = theme(4, [F, C, Dm, G, F, Am, G, C],
  '81:2 77:2 | 79:1.5 76:.5 72:2 | 77:2 74:2 | 74:3 -:1 | 81:2 84:2 | 81:1.5 76:.5 72:2 | 74 71 74 79 | 72:3 -:1');

const right = { pan: .35 };
const piece = score => Object.freeze({ beatsPerBar: 4, room: .2, ...score });

// Building and tinkering on a windy day: quick little steps that whirl round.
const TINKER = theme(4, [G, C, G, Am, Em, C, Am, G],
  '74:.5 79:.5 83:.5 79:.5 86 83 | 84:.5 79:.5 76:.5 79:.5 84 76 | 74:.5 79:.5 83:.5 86:.5 83 79 | 81:3 -:1 | 83:.5 79:.5 76:.5 79:.5 83 79 | 76:.5 79:.5 84:.5 79:.5 76 72 | 81 76 72 76 | 79:3 -:1');

// Up into the night: long gliding notes, with little star sounds.
const SKYWARD = theme(4, [C, Am, F, G, Em, Am, Dm, G],
  '76:2 79:2 | 84:3 83 | 81:2 77:2 | 74:3 -:1 | 79:2 83:2 | 84:1.5 81:.5 76:2 | 77 81 86 84 | 83:3 -:1');

// A sunny morning on the farm, with sheep trotting off.
const PASTURE = theme(4, [F, C, F, C, Dm, G, C, F],
  '77:1 81 84 81 | 79:2 76 72 | 77:.5 81:.5 84 86 84 | 79:3 -:1 | 81:1 77 74 77 | 79:.5 83:.5 86 83 79 | 84:1 79 76 79 | 81:2 77:2');

// A stately tune for the old college court.
const COLLEGE = theme(4, [G, D, Em, C, G, C, D, G],
  '79:1.5 81:.5 83:1 79 | 81:2 78:1 74 | 76:1 79 83 79 | 84:2 79 | 83:1.5 81:.5 79:1 74 | 76:1 79 84:2 | 81:1 78 81 86 | 83:3 -:1');

// A quiet, wondering tune for the orchard at dusk.
const DUSK = theme(4, [Am, F, C, G, Am, F, Dm, Em],
  '81:2 76 84 | 81:3 77 | 79:1.5 76:.5 72:2 | 74:2 79 83 | 84:2 81 76 | 77:1 81 84 89 | 86:2 81 77 | 83:3 -:1');

// A sparkling tune for the colours in the dark room.
const COLOURS = theme(4, [F, C, Dm, G, F, C, G, C],
  '77:.5 81:.5 84 89 84 | 79:2 84 88 | 86:.5 81:.5 77 81 86 | 83:3 79 | 81:1 84 89 93 | 91:2 88 84 | 86:1 83 79 83 | 84:3 -:1');

// A starry tune for the night sky.
const STARS = theme(3, [G, Em, C, D, G, Em, C, D],
  '83:1 86 91 | 88:2 83 | 84:1 88 91 | 90:2 86 | 95:1 91 86 | 88:1 91 95 | 93:1 88 84 | 86:3');

// A busy, curious tune for the great book.
const LEARNED = theme(4, [Dm, G, C, Am, Dm, G, C, C],
  '74:.5 77:.5 81 86 81 | 79:1 83 86 83 | 84:1.5 79:.5 76:1 79 | 81:2 76:1 72 | 77:.5 81:.5 86 89 86 | 86:1 83 79 74 | 76:1 79 84 88 | 84:3 -:1');

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  'tiny-baby': piece({ beat: .4, sections: [
    play(CRADLE, lead('glockenspiel', .3), ripple('harp', .3), pad(.18), bass(.36)),
    play(CRADLE, lead('flute', .42), ripple('harp', .24), pad(.16), bass(.4)),
    play(WHY, lead('clarinet', .42), second('flute', .16), plucks(.26), bass(.4), twinkle(.07)),
    play(WHY, lead('marimba', .7), lead('glockenspiel', .13, { transpose: 12, ...right }), ripple('guitar', .2), pad(.14), bass(.4)),
  ] }),
  windmill: piece({ beat: .32, sections: [
    play(TINKER, lead('flute', .46), ripple('harp', .28), pad(.16), bass()),
    play(TINKER, lead('marimba', .82), plucks(.34), bass(), twinkle(.08)),
    play(WHY, lead('clarinet', .44), second('flute', .18), ripple('guitar', .24), bass()),
    play(TINKER, lead('fiddle', .4), lead('glockenspiel', .14, right), plucks(.32), pad(.14), bass()),
    play(WHY, lead('flute', .42), lead('marimba', .4, right), plucks(.3), bass()),
  ] }),
  lanterns: piece({ beat: .36, sections: [
    play(SKYWARD, lead('flute', .46), ripple('harp', .3), pad(.18), bass(.4)),
    play(SKYWARD, lead('glockenspiel', .3), ripple('marimba', .24), pad(.16), bass(.36)),
    play(WHY, lead('clarinet', .42), second('flute', .16), plucks(.28), bass(.4), twinkle(.09)),
    play(SKYWARD, lead('fiddle', .38), lead('glockenspiel', .13, right), ripple('guitar', .22), pad(.14), bass(.4)),
  ] }),
  sheep: piece({ beat: .33, sections: [
    play(PASTURE, lead('clarinet', .44), ripple('guitar', .26), pad(.15), bass()),
    play(PASTURE, lead('flute', .46), plucks(.34), bass(), twinkle(.08)),
    play(WHY, lead('marimba', .8), second('flute', .16), ripple('harp', .26), bass()),
    play(PASTURE, lead('fiddle', .4), lead('glockenspiel', .13, right), plucks(.32), pad(.14), bass()),
  ] }),
  cambridge: piece({ beat: .34, sections: [
    play(COLLEGE, lead('flute', .46), ripple('harp', .28), pad(.15), bass()),
    play(COLLEGE, lead('clarinet', .44), plucks(.34), bass(), twinkle(.08)),
    play(WHY, lead('marimba', .8), second('flute', .16), ripple('guitar', .24), bass()),
    play(COLLEGE, lead('fiddle', .4), lead('glockenspiel', .13, right), ripple('harp', .24), pad(.14), bass()),
  ] }),
  apple: piece({ beat: .36, sections: [
    play(DUSK, lead('flute', .42), ripple('harp', .28), pad(.16), bass()),
    play(DUSK, lead('clarinet', .42), ripple('guitar', .24), bass(), twinkle(.1)),
    play(WHY, lead('marimba', .7), second('flute', .16), pad(.14), bass()),
    play(DUSK, lead('fiddle', .36), lead('glockenspiel', .13, right), ripple('harp', .24), pad(.14), bass()),
  ] }),
  rainbow: piece({ beat: .34, sections: [
    play(COLOURS, lead('glockenspiel', .2), ripple('harp', .28), pad(.14), bass()),
    play(COLOURS, lead('flute', .42), plucks(.3), bass(), twinkle(.1)),
    play(WHY, lead('marimba', .7), second('clarinet', .16), ripple('guitar', .24), bass()),
    play(COLOURS, lead('fiddle', .36), lead('glockenspiel', .12, right), ripple('harp', .24), pad(.14), bass()),
  ] }),
  telescope: piece({ beat: .42, sections: [
    play(STARS, lead('glockenspiel', .18), ripple('harp', .28), pad(.16), bass()),
    play(STARS, lead('flute', .38), ripple('guitar', .24), bass(), twinkle(.12)),
    play(WHY, lead('marimba', .7), second('clarinet', .16), pad(.14), bass()),
    play(STARS, lead('fiddle', .34), lead('glockenspiel', .12, right), ripple('harp', .24), pad(.14), bass()),
  ] }),
  question: piece({ beat: .33, sections: [
    play(LEARNED, lead('clarinet', .42), plucks(.32), pad(.14), bass()),
    play(LEARNED, lead('flute', .4), ripple('harp', .26), bass(), twinkle(.08)),
    play(WHY, lead('marimba', .7), second('flute', .16), ripple('guitar', .24), bass()),
    play(LEARNED, lead('fiddle', .36), lead('glockenspiel', .12, right), plucks(.3), pad(.14), bass()),
  ] }),
  // His life looks back: the tunes of the orchard, the colours and the sky come again.
  memories: piece({ beat: .38, sections: [
    play(WHY, lead('flute', .42), ripple('harp', .28), pad(.16), bass()),
    play(DUSK, lead('clarinet', .4), ripple('guitar', .24), bass(), twinkle(.1)),
    play(COLOURS, lead('glockenspiel', .18), plucks(.28), pad(.14), bass()),
    play(WHY, lead('fiddle', .36), second('flute', .16), lead('glockenspiel', .12, right), ripple('harp', .24), pad(.14), bass()),
  ] }),
});
