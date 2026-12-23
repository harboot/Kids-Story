import { lead, second, play } from '../../core/score-parts.js';

// The background music of "Pinocchio" (core/score.js): an Italian village band with one
// piece per scene, all in 6/8. Three tunes tell the story: Geppetto's wish (WISH),
// Pinocchio's skipping (SKIP) and the puppets' tarantella (TARANTELLA); the whale has a
// slow, low one (SEA). Tunes list one bar per line as [beat, pitch, beats], six to a bar.
const D = [50, 57, 66], G = [43, 50, 59], A = [45, 52, 61], A7 = [45, 55, 61], Bm = [47, 54, 62], Em = [40, 47, 55];
const Dm = [50, 57, 65], Gm = [43, 50, 58], Bb = [46, 53, 62];

const WISH_OPENING = [
  [[0, 69, 2], [2, 71, 1], [3, 74, 3]],
  [[0, 79, 2], [2, 78, 1], [3, 74, 3]],
  [[0, 78, 2], [2, 76, 1], [3, 74, 2], [5, 69, 1]],
  [[0, 76, 5]],
  [[0, 74, 2], [2, 76, 1], [3, 78, 3]],
  [[0, 79, 2], [2, 81, 1], [3, 83, 3]],
];
const WISH_LOW = [[[0, 66, 6]], [[0, 71, 6]], [[0, 69, 3], [3, 66, 3]], [[0, 73, 3], [3, 69, 3]], [[0, 66, 6]], [[0, 74, 6]]];
// The wish without an answer yet …
const WISH = {
  chords: [D, G, D, A, Bm, G, Em, A7],
  tunes: {
    song: [...WISH_OPENING, [[0, 79, 2], [2, 78, 1], [3, 76, 3]], [[0, 76, 2], [2, 74, 1], [3, 73, 3]]],
    second: [...WISH_LOW, [[0, 71, 6]], [[0, 67, 6]]],
  },
};
// … and the wish come true.
const WISH_TRUE = {
  chords: [D, G, D, A, Bm, G, A7, D],
  tunes: {
    song: [...WISH_OPENING, [[0, 81, 2], [2, 79, 1], [3, 76, 2], [5, 73, 1]], [[0, 74, 5]]],
    second: [...WISH_LOW, [[0, 67, 6]], [[0, 66, 5]]],
  },
};
const SKIP = {
  chords: [D, D, G, A, D, Bm, A7, D],
  tunes: {
    song: [
      [[0, 74, 2], [2, 78, 1], [3, 81, 2], [5, 78, 1]], [[0, 79, 1], [1, 78, 1], [2, 76, 1], [3, 74, 3]],
      [[0, 79, 2], [2, 83, 1], [3, 86, 2], [5, 83, 1]], [[0, 81, 1], [1, 79, 1], [2, 78, 1], [3, 76, 3]],
      [[0, 74, 2], [2, 78, 1], [3, 81, 2], [5, 78, 1]], [[0, 83, 2], [2, 81, 1], [3, 78, 3]],
      [[0, 79, 1], [1, 78, 1], [2, 76, 1], [3, 73, 1], [4, 76, 1], [5, 79, 1]], [[0, 78, 2], [2, 76, 1], [3, 74, 2]],
    ],
    second: [[[0, 69, 6]], [[0, 66, 6]], [[0, 71, 6]], [[0, 73, 3], [3, 69, 3]], [[0, 69, 6]], [[0, 74, 6]], [[0, 67, 6]], [[0, 66, 5]]],
  },
};
const TARANTELLA = {
  chords: [Dm, A7, A7, Dm, Dm, Gm, A7, Dm],
  tunes: {
    song: [
      [[0, 74, 1], [1, 76, 1], [2, 77, 1], [3, 81, 1], [4, 77, 1], [5, 74, 1]], [[0, 73, 1], [1, 76, 1], [2, 79, 1], [3, 76, 2], [5, 73, 1]],
      [[0, 76, 1], [1, 77, 1], [2, 79, 1], [3, 82, 1], [4, 79, 1], [5, 76, 1]], [[0, 77, 1], [1, 76, 1], [2, 74, 1], [3, 69, 3]],
      [[0, 81, 1], [1, 80, 1], [2, 81, 1], [3, 86, 2], [5, 81, 1]], [[0, 82, 1], [1, 81, 1], [2, 79, 1], [3, 74, 2], [5, 79, 1]],
      [[0, 81, 1], [1, 79, 1], [2, 76, 1], [3, 73, 1], [4, 76, 1], [5, 73, 1]], [[0, 74, 3], [3, 74, 2]],
    ],
    second: [[[0, 69, 6]], [[0, 67, 6]], [[0, 67, 6]], [[0, 65, 6]], [[0, 77, 6]], [[0, 70, 6]], [[0, 67, 6]], [[0, 65, 5]]],
  },
};
const SEA = {
  chords: [Dm, Bb, Gm, A, Dm, Bb, A7, Dm],
  tunes: {
    song: [
      [[0, 62, 3], [3, 65, 3]], [[0, 65, 2], [2, 67, 1], [3, 70, 3]], [[0, 67, 3], [3, 70, 3]], [[0, 69, 5]],
      [[0, 69, 2], [2, 70, 1], [3, 74, 3]], [[0, 74, 3], [3, 70, 3]], [[0, 67, 2], [2, 64, 1], [3, 61, 3]], [[0, 62, 5]],
    ],
    second: [[[0, 69, 6]], [[0, 74, 6]], [[0, 74, 6]], [[0, 73, 6]], [[0, 77, 6]], [[0, 77, 6]], [[0, 73, 6]], [[0, 69, 5]]],
  },
};

// What the band plays under the tunes. Voice 0 is the chord's lowest pitch.
const bass = (level = .6) => ({ instrument: 'bass', level, pattern: [[0, 0, 2.4], [3, 1, 2, .8]] });
const strum = (level = .3) => ({ instrument: 'guitar', level, pan: .35, pattern: [2, 5].flatMap(beat => [[beat, 1, .8], [beat + .06, 2, .8], [beat + .12, 3, .8]]) });
const picking = (level = .38) => ({ instrument: 'guitar', level, pan: .35, pattern: [[0, 0, 3], [1, 1, 2, .8], [2, 2, 2, .8], [3, 3, 2], [4, 2, 2, .8], [5, 1, 1, .8]] });
const harp = (level = .36) => ({ instrument: 'harp', level, pan: .35, pattern: [[0, 0, 2], [1, 1, 2, .8], [2, 2, 2, .9], [3, 3, 2], [4, 4, 2, .9], [5, 2, 1, .7]] });
const squeeze = (level = .2) => ({ instrument: 'accordion', level, pan: .3, pattern: [2, 5].flatMap(beat => [[beat, 1, .6], [beat, 2, .6]]) });
const pad = (level = .12) => ({ instrument: 'strings', level, pan: -.3, pattern: [[0, 1, 6], [0, 2, 6]] });
const tambourine = (level = .12) => ({ instrument: 'tambourine', level, pan: .5, hits: [[0, 60, .5, .6], [2, 60, .5, .5], [3, 60], [5, 60, .5, .5]] });
const drum = (level = .28) => ({ instrument: 'drum', level, hits: [[0, 43], [3, 47, .5, .7], [5, 50, .5, .4]] });
// Geppetto's small hammer, and the wooden feet of a puppet.
const taps = (level = .25) => ({ instrument: 'woodblock', level, pan: .55, every: 2, hits: [[0, 79], [2, 84, .5, .6], [3, 79, .5, .9]] });
const feet = (level = .2) => ({ instrument: 'woodblock', level, pan: .5, hits: [[0, 77], [2, 82, .5, .6], [3, 77, .5, .8], [5, 82, .5, .6]] });
const stars = (level = .14) => ({ instrument: 'glockenspiel', level, pan: .6, every: 2, transpose: 24, pattern: [[3, 1, 2], [4, 2, 2, .8], [5, 3, 1, .6]] });
const waves = (level = .7) => ({ instrument: 'wave', level, pan: -.4, every: 2, hits: [[0, 60, 11.5]] });

const piece = score => Object.freeze({ beatsPerBar: 6, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  // Night in the workshop: an old man carves and wishes on a star.
  workshop: piece({ beat: .3, sections: [
    play(WISH, lead('mandolin', .8), picking(), bass(.45), taps(.2)),
    play(WISH_TRUE, lead('clarinet', .6), pad(), picking(.32), bass(.45), stars()),
    play(SKIP, lead('marimba', .9), second('strings', .22), picking(.32), bass(.45), taps(.2)),
    play(WISH, lead('musicBox', .8), second('accordion', .2), harp(.3), bass(.45), stars(.1)),
  ] }),
  // Stella's star dust, and two wooden feet learn to dance.
  alive: piece({ beat: .27, sections: [
    play(WISH, lead('musicBox', .85), pad(.14), harp(), stars(.18)),
    play(WISH_TRUE, lead('flute', .65), second('strings', .28), harp(), bass(.5), stars()),
    play(SKIP, lead('marimba', 1), picking(.32), bass(), feet()),
    play(SKIP, lead('mandolin', .75), second('flute', .35), strum(), bass(), feet(), tambourine(.08)),
  ] }),
  // Morning in the village: he skips across the square.
  square: piece({ beat: .23, sections: [
    play(SKIP, lead('accordion', .55), strum(), bass(), feet(.15)),
    play(WISH_TRUE, lead('mandolin', .8), second('clarinet', .3), picking(), bass(), tambourine(.08)),
    play(SKIP, lead('flute', .65), second('accordion', .22), strum(), bass(), drum(.2), tambourine(.1)),
    play(SKIP, lead('mandolin', .75), second('strings', .25), squeeze(), bass(), feet(.15), tambourine(.1)),
  ] }),
  // Big Bruno's puppet show: a real tarantella.
  show: piece({ beat: .19, sections: [
    play(TARANTELLA, lead('mandolin', .85), strum(), bass(), tambourine(.14)),
    play(TARANTELLA, lead('accordion', .55), second('clarinet', .3), strum(), bass(), drum(), tambourine(.14)),
    play(SKIP, lead('trumpet', .5), second('accordion', .24), strum(), bass(), drum(), feet(.18)),
    play(TARANTELLA, lead('fiddle', .6), lead('mandolin', .4, { pan: .35 }), squeeze(), bass(), drum(), tambourine(.14)),
    play(SKIP, lead('accordion', .5), lead('trumpet', .28, { pan: .35 }), second('strings', .25), strum(), bass(), drum(), tambourine(.14)),
  ] }),
  // An afternoon in the woods, and a nose that tells on him.
  treehouse: piece({ beat: .26, transpose: -2, sections: [
    play(SKIP, lead('clarinet', .65), picking(), bass(), feet(.14)),
    play(TARANTELLA, lead('bassoon', .7, { transpose: -12 }), harp(.3), bass(.5), taps()),
    play(WISH, lead('flute', .65), pad(), harp(.32), bass(.5), stars()),
    play(SKIP, lead('marimba', 1), second('clarinet', .3), picking(), bass(), feet(.14)),
  ] }),
  // Playtime Island: a merry-go-round that turns a little too fast.
  playtime: piece({ beat: .19, transpose: 2, sections: [
    play(SKIP, lead('accordion', .5), lead('glockenspiel', .28, { pan: .4 }), squeeze(), bass(), drum(), tambourine()),
    play(TARANTELLA, lead('clarinet', .6), strum(), bass(), drum(), feet(.18)),
    play(SKIP, lead('trumpet', .5), second('accordion', .24), strum(), bass(), drum(.32), tambourine()),
    play(TARANTELLA, lead('marimba', 1), second('bassoon', .4, { transpose: -12 }), squeeze(), bass(), drum(), tambourine()),
    play(SKIP, lead('mandolin', .7), lead('glockenspiel', .28, { pan: .4 }), second('trumpet', .22), strum(), bass(), drum(.32), tambourine()),
  ] }),
  // Moonlight on the sea, and something very big out there.
  shore: piece({ beat: .27, room: .13, sections: [
    play(SEA, lead('strings', .5), harp(), bass(.55), waves()),
    play(WISH, lead('clarinet', .6), pad(.14), harp(.32), bass(.5), waves(.6)),
    play(SEA, lead('bassoon', .7), second('strings', .3), harp(.32), bass(.6), drum(.35), waves()),
    play(TARANTELLA, lead('fiddle', .6), second('strings', .25), picking(), bass(.65), drum(.35), waves(.6)),
  ] }),
  // Inside the whale: deep and dim, one candle, one hug and one enormous sneeze.
  belly: piece({ beat: .28, room: .16, sections: [
    play(SEA, lead('bassoon', .75), harp(.3), bass(.55), waves(.6)),
    play(WISH_TRUE, lead('mandolin', .75), pad(.14), harp(.3), bass(.45), stars(.1)),
    play(SEA, lead('clarinet', .6), second('bassoon', .4, { transpose: -12 }), harp(.3), bass(.55), taps(.2)),
    play(SKIP, lead('flute', .6), second('strings', .28), picking(), bass(), drum(.28), waves(.6)),
  ] }),
  // Big waves, and a wooden boy who does not let go.
  swim: piece({ beat: .24, transpose: 2, room: .12, sections: [
    play(SEA, lead('strings', .5), harp(.42), bass(.65), drum(.42), waves()),
    play(WISH_TRUE, lead('trumpet', .42), second('strings', .32), harp(.4), bass(.6), drum(.35), waves()),
    play(SEA, lead('fiddle', .6, { transpose: 12 }), second('bassoon', .4, { transpose: -12 }), harp(.4), bass(.65), drum(.42), waves()),
    play(WISH_TRUE, lead('flute', .6), lead('strings', .35, { pan: .35 }), harp(.4), bass(.6), drum(.3), waves()),
  ] }),
  // The wish comes true, and the whole band plays.
  home: piece({ beat: .27, sections: [
    play(WISH, lead('mandolin', .8), pad(), picking(.32), bass(.5)),
    play(WISH_TRUE, lead('flute', .6), lead('musicBox', .4, { transpose: 12, pan: .4 }), second('strings', .3), harp(), bass(.5), stars(.18)),
    play(SKIP, lead('fiddle', .6), second('accordion', .24), strum(), bass(), drum(.24), tambourine()),
    play(WISH_TRUE, lead('accordion', .42), lead('mandolin', .5, { pan: .35 }), second('trumpet', .2), picking(), bass(), drum(.22), tambourine(.1), stars()),
  ] }),
});
