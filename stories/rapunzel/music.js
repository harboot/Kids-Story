import { lead, second, play } from '../../core/score-parts.js';

// The background music of "Rapunzel" (core/score.js), old and courtly, one piece per
// scene. It all grows from Rapunzel's song: she hums it herself (the voice) wherever she
// sings, it turns to minor when she is gone (LOST), and it brings the prince back. The
// prince has the horn and a riding tune, Dame Gothel the cello. Tunes list one bar per
// line as [beat, pitch, beats].
const C = [48, 55, 64], F = [41, 48, 57], G = [43, 50, 59], G7 = [43, 53, 59], Am = [45, 52, 60], Dm = [50, 57, 65], Em = [40, 47, 55], E7 = [40, 50, 56];

// The song begins with the notes of her `sing` sound.
const SONG_OPENING = [
  [[0, 72, 1], [1, 76, 1], [2, 79, 1]],
  [[0, 76, 1.5], [1.5, 74, .5], [2, 72, 1]],
  [[0, 77, 1], [1, 81, 1], [2, 79, 1]],
  [[0, 74, 2.7]],
  [[0, 72, 1], [1, 76, 1], [2, 79, 1]],
  [[0, 84, 2], [2, 83, 1]],
];
const SONG_LOW = [[[0, 64, 3]], [[0, 69, 3]], [[0, 69, 3]], [[0, 71, 2], [2, 67, 1]], [[0, 67, 3]], [[0, 76, 3]]];
const SONG_ASK = {
  chords: [C, Am, F, G, C, Am, Dm, G7],
  tunes: {
    song: [...SONG_OPENING, [[0, 81, 1.5], [1.5, 79, .5], [2, 77, 1]], [[0, 74, 2.7]]],
    second: [...SONG_LOW, [[0, 69, 3]], [[0, 65, 3]]],
  },
};
const SONG_ANSWER = {
  chords: [C, Am, F, G, C, Am, G7, C],
  tunes: {
    song: [...SONG_OPENING, [[0, 79, 1.5], [1.5, 77, .5], [2, 74, 1]], [[0, 72, 2.7]]],
    second: [...SONG_LOW, [[0, 65, 3]], [[0, 64, 2.7]]],
  },
};
// From the high window she looks out over the woods.
const WINDOW = {
  chords: [F, G, Em, Am, Dm, G7, C, G7],
  tunes: {
    song: [
      [[0, 81, 2], [2, 84, 1]], [[0, 83, 1.5], [1.5, 81, .5], [2, 79, 1]], [[0, 79, 2], [2, 83, 1]], [[0, 81, 2.7]],
      [[0, 77, 1], [1, 81, 1], [2, 86, 1]], [[0, 83, 1], [1, 79, 1], [2, 77, 1]], [[0, 76, 1], [1, 79, 1], [2, 84, 1]], [[0, 83, 2.7]],
    ],
    second: [[[0, 72, 3]], [[0, 74, 2], [2, 71, 1]], [[0, 71, 3]], [[0, 72, 3]], [[0, 69, 3]], [[0, 71, 2], [2, 65, 1]], [[0, 67, 3]], [[0, 74, 2], [2, 71, 1]]],
  },
};
const LOST = {
  chords: [Am, F, Dm, E7, Am, Dm, E7, Am],
  tunes: {
    song: [
      [[0, 69, 1], [1, 72, 1], [2, 76, 1]], [[0, 77, 1.5], [1.5, 76, .5], [2, 72, 1]], [[0, 74, 1], [1, 77, 1], [2, 81, 1]], [[0, 80, 2.7]],
      [[0, 81, 1], [1, 76, 1], [2, 72, 1]], [[0, 74, 2], [2, 77, 1]], [[0, 76, 1], [1, 74, 1], [2, 71, 1]], [[0, 69, 2.7]],
    ],
    second: [[[0, 64, 3]], [[0, 69, 3]], [[0, 69, 3]], [[0, 71, 2], [2, 68, 1]], [[0, 64, 3]], [[0, 65, 3]], [[0, 68, 3]], [[0, 64, 3]]],
  },
};
// Dame Gothel, prim and sly.
const GOTHEL = {
  chords: [Am, E7, E7, Am, Dm, Am, E7, Am],
  tunes: {
    song: [
      [[0, 57, 1], [1, 60, 1], [2, 64, .8]], [[0, 65, 1], [1, 64, 1], [2, 59, .8]], [[0, 56, 1], [1, 59, 1], [2, 62, .8]], [[0, 64, 1], [1, 60, 1], [2, 57, .8]],
      [[0, 62, 1], [1, 65, 1], [2, 69, .8]], [[0, 68, 1], [1, 69, 1], [2, 64, .8]],
      [[0, 62, .5], [.5, 64, .5], [1, 62, .5], [1.5, 59, .5], [2, 56, 1]], [[0, 57, 2.4]],
    ],
    second: [[[0, 72, 3]], [[0, 71, 3]], [[0, 68, 3]], [[0, 69, 3]], [[0, 69, 3]], [[0, 72, 3]], [[0, 68, 3]], [[0, 69, 3]]],
  },
};
// The prince's horse canters along.
const RIDE = {
  chords: [C, C, F, C, Am, F, G7, C],
  tunes: {
    song: [
      [[0, 67, 1], [1, 72, .5], [1.5, 72, .5], [2, 76, 1]], [[0, 79, 2], [2, 76, 1]], [[0, 77, 1], [1, 81, .5], [1.5, 81, .5], [2, 77, 1]], [[0, 79, 2.7]],
      [[0, 76, 1], [1, 72, .5], [1.5, 76, .5], [2, 81, 1]], [[0, 77, 2], [2, 81, 1]], [[0, 79, 1], [1, 77, .5], [1.5, 74, .5], [2, 71, 1]], [[0, 72, 2.7]],
    ],
    second: [[[0, 64, 3]], [[0, 67, 3]], [[0, 69, 3]], [[0, 67, 3]], [[0, 72, 3]], [[0, 69, 3]], [[0, 65, 3]], [[0, 64, 3]]],
  },
};

// What the others play under the tunes. Voice 0 is the chord's lowest pitch.
const bass = (level = .5) => ({ instrument: 'bass', level, pattern: [[0, 0, 1.8]] });
const lute = (level = .3) => ({ instrument: 'guitar', level, pan: .35, pattern: [[0, 0, 1.5], [.5, 1, 1, .8], [1, 2, 1], [1.5, 3, 1, .8], [2, 2, .8, .9], [2.5, 1, .5, .7]] });
const strum = (level = .28) => ({ instrument: 'guitar', level, pan: .35, pattern: [1, 2].flatMap(beat => [[beat, 1, .5], [beat + .04, 2, .5], [beat + .08, 3, .5]]) });
const harp = (level = .32) => ({ instrument: 'harp', level, pan: .35, pattern: [[0, 0, 2], [.5, 1, 1.5, .8], [1, 2, 1.5, .9], [1.5, 3, 1.5], [2, 4, 1], [2.5, 3, .5, .7]] });
const chords = (level = .32) => ({ instrument: 'harp', level, pan: .35, pattern: [[0, 1, 3], [.12, 2, 3], [.24, 3, 3], [.36, 4, 3]] });
const plucks = (level = .36) => ({ instrument: 'harp', level, pan: .35, pattern: [[0, 0, .6], [1, 2, .5, .8], [2, 3, .5, .7]] });
const pad = (level = .13) => ({ instrument: 'strings', level, pan: -.3, pattern: [[0, 1, 3], [0, 2, 3]] });
const hooves = (level = .22) => ({ instrument: 'woodblock', level, pan: .5, hits: [[0, 74], [.66, 79, .3, .5], [1, 74, .5, .8], [2, 74], [2.66, 79, .3, .5]] });
const drum = (level = .22) => ({ instrument: 'drum', level, hits: [[0, 43], [2, 50, .5, .5]] });
const tambourine = (level = .1) => ({ instrument: 'tambourine', level, pan: .5, hits: [[1, 60, .5, .8], [2, 60], [2.5, 60, .5, .5]] });
const stars = (level = .14) => ({ instrument: 'glockenspiel', level, pan: .6, every: 2, transpose: 24, pattern: [[1.5, 1, 1], [2, 2, 1, .8], [2.5, 3, 1, .6]] });
const wind = (level = .6) => ({ instrument: 'wave', level, pan: -.4, every: 4, hits: [[0, 60, 11]] });
const loom = (level = .16) => ({ instrument: 'woodblock', level, pan: .55, hits: [[0, 82], [1.5, 79, .5, .7]] });

const piece = score => Object.freeze({ beatsPerBar: 3, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  // Over the wall on tiptoe; the witch is waiting, and a baby sleeps.
  garden: piece({ beat: .48, sections: [
    play(GOTHEL, lead('clarinet', .5, { transpose: 12 }), lute(), bass(.45), loom(.1)),
    play(GOTHEL, lead('cello', .65), second('oboe', .22), plucks(), bass(), drum()),
    play(SONG_ASK, lead('flute', .55), pad(), lute(), bass(.45)),
    play(SONG_ANSWER, lead('musicBox', .75, { transpose: 12 }), second('strings', .25), chords(), bass(.4), stars(.1)),
  ] }),
  // A tall tower in the morning fog, and one small voice.
  tower: piece({ beat: .52, transpose: 2, room: .15, sections: [
    play(WINDOW, lead('flute', .55), pad(), harp(.32), bass(.45), wind(.5)),
    play(SONG_ASK, lead('voice', .6), chords(), bass(.4), stars(.1)),
    play(GOTHEL, lead('cello', .65), plucks(), bass(.45), second('clarinet', .22)),
    play(SONG_ANSWER, lead('oboe', .55), second('strings', .28), harp(.3), bass(.45), wind(.5)),
  ] }),
  // Hooves in the forest, and then the song.
  song: piece({ beat: .44, room: .13, sections: [
    play(RIDE, lead('horn', .6), strum(), bass(), hooves()),
    play(SONG_ASK, lead('voice', .6), pad(), harp(.3), bass(.4)),
    play(RIDE, lead('fiddle', .58), second('horn', .3), lute(), bass(), hooves(.18)),
    play(WINDOW, lead('voice', .55), second('flute', .28), harp(.3), bass(.45), stars(.12)),
    play(SONG_ANSWER, lead('voice', .5), lead('horn', .3, { pan: .35, transpose: -12 }), pad(), harp(.3), bass(.45)),
  ] }),
  // Up the golden hair at dusk, hand over hand.
  climb: piece({ beat: .44, transpose: 2, sections: [
    play(RIDE, lead('horn', .55), lute(), bass(), drum()),
    play(WINDOW, lead('fiddle', .58), second('horn', .28), harp(), bass(), stars(.1)),
    play(RIDE, lead('clarinet', .5), second('strings', .25), plucks(), bass(), hooves(.1)),
    play(SONG_ANSWER, lead('flute', .5), second('cello', .3), harp(), bass(), drum(.18), stars()),
  ] }),
  // Candlelight and silk thread: her voice and his horn become friends.
  friend: piece({ beat: .5, sections: [
    play(SONG_ASK, lead('musicBox', .75), lute(), bass(.4), loom()),
    play(SONG_ANSWER, lead('voice', .5), second('horn', .3), lute(.32), bass(.45), loom()),
    play(WINDOW, lead('oboe', .5), second('strings', .28), harp(.3), bass(.45), stars(.1)),
    play(RIDE, lead('flute', .5), second('cello', .32), lute(), bass(.45), loom()),
  ] }),
  // Dame Gothel finds out. Snip.
  snip: piece({ beat: .46, sections: [
    play(SONG_ASK, lead('voice', .5), lute(), bass(.4), loom(.1)),
    play(GOTHEL, lead('cello', .7), second('strings', .25), plucks(), bass(.6), drum(.3)),
    play(GOTHEL, lead('bassoon', .6), lead('clarinet', .3, { transpose: 12, pan: .35 }), plucks(), bass(.6), drum(.3), loom(.22)),
    play(LOST, lead('oboe', .55), second('cello', .32), harp(.32), bass(.45), wind(.5)),
  ] }),
  // Alone but brave: every evening she sings.
  away: piece({ beat: .54, room: .15, sections: [
    play(LOST, lead('guitar', .8), pad(.12), bass(.4), wind(.5)),
    play(SONG_ASK, lead('voice', .6), chords(), bass(.4), wind(.4)),
    play(WINDOW, lead('cello', .5, { transpose: -12 }), second('flute', .28), harp(.3), bass(.4), stars(.09)),
    play(SONG_ANSWER, lead('voice', .55), second('strings', .28), lute(.34), bass(.45), stars(.1)),
  ] }),
  // A windy night: the witch at the window, a fall, a long lonely way.
  fall: piece({ beat: .46, room: .14, sections: [
    play(RIDE, lead('horn', .5), lute(), bass(), hooves(.16), wind(.7)),
    play(GOTHEL, lead('cello', .7), lead('strings', .25, { transpose: 12, pan: .35 }), plucks(), bass(.6), drum(.35), wind(.8)),
    play(LOST, lead('fiddle', .58), second('strings', .28), harp(.3), bass(.55), wind(.8)),
    play(LOST, lead('horn', .5), second('cello', .32), lute(.32), bass(.45), wind(.6)),
  ] }),
  // He hears it, far off, and follows; two happy tears, and they ride away.
  found: piece({ beat: .47, transpose: 2, room: .13, sections: [
    play(LOST, lead('horn', .5), pad(), chords(), bass(.4)),
    play(SONG_ASK, lead('voice', .6), harp(.3), bass(.4), stars(.1)),
    play(WINDOW, lead('strings', .42), second('voice', .32), harp(), bass(), stars(.15)),
    play(SONG_ANSWER, lead('voice', .5), lead('horn', .35, { transpose: -12, pan: .35 }), second('flute', .25), harp(), bass(), stars()),
    play(RIDE, lead('horn', .5), second('fiddle', .28), strum(), bass(), hooves(), tambourine(.08)),
  ] }),
  // Lanterns in the garden, and everyone sings along.
  home: piece({ beat: .42, transpose: 2, sections: [
    play(SONG_ASK, lead('oboe', .55), second('cello', .3), lute(), bass()),
    play(RIDE, lead('fiddle', .58), second('clarinet', .28), strum(), bass(), drum(), tambourine()),
    play(WINDOW, lead('flute', .52), second('strings', .28), harp(), bass(), stars(.18)),
    play(SONG_ANSWER, lead('voice', .5), lead('horn', .3, { transpose: -12, pan: .35 }), second('strings', .28), harp(), bass(), stars()),
    play(SONG_ANSWER, lead('fiddle', .42), lead('voice', .35, { pan: .2 }), second('horn', .28), strum(), bass(), drum(), tambourine(), stars()),
  ] }),
});
