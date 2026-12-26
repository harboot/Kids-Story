import { lead, play, second, theme } from '../../core/score-parts.js';
import { CHORDS, bass, blocks, pad, plucks, ripple, shaker, strum, twinkle } from '../../core/band.js';

// The background music of "Leonardo da Vinci: Painter and Inventor" (core/score.js), one
// piece per scene. Leonardo's own tune, light and wondering, travels on. All tunes are new.
const { C, Dm, Em, F, G, Am, D } = CHORDS;

// Leonardo's tune: a question that climbs, and its answer.
const CURIOUS = theme(4, [C, Em, F, G, Am, F, Dm, G],
  '72 76 79:1.5 81:.5 | 79:2 76:2 | 77 81 84 81 | 79:3 -:1 | 81 84 83 81 | 77:1.5 76:.5 72:2 | 74 77 81 77 | 79:3 -:1');
// The kite circling over the olive hills.
const SOAR = theme(4, [G, D, Em, C, G, C, D, G],
  '79:2 83:2 | 81:3 78 | 79:1.5 76:.5 71:2 | 72:2 76 79 | 83:2 86:2 | 84:1.5 83:.5 79:2 | 78 81 86 81 | 79:3 -:1');

// A shuttered room: a tiptoe tune with a surprise in it.
const SHADOW = theme(4, [Am, Dm, G, C, F, Dm, Em, Am],
  '69:.5 -:.5 72:.5 -:.5 76:2 | 74:.5 -:.5 77:.5 -:.5 81:2 | 79 74 71 74 | 76:3 -:1 | 77 81 84 81 | 77:1.5 74:.5 69:2 | 71 76 79 76 | 69:3 -:1');

// A busy workshop, then a hush: a gentle, singing tune for the angel.
const ANGEL = theme(4, [F, C, Dm, Am, F, G, Em, C],
  '81:2 77 81 | 79:3 76 | 77:2 81 86 | 84:3 -:1 | 81:1.5 77:.5 72:2 | 79 83 86 83 | 79:2 76 71 | 72:3 -:1');

// Heave ho: a sturdy pulling tune for the golden ball.
const HOIST = theme(4, [C, C, F, G, Am, F, G, C],
  '60:1.5 64:.5 67 72 | 71:2 67 | 69 72 77 72 | 74:3 -:1 | 72:1.5 76:.5 81 76 | 77 81 72 69 | 71 74 79 74 | 72:3 -:1');

// A proud, trotting tune for the great horse.
const TROT = theme(4, [F, F, C, C, Dm, G, C, C],
  '72:.5 72:.5 77 81:2 | 81 77 72:2 | 76:.5 76:.5 79 84:2 | 79:3 -:1 | 77 74 81 77 | 79 74 71 74 | 72:1.5 76:.5 79 76 | 72:3 -:1');

// Long quiet days in the dining hall: a slow, thoughtful tune.
const HUSH = theme(4, [Dm, Am, C, G, F, C, Dm, Am],
  '74:2 77 74 | 76:3 72 | 76 79 84 79 | 74:3 -:1 | 72:2 77 81 | 79 76 72:2 | 74:1.5 76:.5 77 74 | 69:3 -:1');

// Night and questions: a curious little tune under the moon.
const MOON = theme(4, [Am, Em, F, C, Dm, Am, G, Am],
  '69:1.5 72:.5 76 81 | 79:2 76 71 | 77 81 84 81 | 79:3 -:1 | 74:1.5 77:.5 81 77 | 76 72 69:2 | 71 74 79 83 | 81:3 -:1');

// A lute on a loggia, for Lisa's smile.
const LOGGIA = theme(4, [G, D, Em, C, G, Am, D, G],
  '71:1.5 74:.5 79 74 | 78:2 74 69 | 76 79 83 79 | 76:3 -:1 | 74:1.5 71:.5 67 71 | 72 76 81 76 | 74 78 81 78 | 79:3 -:1');

// Wind on the hill and wings opening: a tune that climbs.
const WINGS = theme(4, [C, G, Am, F, C, F, G, C],
  '67:.5 72:.5 76:.5 79:.5 84:2 | 83:1.5 79:.5 74:2 | 69:.5 72:.5 76:.5 81:.5 84:2 | 81:3 -:1 | 72:1.5 76:.5 79 76 | 77 81 84 89 | 86 83 79 83 | 84:3 -:1');

// An evening with lanterns: a warm tune to remember a long life by.
const EVENING = theme(4, [F, C, Dm, Am, F, G, C, C],
  '81:1.5 79:.5 77 81 | 79:3 76 | 77 74 81 77 | 76:3 -:1 | 72 77 81 84 | 83 79 74 79 | 76:1.5 74:.5 72:2 | 72:3 -:1');

const up = { transpose: 12 }, right = { pan: .35 };
const piece = score => Object.freeze({ beatsPerBar: 4, room: .14, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  hills: piece({ beat: .34, sections: [
    play(SOAR, lead('flute', .46), ripple('harp', .3), pad(.16), bass(.4)),
    play(CURIOUS, lead('clarinet', .46), strum(.26), bass(), shaker(.08)),
    play(CURIOUS, lead('marimba', .8), plucks(.32), bass(), blocks(.1)),
    play(SOAR, lead('fiddle', .4), second('flute', .18), ripple('guitar', .24), bass()),
    play(CURIOUS, lead('glockenspiel', .28), lead('flute', .2, { ...up, ...right }), ripple('marimba', .28), pad(.16), bass(.45), twinkle(.08)),
  ] }),
  shield: piece({ beat: .35, sections: [
    play(SHADOW, lead('clarinet', .44), plucks(.3), bass(.4)),
    play(SHADOW, lead('marimba', .78), ripple('harp', .24), pad(.15), bass(.4), blocks(.09)),
    play(CURIOUS, lead('flute', .42), ripple('guitar', .24), bass(), shaker(.07)),
    play(SHADOW, lead('fiddle', .38), second('clarinet', .18), strum(.22), bass()),
    play(CURIOUS, lead('glockenspiel', .28), ripple('marimba', .28), pad(.16), bass(.45), twinkle(.08)),
  ] }),
  angel: piece({ beat: .36, sections: [
    play(ANGEL, lead('flute', .44), ripple('harp', .3), pad(.18), bass(.4)),
    play(CURIOUS, lead('marimba', .76), plucks(.32), bass(), blocks(.11)),
    play(ANGEL, lead('clarinet', .44), second('flute', .18), ripple('guitar', .22), bass(.4)),
    play(CURIOUS, lead('fiddle', .38), strum(.24), bass(), shaker(.07)),
    play(ANGEL, lead('glockenspiel', .28), ripple('harp', .28), pad(.18), bass(.4), twinkle(.09)),
  ] }),
  ball: piece({ beat: .34, sections: [
    play(HOIST, lead('clarinet', .46), strum(.26), bass(), blocks(.12)),
    play(CURIOUS, lead('marimba', .76), plucks(.32), bass(), shaker(.07)),
    play(HOIST, lead('fiddle', .4), second('flute', .2), ripple('harp', .24), bass(.4)),
    play(SOAR, lead('flute', .42), ripple('guitar', .22), pad(.16), bass(.4)),
    play(HOIST, lead('glockenspiel', .28), strum(.24), bass(), blocks(.11), twinkle(.09)),
  ] }),
  horse: piece({ beat: .34, sections: [
    play(TROT, lead('clarinet', .46), strum(.26), bass(), blocks(.13)),
    play(CURIOUS, lead('marimba', .76), plucks(.32), bass(), blocks(.11)),
    play(TROT, lead('fiddle', .4), second('flute', .2), strum(.22), bass(.4), shaker(.07)),
    play(SOAR, lead('flute', .42), ripple('harp', .24), pad(.16), bass(.4)),
    play(TROT, lead('glockenspiel', .28), strum(.24), bass(), blocks(.11), twinkle(.09)),
  ] }),
  supper: piece({ beat: .4, sections: [
    play(HUSH, lead('flute', .44), ripple('harp', .3), pad(.18), bass(.4)),
    play(CURIOUS, lead('marimba', .7), plucks(.3), bass(), blocks(.09)),
    play(HUSH, lead('clarinet', .44), second('flute', .18), ripple('guitar', .22), bass(.4)),
    play(HUSH, lead('glockenspiel', .28), ripple('harp', .28), pad(.18), bass(.4), twinkle(.09)),
  ] }),
  notebooks: piece({ beat: .38, sections: [
    play(MOON, lead('flute', .44), ripple('harp', .28), pad(.18), bass(.4)),
    play(CURIOUS, lead('marimba', .7), plucks(.3), bass(), blocks(.09)),
    play(MOON, lead('clarinet', .44), second('flute', .18), ripple('guitar', .22), bass(.4)),
    play(MOON, lead('glockenspiel', .3), ripple('harp', .28), pad(.18), bass(.4), twinkle(.1)),
  ] }),
  smile: piece({ beat: .36, sections: [
    play(LOGGIA, lead('guitar', .5), ripple('harp', .22), pad(.16), bass(.4)),
    play(CURIOUS, lead('marimba', .7), plucks(.3), bass(), shaker(.06)),
    play(LOGGIA, lead('flute', .42), second('clarinet', .2), ripple('guitar', .22), bass(.4)),
    play(LOGGIA, lead('fiddle', .36), strum(.22), bass(.4), blocks(.08)),
    play(LOGGIA, lead('glockenspiel', .28), ripple('harp', .26), pad(.16), bass(.4), twinkle(.09)),
  ] }),
  'great-bird': piece({ beat: .34, sections: [
    play(WINGS, lead('flute', .44), ripple('harp', .28), pad(.18), bass(.4)),
    play(CURIOUS, lead('marimba', .72), plucks(.3), bass(), shaker(.07)),
    play(WINGS, lead('fiddle', .38), second('flute', .2), strum(.22), bass(.4)),
    play(SOAR, lead('clarinet', .42), ripple('guitar', .22), pad(.16), bass(.4)),
    play(WINGS, lead('glockenspiel', .3), ripple('harp', .26), pad(.16), bass(.4), twinkle(.1)),
  ] }),
  lion: piece({ beat: .38, sections: [
    play(EVENING, lead('clarinet', .44), ripple('harp', .28), pad(.18), bass(.4)),
    play(CURIOUS, lead('marimba', .72), plucks(.3), bass(), blocks(.09)),
    play(EVENING, lead('fiddle', .38), second('flute', .2), ripple('guitar', .22), bass(.4)),
    play(EVENING, lead('glockenspiel', .3), ripple('harp', .26), pad(.18), bass(.4), twinkle(.1)),
  ] }),
});
