import { CHORDS, bass, ripple, shaker } from '../../core/band.js';
import { lead, play, second, theme } from '../../core/score-parts.js';

// The background music of "Nara's Island Journey" (core/score.js), one piece per scene. Each
// province plays its own instruments; the tune of the magic door comes along everywhere.
const { C, F, G, Am, Dm, Em, D } = CHORDS;

// The magic door: a step up, a leap, and down again on the other side.
const DOOR = theme(4, [C, F, C, G, C, F, G, C],
  '67 72 76:2 | 77 76 72:2 | 79:1.5 84:.5 83 79 | 74:3 -:1 | 67 72 76 79 | 84:1.5 83:.5 81 77 | 79 77 74 71 | 72:3 -:1');
// West Java: hockets of bamboo on C E F G B, close to the degung scale.
const BAMBOO = theme(4, [C, C, F, G, C, C, G, C],
  '79:.5 76:.5 79 84:2 | 83:.5 79:.5 76 72:2 | 77:.5 76:.5 77 84 83 | 79:3 -:1 | 84:.5 83:.5 84 79 76 | 77:.5 79:.5 76 72:2 | 71 74:.5 76:.5 77 71 | 72:3 -:1');
const HOME = theme(4, [Am, F, C, G, Am, F, G, C],
  '76:3 72:1 | 77:2 76 72 | 79:3 76:1 | 71:4 | 72 76 81:2 | 84:1.5 81:.5 77:2 | 79 77 76 71 | 72:4');

// Aceh: the row calls and answers in short steps, always coming home to A.
const SAMAN = theme(4, [Am, Am, G, Am, Dm, Am, G, Am],
  '69:.5 69:.5 72 74 72 | 69 67:.5 69:.5 69:2 | 71:.5 71:.5 74 71 67 | 69:3 -:1 | 74:.5 74:.5 77 76 74 | 72 74:.5 72:.5 69:2 | 67 71 74 71 | 69:3 -:1');
const HIGHLAND = theme(4, [Am, G, F, C, Dm, Am, G, Am],
  '76:3 74:1 | 71 74 79:2 | 77:1.5 76:.5 72:2 | 76:3 -:1 | 77:2 74 77 | 76:1.5 74:.5 72:2 | 74 71 67 71 | 69:4');

// Bengkulu: a bright serunai over the thunder of the dol.
const DOL = theme(4, [Am, G, Am, C, F, G, Am, Am],
  '69:.5 71:.5 72 76 74 | 71:.5 72:.5 74 71:2 | 72:.5 74:.5 76 79 76 | 76:3 -:1 | 77:.5 76:.5 74 72 77 | 74:.5 72:.5 71 67:2 | 69 72:.5 71:.5 69 64 | 69:3 -:1');
const RAINFOREST = theme(4, [F, C, G, Am, F, C, G, C],
  '77:2 81 79 | 76:3 72:1 | 74:1.5 76:.5 79:2 | 76:3 -:1 | 81:2 79 77 | 79:1.5 76:.5 72:2 | 74 76 74 71 | 72:4');

// East Java: the bronze of the gamelan under a bamboo flute, five notes to the scale.
const GENDING = theme(4, [C, C, F, C, G, F, C, C],
  '72 74 77 74 | 79 77 74:2 | 77 79 81 79 | 77:3 -:1 | 79 81 84 81 | 79 77 74 77 | 79 77 74 72 | 72:3 -:1');
const SUNRISE = theme(4, [Am, F, C, G, F, C, G, C],
  '69:2 74:2 | 77:3 74:1 | 79:2 81:2 | 79:4 | 81:2 79 77 | 79:3 74:1 | 77 79 74 72 | 72:4');

// Central Kalimantan: the kacapi and the garantung gongs under a soft flute.
const KARUNGUT = theme(4, [C, C, G, C, F, C, G, C],
  '72:.5 74:.5 76 79 76 | 74:.5 76:.5 74 72:2 | 74 79 81 79 | 76:3 -:1 | 77:.5 79:.5 81 84 81 | 79:.5 76:.5 74 76:2 | 74 76 74 71 | 72:3 -:1');
const FOREST = theme(4, [Am, F, C, G, Am, F, G, C],
  '76:2 81:2 | 77:3 72:1 | 76:1.5 79:.5 84:2 | 79:4 | 81:2 76 72 | 77:3 81:1 | 79 74 71 74 | 72:4');

// Bali: interlocking voices and bright bronze, five notes, round and round.
const CAK = theme(4, [Am, Am, Am, G, Am, Am, F, Am],
  '69:.5 69:.5 72 69:.5 69:.5 72 | 76 72 69:2 | 69:.5 69:.5 72 76 72 | 71:3 -:1 | 77 76 72 69 | 72:.5 76:.5 72 69:2 | 72 77 76 72 | 69:3 -:1');
const SENJA = theme(4, [C, G, Am, F, C, G, F, C],
  '76:2 79:2 | 83:3 79:1 | 81:1.5 76:.5 72:2 | 77:4 | 79:2 76 72 | 74:3 79:1 | 81 77 76 74 | 72:4');

// South Sulawesi: a bright sea song over the two-stringed kacapi and the gandrang drums.
const LAUT = theme(4, [G, G, C, G, Em, C, D, G],
  '67 71 74 74:.5 76:.5 | 74:2 71 67 | 72 76 79 76 | 74:3 -:1 | 76 79 76 71 | 72:.5 74:.5 76 72:2 | 74 69 66 69 | 67:3 -:1');

// East Nusa Tenggara: the sasando, a harp in a palm leaf, over slow dragon steps.
const SASANDO = theme(4, [C, Am, F, G, C, Am, G, C],
  '72 76 79 76 | 81:1.5 79:.5 76:2 | 77 81 84 81 | 79:3 -:1 | 84 79 76 79 | 81 76 72 76 | 74:1.5 77:.5 79 74 | 72:3 -:1');

// Riau: a Malay zapin for race day, the gambus plucking over quick drums.
const ZAPIN = theme(4, [Am, F, G, C, Am, F, G, C],
  '69 72 76:1.5 74:.5 | 77 76:.5 74:.5 72:2 | 74:1.5 76:.5 79 77 | 76:3 -:1 | 81 79:.5 76:.5 72 76 | 77:1.5 81:.5 79 77 | 74 71:.5 74:.5 79 74 | 72:3 -:1');

// Southwest Papua: a gentle beach song over the tifa, with mandolins and a choir.
const AMPAT = theme(4, [C, G, Am, F, C, G, F, C],
  '72:1.5 76:.5 79 76 | 74:2 71 74 | 72:1.5 76:.5 81 79 | 77:3 -:1 | 76 79 84 83 | 83:1.5 79:.5 74:2 | 81 79 77 74 | 72:3 -:1');

const right = { pan: .35 }, kecapi = (level = .26) => ripple('hasapi', level);
const kendang = (level = .2) => ({ instrument: 'gandang', level, pan: .1, hits: [[0, 43], [.75, 60, .5, .5], [1.5, 60, .5, .7], [2, 45, .5, .8], [2.75, 60, .5, .5], [3.25, 60, .5, .7]] });
const gong = (level = .34) => ({ instrument: 'gong', level, every: 4, hits: [[0, 48, 6]] });
/** The big dol drums and the quick little tassa. */
const dol = (level = .34) => ({ instrument: 'bigDrum', level, pan: -.1, hits: [[0, 41], [1, 45, .5, .6], [1.5, 41, .5, .8], [2.5, 45, .5, .7], [3, 41]] });
const tassa = (level = .16) => ({ instrument: 'gandang', level, pan: .3, hits: [0, 1, 2, 3].flatMap(beat => [[beat, 64, .5, .8], [beat + .5, 67, .5, .5], [beat + .75, 67, .5, .5]]) });
/** The bronze bars and the small pots that keep them company. */
const saron = (level = .26) => ({ instrument: 'saron', level, pan: -.3, pattern: [[0, 0, 1], [1, 2, 1, .8], [2, 1, 1, .9], [3, 2, 1, .8]] });
const kenong = (level = .2) => ({ instrument: 'kenong', level, pan: .4, pattern: [[1.5, 2, .5, .8], [3.5, 1, .5]] });
/** The garantung, a row of small gongs, rippling round the tune. */
const garantung = (level = .24) => ({ instrument: 'garantung', level, pan: -.3, pattern: [[0, 0, .5], [.75, 2, .5, .7], [1.5, 1, .5, .8], [2, 3, .5], [2.75, 2, .5, .7], [3.5, 1, .5, .6]] });
/** Voices that interlock: cak, cak, cak. */
const cak = (level = .12) => ({ instrument: 'woodblock', level, pan: .1, hits: [0, 1, 2, 3].flatMap(beat => [[beat, 67, .5], [beat + .25, 72, .5, .6], [beat + .75, 67, .5, .8]]) });
/** Clapping hands, and the palms on the thighs in between. */
const hands = (level = .2) => ({ instrument: 'clap', level, pan: .15, hits: [[1, 60], [2, 60, .5, .7], [2.5, 60, .5, .7], [3, 60]] });
const thighs = (level = .2) => ({ instrument: 'gandang', level, pan: -.2, hits: [[0, 48], [.5, 52, .5, .7], [1.5, 48, .5, .8], [3.5, 52, .5, .6]] });
/** The players answer each other: high tubes on the beat, low ones after it. */
const hocket = (level = .24) => ({ instrument: 'angklung', level, pan: -.35, pattern: [[0, 2, .5], [.5, 1, .5, .8], [1.5, 3, .5], [2, 2, .5], [2.5, 1, .5, .8], [3.5, 3, .5]] });

const piece = score => Object.freeze({ beatsPerBar: 4, room: .12, ...score });

export const MUSIC = Object.freeze({
  westJava: piece({ beat: .36, sections: [
    play(BAMBOO, lead('angklung', .78), kecapi(.2), gong()),
    play(DOOR, lead('sulim', .5), hocket(), bass(.4), kendang(.16)),
    play(HOME, lead('hasapi', .8), second('strings', .12), bass(.42), gong()),
    play(BAMBOO, lead('angklung', .66), lead('sulim', .3, right), kecapi(), bass(.44), kendang(), shaker(.06), gong()),
  ] }),
  // The Saman has no instruments but voices and hands, so those lead; flute and strings only colour the highlands.
  aceh: piece({ beat: .35, sections: [
    play(SAMAN, lead('men', .8), hands(.2), thighs(.2), bass(.3)),
    play(DOOR, lead('flute', .5), kecapi(.22), second('strings', .14), bass(.38), hands(.1)),
    play(HIGHLAND, lead('voice', .6), second('choir', .16), kecapi(.2), bass(.4), thighs(.14)),
    play(SAMAN, lead('men', .74), lead('voice', .34, right), hands(.24), thighs(.24), bass(.42), shaker(.06)),
  ] }),
  bengkulu: piece({ beat: .36, sections: [
    play(DOL, lead('sarune', .6), dol(), tassa(), bass(.34)),
    play(DOOR, lead('flute', .5), kecapi(.22), second('strings', .14), bass(.38), dol(.14)),
    play(RAINFOREST, lead('flute', .56), second('strings', .16), { ...ripple('marimba', .22), pan: -.3 }, bass(.4), tassa(.07)),
    play(DOL, lead('sarune', .56), lead('flute', .26, right), dol(), tassa(.18), bass(.42), gong(.26)),
  ] }),
  bromo: piece({ beat: .4, sections: [
    play(GENDING, lead('saron', .6), kenong(), kendang(.16), gong()),
    play(DOOR, lead('flute', .5), saron(.2), second('strings', .14), bass(.38), gong(.24)),
    play(SUNRISE, lead('sulim', .56), second('choir', .16), ripple('gender', .2), bass(.4), gong(.28)),
    play(GENDING, lead('saron', .56), lead('flute', .28, right), kenong(.24), kendang(.2), bass(.42), gong()),
  ] }),
  kalimantan: piece({ beat: .37, sections: [
    play(KARUNGUT, lead('hasapi', .85), garantung(), kendang(.14), bass(.4)),
    play(DOOR, lead('sulim', .5), kecapi(.22), second('strings', .14), bass(.38), gong(.24)),
    play(FOREST, lead('flute', .52), second('strings', .16), garantung(.16), bass(.4), gong(.28)),
    play(KARUNGUT, lead('hasapi', .8), lead('sulim', .28, right), garantung(.26), kendang(.2), bass(.42), gong()),
  ] }),
  bali: piece({ beat: .36, sections: [
    play(CAK, lead('men', .8), cak(), bass(.3), gong(.24)),
    play(DOOR, lead('sulim', .5), saron(.2), second('strings', .14), bass(.38), gong(.24)),
    play(SENJA, lead('flute', .54), second('choir', .18), ripple('gender', .2), bass(.4), gong(.3)),
    play(CAK, lead('men', .7), lead('saron', .34, right), cak(.14), kendang(.18), bass(.4), gong()),
  ] }),
  sulawesi: piece({ beat: .42, sections: [
    play(LAUT, lead('sulim', .56), kecapi(), bass(.34), kendang(.18)),
    play(DOOR, lead('flute', .46), kecapi(.2), second('strings', .14), bass(.38)),
    play(SENJA, lead('strings', .34), second('choir', .16), kecapi(.18), bass(.4), gong(.24)),
    play(LAUT, lead('men', .6), lead('sulim', .34, right), kecapi(), kendang(.24), bass(.42), gong()),
  ] }),
  komodo: piece({ beat: .46, sections: [
    play(SASANDO, lead('harp', .6), bass(.34), kendang(.14)),
    play(DOOR, lead('flute', .46), ripple('harp', .24), second('strings', .14), bass(.38)),
    play(SENJA, lead('strings', .34), second('choir', .16), ripple('harp', .2), bass(.4), gong(.24)),
    play(SASANDO, lead('harp', .54), lead('sulim', .34, right), ripple('harp', .14), kendang(.22), bass(.42), gong()),
  ] }),
  riau: piece({ beat: .4, sections: [
    play(ZAPIN, lead('mandolin', .58), bass(.34), dol(.24)),
    play(DOOR, lead('flute', .46), kenong(.2), second('strings', .14), bass(.38)),
    play(SENJA, lead('strings', .34), second('choir', .16), ripple('mandolin', .18), bass(.4), gong(.24)),
    play(ZAPIN, lead('mandolin', .52), lead('sulim', .34, right), kendang(.2), dol(.3), tassa(), bass(.42), gong()),
  ] }),
  papua: piece({ beat: .44, sections: [
    play(AMPAT, lead('mandolin', .58), bass(.34), dol(.2)),
    play(DOOR, lead('flute', .46), ripple('harp', .2), second('strings', .14), bass(.38)),
    play(SENJA, lead('strings', .34), second('choir', .18), ripple('mandolin', .16), bass(.4), gong(.24)),
    play(AMPAT, lead('choir', .4), lead('mandolin', .4, right), dol(.28), tassa(.1), bass(.42), gong()),
  ] }),
});
