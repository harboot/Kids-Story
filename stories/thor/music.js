import { lead, play, second, theme } from '../../core/score-parts.js';
import { CHORDS, bass, clinks, drum, gallop, pad, plucks, ripple, snare, strum, twinkle, wind, blocks } from '../../core/band.js';

// The background music of "Thor and the Missing Hammer" (core/score.js), one piece per
// scene. Thor is the trumpet with drums, Loki the sly clarinet, King Thrym the tuba and
// Freya the harp. All tunes are new.
const { C, D, Dm, E, F, G, Gm, A, Am, Bb, Em } = CHORDS;

// The hammer flies out and always comes back.
const HAMMER = theme(4, [C, C, Am, C, F, C, G, C], '67 72:1.5 67:.5 72 | 76:3 74 | 72 76:1.5 72:.5 76 | 79:4 | 81:1.5 79:.5 77 74 | 79 76 72:2 | 74:1.5 76:.5 77 71 | 72:4');
// Under the bed? In the beard? Little questions with pauses.
const LOST = theme(4, [Am, E, Am, Dm, F, Am, E, Am], '69 - 72:.5 71:.5 69 | 68 - 64:2 | 69 - 72:.5 74:.5 76 | 74:3 - | 77 76:.5 74:.5 72:2 | 76 74:.5 72:.5 69:2 | 71 72:.5 71:.5 68 64 | 69:3 -');
const LOKI = theme(4, [Dm, C, Dm, A, Bb, F, A, Dm], '62:.5 65:.5 69:.5 68:.5 69 65 | 67:.5 64:.5 60 64:2 | 62:.5 65:.5 69:.5 74:.5 72 69 | 69:3 - | 70:.5 74:.5 77:.5 74:.5 70 65 | 72:.5 69:.5 65 69:2 | 69:.5 67:.5 64 61 64 | 62:3 -');
// The giant king laughs so hard that the ground shakes.
const THRYM = theme(4, [Dm, Bb, C, F, Bb, Dm, A, Dm], '50:1.5 50:.5 53 57 | 58 57 53:2 | 48:1.5 52:.5 55 52 | 57:4 | 58:1.5 58:.5 62 58 | 57 53 50:2 | 52 49 45 49 | 50:3 -');
const FREYA = theme(4, [G, D, C, G, D, Em, D, G], '71:2 74 79 | 78:1.5 76:.5 74:2 | 76:2 79 84 | 83:4 | 81:1.5 79:.5 78 81 | 79 76 71:2 | 81 78 74 72 | 71:4');
// A wedding march that takes itself far too seriously.
const BRIDE = theme(4, [F, Bb, C, F, F, Gm, C, F], '65 69:.5 69:.5 72:2 | 70 74:.5 74:.5 77:2 | 76 72:.5 72:.5 67 70 | 69:3 - | 77 76:.5 74:.5 72 69 | 70 74:.5 70:.5 67:2 | 64 67 72 70 | 69:3 -');
const GOATS = theme(4, [Am, G, Am, C, F, C, E, Am], '69:.5 69:.5 72 76 72 | 74:.5 74:.5 71 67:2 | 69:.5 69:.5 72 76 81 | 79:3 - | 81:.5 81:.5 79 77 72 | 79:.5 79:.5 76 72:2 | 71:.5 74:.5 76 80 76 | 81:3 -');
const FEAST = theme(4, [D, C, D, C, G, D, A, D], '74:.5 76:.5 78 81 78 | 79:.5 78:.5 76 72:2 | 74:.5 76:.5 78 81 86 | 84 79 76:2 | 83:.5 81:.5 79 74 79 | 81:.5 78:.5 74 81:2 | 76:.5 78:.5 79 76 73 | 74:3 -');
// Warm rain on the thirsty fields.
const FIELDS = theme(4, [C, C, F, C, F, C, G, C], '72:2 76:2 | 79:3 76 | 77:2 81:2 | 79:4 | 81:1.5 79:.5 77 72 | 76 79 84:2 | 83 81 79 74 | 84:4');

const up = { transpose: 12 }, down = { transpose: -12 }, right = { pan: .35 };
const piece = score => Object.freeze({ beatsPerBar: 4, room: .13, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  training: piece({ beat: .44, room: .16, sections: [
    play(HAMMER, lead('horn', .5), pad(), ripple(), bass(), drum(.2)),
    play(HAMMER, lead('trumpet', .45), second('horn', .2), strum(), bass(), drum(.32), clinks()),
    play(FIELDS, lead('flute', .5), pad(.16), ripple('guitar', .28), bass(.45)),
    play(HAMMER, lead('trumpet', .42), lead('fiddle', .35, { ...up, ...right }), pad(.2), strum(), bass(), drum(.36), clinks()),
  ] }),
  missing: piece({ beat: .43, sections: [
    play(LOST, lead('bassoon', .55), plucks(), blocks()),
    play(LOST, lead('clarinet', .5), plucks(), bass(.45), blocks(.12)),
    play(HAMMER, lead('tuba', .45, down), plucks(), drum(.2), blocks()),
    play(LOST, lead('pizzicato', 1, up), lead('bassoon', .38, right), ripple('marimba', .26), bass(.45), blocks()),
  ] }),
  search: piece({ beat: .4, sections: [
    play(LOKI, lead('clarinet', .52), plucks(), bass(.45), blocks()),
    play(LOST, lead('fiddle', .5), strum(), bass(), drum(.2), blocks(.12)),
    play(LOKI, lead('clarinet', .42, up), second('bassoon', .22, down), plucks(), bass(), drum(.2)),
    play(FREYA, lead('flute', .5), pad(.2), ripple(), bass(.45), wind(.5)),
  ] }),
  giant: piece({ beat: .46, room: .18, sections: [
    play(THRYM, lead('tuba', .6), pad(.2), drum(.42), wind(.6)),
    play(THRYM, lead('bassoon', .55, up), plucks(), bass(), drum(.34), clinks(.12)),
    play(LOKI, lead('clarinet', .5), plucks(), bass(.4), blocks(.12), wind(.4)),
    play(THRYM, lead('tuba', .5), lead('horn', .32, { ...up, ...right }), pad(.22), plucks(), drum(.44)),
  ] }),
  freya: piece({ beat: .46, room: .17, sections: [
    play(FREYA, lead('harp', .85), pad(.18), bass(.4), twinkle()),
    play(FREYA, lead('flute', .5), second('cello', .2), ripple(), bass(.45)),
    play(HAMMER, lead('bassoon', .5), plucks(), bass(), blocks(.12)),
    play(FREYA, lead('fiddle', .45), lead('harp', .4, { ...up, ...right }), pad(.2), ripple('guitar', .24), bass(), twinkle()),
  ] }),
  bride: piece({ beat: .42, sections: [
    play(BRIDE, lead('bassoon', .55), plucks(), bass(), blocks()),
    play(BRIDE, lead('trumpet', .38), second('horn', .2), strum(), bass(), snare()),
    play(LOKI, lead('clarinet', .5), plucks(), bass(), blocks()),
    play(BRIDE, lead('tuba', .42, down), lead('flute', .36, { ...up, ...right }), strum(), snare(), drum(.26), twinkle()),
  ] }),
  chariot: piece({ beat: .34, sections: [
    play(GOATS, lead('fiddle', .55), strum(), bass(), gallop()),
    play(HAMMER, lead('trumpet', .42), pad(.24), strum(), bass(), gallop(), wind(.5)),
    play(GOATS, lead('whistle', .45), plucks(), bass(), gallop(), blocks(.12)),
    play(GOATS, lead('fiddle', .45), lead('horn', .34, { ...down, ...right }), pad(.24), strum(), bass(), gallop(.36), wind(.5)),
  ] }),
  feast: piece({ beat: .37, sections: [
    play(FEAST, lead('fiddle', .55), strum(), bass(), drum(), blocks()),
    play(BRIDE, lead('bassoon', .55), plucks(), bass(), drum(.24), clinks(.12)),
    play(THRYM, lead('tuba', .55), plucks(), drum(.38), blocks(.12)),
    play(FEAST, lead('accordion', .42), lead('fiddle', .36, right), strum(), bass(), drum(.34), clinks()),
  ] }),
  thunder: piece({ beat: .38, room: .16, sections: [
    play(HAMMER, lead('trumpet', .48), second('horn', .26), pad(.26), bass(), gallop(.34)),
    play(THRYM, lead('tuba', .55), plucks(), gallop(.32), clinks(.12)),
    play(GOATS, lead('horn', .45), pad(.24), strum(), bass(), gallop(.34), wind(.6)),
    play(HAMMER, lead('trumpet', .45), lead('fiddle', .36, { ...up, ...right }), second('horn', .24), bass(), gallop(.4), clinks()),
  ] }),
  rainbow: piece({ beat: .44, room: .17, sections: [
    play(FIELDS, lead('flute', .52), ripple(), pad(.16), bass(.45), wind(.4), twinkle()),
    play(HAMMER, lead('horn', .46), pad(.2), ripple('guitar', .28), bass(), drum(.2)),
    play(FREYA, lead('fiddle', .46), second('clarinet', .2), ripple(), bass()),
    play(FIELDS, lead('trumpet', .32), lead('flute', .36, right), pad(.24), strum(), bass(), drum(.32), twinkle()),
  ] }),
});
