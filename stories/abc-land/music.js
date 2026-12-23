import { bars, lead, second, play } from '../../core/score-parts.js';

// The background music of "ABC Land" (core/score.js), one piece per scene. Every letter
// scene has its own tune, and in between the band plays the alphabet song (an 18th
// century folk melody, free to use) in the scene's own style. The two number scenes have
// a counting song instead: five notes that climb one step at a time.

/** Chords and a song; the soft second voice holds the top note of each chord. */
const theme = (beatsPerBar, chords, song) => ({
  chords, tunes: { song: bars(song), second: chords.map(chord => [[0, chord[2] + (chord[2] < 60 ? 12 : 0), beatsPerBar]]) },
});
const shift = (steps, { chords, tunes }) => ({
  chords: chords.map(chord => chord.map(pitch => pitch + steps)),
  tunes: Object.fromEntries(Object.entries(tunes).map(([name, tune]) => [name, tune.map(bar => bar.map(([at, pitch, beats]) => [at, pitch + steps, beats]))])),
});
const C = [48, 55, 64], D = [50, 57, 66], Dm = [50, 57, 65], Em = [40, 55, 59], F = [53, 60, 69], G = [43, 55, 59], Gm = [43, 58, 62];
const A = [45, 57, 61], Am = [45, 60, 64], Bb = [46, 58, 65], Bm = [47, 59, 66];

// "A B C D E F G, H I J K L M N O P": in four, and as a waltz.
const ABC_CHORDS = [C, C, F, C, F, C, G, C];
const ABC = theme(4, ABC_CHORDS, '72:2 72:2 | 79:2 79:2 | 81:2 81:2 | 79:4 | 77:2 77:2 | 76:2 76:2 | 74 74 74 74 | 72:4');
const ABC_WALTZ = theme(3, ABC_CHORDS, '72:2 72 | 79:2 79 | 81:2 81 | 79:3 | 77:2 77 | 76:2 76 | 74 74:.5 74 74:.5 | 72:3');
// One, two, three | four, five!
const COUNT = theme(3, [F, C, F, Bb, F, C, C, F], '77 79 81 | 82 84:2 | 84 82 81 | 79 77:2 | 77 79 81 | 82 84:2 | 82 79 76 | 77:3');

const FLOAT = theme(4, [C, Am, F, G, C, Em, F, C], '76:3 79 | 76:2 72:2 | 77 76 72:2 | 74:4 | 76:3 79 | 83:2 79:2 | 81 79 77 72 | 76:4');
const LULLABY = theme(3, [F, Dm, Bb, C, F, Dm, C, F], '72 74 77 | 77:2 74 | 74 72 70 | 72:3 | 72 74 77 | 81:2 77 | 79 76 72 | 77:3');
const MORNING = theme(4, [G, C, D, G, Em, C, D, G], '74 76 79 76 | 76:2 72:2 | 74 72 69 72 | 71:2 67:2 | 71 74 79 74 | 76 79 76:2 | 78:.5 76:.5 74 69 72 | 67:3 -');
const SKATING = theme(3, [D, G, A, D, Bm, G, A, D], '78 81 78 | 79:2 74 | 76 79 76 | 74:3 | 78:2 83 | 83 81 79 | 76 73 76 | 74:3');
const BUBBLES = theme(4, [C, D, C, D, Em, D, G, C], '76 78 79 84 | 81:1.5 78:.5 74:2 | 76:.5 78:.5 79 84:2 | 81 78 81:2 | 83:.5 79:.5 76 79 83 | 81:1.5 78:.5 74:2 | 74:.5 76:.5 79 83 79 | 84:3 -');
const SKIPPING = theme(4, [F, Bb, C, F, Dm, Bb, C, F], '77 79 81 77 | 74:2 77:2 | 76 79 76 72 | 77:2 72:2 | 81:.5 79:.5 77 74 77 | 82 77 74:2 | 76:.5 77:.5 79 76 72 | 77:3 -');
const SHANTY = theme(3, [Dm, Bb, C, A, Dm, Gm, A, Dm], '74 77 74 | 70:2 74 | 72 76 79 | 76:2 73 | 74 77 81 | 82:1.5 81:.5 79 | 76 73 76 | 74:3');
const KITCHEN = theme(3, [F, C, Dm, C, Bb, F, C, F], '77 81 84 | 79:2 76 | 77 74 77 | 76:2 72 | 74 77 82 | 81:2 77 | 79 82 76 | 77:3');

const up = { transpose: 12 }, down = { transpose: -12 };
const pad = (level = .16) => second('strings', level);
const twinkle = (level = .12) => ({ instrument: 'glockenspiel', level, pan: .6, every: 2, transpose: 12, pattern: [[1, 1, .5], [1.5, 2, .5, .8], [2, 3, 1, .6]] });
const breeze = (level = .4) => ({ instrument: 'wave', level, pan: -.4, every: 2, hits: [[0, 60, 5.5]] });
// In four.
const bass = (level = .55) => ({ instrument: 'bass', level, pattern: [[0, 0, .9], [2, 1, .9, .8]] });
const ripple = (instrument = 'harp', level = .32) => ({ instrument, level, pan: .35, pattern: [[0, 0, 1], [.5, 1, 1, .8], [1, 2, 1, .9], [1.5, 3, 1, .8], [2, 4, 1], [2.5, 3, 1, .8], [3, 2, 1, .9], [3.5, 1, .5, .7]] });
const strum = (level = .28) => ({ instrument: 'guitar', level, pan: .35, pattern: [1, 3].flatMap(beat => [[beat, 1, .5], [beat + .03, 2, .5], [beat + .06, 3, .5]]) });
const plucks = (level = .5) => ({ instrument: 'pizzicato', level, pan: .3, pattern: [[1, 1, .4], [1, 2, .4], [2.5, 2, .4, .6], [3, 1, .4], [3, 2, .4]] });
const drum = (level = .24) => ({ instrument: 'drum', level, hits: [[0, 43], [2, 47, .5, .7]] });
const shaker = (level = .1) => ({ instrument: 'shaker', level, pan: .5, hits: [[1, 60], [1.5, 60, .5, .4], [3, 60], [3.5, 60, .5, .4]] });
const blocks = (level = .18) => ({ instrument: 'woodblock', level, pan: .55, hits: [[.5, 84, .5, .7], [1, 79], [2.5, 84, .5, .7], [3, 79]] });
// In three.
const bass3 = (level = .55) => ({ instrument: 'bass', level, pattern: [[0, 0, 1.6]] });
const oomPah = (instrument, level) => ({ instrument, level, pan: .3, pattern: [1, 2].flatMap(beat => [[beat, 1, .5], [beat, 2, .5]]) });
const ripple3 = (instrument = 'harp', level = .34) => ({ instrument, level, pan: .35, pattern: [[0, 0, 1], [.5, 1, 1, .8], [1, 2, 1, .9], [1.5, 3, 1, .8], [2, 2, 1, .9], [2.5, 1, .5, .7]] });
const drum3 = (level = .26) => ({ instrument: 'drum', level, hits: [[0, 43], [2, 50, .5, .5]] });
const bells3 = (level = .1) => ({ instrument: 'tambourine', level, pan: .5, hits: [[1, 60], [2, 60, .5, .7]] });

const piece = score => Object.freeze({ room: .1, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  // Floating on the Moon.
  space: piece({ beat: .46, beatsPerBar: 4, room: .18, sections: [
    play(FLOAT, lead('musicBox', .8), pad(), ripple(), bass(.4), twinkle()),
    play(ABC, lead('voice', .5), pad(.14), ripple('musicBox', .3), bass(.45)),
    play(FLOAT, lead('flute', .55), pad(.2), ripple(), bass(.45), shaker(.06)),
    play(ABC, lead('glockenspiel', .7), second('voice', .22), ripple(), bass(.5), shaker(.07)),
  ] }),
  // A lullaby at sunset, with fireflies.
  forest: piece({ beat: .58, beatsPerBar: 3, room: .16, sections: [
    play(LULLABY, lead('flute', .55), pad(), ripple3(), bass3(.4)),
    play(shift(5, ABC_WALTZ), lead('musicBox', .85), pad(.14), ripple3('harp', .28), bass3(.4), twinkle()),
    play(LULLABY, lead('clarinet', .5), second('strings', .2), ripple3('guitar', .3), bass3(.45)),
    play(shift(-7, ABC_WALTZ), lead('oboe', .5), second('voice', .2), ripple3(), bass3(.45), twinkle(.1)),
  ] }),
  // A sunny morning with the animals.
  farm: piece({ beat: .42, beatsPerBar: 4, sections: [
    play(MORNING, lead('fiddle', .6), strum(), bass(), shaker()),
    play(shift(-5, ABC), lead('mandolin', .7), pad(.14), strum(), bass(), blocks(.14)),
    play(MORNING, lead('whistle', .5), second('accordion', .16), strum(), bass(), drum(), shaker()),
    play(shift(-5, ABC), lead('fiddle', .5), lead('marimba', .5, { pan: .35 }), strum(), bass(), drum(), blocks(.14), shaker()),
  ] }),
  // A waltz on the ice.
  snow: piece({ beat: .52, beatsPerBar: 3, room: .16, sections: [
    play(SKATING, lead('glockenspiel', .7), pad(.2), ripple3(), bass3(.45), bells3(.07)),
    play(shift(2, ABC_WALTZ), lead('musicBox', .85), second('clarinet', .22), oomPah('pizzicato', .4), bass3(.45), bells3()),
    play(SKATING, lead('clarinet', .5), pad(.2), oomPah('pizzicato', .4), bass3(), bells3()),
    play(shift(2, ABC_WALTZ), lead('flute', .5), lead('glockenspiel', .3, { pan: .35 }), pad(.2), ripple3(), bass3(), bells3(), breeze(.3)),
  ] }),
  // Everything wobbles on the alien's planet.
  planet: piece({ beat: .42, beatsPerBar: 4, room: .14, sections: [
    play(BUBBLES, lead('marimba', .95), plucks(.4), bass(), blocks(.12), shaker(.07)),
    play(ABC, lead('voice', .5), ripple('marimba', .4), bass(), twinkle(), drum(.18)),
    play(BUBBLES, lead('clarinet', .5), second('voice', .18), ripple('musicBox', .28), bass(), blocks(.12)),
    play(ABC, lead('bassoon', .5, down), lead('glockenspiel', .35, { pan: .35 }), plucks(.4), bass(), drum(.2), shaker()),
  ] }),
  // Skipping along the chocolate river.
  candy: piece({ beat: .4, beatsPerBar: 4, sections: [
    play(SKIPPING, lead('pizzicato', 1), second('clarinet', .22), ripple('harp', .24), bass(), shaker()),
    play(shift(5, ABC), lead('glockenspiel', .7), pad(.16), plucks(.45), bass(), blocks(.14)),
    play(SKIPPING, lead('flute', .5), plucks(.45), bass(), drum(.2), shaker()),
    play(shift(-7, ABC), lead('marimba', .9), lead('musicBox', .4, { transpose: 12, pan: .35 }), pad(.18), strum(.22), bass(), drum(.22), shaker()),
  ] }),
  // A jolly shanty, and the crew counts to five.
  pirate: piece({ beat: .4, beatsPerBar: 3, sections: [
    play(SHANTY, lead('accordion', .55), oomPah('guitar', .3), bass3(), drum3()),
    play(SHANTY, lead('fiddle', .55), second('accordion', .18), oomPah('guitar', .3), bass3(), drum3(), bells3()),
    play(COUNT, lead('whistle', .5), oomPah('accordion', .16), bass3(), drum3(), bells3(), breeze(.35)),
    play(COUNT, lead('trumpet', .42, down), second('fiddle', .22), oomPah('guitar', .3), bass3(), drum3(.3), bells3()),
    play(SHANTY, lead('accordion', .45), lead('whistle', .26, { pan: .35 }), oomPah('guitar', .3), bass3(), drum3(.3), bells3(.12)),
  ] }),
  // A light kitchen waltz, and counting on up to ten.
  bakery: piece({ beat: .4, beatsPerBar: 3, sections: [
    play(KITCHEN, lead('clarinet', .5), oomPah('pizzicato', .45), bass3(), bells3(.06)),
    play(COUNT, lead('marimba', .95), second('oboe', .2), oomPah('pizzicato', .4), bass3(), twinkle(.1)),
    play(shift(5, COUNT), lead('glockenspiel', .7), pad(.18), ripple3(), bass3(), bells3(.08)),
    play(KITCHEN, lead('accordion', .45), pad(.16), oomPah('guitar', .28), bass3(), drum3(.18), bells3(.08)),
    play(COUNT, lead('flute', .45), lead('musicBox', .45, { ...up, pan: .35 }), pad(.18), oomPah('pizzicato', .4), bass3(), drum3(.2), bells3(.08)),
  ] }),
});
