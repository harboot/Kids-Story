import { lead, play, second, shift, theme } from '../../core/score-parts.js';
import { CHORDS, bass, chimes, drum, gong, hammers, muyu, opera, pad, plucks, rolling, sweep, water, zither } from '../../core/chinese-band.js';

// The background music of "Nezha" (core/score.js), one piece per scene, in the Chinese
// five-note scale. Nezha is the bright pipa (a mandolin tremolo), Ao Bing the bamboo
// flute, the Dragon King low horns and drums. Nezha's tune starts as a lullaby and
// becomes the hero's march. All tunes are new.
const { C, F, G, Am } = CHORDS;

// The hero's march: it climbs like a flame.
const FIRE = theme(4, [C, C, Am, G, F, Am, G, C], '72:1.5 74:.5 76 79 | 84:2 81 79 | 76:1.5 79:.5 81 76 | 79:4 | 81:1.5 84:.5 86 84 | 81 79 76:2 | 74 79 76 74 | 72:3 -');
// The same climb as a lullaby.
const CRADLE = theme(4, [C, Am, F, C, F, C, G, C], '72:2 74 76 | 76:3 72 | 72 74 72 69 | 67:4 | 69:3 72 | 76:2 74:2 | 74 72 69 67 | 72:4');
const MARKET = theme(4, [C, G, Am, G, C, F, G, C], '79 79:.5 76:.5 72 76 | 74:.5 76:.5 74:.5 72:.5 67:2 | 69 69:.5 72:.5 76 72 | 74:3 - | 79 79:.5 76:.5 72 76 | 81 84 81:2 | 79:.5 81:.5 79:.5 76:.5 74 67 | 72:3 -');
const MASTER = theme(4, [F, G, C, G, Am, C, F, C], '69:2 72:2 | 74:1.5 76:.5 74:2 | 79:2 76:2 | 74:4 | 81:2 79:2 | 76:1.5 74:.5 72:2 | 69 72 74 69 | 67:4');
// The red sash curls through the waves.
const WAVES = theme(4, [C, Am, F, G, F, C, G, C], '76:.5 79:.5 84:.5 79:.5 76:2 | 74:.5 76:.5 81:.5 76:.5 72:2 | 69:.5 72:.5 76:.5 72:.5 74 76 | 79:3 - | 81:.5 84:.5 88:.5 84:.5 81:2 | 79 84 76:2 | 74:.5 76:.5 79:.5 76:.5 74 69 | 72:3 -');
// Ao Bing, the friend from the sea.
const FRIEND = theme(4, [C, Am, F, C, F, Am, G, C], '79:2 76 74 | 72:3 69 | 72 74 76 81 | 79:4 | 84:2 81 79 | 76:3 74 | 74 76 74 69 | 72:4');
const DRAGON = theme(4, [Am, Am, G, Am, Am, F, G, Am], '69:1.5 69:.5 72 76 | 74:1.5 72:.5 69:2 | 67:1.5 67:.5 74 79 | 76:4 | 81:1.5 79:.5 76 72 | 81 79 72:2 | 74 72 69 67 | 69:3 -');
// He gives up his magic to stop the rain.
const RAIN = theme(4, [Am, F, C, G, Am, C, G, Am], '69:2 76:2 | 74:1.5 72:.5 69:2 | 72 74 76 79 | 74:4 | 76:2 81:2 | 79:1.5 76:.5 72:2 | 74 72 69 67 | 69:4');
const LANTERNS = theme(4, [C, Am, G, C, F, C, G, C], '84:.5 81:.5 79 84 79 | 81:.5 79:.5 76 72:2 | 74:.5 76:.5 79 81 79 | 76:3 - | 84:.5 86:.5 88 84 81 | 79:.5 81:.5 84 79:2 | 76 79 74 76 | 72:3 -');

const up = { transpose: 12 }, down = { transpose: -12 }, right = { pan: .35 };
/** The whole story sounds a little higher than The Monkey King: D instead of C. */
const piece = score => Object.freeze({ beatsPerBar: 4, transpose: 2, room: .13, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  birth: piece({ beat: .46, room: .18, sections: [
    play(CRADLE, lead('guzheng', .85), pad(.2), bass(.35), chimes(.2)),
    play(CRADLE, lead('erhu', .5), sweep(), bass(.4), chimes(.12)),
    play(FRIEND, lead('sulim', .5), second('voice', .2), zither(.26), bass(.4)),
    play(FIRE, lead('mandolin', .6), second('erhu', .2), sweep(), bass(), drum(.2), gong(.36)),
  ] }),
  child: piece({ beat: .37, sections: [
    play(MARKET, lead('mandolin', .75), plucks(), bass(), muyu()),
    play(MARKET, lead('dizi', .5), hammers(), bass(), muyu(.12), drum(.22)),
    play(FIRE, lead('bassoon', .55), plucks(), bass(), drum(.24), muyu()),
    play(MARKET, lead('mandolin', .55), lead('dizi', .35, right), hammers(), bass(), drum(.28), ...opera(.14)),
  ] }),
  master: piece({ beat: .47, room: .2, sections: [
    play(MASTER, lead('sulim', .52), sweep(), gong(), chimes(.2)),
    play(MASTER, lead('guzheng', .85), pad(.2), bass(.4), muyu(.1)),
    play(FIRE, lead('mandolin', .65), sweep(.26), bass(.4), muyu(.12), drum(.18)),
    play(MASTER, lead('erhu', .48), lead('sulim', .26, { ...up, ...right }), zither(.26), bass(.4), gong(), chimes()),
  ] }),
  sea: piece({ beat: .42, room: .16, sections: [
    play(WAVES, lead('mandolin', .72), sweep(), bass(), water()),
    play(WAVES, lead('dizi', .5), zither(.26), bass(), water(), muyu(.12)),
    play(DRAGON, lead('horn', .4, down), pad(.24), bass(.4), drum(.3), water(.6)),
    play(WAVES, lead('mandolin', .6), second('erhu', .22), hammers(.24), bass(), drum(.26), water()),
  ] }),
  palace: piece({ beat: .45, room: .22, sections: [
    play(FRIEND, lead('guzheng', .85), pad(.2), bass(.4), water(.35), chimes(.2)),
    play(FRIEND, lead('dizi', .48), zither(), bass(.4), chimes()),
    play(FIRE, lead('mandolin', .65), sweep(), bass(), muyu(.12), water(.3)),
    play(FRIEND, lead('dizi', .42), lead('mandolin', .35, right), pad(.22), zither(.26), bass(), chimes(), gong(.36)),
  ] }),
  // Fire and water test their magic.
  prince: piece({ beat: .35, sections: [
    play(FIRE, lead('mandolin', .75), plucks(), bass(), rolling(), ...opera(.16)),
    play(DRAGON, lead('dizi', .52), hammers(), bass(), rolling(), water(.6)),
    play(FIRE, lead('sarune', .4), hammers(), bass(), rolling(.36), ...opera()),
    play(DRAGON, lead('mandolin', .6), lead('dizi', .38, right), second('strings', .26), bass(), rolling(.38), ...opera(.2), water(.6)),
  ] }),
  storm: piece({ beat: .42, room: .17, sections: [
    play(DRAGON, lead('horn', .48, down), pad(.28), bass(.4), rolling(.36), water(.8), gong()),
    play(DRAGON, lead('erhu', .5), hammers(.24), bass(), rolling(.3), water(.7)),
    play(RAIN, lead('mandolin', .6), sweep(.26), pad(.2), bass(.4), water(.5)),
    play(RAIN, lead('erhu', .55), sweep(.28), bass(.35), water(.35), chimes(.12)),
  ] }),
  lotus: piece({ beat: .46, room: .2, sections: [
    play(CRADLE, lead('guzheng', .85), pad(.18), chimes(.2), bass(.35)),
    play(MASTER, lead('sulim', .52), second('voice', .22), sweep(), bass(.4), chimes()),
    play(CRADLE, lead('erhu', .5), zither(.28), bass(.4), drum(.16)),
    play(FIRE, lead('mandolin', .62), lead('dizi', .35, right), pad(.2), hammers(.24), bass(), drum(.32), gong()),
  ] }),
  hero: piece({ beat: .4, sections: [
    play(FIRE, lead('sarune', .4), hammers(), bass(), drum(.34), ...opera(.16)),
    play(DRAGON, lead('horn', .45, down), pad(.24), bass(.4), rolling(), gong()),
    play(FRIEND, lead('dizi', .5), zither(.28), bass(.45), chimes()),
    play(FIRE, lead('mandolin', .55), lead('erhu', .4, right), second('horn', .2), hammers(), bass(), drum(.36), ...opera(.18)),
  ] }),
  festival: piece({ beat: .37, sections: [
    play(LANTERNS, lead('sarune', .4), hammers(), bass(), rolling(.3), ...opera(.22)),
    play(MARKET, lead('dizi', .5), plucks(), bass(), muyu(), drum()),
    play(FIRE, lead('mandolin', .72), second('erhu', .24), zither(.24), bass(), drum(.32), gong()),
    play(LANTERNS, lead('dizi', .42), lead('mandolin', .4, right), lead('sarune', .2, { pan: 0 }), hammers(), bass(), rolling(.36), ...opera(.24)),
  ] }),
});
