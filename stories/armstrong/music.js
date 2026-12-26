import { lead, play, second, theme } from '../../core/score-parts.js';
import { CHORDS, bass, blocks, pad, plucks, ripple, shaker, snare, strum, twinkle } from '../../core/band.js';

// The background music of "Neil Armstrong and the Friendly Moon" (core/score.js), one piece
// per scene. The Moon's tune, a calm wide call, travels through the whole story. All tunes are new.
const { C, D, Dm, Em, F, G, Am, A } = CHORDS;

// The Moon's tune: a wide step up, and home again.
const MOON = theme(4, [C, G, Am, F, C, Em, F, G],
  '67:1 72:3 | 74:1 79:3 | 76:1.5 74:.5 72:2 | 69:3 -:1 | 67:1 76:3 | 79:1.5 76:.5 71:2 | 72:1 77 81 77 | 74:3 -:1');
// A summer fair on a flying field: a skipping tune that takes off and lands.
const FAIR = theme(4, [G, G, C, G, Em, A, D, G],
  '67:.5 71:.5 74 71:.5 74:.5 79 | 83:1.5 81:.5 79:2 | 76:.5 79:.5 84 79:.5 76:.5 72 | 74:3 -:1 | 79:.5 76:.5 71 76:.5 79:.5 83 | 81:1.5 76:.5 73:2 | 74:.5 78:.5 81 78:.5 81:.5 86 | 79:3 -:1');
// Glue, balsa wood and lamplight: small careful steps that climb like a kite.
const WORKBENCH = theme(4, [F, C, Dm, Am, F, G, C, F],
  '65:.5 69:.5 72 77:2 | 76:.5 72:.5 67 72:2 | 74:.5 77:.5 81 77 74 | 76:3 -:1 | 81:.5 77:.5 72 77:.5 81:.5 84 | 83:1.5 79:.5 74:2 | 76 79 84 79 | 77:3 -:1');
// Pedalling to the airfield: round and round, with a jump at the top of every hill.
const PEDALS = theme(4, [D, D, G, D, Em, A, G, D],
  '74:.5 78:.5 81 78:.5 81:.5 86 | 81:.5 78:.5 74 69:2 | 79:.5 83:.5 86 83:.5 79:.5 74 | 78:3 -:1 | 76:.5 79:.5 83 79:.5 83:.5 88 | 85:1.5 81:.5 76:2 | 83 79 74:.5 79:.5 83 | 81:3 -:1');
// Higher and higher over the desert: long climbing steps, then a wide open sky.
const DESERT = theme(4, [Em, C, G, D, Em, C, D, Em],
  '64:.5 67:.5 71 76:2 | 72:.5 76:.5 79 84:2 | 74:.5 79:.5 83 79 74 | 78:3 -:1 | 76:.5 79:.5 83 88:2 | 84:1.5 79:.5 76:2 | 74 78 81 86 | 83:3 -:1');
// Floating above the Earth: slow wide arcs, then a little whirl and home again.
const ORBIT = theme(4, [C, Am, F, G, C, Em, F, G],
  '72:2 79:2 | 76:1.5 72:.5 81:2 | 77:1 81 84 81 | 79:3 -:1 | 84:2 79:2 | 83:1.5 79:.5 76:2 | 77 76 74 72 | 74:3 -:1');
// A windy practice day: a hopping tune that wobbles and comes down softly.
const WINDY = theme(4, [G, D, Em, C, G, D, C, G],
  '67:.5 71:.5 74 79:2 | 78:.5 74:.5 69 74:2 | 76:.5 79:.5 83 79 76 | 72:3 -:1 | 79:.5 83:.5 86 83:.5 79:.5 74 | 81:1.5 78:.5 74:2 | 72 76 79 84 | 79:3 -:1');
// The great morning: a bright march that keeps climbing.
const LIFTOFF = theme(4, [C, F, G, C, Am, F, G, C],
  '72:.5 72:.5 76 79:2 | 81:.5 81:.5 77 84:2 | 83:.5 83:.5 79 86 83 | 84:3 -:1 | 81:.5 76:.5 81 84:2 | 77:1.5 81:.5 84:2 | 86 83 79 83 | 84:3 -:1');
// Coming down to the Moon: hushed and careful, then home and dry.
const TOUCHDOWN = theme(4, [Am, F, C, G, Am, F, G, C],
  '69:1.5 72:.5 76:2 | 77:1.5 76:.5 72:2 | 76:1 79 84:2 | 83:3 -:1 | 81:1.5 79:.5 76:2 | 77 81 84:2 | 83:1 79 86:2 | 84:3 -:1');
// One small step: slow, wide and full of wonder.
const WONDER = theme(4, [C, G, Am, F, C, F, G, C],
  '72:2 79:2 | 79:1.5 77:.5 74:2 | 76:2 81:2 | 81:1.5 79:.5 77:2 | 76:1 79 84:2 | 84:1.5 83:.5 81:2 | 79:2 83:2 | 84:3 -:1');
// Home on the farm: a gentle lullaby in three-time feel.
const HOMEWARD = theme(4, [F, C, G, C, F, C, G, C],
  '81:2 77:1 81 | 79:3 -:1 | 74:2 79:1 83 | 84:3 -:1 | 81:2 84:1 81 | 79:2 76:1 79 | 77:1.5 76:.5 74:2 | 72:3 -:1');

const piece = score => Object.freeze({ beatsPerBar: 4, room: .12, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  'first-flight': piece({ beat: .32, sections: [
    play(FAIR, lead('whistle', .42), strum(.3), bass(.5), blocks(.14)),
    play(FAIR, lead('clarinet', .44), second('accordion', .14), plucks(.34), bass(.5), snare(.08)),
    play(MOON, lead('horn', .34), ripple('guitar', .24), pad(.14), twinkle(.08)),
    play(FAIR, lead('mandolin', .6), strum(.26), bass(.5), shaker(.1)),
    play(FAIR, lead('trumpet', .32), second('clarinet', .16), strum(.28), bass(.5), snare(.1)),
  ] }),
  'model-planes': piece({ beat: .38, room: .2, sections: [
    play(WORKBENCH, lead('pizzicato', .6), ripple('harp', .24), pad(.12)),
    play(WORKBENCH, lead('clarinet', .36), plucks(.26), bass(.36), blocks(.08)),
    play(MOON, lead('flute', .36), ripple('harp', .26), pad(.15), twinkle(.09)),
    play(WORKBENCH, lead('glockenspiel', .26), second('clarinet', .14), plucks(.26), bass(.36)),
  ] }),
  airfield: piece({ beat: .31, sections: [
    play(PEDALS, lead('whistle', .4), plucks(.32), bass(.48), blocks(.14)),
    play(PEDALS, lead('accordion', .32), strum(.26), bass(.48), shaker(.12)),
    play(MOON, lead('clarinet', .4), ripple('guitar', .24), pad(.14), twinkle(.08)),
    play(PEDALS, lead('mandolin', .56), second('clarinet', .15), strum(.26), bass(.48), snare(.08)),
    play(PEDALS, lead('trumpet', .32), second('accordion', .14), strum(.28), bass(.48), snare(.1)),
  ] }),
  'rocket-plane': piece({ beat: .33, room: .24, sections: [
    play(DESERT, lead('horn', .32), ripple('guitar', .24), bass(.44), shaker(.08)),
    play(DESERT, lead('trumpet', .3), strum(.24), bass(.48), snare(.08)),
    play(MOON, lead('flute', .38), ripple('harp', .24), pad(.18), twinkle(.11)),
    play(DESERT, lead('whistle', .36), second('clarinet', .15), plucks(.3), bass(.46), blocks(.1)),
    play(DESERT, lead('horn', .3), second('trumpet', .12), ripple('harp', .22), pad(.14), twinkle(.08)),
  ] }),
  gemini: piece({ beat: .4, room: .32, sections: [
    play(ORBIT, lead('flute', .34), ripple('harp', .26), pad(.2), twinkle(.1)),
    play(ORBIT, lead('clarinet', .36), plucks(.24), bass(.34), twinkle(.09)),
    play(MOON, lead('horn', .3), ripple('harp', .24), pad(.18), twinkle(.1)),
    play(ORBIT, lead('glockenspiel', .24), second('flute', .14), pad(.2), bass(.3)),
  ] }),
  'moon-trainer': piece({ beat: .32, sections: [
    play(WINDY, lead('clarinet', .4), strum(.26), bass(.46), blocks(.12)),
    play(WINDY, lead('whistle', .38), plucks(.3), bass(.46), shaker(.1)),
    play(MOON, lead('flute', .38), ripple('guitar', .24), pad(.16), twinkle(.08)),
    play(WINDY, lead('mandolin', .54), second('clarinet', .15), strum(.26), bass(.46), snare(.09)),
    play(WINDY, lead('trumpet', .3), second('accordion', .13), strum(.27), bass(.48), snare(.09)),
  ] }),
  launch: piece({ beat: .34, room: .2, sections: [
    play(LIFTOFF, lead('trumpet', .34), strum(.26), bass(.5), snare(.12)),
    play(LIFTOFF, lead('horn', .34), ripple('guitar', .22), bass(.5), snare(.08)),
    play(MOON, lead('flute', .38), ripple('harp', .24), pad(.18), twinkle(.1)),
    play(LIFTOFF, lead('clarinet', .4), second('accordion', .14), plucks(.3), bass(.48), blocks(.1)),
    play(LIFTOFF, lead('trumpet', .32), second('horn', .15), strum(.28), bass(.52), snare(.12)),
  ] }),
  eagle: piece({ beat: .42, room: .34, sections: [
    play(TOUCHDOWN, lead('clarinet', .4), ripple('harp', .22), pad(.2)),
    play(TOUCHDOWN, lead('flute', .38), second('horn', .12), plucks(.26), bass(.4), blocks(.08)),
    play(MOON, lead('flute', .38), ripple('harp', .24), pad(.18), twinkle(.1)),
    play(TOUCHDOWN, lead('horn', .34), strum(.24), bass(.46), snare(.08)),
  ] }),
  'first-step': piece({ beat: .46, room: .42, sections: [
    play(WONDER, lead('flute', .4), ripple('harp', .24), pad(.2), twinkle(.08)),
    play(WONDER, lead('horn', .34), ripple('harp', .2), pad(.2), bass(.36)),
    play(MOON, lead('clarinet', .36), ripple('guitar', .2), pad(.18)),
    play(WONDER, lead('trumpet', .3), second('flute', .14), strum(.22), bass(.44), snare(.07)),
  ] }),
  farm: piece({ beat: .48, room: .36, sections: [
    play(HOMEWARD, lead('flute', .38), ripple('guitar', .24), pad(.18), twinkle(.08)),
    play(HOMEWARD, lead('clarinet', .38), strum(.2), bass(.38)),
    play(MOON, lead('horn', .32), ripple('harp', .22), pad(.18)),
    play(HOMEWARD, lead('accordion', .28), second('flute', .14), plucks(.24), bass(.4), blocks(.07)),
  ] }),
});
