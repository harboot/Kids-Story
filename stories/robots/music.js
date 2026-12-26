import { CHORDS, bass, blocks, clinks, pad, plucks, ripple, shaker, strum, twinkle } from '../../core/band.js';
import { lead, play, second, theme } from '../../core/score-parts.js';

// The background music of "Meet the Robots" (core/score.js), one piece per scene. All tunes are new.
const { C, Dm, F, G, Am } = CHORDS;

// Tobo's tune: little square steps, like a wind-up toy.
const TOBO = theme(4, [C, G, Am, F, C, G, F, C],
  '72:.5 72:.5 76 79:.5 79:.5 76 | 74:.5 74:.5 79 83:2 | 81:.5 81:.5 84 81 76 | 77:2 81 -:1 | 84:.5 84:.5 79 76:.5 76:.5 72 | 74 79:.5 77:.5 74:2 | 77 81 79 74 | 72:3 -:1');
// Sweeping and whirring, round and round.
const ROUND = theme(4, [F, C, Dm, G, F, C, G, C],
  '77:.5 79:.5 81:.5 84:.5 81:2 | 76:.5 77:.5 79:.5 84:.5 79:2 | 74:.5 76:.5 77:.5 81:.5 86 81 | 79:3 -:1 | 81:.5 79:.5 77:.5 81:.5 84:2 | 79:.5 76:.5 72:.5 76:.5 79:2 | 83 81 79 74 | 72:3 -:1');

// The factory: a tune that works like a machine, lift, turn, click.
const WORKS = theme(4, [G, C, G, F, C, F, G, C],
  '67:.5 67:.5 74 67:.5 67:.5 74 | 72:.5 72:.5 79 76:2 | 67:.5 71:.5 74:.5 79:.5 83 79 | 81:2 77 -:1 | 84 79 76 72 | 77:.5 81:.5 84:.5 81:.5 77:2 | 79 83:.5 86:.5 83 79 | 84:3 -:1');

// The warehouse: a light dance for many small robots crossing each other.
const DANCE = theme(4, [F, C, Dm, C, F, C, G, F],
  '81:.5 84:.5 81:.5 77:.5 81 84 | 79:.5 76:.5 79:.5 84:.5 79:2 | 77:.5 81:.5 86 84:.5 81:.5 77 | 79:3 -:1 | 84 81:.5 84:.5 89 84 | 88:1.5 84:.5 79:2 | 83:.5 79:.5 74 79 83 | 81:3 -:1');

// The greenhouse: a sunny, skipping garden tune.
const GARDEN = theme(4, [C, F, C, G, C, F, G, C],
  '76 79:.5 76:.5 84 79 | 81:1.5 77:.5 72:2 | 76:.5 79:.5 84 88:.5 86:.5 84 | 83:1.5 79:.5 74:2 | 84 79:.5 76:.5 72 76 | 77 81:.5 84:.5 81:2 | 79:.5 83:.5 86 83:.5 79:.5 74 | 84:3 -:1');

// The valley: a wide, soaring tune for the flight.
const SKY = theme(4, [C, G, F, C, F, C, G, C],
  '72 79 84:1.5 79:.5 | 83:2 79 74 | 77 81 86:1.5 81:.5 | 84:3 -:1 | 81 84:.5 81:.5 77 81 | 79 84 88:2 | 86:.5 84:.5 83 79 83 | 84:3 -:1');

// The playroom: a slow lullaby for a rainy day.
const LULL = theme(4, [C, Am, F, G, C, F, G, C],
  '76:2 79:2 | 81:1.5 76:.5 72:2 | 77:2 81:2 | 79:3 -:1 | 84:2 79:1 76:1 | 77:1.5 81:.5 84:2 | 83:1 79:1 74:2 | 72:3 -:1');

// The deep sea: a calm, wondering tune that sinks and rises.
const DEEP = theme(4, [Am, F, C, G, Am, F, G, C],
  '81:2 76:1 72:1 | 77:3 -:1 | 76:1 79:1 84:2 | 83:1.5 79:.5 74:2 | 81:1 84:1 88:2 | 86:1 81:1 77:2 | 79:1 83:1 86:1 83:1 | 84:3 -:1');

// The rescue: careful steps that turn warm when the kitten is found.
const SEARCH = theme(4, [Am, Am, F, G, C, F, G, C],
  '69:.5 -:.5 72:.5 -:.5 76 72 | 69:.5 72:.5 76 81:2 | 77:.5 -:.5 81:.5 -:.5 84 81 | 79:1.5 74:.5 71:2 | 76 79 84:2 | 81:.5 84:.5 89 84:2 | 83 79 74 79 | 84:3 -:1');

// Mars: wide open, curious steps over a new world.
const PLANET = theme(4, [C, F, C, G, Am, F, G, C],
  '72:2 79:2 | 77:1.5 81:.5 84:2 | 79:1 76:1 84:1 79:1 | 83:3 -:1 | 81:2 76:1 72:1 | 77:1 81:1 89:2 | 86:1 83:1 79:1 74:1 | 84:3 -:1');

// The festival: a bright march that everybody can dance to.
const PARTY = theme(4, [C, F, G, C, Am, F, G, C],
  '84 79:.5 79:.5 84 88 | 89:1.5 86:.5 81:2 | 83 86:.5 83:.5 79 74 | 84:.5 88:.5 91 84:2 | 81 84:.5 81:.5 88 84 | 81 86:.5 89:.5 86:2 | 83:.5 86:.5 91 86:.5 83:.5 79 | 84:3 -:1');

const piece = score => Object.freeze({ beatsPerBar: 4, room: .16, ...score });

export const MUSIC = Object.freeze({
  home: piece({ beat: .37, sections: [
    play(TOBO, lead('pizzicato', .6), plucks(.24), bass(.4), blocks(.1)),
    play(ROUND, lead('clarinet', .36), ripple('harp', .24), bass(.4), shaker(.08)),
    play(TOBO, lead('glockenspiel', .26), second('clarinet', .14), strum(.24), bass(.42)),
    play(ROUND, lead('flute', .36), lead('glockenspiel', .1, { pan: .35 }), ripple('guitar', .22), pad(.12), bass(.4)),
    play(TOBO, lead('clarinet', .36), second('flute', .13), plucks(.26), bass(.44), blocks(.1), twinkle(.08)),
  ] }),
  factory: piece({ beat: .36, sections: [
    play(WORKS, lead('clarinet', .4), plucks(.24), bass(.42), clinks(.1)),
    play(ROUND, lead('pizzicato', .6), ripple('harp', .22), bass(.4), blocks(.1)),
    play(WORKS, lead('glockenspiel', .26), second('clarinet', .14), strum(.24), bass(.44), shaker(.08)),
    play(ROUND, lead('flute', .36), ripple('guitar', .22), pad(.12), bass(.4)),
    play(WORKS, lead('pizzicato', .56), second('flute', .13), plucks(.24), bass(.44), clinks(.1), twinkle(.08)),
  ] }),
  warehouse: piece({ beat: .35, sections: [
    play(DANCE, lead('glockenspiel', .3), plucks(.26), bass(.42), blocks(.1)),
    play(TOBO, lead('clarinet', .38), strum(.24), bass(.4), shaker(.08)),
    play(DANCE, lead('flute', .36), second('clarinet', .13), ripple('harp', .22), bass(.42)),
    play(TOBO, lead('pizzicato', .6), ripple('guitar', .22), pad(.12), bass(.44), blocks(.1)),
    play(DANCE, lead('clarinet', .36), lead('glockenspiel', .1, { pan: .35 }), plucks(.24), bass(.44), twinkle(.08)),
  ] }),
  farm: piece({ beat: .37, sections: [
    play(GARDEN, lead('flute', .36), plucks(.24), bass(.4), shaker(.08)),
    play(TOBO, lead('clarinet', .38), strum(.24), bass(.4), blocks(.08)),
    play(GARDEN, lead('glockenspiel', .3), ripple('harp', .24), bass(.4)),
    play(TOBO, lead('pizzicato', .6), ripple('guitar', .22), pad(.12), bass(.42), shaker(.08)),
    play(GARDEN, lead('clarinet', .36), second('flute', .13), plucks(.22), bass(.42), twinkle(.08)),
  ] }),
  drone: piece({ beat: .36, sections: [
    play(SKY, lead('flute', .36), ripple('harp', .24), bass(.4)),
    play(TOBO, lead('clarinet', .38), strum(.24), bass(.4), blocks(.08)),
    play(SKY, lead('glockenspiel', .3), plucks(.24), bass(.42), shaker(.08)),
    play(TOBO, lead('pizzicato', .6), ripple('guitar', .22), pad(.12), bass(.42)),
    play(SKY, lead('clarinet', .36), second('flute', .13), plucks(.22), bass(.42), twinkle(.08)),
  ] }),
  friend: piece({ beat: .42, sections: [
    play(LULL, lead('flute', .34), ripple('harp', .24), bass(.36)),
    play(TOBO, lead('clarinet', .34), strum(.2), bass(.36)),
    play(LULL, lead('glockenspiel', .28), plucks(.2), bass(.36), twinkle(.08)),
    play(LULL, lead('clarinet', .34), second('flute', .12), ripple('guitar', .2), pad(.14), bass(.36)),
  ] }),
  ocean: piece({ beat: .41, sections: [
    play(DEEP, lead('flute', .34), ripple('harp', .24), bass(.38)),
    play(TOBO, lead('clarinet', .34), strum(.2), bass(.38)),
    play(DEEP, lead('glockenspiel', .28), plucks(.2), pad(.12), bass(.38), twinkle(.08)),
    play(DEEP, lead('clarinet', .34), second('flute', .12), ripple('guitar', .2), pad(.14), bass(.38)),
  ] }),
  rescue: piece({ beat: .37, sections: [
    play(SEARCH, lead('clarinet', .38), plucks(.24), bass(.42), blocks(.08)),
    play(TOBO, lead('pizzicato', .6), ripple('guitar', .2), bass(.42), shaker(.08)),
    play(SEARCH, lead('flute', .34), ripple('harp', .22), bass(.4)),
    play(TOBO, lead('clarinet', .36), strum(.22), bass(.4)),
    play(SEARCH, lead('glockenspiel', .28), second('clarinet', .14), plucks(.22), bass(.42), twinkle(.08)),
  ] }),
  mars: piece({ beat: .36, sections: [
    play(PLANET, lead('clarinet', .36), ripple('harp', .24), bass(.4)),
    play(TOBO, lead('pizzicato', .58), strum(.22), bass(.4), blocks(.08)),
    play(PLANET, lead('flute', .34), plucks(.22), pad(.12), bass(.4)),
    play(TOBO, lead('clarinet', .36), ripple('guitar', .2), bass(.4), shaker(.08)),
    play(PLANET, lead('glockenspiel', .28), second('flute', .12), plucks(.2), bass(.4), twinkle(.08)),
  ] }),
  humanoid: piece({ beat: .34, sections: [
    play(PARTY, lead('flute', .36), plucks(.26), bass(.44), blocks(.1)),
    play(TOBO, lead('clarinet', .38), strum(.24), bass(.42), shaker(.1)),
    play(PARTY, lead('glockenspiel', .3), ripple('harp', .24), bass(.42), twinkle(.08)),
    play(TOBO, lead('pizzicato', .6), ripple('guitar', .22), bass(.42), blocks(.1)),
    play(PARTY, lead('clarinet', .36), second('flute', .13), plucks(.24), bass(.44), shaker(.08)),
  ] }),
});
