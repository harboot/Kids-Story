import { lead, second, play, run } from '../../core/score-parts.js';

// The background music of "Danau Toba" (core/score.js), one piece per scene. The tale
// comes from the Batak Toba people of North Sumatra, so their instruments play: hasapi
// (a small two-stringed lute), sulim (a bamboo flute), garantung (a wooden xylophone),
// sarune (a reed), taganing (a row of tuned drums that plays tunes), ogung gongs and
// hesek, the bright tapping that keeps time. The tunes are new: the golden fish who
// becomes Mother (GOLDEN), Samosir at play (SAMOSIR), a feast (GONDANG), the broken
// promise (SORROW) and the flood (FLOOD). Tunes list one bar per line as
// [beat, pitch, beats].
const D = [50, 57, 66], G = [43, 50, 59], A = [45, 52, 61], Bm = [47, 54, 62], Em = [40, 47, 55], Fs = [42, 52, 58];

const GOLDEN = {
  chords: [D, G, Bm, D, D, G, A, D],
  tunes: {
    song: [
      [[0, 69, 1], [1, 74, 2], [3, 71, 1]], [[0, 67, 1], [1, 69, 1], [2, 74, 2]],
      [[0, 71, 1], [1, 69, 1], [2, 66, 2]], [[0, 64, .5], [.5, 66, .5], [1, 69, 2.5]],
      [[0, 69, 1], [1, 74, 1], [2, 78, 2]], [[0, 79, 1.5], [1.5, 78, .5], [2, 74, 1], [3, 71, 1]],
      [[0, 76, 1], [1, 74, .5], [1.5, 71, .5], [2, 69, 1], [3, 64, 1]], [[0, 66, 1], [1, 64, 1], [2, 62, 1.8]],
    ],
    second: [[[0, 66, 4]], [[0, 62, 4]], [[0, 62, 4]], [[0, 62, 4]], [[0, 66, 4]], [[0, 71, 4]], [[0, 64, 4]], [[0, 57, 4]]],
  },
};
const SAMOSIR = {
  chords: [D, D, G, A, D, Bm, A, D],
  tunes: {
    song: [
      [[0, 74, .5], [.5, 76, .5], [1, 78, 1], [2, 74, .5], [2.5, 76, .5], [3, 78, 1]],
      [[0, 81, .5], [.5, 79, .5], [1, 78, .5], [1.5, 76, .5], [2, 74, 1.5]],
      [[0, 79, .5], [.5, 79, .5], [1, 83, 1], [2, 81, .5], [2.5, 79, .5], [3, 78, 1]],
      [[0, 76, 1], [1, 78, .5], [1.5, 76, .5], [2, 69, 1.5]],
      [[0, 74, .5], [.5, 76, .5], [1, 78, 1], [2, 74, .5], [2.5, 76, .5], [3, 78, 1]],
      [[0, 83, .5], [.5, 81, .5], [1, 78, .5], [1.5, 81, .5], [2, 78, 1], [3, 74, 1]],
      [[0, 76, .5], [.5, 78, .5], [1, 76, .5], [1.5, 74, .5], [2, 73, 1], [3, 76, 1]],
      [[0, 74, 1], [1, 74, .5], [1.5, 76, .5], [2, 74, 1.5]],
    ],
    second: [[[0, 69, 4]], [[0, 66, 4]], [[0, 71, 4]], [[0, 64, 4]], [[0, 69, 4]], [[0, 66, 4]], [[0, 67, 4]], [[0, 66, 3]]],
  },
};
const GONDANG = {
  chords: [D, D, G, D, A, D, A, D],
  tunes: {
    song: [
      [[0, 78, 1.5], [1.5, 79, .5], [2, 81, 2]], [[0, 81, .5], [.5, 79, .5], [1, 78, .5], [1.5, 79, .5], [2, 76, 1], [3, 78, 1]],
      [[0, 79, 1.5], [1.5, 78, .5], [2, 76, .5], [2.5, 74, .5], [3, 71, 1]], [[0, 74, 3]],
      [[0, 76, 1], [1, 76, .5], [1.5, 78, .5], [2, 79, 1], [3, 76, 1]], [[0, 78, .5], [.5, 79, .5], [1, 81, 1], [2, 78, 1], [3, 74, 1]],
      [[0, 76, .5], [.5, 78, .5], [1, 76, .5], [1.5, 74, .5], [2, 73, 1], [3, 69, 1]], [[0, 74, 3]],
    ],
    second: [[[0, 69, 4]], [[0, 66, 4]], [[0, 71, 4]], [[0, 66, 4]], [[0, 73, 4]], [[0, 69, 4]], [[0, 67, 4]], [[0, 66, 3]]],
  },
};
const SORROW = {
  chords: [Bm, G, Em, Fs, Bm, G, Fs, Bm],
  tunes: {
    song: [
      [[0, 71, 1.5], [1.5, 74, .5], [2, 78, 2]], [[0, 79, 1.5], [1.5, 78, .5], [2, 74, 2]],
      [[0, 76, 1], [1, 74, .5], [1.5, 71, .5], [2, 67, 2]], [[0, 70, 1], [1, 73, 1], [2, 66, 2]],
      [[0, 71, 1], [1, 74, 1], [2, 78, 1], [3, 81, 1]], [[0, 83, 2], [2, 79, 1], [3, 74, 1]],
      [[0, 76, 1], [1, 73, 1], [2, 70, 1], [3, 66, 1]], [[0, 71, 3.5]],
    ],
    second: [[[0, 66, 4]], [[0, 71, 4]], [[0, 64, 4]], [[0, 61, 4]], [[0, 66, 4]], [[0, 71, 4]], [[0, 64, 4]], [[0, 62, 4]]],
  },
};
const FLOOD = {
  chords: [Bm, Bm, G, Fs, Bm, Em, Fs, Bm],
  tunes: {
    song: [
      run(59, 62, 66, 62, 59, 62, 66), run(71, 69, 66, 69, 71, 69, 66), run(62, 67, 71, 67, 62, 67, 71), run(70, 66, 61, 66, 70, 66, 61),
      run(71, 74, 78, 74, 71, 74, 78), run(76, 71, 67, 71, 76, 71, 67), run(73, 70, 66, 70, 73, 70, 66), [[0, 71, 1], [1, 66, 1], [2, 59, 1.5]],
    ],
    second: [[[0, 54, 4]], [[0, 54, 4]], [[0, 55, 4]], [[0, 58, 4]], [[0, 62, 4]], [[0, 64, 4]], [[0, 58, 4]], [[0, 54, 4]]],
  },
};

// What the others play under the tunes. Voice 0 is the chord's lowest pitch.
const ogung = (level = .32) => ({ instrument: 'gong', level, pattern: [[0, 0, 1.6], [2, 1, 1.6, .55]] });
const doal = (level = .16) => ({ instrument: 'talempong', level, pan: .5, pattern: [[.5, 1, .4], [1.5, 1, .4, .8], [2.5, 1, .4], [3.5, 1, .4, .8]] });
const taganing = (level = .36) => ({ instrument: 'taganing', level, pan: .2, pattern: [[0, 1, .5], [.5, 2, .5, .6], [.75, 2, .5, .5], [1, 3, .5, .9], [1.5, 2, .5, .6], [2, 1, .5], [2.5, 3, .5, .7], [3, 2, .5, .9], [3.5, 1, .5, .6]] });
const hesek = (level = .1) => ({ instrument: 'hesek', level, pan: .55, hits: [[0, 93], [1, 93, .5, .7], [1.5, 93, .5, .5], [2, 93, .5, .9], [3, 93, .5, .7], [3.5, 93, .5, .5]] });
const hasapi = (level = .34) => ({ instrument: 'hasapi', level, pan: .35, pattern: [[0, 0, 1], [.5, 2, .5, .8], [1, 1, .5], [1.5, 2, .5, .8], [2, 0, 1], [2.5, 3, .5, .8], [3, 1, .5], [3.5, 2, .5, .7]] });
const slow = (level = .42) => ({ instrument: 'hasapi', level, pan: .35, pattern: [[0, 0, 2.5], [1, 1, 2, .8], [2, 2, 1.8, .9], [3, 3, 1, .7]] });
const bass = (level = .48) => ({ instrument: 'bass', level, pattern: [[0, 0, 1.8], [2, 1, 1.6, .7]] });
const pad = (level = .12) => ({ instrument: 'strings', level, pan: -.3, pattern: [[0, 1, 4], [0, 2, 4]] });
const ripples = (level = .28) => ({ instrument: 'harp', level, pan: .4, pattern: [[0, 1, 2], [.5, 2, 2, .8], [1, 3, 2, .9], [1.5, 4, 2, .8], [2, 5, 2], [2.5, 4, 1.5, .8], [3, 3, 1, .8], [3.5, 2, .5, .7]] });
const gold = (level = .14) => ({ instrument: 'glockenspiel', level, pan: .6, every: 2, transpose: 24, pattern: [[2, 1, 1], [2.5, 2, 1, .8], [3, 3, 1, .6]] });
const storm = (level = .4) => ({ instrument: 'gandang', level, hits: [0, .5, 1, 1.5, 2, 2.5, 3, 3.5].map(beat => [beat, beat % 2 ? 45 : 40, .5, beat % 2 ? .55 : 1]) });
const heart = (level = .3) => ({ instrument: 'gandang', level, hits: [[0, 41], [2.5, 41, .5, .5]] });
const water = (level = .5) => ({ instrument: 'wave', level, pan: -.4, every: 2, hits: [[0, 60, 7.8]] });

const piece = score => Object.freeze({ beatsPerBar: 4, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  // Mist on the river, and something golden on the line.
  fishing: piece({ beat: .48, room: .13, sections: [
    play(GOLDEN, lead('hasapi', .8), pad(), bass(.4), water(.4)),
    play(GOLDEN, lead('sulim', .55), slow(), ripples(), bass(.4), gold(.1)),
    play(SAMOSIR, lead('garantung', .8), hasapi(), bass(), hesek(.07), doal(.12)),
    play(GOLDEN, lead('sulim', .52), second('strings', .24), ripples(), bass(.45), gold()),
  ] }),
  // The golden fish turns into a woman; a promise, and a wedding.
  promise: piece({ beat: .45, transpose: 2, sections: [
    play(GOLDEN, lead('musicBox', .7), pad(.14), ripples(), bass(.4), gold(.2)),
    play(GOLDEN, lead('sulim', .54), second('cello', .28), slow(), bass(.45), ogung(.24)),
    play(GONDANG, lead('sarune', .5), taganing(), ogung(), doal(), hesek()),
    play(GONDANG, lead('taganing', .75), second('sulim', .28), hasapi(), ogung(), doal(), hesek()),
  ] }),
  // Little Samosir runs, plays and eats.
  home: piece({ beat: .38, sections: [
    play(SAMOSIR, lead('garantung', .85), hasapi(), bass(), hesek()),
    play(SAMOSIR, lead('sulim', .54), second('garantung', .3), hasapi(), bass(), taganing(.26), hesek(.08)),
    play(GOLDEN, lead('hasapi', .8), second('sulim', .26), slow(.34), bass(), doal(.12)),
    play(SAMOSIR, lead('garantung', .8), lead('sulim', .28, { pan: .3 }), hasapi(), bass(), taganing(.3), ogung(.26), hesek()),
  ] }),
  // Rice in a banana leaf, and a long way to the fields.
  lunch: piece({ beat: .42, transpose: 2, sections: [
    play(GOLDEN, lead('sulim', .54), hasapi(), bass(), hesek(.07)),
    play(SAMOSIR, lead('hasapi', .8), second('garantung', .32), bass(), taganing(.24), hesek(.08)),
    play(GONDANG, lead('garantung', .8), second('sulim', .28), hasapi(), bass(), doal(), hesek()),
    play(SAMOSIR, lead('sulim', .52), second('strings', .22), hasapi(), bass(), taganing(.28), ogung(.24)),
  ] }),
  // Just one bite. And one more. And one more.
  nibble: piece({ beat: .4, sections: [
    play(SAMOSIR, lead('clarinet', .5), slow(), bass(.45), hesek(.07)),
    play(SAMOSIR, lead('pizzicato', 1), lead('garantung', .4, { pan: .3 }), slow(.36), bass(.45), hesek(.08)),
    play(GOLDEN, lead('garantung', .85), second('sulim', .28), hasapi(), bass(), doal(.12)),
    play(SAMOSIR, lead('bassoon', .55, { transpose: -12 }), second('garantung', .32), hasapi(.34), bass(.45), taganing(.24), hesek(.08)),
  ] }),
  // One grain of rice, and one word too many.
  brokenPromise: piece({ beat: .44, sections: [
    play(GOLDEN, lead('hasapi', .8), pad(), bass(.45), hesek(.06)),
    play(SORROW, lead('sarune', .46), taganing(.42), bass(.6), ogung(.4), heart(.35)),
    play(SORROW, lead('cello', .5, { transpose: -12 }), second('strings', .28), slow(), bass(.5), heart(.3)),
    play(SORROW, lead('sulim', .54), second('cello', .3), slow(.36), bass(.45), ogung(.26)),
  ] }),
  // She holds him tight and points to the hill.
  warning: piece({ beat: .48, room: .13, sections: [
    play(SORROW, lead('sulim', .56), pad(), slow(), bass(.42)),
    play(GOLDEN, lead('cello', .5), second('sulim', .28), ripples(.24), bass(.42), gold(.09)),
    play(SORROW, lead('strings', .38), second('sarune', .16), slow(.36), bass(.5), heart(.35), water()),
    play(FLOOD, lead('hasapi', .85), second('strings', .26), bass(.5), heart(.38), ogung(.3), water()),
  ] }),
  // Rain, a bamboo bridge, and the river rising.
  flood: piece({ beat: .34, sections: [
    play(FLOOD, lead('strings', .34), hasapi(.46), bass(.6), storm(), water(.9)),
    play(FLOOD, lead('hasapi', .9), second('cello', .32), bass(.6), taganing(.42), ogung(.36), water(.9)),
    play(SORROW, lead('sulim', .54), second('strings', .28), hasapi(.42), bass(.6), storm(.36), water(.9)),
    play(FLOOD, lead('garantung', .85), lead('strings', .22, { pan: .3 }), hasapi(.4), bass(.6), storm(), ogung(.36), water(.9)),
    play(GOLDEN, lead('horn', .42), second('strings', .28), hasapi(.42), bass(.6), taganing(.4), water(.8)),
  ] }),
  // A goodbye, a golden leap, and a new lake.
  lake: piece({ beat: .48, transpose: 2, room: .16, sections: [
    play(SORROW, lead('sulim', .56), pad(), slow(), bass(.42), water()),
    play(GOLDEN, lead('cello', .52), second('strings', .24), ripples(), bass(.45), gold(.1), water()),
    play(GOLDEN, lead('strings', .38), lead('sulim', .32, { pan: .3 }), ripples(), bass(.5), ogung(.3), gold(), water()),
    play(GOLDEN, lead('musicBox', .7), second('cello', .28), slow(.36), bass(.42), gold(.1), water(.4)),
  ] }),
  // Morning on the island: a splash, and a smile.
  island: piece({ beat: .42, transpose: 2, sections: [
    play(GOLDEN, lead('sulim', .54), ripples(), bass(.45), gold(), water(.4)),
    play(SAMOSIR, lead('garantung', .8), second('sulim', .26), hasapi(), bass(), hesek(), doal()),
    play(GONDANG, lead('sarune', .44), second('strings', .22), taganing(), ogung(), doal(), hesek()),
    play(GOLDEN, lead('sulim', .48), lead('hasapi', .5, { pan: .3 }), second('strings', .24), ripples(), bass(), taganing(.26), ogung(.28), hesek(.08), gold()),
  ] }),
});
