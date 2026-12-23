import { lead, play, second, shift, theme } from '../../core/score-parts.js';
import { CHORDS, bass, chimes, drum, gong, hammers, muyu, opera, pad, plucks, rolling, sweep, water, zither } from '../../core/chinese-band.js';

// The background music of "The Monkey King" (core/score.js), one piece per scene, in the
// Chinese five-note scale. Wukong is the bamboo flute (dizi), his friends join with the
// bowed erhu, the pipa (a mandolin tremolo) and the bassoon. All tunes are new.
const { C, F, G, Am, D } = CHORDS;

// Wukong's tune: a skip, a jump and a somersault.
const WUKONG = theme(4, [C, C, G, Am, C, G, Am, C], '76 79 81 79 | 76 74 72:2 | 74 76 79 74 | 72 69 72:2 | 76:.5 79:.5 81 84 81 | 79:.5 76:.5 74 79:2 | 81:.5 79:.5 76 74 69 | 72:3 -');
// Nobody can catch him.
const MISCHIEF = theme(4, [Am, C, G, Am, Am, C, G, C], '81:.5 84:.5 81:.5 79:.5 76 81 | 79:.5 76:.5 74:.5 76:.5 72:2 | 74:.5 79:.5 74:.5 72:.5 69 67 | 69:3 - | 81:.5 84:.5 86:.5 84:.5 81 76 | 79:.5 81:.5 84 79:2 | 86 84 79 74 | 84:3 -');
// The quiet temple of the wise master.
const TEMPLE = theme(4, [C, Am, G, D, C, Am, G, C], '67:3 69 | 72:2 69:2 | 74:3 76 | 69:4 | 79:2 76:2 | 74:1.5 72:.5 69:2 | 67 69 72 74 | 67:4');
// Down into the deep blue sea.
const SEA = theme(4, [Am, F, C, G, Am, F, G, Am], '69:1.5 72:.5 76:2 | 81:1.5 79:.5 72:2 | 76 79 84 79 | 74:4 | 76:1.5 74:.5 72 69 | 72:2 69:2 | 67 74 79 74 | 69:4');
// Five hundred years of waiting.
const WAITING = theme(4, [Am, F, C, Am, Am, C, G, Am], '76:3 74 | 72:1.5 74:.5 69:2 | 67 69 72 74 | 76:4 | 81:3 79 | 76:1.5 74:.5 72:2 | 74 72 69 67 | 69:4');
// Four friends on the road to the West.
const JOURNEY = theme(4, [C, C, G, C, Am, F, G, C], '67 72:1.5 74:.5 76 | 79:3 76 | 74:1.5 76:.5 74 67 | 72:4 | 81:1.5 79:.5 76 72 | 81:2 84:2 | 79 74 76 74 | 72:3 -');
// The trickster tiptoes in disguise: low, with pauses.
const TRICKSTER = theme(4, [Am, Am, G, Am, Am, C, G, Am], '57 - 60:.5 62:.5 64 | 62 60 57:2 | 55 - 57:.5 60:.5 62 | 57:2 - 64 | 69 67 64 62 | 60:.5 62:.5 64 60:2 | 62 60 57 55 | 57:3 -');

const up = { transpose: 12 }, right = { pan: .35 };
const piece = score => Object.freeze({ beatsPerBar: 4, room: .13, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  stone: piece({ beat: .42, sections: [
    play(WUKONG, lead('dizi', .55), sweep(), bass(.4), chimes()),
    play(JOURNEY, lead('guzheng', .8), pad(), bass(), muyu(.12)),
    play(WUKONG, lead('mandolin', .7), plucks(), bass(), muyu(), drum(.2)),
    play(WUKONG, lead('dizi', .5), second('erhu', .2), hammers(), bass(), drum(.24), ...opera(.12)),
  ] }),
  // Behind the waterfall: a party for the new king.
  cave: piece({ beat: .38, room: .17, sections: [
    play(WUKONG, lead('sarune', .4), hammers(), bass(), drum(), ...opera()),
    play(MISCHIEF, lead('dizi', .5), plucks(), bass(), muyu(), drum(.24)),
    play(shift(-5, JOURNEY), lead('erhu', .55), zither(.26), bass(), drum(.22), water(.35)),
    play(WUKONG, lead('dizi', .42), lead('mandolin', .4, right), hammers(), bass(), drum(.34), ...opera(.22)),
  ] }),
  temple: piece({ beat: .47, room: .2, sections: [
    play(TEMPLE, lead('sulim', .55), sweep(), gong(), chimes(.2)),
    play(TEMPLE, lead('guzheng', .85), pad(.2), bass(.4), muyu(.1)),
    play(WUKONG, lead('dizi', .48), sweep(.26), bass(.4), muyu(.12), chimes()),
    play(TEMPLE, lead('erhu', .48), lead('guzheng', .4, { ...up, ...right }), pad(.2), bass(.4), gong(), chimes()),
  ] }),
  palace: piece({ beat: .45, room: .22, sections: [
    play(SEA, lead('guzheng', .85), pad(.2), bass(.4), water(), chimes(.2)),
    play(SEA, lead('erhu', .52), zither(), bass(), water(.35)),
    play(shift(-5, WUKONG), lead('dizi', .5, up), hammers(.22), bass(), muyu(.12), chimes()),
    play(SEA, lead('horn', .4), lead('mandolin', .35, right), zither(.26), pad(.2), bass(), drum(.3), gong()),
  ] }),
  heaven: piece({ beat: .34, sections: [
    play(MISCHIEF, lead('dizi', .52), plucks(), bass(), muyu(), ...opera(.16)),
    play(MISCHIEF, lead('mandolin', .75), hammers(), bass(), rolling(.24), ...opera()),
    play(shift(5, WUKONG), lead('sarune', .38), plucks(), bass(), rolling(), ...opera()),
    play(MISCHIEF, lead('dizi', .45), lead('erhu', .35, right), hammers(), bass(), rolling(.36), ...opera(.24)),
  ] }),
  mountain: piece({ beat: .47, room: .19, sections: [
    play(WAITING, lead('erhu', .55), sweep(.28), bass(.35)),
    play(WAITING, lead('guzheng', .8), pad(.2), bass(.35), chimes()),
    play(TEMPLE, lead('sulim', .5), second('cello', .22), sweep(.26), bass(.35), chimes(.12)),
    play(WAITING, lead('erhu', .45), lead('sulim', .28, { ...up, ...right }), pad(.22), zither(.24), bass(.4)),
  ] }),
  freed: piece({ beat: .44, sections: [
    play(TEMPLE, lead('erhu', .52), sweep(), bass(.4), gong(.3)),
    play(WUKONG, lead('dizi', .52), plucks(), bass(), muyu(), drum(.24)),
    play(JOURNEY, lead('mandolin', .7), pad(), bass(), muyu(.12), drum(.2)),
    play(JOURNEY, lead('dizi', .42), lead('erhu', .4, right), zither(.26), bass(), drum(.28), chimes()),
  ] }),
  west: piece({ beat: .42, sections: [
    play(JOURNEY, lead('mandolin', .75), plucks(), bass(), muyu(), drum()),
    play(shift(-5, WUKONG), lead('bassoon', .55), plucks(), bass(), muyu(.2)),
    play(JOURNEY, lead('erhu', .52), hammers(.24), bass(), drum(), muyu(.12)),
    play(JOURNEY, lead('dizi', .42), lead('erhu', .38, right), pad(), hammers(.24), bass(), drum(.34), ...opera(.14)),
  ] }),
  trickster: piece({ beat: .4, sections: [
    play(TRICKSTER, lead('bassoon', .6), plucks(.4), muyu(), chimes(.12)),
    play(TRICKSTER, lead('erhu', .52, up), sweep(.24), bass(.4), muyu(), drum(.18)),
    play(MISCHIEF, lead('dizi', .5), hammers(), bass(), rolling(.3), ...opera()),
    play(TRICKSTER, lead('mandolin', .6, up), lead('bassoon', .4, right), plucks(), bass(.4), rolling(.26), ...opera(.14)),
  ] }),
  scrolls: piece({ beat: .45, room: .17, sections: [
    play(TEMPLE, lead('guzheng', .85), pad(.2), bass(.4), gong(), chimes(.18)),
    play(JOURNEY, lead('erhu', .52), zither(), bass(), drum(.2)),
    play(shift(5, TEMPLE), lead('sulim', .5), second('voice', .2), sweep(), bass(.4), chimes()),
    play(WUKONG, lead('dizi', .42), lead('erhu', .36, right), pad(.2), hammers(.24), bass(), drum(.32), gong(), ...opera(.14)),
  ] }),
});
