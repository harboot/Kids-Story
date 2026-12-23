import { lead, play, second, shift, theme } from '../../core/score-parts.js';
import { CHORDS, bass, blocks, clinks, drum, pad, plucks, ripple, shaker, strum, twinkle, wind } from '../../core/band.js';

// The background music of "From Seed to Rice" (core/score.js), one piece per scene. The
// village sounds like West Java: a bamboo flute (suling), shaken bamboo angklung, a
// plucked kecapi and kendang drums. On the way to the city more and more of a town band
// joins in, and the rice's own tune travels along all the way to dinner. All tunes are new.
const { C, D, Dm, F, G, A, Am, Bb } = CHORDS;

// The rice's tune, on the notes C E F G B: close to the degung scale of West Java.
const RICE = theme(4, [C, C, F, C, C, F, G, C], '79:2 77 76 | 72:3 71 | 72 76 77 79 | 76:4 | 84:2 83 79 | 77:1.5 76:.5 72:2 | 79 77 71:2 | 72:4');
// Splash! Row after row in the mud.
const PLANTING = theme(4, [C, Am, F, G, C, Am, G, C], '72 74:.5 76:.5 79 76 | 74 72:.5 69:.5 72:2 | 69:.5 72:.5 77 81 77 | 79:3 - | 84 79:.5 76:.5 79 72 | 76 81:.5 79:.5 76:2 | 74:.5 76:.5 79 74 71 | 72:3 -');
const HARVEST = theme(4, [F, Bb, C, F, Dm, Bb, C, F], '77 77:.5 79:.5 81 84 | 82 77 74:2 | 76 76:.5 77:.5 79 82 | 81:3 - | 86 81:.5 77:.5 74 77 | 82:.5 84:.5 86 82:2 | 84 82 79 76 | 77:3 -');
// Rumble, rumble: wheels, belts and sacks.
const MACHINE = theme(4, [C, Bb, C, Bb, F, C, G, C], '72 67:.5 64:.5 67 72 | 65 65:.5 70:.5 74:2 | 72 67:.5 64:.5 67 76 | 74:3 - | 69 69:.5 72:.5 77 72 | 76 72 67:2 | 71 74 67 71 | 72:3 -');
const ROAD = theme(4, [G, C, D, G, G, C, D, G], '74 74 79:.5 78:.5 74 | 76 76 84:2 | 81 78 74 78 | 79:3 - | 83 83 79:.5 81:.5 83 | 84 79 76:2 | 78 76 74 72 | 71:3 -');
const SHIP = theme(4, [D, A, G, A, D, G, A, D], '62:1.5 69:.5 74 78 | 76:2 73:2 | 71:1.5 74:.5 79 78 | 76:4 | 78:1.5 79:.5 81 86 | 83 79 74:2 | 76 79 73 76 | 74:4');
const CITY = theme(4, [F, C, Bb, F, Dm, Bb, C, F], '72 77:.5 81:.5 84 81 | 79 76 72:2 | 74 77:.5 82:.5 86 82 | 84:3 - | 86 81:.5 77:.5 74 77 | 82 86 82:2 | 79 82 76 79 | 77:3 -');
// Bubble, bubble, puff!
const BUBBLES = theme(4, [C, F, G, C, Am, F, G, C], '76:.5 79:.5 76:.5 79:.5 84 79 | 77:.5 81:.5 77:.5 81:.5 84 81 | 79:.5 83:.5 79:.5 74:.5 71 74 | 76:3 - | 81:.5 84:.5 81:.5 76:.5 72 76 | 77 81 77:2 | 79 74 77 71 | 72:3 -');

const up = { transpose: 12 }, down = { transpose: -12 }, right = { pan: .35 };
const kecapi = (level = .28) => ripple('hasapi', level);
const kendang = (level = .24) => ({ instrument: 'gandang', level, pan: .1, hits: [[0, 43], [.75, 60, .5, .5], [1, 60, .5, .7], [2, 45, .5, .8], [2.5, 60, .5, .5], [3, 60, .5, .7], [3.5, 60, .5, .5]] });
const gong = (level = .36) => ({ instrument: 'gong', level, every: 4, hits: [[0, 48, 6]] });
/** Angklung players shake the chord by turns. */
const bamboo = (level = .28) => ({ instrument: 'angklung', level, pan: -.35, pattern: [[0, 2, .9], [1, 1, .9, .8], [2, 3, .9], [3, 2, .9, .8]] });

const piece = score => Object.freeze({ beatsPerBar: 4, room: .12, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  seedShop: piece({ beat: .43, sections: [
    play(RICE, lead('sulim', .54), kecapi(), bass(.4), gong()),
    play(PLANTING, lead('angklung', .8), kecapi(.24), bass(), kendang(.18)),
    play(RICE, lead('hasapi', .85), pad(.16), bass(), kendang(.18), shaker(.07)),
    play(RICE, lead('sulim', .46), lead('angklung', .36, right), kecapi(.24), bass(), kendang(), gong()),
  ] }),
  planting: piece({ beat: .42, room: .15, sections: [
    play(PLANTING, lead('sulim', .54), kecapi(), bass(), kendang(.2)),
    play(PLANTING, lead('garantung', .8), bamboo(), bass(), kendang(), blocks(.12)),
    play(RICE, lead('sulim', .5), pad(.18), kecapi(), bass(.45), gong(), wind(.35)),
    play(PLANTING, lead('angklung', .7), lead('sulim', .34, right), kecapi(.24), bass(), kendang(.3), gong()),
  ] }),
  harvest: piece({ beat: .39, sections: [
    play(HARVEST, lead('angklung', .85), kecapi(), bass(), kendang()),
    play(HARVEST, lead('sulim', .5), bamboo(), bass(), kendang(), shaker()),
    play(shift(5, RICE), lead('garantung', .8), pad(.16), kecapi(.24), bass(), kendang(.2), gong()),
    play(HARVEST, lead('sulim', .42), lead('angklung', .5, right), kecapi(.26), bass(), kendang(.32), blocks(.14), gong()),
  ] }),
  // Two beats are one hop of the dancing machine.
  mill: piece({ beat: .3, sections: [
    play(MACHINE, lead('marimba', .95), plucks(), bass(), blocks(), clinks()),
    play(MACHINE, lead('bassoon', .52), plucks(), bass(), kendang(), clinks()),
    play(PLANTING, lead('sulim', .5), kecapi(), bass(), kendang(), shaker()),
    play(MACHINE, lead('clarinet', .46), ripple('marimba', .3), bass(), kendang(), blocks()),
    play(MACHINE, lead('marimba', .7), lead('angklung', .4, right), plucks(), bass(), kendang(.32), clinks(.2)),
  ] }),
  warehouse: piece({ beat: .4, sections: [
    play(MACHINE, lead('pizzicato', 1, up), second('clarinet', .2), bass(), drum(), blocks()),
    play(RICE, lead('clarinet', .48), plucks(), bass(), drum(.22), clinks(.12)),
    play(MACHINE, lead('accordion', .44), strum(), bass(), drum(), blocks()),
    play(MACHINE, lead('marimba', .75), lead('whistle', .26, { ...up, ...right }), strum(), bass(), drum(.32), clinks()),
  ] }),
  road: piece({ beat: .38, sections: [
    play(ROAD, lead('accordion', .48), strum(), bass(), drum(), shaker()),
    play(ROAD, lead('fiddle', .5), plucks(), bass(), kendang(), shaker()),
    play(shift(-5, RICE), lead('sulim', .5), ripple('guitar', .3), bass(), kendang(.2), wind(.4)),
    play(ROAD, lead('whistle', .4), lead('accordion', .32, right), strum(), bass(), drum(.32), shaker(.12)),
  ] }),
  harbour: piece({ beat: .44, room: .17, sections: [
    play(SHIP, lead('horn', .48), ripple('guitar', .28), bass(), drum(.2), wind(.7)),
    play(SHIP, lead('accordion', .44), strum(), bass(), drum(), wind(.5)),
    play(shift(2, RICE), lead('sulim', .5), pad(.2), ripple(), bass(.45), wind(.6)),
    play(SHIP, lead('fiddle', .44), lead('horn', .32, { ...down, ...right }), pad(.2), strum(), bass(), drum(.32), wind(.5)),
  ] }),
  market: piece({ beat: .37, sections: [
    play(CITY, lead('clarinet', .5), strum(), bass(), drum(), shaker()),
    play(CITY, lead('trumpet', .34), plucks(), bass(), drum(), blocks()),
    play(shift(5, RICE), lead('angklung', .8), strum(.24), bass(), kendang(.22), shaker()),
    play(CITY, lead('clarinet', .4), lead('marimba', .5, right), pad(.18), strum(), bass(), drum(.32), shaker(.12)),
  ] }),
  kitchen: piece({ beat: .4, sections: [
    play(BUBBLES, lead('marimba', .95), plucks(.4), bass(), shaker(.07)),
    play(BUBBLES, lead('flute', .48), ripple('hasapi', .26), bass(), blocks(.12)),
    play(RICE, lead('clarinet', .48), pad(.18), plucks(), bass(), twinkle()),
    play(BUBBLES, lead('marimba', .7), lead('sulim', .34, right), ripple('guitar', .24), bass(), kendang(.2), twinkle()),
  ] }),
  // Everyone who helped is at the table, and so are their instruments.
  dinner: piece({ beat: .43, room: .15, sections: [
    play(RICE, lead('sulim', .52), kecapi(), bass(.45), gong()),
    play(HARVEST, lead('angklung', .8), pad(.18), kecapi(.24), bass(), kendang(.2)),
    play(RICE, lead('fiddle', .46), second('clarinet', .2), ripple('guitar', .28), bass(), twinkle(.1)),
    play(RICE, lead('sulim', .42), lead('angklung', .42, right), pad(.22), kecapi(.26), bass(), kendang(.28), gong()),
  ] }),
});
