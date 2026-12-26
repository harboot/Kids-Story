import { lead, play, second, theme } from '../../core/score-parts.js';
import { CHORDS, bass, blocks, clinks, pad, plucks, ripple, shaker, strum, twinkle } from '../../core/band.js';

// The background music of "Kirana and Momo: One Good Day" (core/score.js), one piece per scene.
// Momo's tune, a waddle with a surprise in it, comes back all day long. All tunes are new.
const { C, D, Dm, Em, F, G, A, Am } = CHORDS;

// Momo's tune: two steps, a stumble, and a giggle at the end.
const MOMO = theme(4, [C, F, G, C, Am, Dm, G, C],
  '72 67 72:.5 76:.5 74 | 77 72 77:.5 81:.5 79 | 79:.5 77:.5 74 71:2 | 72:.5 76:.5 79 -:2 | 76 72 76:.5 81:.5 79 | 77:.5 74:.5 77 81:2 | 79:.5 83:.5 81:.5 79:.5 77 74 | 72:3 -:1');
// The sun comes up: a slow climb that stretches its arms.
const SUNRISE = theme(4, [G, Em, C, D, G, C, D, G],
  '67:2 71 74 | 79:3 76:1 | 76:1.5 74:.5 72 76 | 74:3 -:1 | 71 74 79 83 | 84:1.5 83:.5 79:2 | 81 78 74 78 | 79:3 -:1');
// Chopping, stirring and tasting: a tune that hops from pan to pan.
const KITCHEN = theme(4, [F, C, Dm, C, F, G, C, F],
  '69:.5 72:.5 77 72:.5 77:.5 81 | 79:.5 76:.5 72 76:2 | 77:.5 74:.5 69 74:.5 77:.5 81 | 79:3 -:1 | 81:.5 77:.5 72 77:.5 81:.5 84 | 83:1.5 81:.5 79:2 | 76 79:.5 82:.5 79 76 | 77:3 -:1');
// Brushes going round and round, with a slide of foam in the middle.
const BATHROOM = theme(4, [G, C, D, G, Em, C, D, G],
  '71:.5 74:.5 71:.5 74:.5 79 74 | 76:.5 79:.5 76:.5 79:.5 84 79 | 78:.5 81:.5 78:.5 81:.5 86 81 | 83:2 79 -:1 | 79:.5 76:.5 79:.5 76:.5 71 76 | 84:1.5 83:.5 79:2 | 81:.5 78:.5 81:.5 78:.5 74 78 | 79:3 -:1');
// A busy little street in the morning: baskets, bicycles and good manners.
const STREET = theme(4, [C, Am, F, G, C, F, G, C],
  '72 76:.5 79:.5 84 79 | 81:1.5 79:.5 76:2 | 77 81:.5 84:.5 81 77 | 79:3 -:1 | 84 79:.5 76:.5 79 72 | 77:.5 79:.5 81 84:2 | 83:.5 81:.5 79 74:.5 77:.5 79 | 84:3 -:1');
// Up the steps, one by one, and down in one long slide.
const PLAYGROUND = theme(4, [G, C, G, D, Em, C, D, G],
  '67:.5 71:.5 74:.5 79:.5 83 79 | 84:1.5 79:.5 76:2 | 67:.5 71:.5 74:.5 79:.5 86 83 | 81:3 -:1 | 83 79:.5 76:.5 71 76 | 79:.5 76:.5 72 76:.5 79:.5 84 | 86:.5 84:.5 81:.5 78:.5 74 78 | 79:3 -:1');
// Clear water that runs over the stones.
const RIVER = theme(4, [D, G, D, A, D, G, A, D],
  '74:1.5 76:.5 78 81 | 83:2 81:.5 79:.5 78 | 81:1.5 78:.5 74 78 | 76:3 -:1 | 78 81:.5 83:.5 86 83 | 83:.5 81:.5 79 78:.5 79:.5 83 | 81 79:.5 76:.5 73 76 | 74:3 -:1');
// Digging, planting, watering: a garden tune with mud on its boots.
const GARDEN = theme(4, [F, F, C, F, Dm, G, C, F],
  '65 69:.5 72:.5 77 72 | 81:1.5 77:.5 72:2 | 76:.5 79:.5 82 79 76 | 77:3 -:1 | 81 77:.5 74:.5 69 74 | 79:.5 83:.5 86 83 79 | 84:.5 82:.5 79 76 72 | 77:3 -:1');
// An afternoon on a blanket under a tree, with enough for everybody.
const PICNIC = theme(4, [C, F, G, C, Am, F, G, C],
  '76:1.5 79:.5 84 79 | 81:2 77 -:1 | 79:1.5 77:.5 74 71 | 72:1 76 79 -:1 | 84 81:.5 76:.5 81 84 | 86:.5 84:.5 81 77 81 | 83:1.5 79:.5 77 74 | 72:3 -:1');
// A rainy afternoon indoors, with a train that keeps the time.
const PLAYROOM = theme(4, [D, D, G, A, D, G, A, D],
  '74 78 81 78 | 86:1.5 81:.5 78:2 | 79 83 86 83 | 81:1.5 76:.5 73 76 | 74:.5 76:.5 78:.5 81:.5 86 81 | 83:1.5 79:.5 74 79 | 81 79 76 73 | 74:3 -:1');
// A lullaby for the end of the day.
const LULLABY = theme(4, [F, C, Dm, A, F, G, C, C],
  '81:2 77:1 72 | 79:3 76:1 | 77:1.5 81:.5 86:2 | 85:3 81:1 | 81:2 84:2 | 83:1.5 79:.5 74:2 | 76:2 79:1 76 | 72:3 -:1');

const piece = score => Object.freeze({ beatsPerBar: 4, room: .16, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  'good-morning': piece({ beat: .37, sections: [
    play(SUNRISE, lead('flute', .36), ripple('harp', .26), pad(.14)),
    play(MOMO, lead('pizzicato', .62), plucks(.26), bass(.4), blocks(.1)),
    play(SUNRISE, lead('clarinet', .36), second('flute', .13), ripple('guitar', .24), bass(.36), twinkle(.08)),
    play(MOMO, lead('glockenspiel', .26), second('clarinet', .14), plucks(.28), bass(.42), shaker(.08)),
  ] }),
  breakfast: piece({ beat: .33, sections: [
    play(KITCHEN, lead('clarinet', .4), plucks(.3), bass(.44), clinks(.09)),
    play(MOMO, lead('pizzicato', .6), second('accordion', .12), plucks(.24), bass(.42), blocks(.12)),
    play(KITCHEN, lead('accordion', .32), strum(.26), bass(.44), shaker(.1)),
    play(MOMO, lead('whistle', .34), ripple('guitar', .22), bass(.42), clinks(.08), twinkle(.07)),
    play(KITCHEN, lead('mandolin', .54), second('clarinet', .14), strum(.24), bass(.46), blocks(.1)),
  ] }),
  brush: piece({ beat: .32, room: .24, sections: [
    play(BATHROOM, lead('whistle', .36), plucks(.3), bass(.42), shaker(.13)),
    play(BATHROOM, lead('glockenspiel', .26), second('flute', .13), plucks(.24), bass(.4), shaker(.1)),
    play(MOMO, lead('clarinet', .38), ripple('harp', .22), pad(.12), blocks(.1)),
    play(BATHROOM, lead('flute', .36), second('clarinet', .14), ripple('guitar', .22), bass(.42), twinkle(.09)),
    play(MOMO, lead('pizzicato', .6), second('flute', .12), plucks(.24), bass(.44), shaker(.12)),
  ] }),
  'magic-words': piece({ beat: .35, sections: [
    play(STREET, lead('accordion', .34), strum(.26), bass(.44), clinks(.08)),
    play(MOMO, lead('clarinet', .4), plucks(.28), bass(.42), blocks(.11)),
    play(STREET, lead('mandolin', .54), second('flute', .13), strum(.22), bass(.44), shaker(.1)),
    play(MOMO, lead('glockenspiel', .26), ripple('harp', .24), pad(.13), twinkle(.09)),
    play(STREET, lead('whistle', .36), second('accordion', .13), plucks(.26), bass(.46), blocks(.1)),
  ] }),
  'my-turn': piece({ beat: .31, sections: [
    play(PLAYGROUND, lead('whistle', .36), strum(.26), bass(.44), shaker(.12)),
    play(PLAYGROUND, lead('pizzicato', .62), second('clarinet', .14), plucks(.24), bass(.42), blocks(.12)),
    play(MOMO, lead('accordion', .32), strum(.24), bass(.44), clinks(.08)),
    play(PLAYGROUND, lead('glockenspiel', .26), second('flute', .14), ripple('guitar', .24), bass(.42), twinkle(.08)),
    play(MOMO, lead('mandolin', .54), second('whistle', .12), strum(.24), bass(.46), shaker(.12)),
  ] }),
  river: piece({ beat: .37, room: .2, sections: [
    play(RIVER, lead('flute', .38), ripple('harp', .28), pad(.13)),
    play(MOMO, lead('pizzicato', .6), second('clarinet', .13), plucks(.25), bass(.42), blocks(.1)),
    play(RIVER, lead('whistle', .34), second('clarinet', .14), ripple('guitar', .26), bass(.4), shaker(.08)),
    play(RIVER, lead('glockenspiel', .25), second('flute', .15), ripple('harp', .24), bass(.38), twinkle(.09)),
    play(MOMO, lead('clarinet', .4), strum(.22), bass(.44), shaker(.1)),
  ] }),
  wash: piece({ beat: .34, sections: [
    play(GARDEN, lead('mandolin', .56), plucks(.28), bass(.45), blocks(.12)),
    play(MOMO, lead('whistle', .34), second('accordion', .12), strum(.24), bass(.44), shaker(.1)),
    play(GARDEN, lead('clarinet', .4), second('flute', .14), ripple('guitar', .25), bass(.42), clinks(.08)),
    play(MOMO, lead('glockenspiel', .26), ripple('harp', .24), bass(.38), twinkle(.1)),
    play(GARDEN, lead('accordion', .33), second('mandolin', .2), strum(.24), bass(.46), blocks(.1)),
  ] }),
  share: piece({ beat: .37, sections: [
    play(PICNIC, lead('clarinet', .4), ripple('guitar', .28), bass(.4)),
    play(MOMO, lead('pizzicato', .6), second('flute', .13), plucks(.25), bass(.42), clinks(.09)),
    play(PICNIC, lead('flute', .36), second('clarinet', .15), ripple('harp', .26), pad(.13), bass(.38)),
    play(PICNIC, lead('accordion', .32), second('mandolin', .2), strum(.24), bass(.44), shaker(.09)),
    play(MOMO, lead('glockenspiel', .25), second('clarinet', .14), ripple('guitar', .24), twinkle(.09)),
  ] }),
  tidy: piece({ beat: .35, sections: [
    play(PLAYROOM, lead('glockenspiel', .28), second('clarinet', .14), plucks(.25), bass(.4)),
    play(MOMO, lead('clarinet', .4), ripple('harp', .26), bass(.4), blocks(.1)),
    play(PLAYROOM, lead('whistle', .32), second('flute', .14), strum(.22), bass(.44), shaker(.09)),
    play(PLAYROOM, lead('pizzicato', .6), second('mandolin', .18), ripple('guitar', .24), bass(.42), clinks(.08)),
    play(MOMO, lead('flute', .36), second('glockenspiel', .14), pad(.13), bass(.38), twinkle(.09)),
  ] }),
  'good-night': piece({ beat: .37, room: .22, sections: [
    play(LULLABY, lead('glockenspiel', .24), ripple('harp', .24), pad(.12)),
    play(MOMO, lead('flute', .3), ripple('guitar', .22), bass(.34), twinkle(.08)),
    play(LULLABY, lead('clarinet', .34), second('glockenspiel', .12), ripple('harp', .24), bass(.34)),
    play(LULLABY, lead('flute', .3), second('clarinet', .12), pad(.14), bass(.32), twinkle(.08)),
    play(MOMO, lead('glockenspiel', .22), ripple('harp', .2), pad(.1)),
  ] }),
});
