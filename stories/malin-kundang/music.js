import { lead, second, play, run } from '../../core/score-parts.js';

// The background music of "Malin Kundang" (core/score.js), one piece per scene. The tale
// comes from West Sumatra, so a Minangkabau band plays: talempong (small bossed gongs,
// two players filling each other's gaps), saluang (a breathy bamboo flute), rabab (a
// bowed lute), gandang drums and a gong, with a guitar for the gambus. The tunes are new:
// Mother's song (IBU), going away to seek a fortune (MERANTAU), a feast (TALEMPONG), a
// lament (RATOK) and the storm (STORM). Tunes list one bar per line as
// [beat, pitch, beats].
const F = [41, 48, 57], C = [48, 55, 64], Bb = [46, 53, 62], Dm = [38, 57, 65], Gm = [43, 50, 58], Am = [45, 52, 60], A = [45, 52, 61];

const IBU = {
  chords: [Dm, C, Bb, Am, Dm, Gm, C, Dm],
  tunes: {
    song: [
      [[0, 69, 1.5], [1.5, 67, .5], [2, 65, 2]], [[0, 67, 1.5], [1.5, 65, .5], [2, 64, 2]],
      [[0, 65, 1], [1, 67, 1], [2, 74, 2]], [[0, 72, 1], [1, 69, .5], [1.5, 67, .5], [2, 69, 2]],
      [[0, 69, 1], [1, 72, 1], [2, 74, 2]], [[0, 74, 1], [1, 72, .5], [1.5, 69, .5], [2, 67, 2]],
      [[0, 67, .5], [.5, 69, .5], [1, 67, 1], [2, 64, 1], [3, 60, 1]], [[0, 62, 3.5]],
    ],
    second: [[[0, 62, 4]], [[0, 60, 4]], [[0, 58, 4]], [[0, 60, 4]], [[0, 65, 4]], [[0, 62, 4]], [[0, 60, 4]], [[0, 57, 4]]],
  },
};
const MERANTAU = {
  chords: [F, C, Bb, F, Dm, Bb, C, F],
  tunes: {
    song: [
      [[0, 72, 1], [1, 72, .5], [1.5, 74, .5], [2, 77, 1], [3, 74, 1]], [[0, 72, 1.5], [1.5, 69, .5], [2, 67, 2]],
      [[0, 74, 1], [1, 74, .5], [1.5, 77, .5], [2, 79, 1], [3, 77, 1]], [[0, 81, 3]],
      [[0, 81, 1], [1, 79, .5], [1.5, 77, .5], [2, 74, 1], [3, 77, 1]], [[0, 79, 1.5], [1.5, 77, .5], [2, 74, 2]],
      [[0, 72, .5], [.5, 74, .5], [1, 79, 1], [2, 76, 1], [3, 72, 1]], [[0, 77, 3]],
    ],
    second: [[[0, 69, 4]], [[0, 64, 4]], [[0, 70, 4]], [[0, 72, 4]], [[0, 69, 4]], [[0, 70, 4]], [[0, 67, 4]], [[0, 69, 3]]],
  },
};
const TALEMPONG = {
  chords: [F, F, C, F, Bb, F, C, F],
  tunes: {
    song: [
      [[0, 72, .5], [.5, 69, .5], [1, 72, .5], [1.5, 70, .5], [2, 69, .5], [2.5, 67, .5], [3, 69, 1]],
      [[0, 65, .5], [.5, 69, .5], [1, 67, .5], [1.5, 70, .5], [2, 69, 1], [3, 72, 1]],
      [[0, 72, .5], [.5, 70, .5], [1, 67, .5], [1.5, 70, .5], [2, 67, .5], [2.5, 65, .5], [3, 67, 1]],
      [[0, 69, .5], [.5, 70, .5], [1, 72, 1], [2, 65, 1.5]],
      [[0, 74, .5], [.5, 70, .5], [1, 74, .5], [1.5, 72, .5], [2, 70, .5], [2.5, 69, .5], [3, 70, 1]],
      [[0, 72, .5], [.5, 69, .5], [1, 72, .5], [1.5, 70, .5], [2, 69, 1], [3, 65, 1]],
      [[0, 67, .5], [.5, 70, .5], [1, 69, .5], [1.5, 67, .5], [2, 64, 1], [3, 67, 1]],
      [[0, 65, 1], [1, 69, .5], [1.5, 67, .5], [2, 65, 1.5]],
    ],
    second: [[[0, 60, 4]], [[0, 60, 4]], [[0, 64, 4]], [[0, 60, 4]], [[0, 65, 4]], [[0, 60, 4]], [[0, 60, 4]], [[0, 57, 3]]],
  },
};
const RATOK = {
  chords: [Dm, Dm, Gm, Dm, Bb, Gm, A, Dm],
  tunes: {
    song: [
      [[0, 74, 3], [3, 72, .5], [3.5, 74, .5]], [[0, 69, 3.5]],
      [[0, 70, 2], [2, 69, .5], [2.5, 67, 1.5]], [[0, 69, 1], [1, 67, .5], [1.5, 65, 2]],
      [[0, 65, 2], [2, 67, .5], [2.5, 70, 1.5]], [[0, 74, 1.5], [1.5, 72, .5], [2, 70, 1], [3, 67, 1]],
      [[0, 69, 2], [2, 67, .5], [2.5, 64, 1.5]], [[0, 62, 3.5]],
    ],
    second: [[[0, 65, 4]], [[0, 65, 4]], [[0, 62, 4]], [[0, 62, 4]], [[0, 62, 4]], [[0, 62, 4]], [[0, 61, 4]], [[0, 57, 4]]],
  },
};
const STORM = {
  chords: [Dm, Dm, Bb, A, Dm, Gm, A, Dm],
  tunes: {
    song: [
      run(62, 65, 69, 65, 62, 65, 69), run(74, 72, 69, 72, 74, 72, 69), run(65, 70, 74, 70, 65, 70, 74), run(73, 69, 64, 69, 73, 69, 64),
      run(74, 77, 81, 77, 74, 77, 81), run(79, 74, 70, 74, 79, 74, 70), run(76, 73, 69, 73, 76, 73, 69), [[0, 74, 1], [1, 69, 1], [2, 62, 1.5]],
    ],
    second: [[[0, 57, 4]], [[0, 57, 4]], [[0, 58, 4]], [[0, 61, 4]], [[0, 65, 4]], [[0, 62, 4]], [[0, 61, 4]], [[0, 57, 4]]],
  },
};

// What the others play under the tunes. Voice 0 is the chord's lowest pitch.
const gongs = (level = .3) => [ // two talempong players: one rests where the other plays
  { instrument: 'talempong', level, pan: -.45, transpose: 12, pattern: [[0, 1, .5], [1, 2, .5, .9], [1.5, 1, .5, .7], [3, 2, .5, .9]] },
  { instrument: 'talempong', level, pan: .45, transpose: 12, pattern: [[.5, 3, .5, .7], [2, 2, .5], [2.5, 3, .5, .7], [3.5, 1, .5, .7]] },
];
const gong = (level = .5) => ({ instrument: 'gong', level, every: 2, pattern: [[0, 0, 6]] });
const bass = (level = .5) => ({ instrument: 'bass', level, pattern: [[0, 0, 1.8], [2.5, 0, 1.2, .7]] });
const gambus = (level = .34) => ({ instrument: 'guitar', level, pan: .35, pattern: [[0, 0, 1], [.5, 2, 1, .8], [1, 1, 1], [1.5, 3, 1, .8], [2.5, 2, 1, .9], [3, 1, 1], [3.5, 3, .5, .8]] });
const slow = (level = .36) => ({ instrument: 'guitar', level, pan: .35, pattern: [[0, 0, 3], [1, 1, 2.5, .8], [2, 2, 2, .9], [3, 3, 1, .7]] });
const pad = (level = .12) => ({ instrument: 'strings', level, pan: -.3, pattern: [[0, 1, 4], [0, 2, 4]] });
const gandang = (level = .3) => ({ instrument: 'gandang', level, pan: .1, hits: [[0, 43], [.75, 62, .5, .4], [1.5, 62, .5, .6], [2, 43, .5, .8], [2.5, 43, .5, .5], [3, 62, .5, .8], [3.5, 62, .5, .4]] });
const heart = (level = .3) => ({ instrument: 'gandang', level, hits: [[0, 41], [2.5, 41, .5, .5]] });
const thunder = (level = .4) => ({ instrument: 'gandang', level, hits: [0, .5, 1, 1.5, 2, 2.5, 3, 3.5].map(beat => [beat, beat % 2 ? 45 : 40, .5, beat % 2 ? .55 : 1]) });
const tambourine = (level = .1) => ({ instrument: 'tambourine', level, pan: .5, hits: [[1, 60, .5, .8], [2.5, 60, .5, .5], [3, 60]] });
const ropes = (level = .2) => ({ instrument: 'woodblock', level, pan: .55, hits: [[0, 74], [2, 74, .5, .8], [2.5, 79, .5, .5]] });
const sea = (level = .5) => ({ instrument: 'wave', level, pan: -.4, every: 2, hits: [[0, 60, 7.8]] });

const piece = score => Object.freeze({ beatsPerBar: 4, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  // Early morning at the stilt house: a kiss on her hand and a promise.
  promise: piece({ beat: .47, sections: [
    play(IBU, lead('saluang', .6), slow(), bass(.4)),
    play(MERANTAU, lead('talempong', .7), second('saluang', .28), gambus(), bass(.45), gong(.35)),
    play(IBU, lead('rabab', .5), second('strings', .22), gambus(.3), bass(.45), heart(.2)),
    play(IBU, lead('saluang', .55), second('rabab', .26), ...gongs(.27), slow(.32), bass(.45), gong(.35)),
  ] }),
  // The little boat gets smaller and smaller.
  farewell: piece({ beat: .46, sections: [
    play(MERANTAU, lead('saluang', .58), gambus(), bass(), sea()),
    play(IBU, lead('rabab', .5), pad(), slow(), bass(.45), sea()),
    play(MERANTAU, lead('strings', .4), second('saluang', .28), gambus(), bass(), gandang(.2), sea()),
    play(RATOK, lead('saluang', .58), pad(), slow(), bass(.4), sea(), gong(.35)),
  ] }),
  // Heave the sails, scrub the deck, one more coin.
  work: piece({ beat: .37, transpose: 2, sections: [
    play(MERANTAU, lead('rabab', .5), gambus(), bass(), gandang(), ropes()),
    play(TALEMPONG, lead('talempong', .75), second('strings', .2), gambus(.28), bass(), gandang(.26), ropes(.14)),
    play(MERANTAU, lead('saluang', .58), second('rabab', .24), ...gongs(.3), bass(), gandang(), sea(.4)),
    play(TALEMPONG, lead('talempong', .7), lead('saluang', .32, { transpose: 12, pan: .3 }), gambus(.28), bass(), gandang(), ropes()),
  ] }),
  // A rich trader in a busy harbour town, and a wedding.
  rantau: piece({ beat: .38, sections: [
    play(TALEMPONG, lead('talempong', .75), ...gongs(.27), bass(), gandang(), gong(.4)),
    play(MERANTAU, lead('accordion', .42), second('rabab', .24), gambus(), bass(), gandang(.24), tambourine()),
    play(TALEMPONG, lead('talempong', .7), second('accordion', .2), gambus(.28), bass(), gandang(), tambourine(), gong(.4)),
    play(MERANTAU, lead('saluang', .55), lead('talempong', .4, { pan: .3 }), ...gongs(.24), bass(), gandang(), tambourine(), gong(.4)),
  ] }),
  // Every evening by the sea.
  waiting: piece({ beat: .5, room: .15, sections: [
    play(RATOK, lead('saluang', .6), slow(), bass(.38), sea()),
    play(IBU, lead('rabab', .48), pad(), slow(.32), bass(.38), sea()),
    play(IBU, lead('saluang', .55), second('strings', .24), gambus(.28), bass(.4), sea(), heart(.18)),
  ] }),
  // A great ship in the bay; the news runs through the village.
  return: piece({ beat: .4, transpose: 2, sections: [
    play(MERANTAU, lead('strings', .42), second('saluang', .26), ...gongs(.33), bass(), gandang(), gong(.45), sea(.4)),
    play(TALEMPONG, lead('talempong', .75), gambus(.3), bass(), gandang(), tambourine(), gong(.4)),
    play(MERANTAU, lead('saluang', .56), second('rabab', .24), gambus(), bass(), gandang(.24), sea(.4)),
    play(TALEMPONG, lead('talempong', .7), second('strings', .22), ...gongs(.27), bass(), gandang(), tambourine(), gong(.4)),
  ] }),
  // Her happiest day: she cooks, she wraps, she hurries.
  gift: piece({ beat: .4, sections: [
    play(TALEMPONG, lead('talempong', .72), gambus(.3), bass(.45), ropes(.12)),
    play(IBU, lead('saluang', .56), ...gongs(.3), gambus(.28), bass(), gandang(.22)),
    play(MERANTAU, lead('rabab', .48), second('talempong', .35), gambus(), bass(), gandang(.24), tambourine(.08)),
    play(TALEMPONG, lead('saluang', .5, { transpose: 12 }), lead('talempong', .5, { pan: .3 }), gambus(.28), bass(), gandang(), tambourine(), gong(.35)),
  ] }),
  // "I do not know her." Her song breaks off into a lament.
  denial: piece({ beat: .48, room: .13, sections: [
    play(IBU, lead('saluang', .56), slow(), bass(.4), sea(.4)),
    play(RATOK, lead('rabab', .52), pad(.14), bass(.45), heart(.32), gong(.4)),
    play(IBU, lead('strings', .38), second('rabab', .26), slow(.32), bass(.4), heart(.26), sea(.4)),
    play(RATOK, lead('saluang', .58), second('strings', .24), slow(.32), bass(.4), gong(.35)),
  ] }),
  // She prays by the sea; clouds, then the storm.
  tears: piece({ beat: .4, room: .14, sections: [
    play(RATOK, lead('saluang', .6), pad(), slow(.32), bass(.45), sea(.7)),
    play(STORM, lead('strings', .34), gambus(.32), bass(.6), thunder(.34), sea(.9), gong(.45)),
    play(RATOK, lead('rabab', .52), second('saluang', .28), gambus(.3), bass(.55), thunder(.28), sea(.9)),
    play(STORM, lead('rabab', .46), second('strings', .28), ...gongs(.33), bass(.6), thunder(.38), sea(.9), gong(.5)),
  ] }),
  // The storm lets go. He says sorry, and becomes stone.
  stone: piece({ beat: .46, room: .16, sections: [
    play(STORM, lead('rabab', .42), pad(.14), gambus(.28), bass(.5), heart(.35), sea(.8)),
    play(RATOK, lead('saluang', .6), pad(), slow(), bass(.4), gong(.45), sea()),
    play(IBU, lead('rabab', .48), second('saluang', .28), slow(), bass(.4), sea()),
    play(IBU, lead('talempong', .6), second('strings', .24), slow(.3), bass(.38), gong(.5), sea()),
  ] }),
});
