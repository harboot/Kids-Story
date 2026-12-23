import { lead, second, play, shift, theme } from '../../core/score-parts.js';

// The background music of "Dinosaur World" (core/score.js), one piece per scene. Every
// dinosaur has its own tune and leading instrument, and the explorer's tune comes back in
// each scene. It is softer than in other stories (`loudness`), so that the river, the rain
// and the animals of ambient.js stay audible. All tunes are new.
const C = [48, 55, 64], Cm = [48, 55, 63], D = [50, 57, 66], Dm = [50, 57, 65], Eb = [51, 58, 67], Em = [40, 55, 59], E = [40, 56, 59];
const F = [53, 60, 69], Fm = [41, 56, 60], G = [43, 55, 59], Gm = [43, 58, 62], Ab = [44, 56, 60], A = [45, 57, 61], Am = [45, 60, 64], Bb = [46, 58, 65], B = [47, 57, 63], Bm = [47, 59, 66];

// The explorer sets out, in four and in three.
const EXPLORE = theme(4, [C, G, Am, F, C, G, F, C], '67:1.5 72:.5 76 79 | 74:3 71 | 72:1.5 76:.5 81 79 | 77:4 | 79:1.5 76:.5 72 76 | 74:1.5 79:.5 83:2 | 81 77 72 74 | 72:4');
const EXPLORE_WALTZ = theme(3, [C, G, Am, F, C, G, F, C], '67 72 76 | 74:2 71 | 72 76 81 | 77:3 | 79 76 72 | 74 79 83 | 81 77 72 | 72:3');

// A sturdy march for the three horns.
const HORNS = theme(4, [F, C, Dm, Bb, F, C, Bb, F], '65:1.5 65:.5 69 72 | 67:2 64:2 | 65:1.5 69:.5 74 69 | 70:4 | 69:1.5 69:.5 72 77 | 76 72 67:2 | 70 74 77 74 | 72:3 -');
// The spiked tail swings to and fro.
const PLATES = theme(4, [Dm, C, Bb, A, Dm, F, A, Dm], '62 65 69:2 | 67 64 60:2 | 62 65 70:2 | 69:4 | 74:1.5 72:.5 69 65 | 72 69 65:2 | 69 73 76 73 | 74:3 -');
// Quick feet on the dunes, in a five-note scale.
const DUNES = theme(4, [Am, Am, G, Am, C, G, Am, Am], '69:.5 72:.5 74:.5 76:.5 79 76 | 81:.5 79:.5 76 74:2 | 74:.5 76:.5 79 74 67 | 69:3 - | 72:.5 74:.5 76 79 84 | 81:.5 79:.5 74 79:2 | 76:.5 74:.5 72 69 72 | 69:3 -');
// A walking shield: heavy steps with pauses.
const ARMOUR = theme(4, [Gm, Gm, D, Gm, Eb, Gm, D, Gm], '55 - 58 - | 62 58 55:2 | 54 - 57 - | 62 58 55:2 | 63:1.5 62:.5 58 55 | 62:1.5 58:.5 55:2 | 54 57 60 57 | 55:3 -');
// The hollow crest calls across the wetland.
const CREST = theme(4, [G, C, G, D, G, C, D, G], '67 74:3 | 72 67:3 | 67 74:2 79 | 78:2 74:2 | 71 79:3 | 76 72:3 | 74:1.5 72:.5 69 66 | 67:4');
// Two crests behind the ferns: curious, a little mysterious.
const FERNS = theme(4, [Em, C, Am, B, Em, C, B, Em], '64 67 71:2 | 72:1.5 71:.5 67:2 | 69 72 76:2 | 75:2 71:2 | 76:1.5 74:.5 71 67 | 72 76 79 76 | 78 75 71 69 | 64:3 -');
// Looking up, and up, at the long neck.
const TOWER = theme(3, [D, G, D, A, Bm, G, A, D], '62:2 69 | 71:2 67 | 66:2 74 | 73:3 | 74:2 78 | 79:2 74 | 76 73 69 | 74:3');
// The sail in the river delta, with the colour of North Africa.
const SAIL = theme(4, [D, D, Cm, D, Gm, Gm, Cm, D], '62 66:.5 67:.5 69:2 | 70:.5 69:.5 67 66:2 | 67 63 60:2 | 62:3 - | 69 70 74:2 | 74:.5 72:.5 70 67:2 | 67:.5 63:.5 60 63 67 | 66:3 -');
// The king: big and proud, and in the end friendly.
const KING = theme(4, [Cm, Cm, Ab, Cm, Fm, Cm, G, C], '60:1.5 60:.5 63 67 | 72:3 67 | 68:1.5 68:.5 72 75 | 67:4 | 65:1.5 68:.5 72 68 | 67 63 60:2 | 62 67 71 74 | 72:3 -');
// The largest of all crosses the plains of Patagonia.
const PLAINS = theme(3, [Am, G, F, E, Am, Dm, E, Am], '69 72 76 | 74:2 71 | 72 69 65 | 68:3 | 76:2 81 | 77 74 69 | 71 68 64 | 69:3');

const down = { transpose: -12 }, up = { transpose: 12 }, right = { pan: .35 };
const pad = (level = .18) => second('strings', level);
const wind = (level = .4) => ({ instrument: 'wave', level, pan: -.4, every: 2, hits: [[0, 60, 5.5]] });
// In four.
const bass = (level = .55) => ({ instrument: 'bass', level, pattern: [[0, 0, .9], [2, 1, .9, .8]] });
const ripple = (instrument = 'harp', level = .3) => ({ instrument, level, pan: .35, pattern: [[0, 0, 1], [.5, 1, 1, .8], [1, 2, 1, .9], [1.5, 3, 1, .8], [2, 4, 1], [2.5, 3, 1, .8], [3, 2, 1, .9], [3.5, 1, .5, .7]] });
const strum = (level = .28) => ({ instrument: 'guitar', level, pan: .35, pattern: [1, 3].flatMap(beat => [[beat, 1, .5], [beat + .03, 2, .5], [beat + .06, 3, .5]]) });
const plucks = (level = .45) => ({ instrument: 'pizzicato', level, pan: .3, pattern: [[1, 1, .4], [1, 2, .4], [2.5, 2, .4, .6], [3, 1, .4], [3, 2, .4]] });
const stomp = (level = .32) => ({ instrument: 'drum', level, hits: [[0, 41], [2, 43, .5, .8], [3.5, 48, .5, .4]] });
const trot = (level = .26) => ({ instrument: 'gandang', level, pan: .1, hits: [[0, 43], [.75, 60, .5, .5], [1.5, 60, .5, .6], [2, 45, .5, .8], [2.75, 60, .5, .5], [3.5, 60, .5, .6]] });
const shaker = (level = .1) => ({ instrument: 'shaker', level, pan: .5, hits: [[1, 60], [1.5, 60, .5, .4], [3, 60], [3.5, 60, .5, .4]] });
const sticks = (level = .16) => ({ instrument: 'woodblock', level, pan: .55, hits: [[.5, 79, .5, .7], [1.5, 74], [2.5, 79, .5, .7], [3, 74]] });
// In three.
const bass3 = (level = .55) => ({ instrument: 'bass', level, pattern: [[0, 0, 1.6]] });
const ripple3 = (instrument = 'harp', level = .32) => ({ instrument, level, pan: .35, pattern: [[0, 0, 1], [.5, 1, 1, .8], [1, 2, 1, .9], [1.5, 3, 1, .8], [2, 2, 1, .9], [2.5, 1, .5, .7]] });
const stomp3 = (level = .3) => ({ instrument: 'drum', level, hits: [[0, 41], [2, 48, .5, .45]] });
const sway3 = (level = .24) => ({ instrument: 'gandang', level, pan: .1, hits: [[0, 43], [1, 60, .5, .5], [1.5, 60, .5, .6], [2.5, 60, .5, .5]] });

const piece = score => Object.freeze({ beatsPerBar: 4, room: .13, loudness: .017, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  triceratops: piece({ beat: .44, sections: [
    play(HORNS, lead('horn', .5), plucks(), bass(), stomp(), sticks(.12)),
    play(shift(5, EXPLORE), lead('flute', .5), pad(), ripple('guitar', .28), bass(), shaker()),
    play(HORNS, lead('clarinet', .45), second('horn', .2), strum(), bass(), stomp(.26), shaker()),
    play(HORNS, lead('horn', .42), lead('marimba', .5, { ...up, ...right }), pad(.2), bass(), stomp(), sticks(.14)),
  ] }),
  stegosaurus: piece({ beat: .46, sections: [
    play(PLATES, lead('bassoon', .55), plucks(), bass(), sticks()),
    play(PLATES, lead('marimba', .95, up), pad(), bass(), stomp(.24), sticks(.14)),
    play(shift(-7, EXPLORE), lead('oboe', .45), pad(.16), ripple(), bass(), shaker(.08)),
    play(PLATES, lead('clarinet', .42), lead('bassoon', .35, { ...down, ...right }), strum(.24), bass(), stomp(.26), sticks(.14)),
  ] }),
  velociraptor: piece({ beat: .36, sections: [
    play(DUNES, lead('rabab', .5), bass(.45), trot(), wind()),
    play(DUNES, lead('flute', .5), plucks(), bass(), trot(), shaker()),
    play(EXPLORE, lead('hasapi', .85), pad(.2), bass(), sticks(.13), shaker(), wind()),
    play(DUNES, lead('rabab', .42), lead('hasapi', .5, right), plucks(.4), bass(), trot(.3), shaker()),
  ] }),
  ankylosaurus: piece({ beat: .46, sections: [
    play(ARMOUR, lead('tuba', .55, down), plucks(.5), stomp(.36), sticks()),
    play(ARMOUR, lead('bassoon', .55), plucks(), bass(), stomp(.3), sticks(.12)),
    play(shift(-5, EXPLORE), lead('clarinet', .45), pad(.18), strum(), bass(), shaker()),
    play(ARMOUR, lead('tuba', .45, down), lead('marimba', .5, { ...up, ...right }), strum(.24), bass(.4), stomp(.36), sticks()),
  ] }),
  parasaurolophus: piece({ beat: .46, room: .2, sections: [
    play(CREST, lead('horn', .5), ripple(), pad(.16), bass(.45), wind(.3)),
    play(CREST, lead('clarinet', .45), second('horn', .2, down), ripple('guitar', .3), bass(), shaker(.07)),
    play(shift(-5, EXPLORE), lead('flute', .5), pad(.18), ripple(), bass(), sticks(.1)),
    play(CREST, lead('horn', .42), lead('flute', .28, { ...up, ...right }), pad(.2), ripple(), bass(), stomp(.2)),
  ] }),
  dilophosaurus: piece({ beat: .44, room: .17, sections: [
    play(FERNS, lead('clarinet', .5), plucks(), bass(.45), sticks()),
    play(FERNS, lead('oboe', .45), second('cello', .22), ripple('marimba', .3), bass(), shaker(.08)),
    play(shift(-5, EXPLORE), lead('whistle', .42), pad(.18), strum(), bass(), shaker()),
    play(FERNS, lead('flute', .42, up), lead('bassoon', .35, right), plucks(), bass(), trot(.2), sticks(.13)),
  ] }),
  brachiosaurus: piece({ beat: .56, beatsPerBar: 3, room: .2, sections: [
    play(TOWER, lead('cello', .55), ripple3(), pad(.14), bass3(.45)),
    play(TOWER, lead('horn', .48), pad(.24), ripple3(), bass3(), stomp3(.24)),
    play(shift(2, EXPLORE_WALTZ), lead('flute', .5), second('clarinet', .2), ripple3('guitar', .3), bass3()),
    play(TOWER, lead('fiddle', .42, up), lead('horn', .32, right), pad(.24), ripple3(), bass3(), stomp3()),
  ] }),
  spinosaurus: piece({ beat: .42, room: .15, sections: [
    play(SAIL, lead('oboe', .5), ripple('hasapi', .3), bass(.45), wind(.45)),
    play(SAIL, lead('hasapi', .95), pad(.2), bass(), trot(.3), shaker()),
    play(shift(2, EXPLORE), lead('flute', .5), pad(.18), ripple('guitar', .28), bass(), sticks(.1), wind(.4)),
    play(SAIL, lead('oboe', .42), lead('cello', .35, right), ripple('hasapi', .28), bass(), trot(.32), shaker(.12)),
  ] }),
  tyrannosaurus: piece({ beat: .46, sections: [
    play(KING, lead('tuba', .5, down), pad(.24), stomp(.4), sticks(.1)),
    play(KING, lead('trumpet', .42), second('horn', .24), plucks(), bass(), stomp(.36)),
    play(EXPLORE, lead('clarinet', .45), pad(.18), strum(), bass(), sticks(.12), shaker(.08)),
    play(KING, lead('horn', .45), lead('tuba', .3, { ...down, ...right }), second('strings', .28), plucks(), bass(.4), stomp(.42), shaker()),
  ] }),
  argentinosaurus: piece({ beat: .5, beatsPerBar: 3, room: .16, sections: [
    play(PLAINS, lead('guitar', 1), pad(.16), bass3(.45), sway3(.18), wind(.3)),
    play(PLAINS, lead('flute', .5), ripple3('guitar', .34), bass3(), sway3()),
    play(EXPLORE_WALTZ, lead('accordion', .45), pad(.18), ripple3('guitar', .3), bass3(), stomp3(.24)),
    play(PLAINS, lead('fiddle', .42), lead('flute', .28, { ...up, ...right }), second('cello', .24, down), ripple3('guitar', .34), bass3(), sway3(.28), stomp3(.26)),
  ] }),
});
