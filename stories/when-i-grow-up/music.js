import { lead, play, second, shift, theme } from '../../core/score-parts.js';
import { CHORDS, bass, bass3, blocks, clinks, drum, gallop, oomPah3, pad, plucks, ripple, shaker, snare, strum, tambourine3, twinkle, wind } from '../../core/band.js';

// The background music of "When I Grow Up" (core/score.js), one piece per scene. Every
// job has its own tune, and the children's tune "What will I be?" comes back in each
// scene, played with the tools of that job. All tunes are new.
const { C, D, Dm, E, Em, F, G, A, Am, Bb } = CHORDS;

// What will I be?
const DREAM = theme(4, [C, F, C, G, C, F, G, C], '76:1.5 74:.5 72 67 | 69 72 77:2 | 76:1.5 74:.5 72 76 | 74:4 | 76:1.5 77:.5 79 84 | 81 77 72:2 | 74 79 77 74 | 72:4');
const DREAM_WALTZ = theme(3, [C, F, C, G, C, F, G, C], '76:1.5 74:.5 72 | 77:2 69 | 76:1.5 74:.5 72 | 74:3 | 76 79 84 | 81:2 77 | 79 77 74 | 72:3');

// The two notes of the fire engine.
const SIREN = theme(4, [G, Em, G, D, C, G, D, G], '79 74 79 74 | 76:.5 78:.5 79 76:2 | 79 74 79 83 | 81:3 - | 84 79 84 79 | 83:.5 81:.5 79 74:2 | 78:.5 79:.5 81 78 74 | 79:3 -');
const TEDDY = theme(4, [F, Bb, C, F, Bb, F, C, F], '69:2 72 77 | 74:2 70:2 | 72 70 67 64 | 65:4 | 74:2 77 74 | 72:2 69:2 | 70 67 64 67 | 65:4');
const CROSSING = theme(4, [D, G, A, D, D, G, A, D], '74 78:.5 78:.5 81 78 | 79 74 71:2 | 76 73:.5 73:.5 69 76 | 78:3 - | 74 78:.5 78:.5 81 86 | 83 79 74:2 | 73 76 81 79 | 74:3 -');
const TAKEOFF = theme(4, [C, G, F, C, C, Am, G, C], '67:2 72:2 | 74:2 79:2 | 77:1.5 76:.5 72 69 | 79:4 | 72:2 76:2 | 81:2 84:2 | 83 81 79 74 | 84:4');
const BRIDGE = theme(4, [G, C, D, G, Em, C, D, G], '67 67:.5 71:.5 74 71 | 72 72:.5 76:.5 79:2 | 74 74:.5 78:.5 81 78 | 79:3 - | 76 76:.5 79:.5 83 79 | 84 79 76:2 | 78:.5 79:.5 78 74 69 | 67:3 -');
// Beep, boop: the robot counts, and the bug is found.
const ROBOT = theme(4, [Am, Dm, E, Am, C, F, G, C], '69:.5 -:.5 69:.5 72:.5 76 72 | 74:.5 -:.5 74:.5 77:.5 81 77 | 76:.5 -:.5 76:.5 80:.5 83 80 | 81:3 - | 72:.5 -:.5 72:.5 76:.5 79 76 | 77:.5 -:.5 77:.5 81:.5 84 81 | 83:.5 79:.5 74 79 83 | 84:3 -');
const PIZZA = theme(3, [Am, Am, Dm, E, Am, Dm, E, Am], '76:1.5 77:.5 76 | 72:2 69 | 74:1.5 76:.5 74 | 71:2 68 | 69 72 76 | 81:2 77 | 80 76 71 | 69:3');
const FARM = theme(4, [G, C, D, G, G, C, D, G], '71:.5 72:.5 74 71 67 | 76 72 76:2 | 78:.5 76:.5 74 69 72 | 71:3 - | 71:.5 72:.5 74 79 74 | 76 84 79:2 | 81 78 74 72 | 67:3 -');
const QUESTIONS = theme(4, [F, C, Bb, F, Dm, Bb, C, F], '72 69 72 77 | 76 72 67:2 | 70 65 70 74 | 72:3 - | 74 69 74 77 | 82 77 74:2 | 76 79 76 70 | 69:3 -');
const ORBIT = theme(4, [G, G, Am, Em, C, Am, D, G], '79:3 78 | 74:4 | 76:3 74 | 71:4 | 72:2 76 79 | 84:3 81 | 78:2 81:2 | 79:4');

const up = { transpose: 12 }, right = { pan: .35 };
const piece = score => Object.freeze({ beatsPerBar: 4, room: .11, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  firefighter: piece({ beat: .36, sections: [
    play(SIREN, lead('trumpet', .42), strum(), bass(), gallop()),
    play(shift(-5, DREAM), lead('flute', .5), plucks(), bass(), gallop(.22), shaker()),
    play(SIREN, lead('fiddle', .5), second('horn', .2), strum(), bass(), gallop(), twinkle()),
    play(SIREN, lead('trumpet', .36), lead('marimba', .5, right), pad(.22), strum(), bass(), gallop(.32), snare()),
  ] }),
  doctor: piece({ beat: .45, room: .14, sections: [
    play(TEDDY, lead('clarinet', .5), ripple(), bass(.4), drum(.16)),
    play(shift(5, DREAM), lead('musicBox', .8), pad(.16), plucks(.36), bass(.4)),
    play(TEDDY, lead('flute', .48, up), second('cello', .2), ripple('guitar', .28), bass(.45)),
    play(TEDDY, lead('oboe', .42), lead('musicBox', .4, { ...up, ...right }), pad(.2), ripple(), bass(.45), twinkle(.1)),
  ] }),
  police: piece({ beat: .4, sections: [
    play(CROSSING, lead('trumpet', .4), plucks(), bass(), snare()),
    play(CROSSING, lead('clarinet', .48), strum(), bass(), snare(.13), blocks(.12)),
    play(shift(2, DREAM), lead('whistle', .44), pad(.18), strum(), bass(), shaker()),
    play(CROSSING, lead('trumpet', .34), lead('flute', .34, right), second('horn', .2), plucks(), bass(), drum(.24), snare()),
  ] }),
  pilot: piece({ beat: .42, room: .17, sections: [
    play(TAKEOFF, lead('horn', .46), ripple(), bass(), drum(.2), wind(.5)),
    play(TAKEOFF, lead('fiddle', .46), second('horn', .2), ripple('guitar', .28), bass(), drum()),
    play(DREAM, lead('flute', .5), pad(.2), ripple(), bass(.45), wind(.6)),
    play(TAKEOFF, lead('trumpet', .36), lead('fiddle', .36, right), pad(.24), strum(), bass(), drum(.32), wind(.4)),
  ] }),
  builder: piece({ beat: .4, sections: [
    play(BRIDGE, lead('marimba', .95), plucks(), bass(), clinks(), blocks()),
    play(BRIDGE, lead('tuba', .45, { transpose: -12 }), strum(), drum(.28), clinks()),
    play(shift(-5, DREAM), lead('accordion', .44), strum(), bass(), drum(.22), blocks()),
    play(BRIDGE, lead('trumpet', .34), lead('marimba', .5, right), pad(.2), strum(), bass(), drum(.3), clinks(.2)),
  ] }),
  itEngineer: piece({ beat: .4, sections: [
    play(ROBOT, lead('marimba', .95), ripple('musicBox', .22), bass(), blocks()),
    play(ROBOT, lead('glockenspiel', .65), plucks(), bass(), shaker(), blocks(.12)),
    play(DREAM, lead('clarinet', .48), ripple('marimba', .3), bass(), clinks(.12), shaker()),
    play(ROBOT, lead('musicBox', .75), lead('bassoon', .36, { transpose: -12, ...right }), plucks(), bass(), drum(.24), blocks()),
  ] }),
  // An Italian kitchen, spinning in three.
  chef: piece({ beat: .37, beatsPerBar: 3, sections: [
    play(PIZZA, lead('mandolin', .75), oomPah3(), bass3(), tambourine3()),
    play(PIZZA, lead('accordion', .48), oomPah3(), bass3(), tambourine3()),
    play(DREAM_WALTZ, lead('clarinet', .48), pad(.18), oomPah3('pizzicato', .42), bass3(), tambourine3(.07)),
    play(DREAM_WALTZ, lead('mandolin', .7), second('accordion', .16), oomPah3(), bass3(), tambourine3()),
    play(PIZZA, lead('accordion', .4), lead('mandolin', .45, right), pad(.18), oomPah3(), bass3(), tambourine3(.13)),
  ] }),
  farmer: piece({ beat: .41, sections: [
    play(FARM, lead('fiddle', .55), strum(), bass(), shaker()),
    play(FARM, lead('whistle', .44), ripple('guitar', .3), bass(), blocks(.14)),
    play(shift(-5, DREAM), lead('mandolin', .7), pad(.16), strum(), bass(), shaker()),
    play(FARM, lead('fiddle', .46), lead('accordion', .28, right), strum(), bass(), drum(.24), shaker()),
  ] }),
  teacher: piece({ beat: .42, sections: [
    play(QUESTIONS, lead('pizzicato', 1), second('clarinet', .2), ripple('harp', .22), bass(.45), blocks(.12)),
    play(QUESTIONS, lead('clarinet', .48), plucks(), bass(), twinkle()),
    play(shift(5, DREAM), lead('glockenspiel', .6), pad(.18), strum(), bass(), shaker()),
    play(QUESTIONS, lead('flute', .46), lead('marimba', .45, right), pad(.18), plucks(), bass(), drum(.24), blocks(.12)),
  ] }),
  astronaut: piece({ beat: .47, room: .22, sections: [
    play(ORBIT, lead('voice', .5), ripple('musicBox', .28), pad(.18), bass(.4), twinkle()),
    play(ORBIT, lead('horn', .44), second('voice', .18), ripple(), bass(.45)),
    play(shift(-5, DREAM), lead('musicBox', .8), pad(.2), ripple(), bass(.4), twinkle(.1)),
    play(DREAM, lead('fiddle', .4), lead('horn', .3, { transpose: -12, ...right }), pad(.24), ripple(), bass(), drum(.24), twinkle()),
  ] }),
});
