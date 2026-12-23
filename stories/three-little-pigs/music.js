import { lead, second, play } from '../../core/score-parts.js';

// The background music of "The Three Little Pigs" (core/score.js), a country band with
// one piece per scene. Everybody has an instrument: Pip the flute and Pod the fiddle, as
// in the story, Penny the marimba with a tapping woodblock, and Wolfie the bassoon, with
// a clarinet when he tiptoes. Tunes list one bar per line as [beat, pitch, beats].
const G = [43, 50, 59], C = [48, 55, 64], D = [50, 57, 66], D7 = [50, 60, 66], Em = [40, 47, 55], Am = [45, 52, 60], B7 = [47, 57, 63];

// The pigs' walking song (A), asking and answering.
const WALK_OPENING = [
  [[0, 67, 1], [1, 71, 1], [2, 74, 1], [3, 71, 1]],
  [[0, 74, .5], [.5, 76, .5], [1, 74, 1], [2, 71, 2]],
  [[0, 72, 1], [1, 76, 1], [2, 79, 1], [3, 76, 1]],
  [[0, 74, 3]],
  [[0, 76, 1], [1, 79, 1], [2, 76, .5], [2.5, 74, .5], [3, 71, 1]],
  [[0, 72, .5], [.5, 74, .5], [1, 76, 1], [2, 72, 2]],
];
const WALK_LOW = [[[0, 62, 4]], [[0, 62, 4]], [[0, 64, 4]], [[0, 62, 2], [2, 59, 2]], [[0, 67, 4]], [[0, 64, 4]]];
const WALK_ASK = {
  chords: [G, G, C, G, Em, C, D, D7],
  tunes: {
    song: [...WALK_OPENING, [[0, 69, 1], [1, 74, 1], [2, 72, 1], [3, 69, 1]], [[0, 74, 3]]],
    second: [...WALK_LOW, [[0, 66, 4]], [[0, 66, 2], [2, 60, 2]]],
  },
};
const WALK_ANSWER = {
  chords: [G, G, C, G, Em, C, D7, G],
  tunes: {
    song: [...WALK_OPENING, [[0, 74, .5], [.5, 72, .5], [1, 69, 1], [2, 66, 1], [3, 69, 1]], [[0, 67, 3]]],
    second: [...WALK_LOW, [[0, 60, 4]], [[0, 59, 3]]],
  },
};

// Building a house (B): it climbs up, plank by plank.
const BUILD = {
  chords: [C, G, D, G, C, G, Am, D7],
  tunes: {
    song: [
      [[0, 79, 1.5], [1.5, 76, .5], [2, 72, 1], [3, 76, 1]], [[0, 74, 1], [1, 71, 1], [2, 67, 2]],
      [[0, 69, .5], [.5, 71, .5], [1, 72, .5], [1.5, 74, .5], [2, 78, 1], [3, 74, 1]], [[0, 79, 3]],
      [[0, 79, 1.5], [1.5, 76, .5], [2, 72, 1], [3, 76, 1]], [[0, 74, 1], [1, 79, 1], [2, 83, 2]],
      [[0, 81, 1], [1, 76, 1], [2, 72, 1], [3, 76, 1]], [[0, 74, 3]],
    ],
    second: [[[0, 67, 4]], [[0, 62, 4]], [[0, 66, 4]], [[0, 71, 2], [2, 67, 2]], [[0, 67, 4]], [[0, 71, 4]], [[0, 69, 4]], [[0, 66, 2], [2, 69, 2]]],
  },
};

// Wolfie tiptoes: low, with long pauses, more silly than scary.
const WOLF = {
  chords: [Em, Em, B7, B7, Am, Em, B7, Em],
  tunes: {
    song: [
      [[0, 52, 1], [1.5, 55, .5], [2, 59, 1], [3.5, 58, .5]], [[0, 59, 1], [1.5, 55, .5], [2, 52, 1.5]],
      [[0, 54, 1], [1.5, 57, .5], [2, 63, 1], [3.5, 62, .5]], [[0, 63, 1], [1.5, 59, .5], [2, 54, 1.5]],
      [[0, 57, 1], [1.5, 60, .5], [2, 64, 1], [3.5, 63, .5]], [[0, 64, 1], [1.5, 59, .5], [2, 55, 1.5]],
      [[0, 57, .5], [.5, 59, .5], [1, 63, .5], [1.5, 59, .5], [2, 57, .5], [2.5, 54, .5], [3, 51, 1]], [[0, 52, 3]],
    ],
  },
};
// The same tune turned to major: Wolfie has found friends.
const WOLF_FRIEND = {
  chords: [G, G, D7, D7, C, G, D7, G],
  tunes: {
    song: [
      [[0, 55, 1], [1.5, 59, .5], [2, 62, 1], [3.5, 61, .5]], [[0, 62, 1], [1.5, 59, .5], [2, 55, 1.5]],
      [[0, 57, 1], [1.5, 60, .5], [2, 66, 1], [3.5, 65, .5]], [[0, 66, 1], [1.5, 62, .5], [2, 57, 1.5]],
      [[0, 60, 1], [1.5, 64, .5], [2, 67, 1], [3.5, 66, .5]], [[0, 67, 1], [1.5, 62, .5], [2, 59, 1.5]],
      [[0, 60, .5], [.5, 62, .5], [1, 66, .5], [1.5, 62, .5], [2, 60, .5], [2.5, 57, .5], [3, 54, 1]], [[0, 55, 3]],
    ],
  },
};

// Little trotters running up the hill.
const run = (...pitches) => pitches.map((pitch, i) => [i / 2, pitch, i === 6 ? 1 : .5]);
const RUN = {
  chords: [Em, D, C, B7, Em, Am, D7, G],
  tunes: {
    song: [
      run(76, 79, 83, 79, 76, 79, 83), run(74, 78, 81, 78, 74, 78, 81), run(72, 76, 79, 76, 72, 76, 79),
      [[0, 83, .5], [.5, 81, .5], [1, 78, .5], [1.5, 75, .5], [2, 71, 1], [3, 75, 1]],
      run(76, 79, 83, 79, 76, 79, 83), run(81, 84, 81, 76, 72, 76, 81), run(78, 81, 84, 81, 78, 76, 74), [[0, 79, 3]],
    ],
    second: [[[0, 67, 4]], [[0, 66, 4]], [[0, 64, 4]], [[0, 63, 4]], [[0, 67, 4]], [[0, 69, 4]], [[0, 66, 4]], [[0, 67, 3]]],
  },
};

// What the band plays under the tunes. Voice 0 is the chord's lowest pitch.
const bass = (level = .6) => ({ instrument: 'bass', level, pattern: [[0, 0, .9], [2, 1, .9, .8]] });
const tiptoe = (level = .6) => ({ instrument: 'bass', level, pattern: [[0, 0, .4], [1, 1, .4, .6], [2, 0, .4, .8], [3, 1, .4, .6]] });
const strum = (level = .3) => ({ instrument: 'guitar', level, pan: .35, pattern: [1, 3].flatMap(beat => [[beat, 1, .5], [beat + .03, 2, .5], [beat + .06, 3, .5]]) });
const picking = (level = .4) => ({ instrument: 'guitar', level, pan: .35, pattern: [[0, 0, 1], [.5, 2, 1, .8], [1, 1, 1], [1.5, 3, 1, .8], [2, 0, 1], [2.5, 2, 1, .8], [3, 1, 1], [3.5, 3, .5, .8]] });
const plucks = (level = .4) => ({ instrument: 'harp', level, pan: .35, pattern: [[1, 2, .5], [3, 3, .5, .8]] });
const pad = (level = .12) => ({ instrument: 'strings', level, pan: -.3, pattern: [[0, 1, 4], [0, 2, 4]] });
const drum = (level = .28) => ({ instrument: 'drum', level, hits: [[0, 43], [2, 47, .5, .7]] });
const gallop = (level = .3) => ({ instrument: 'drum', level, hits: [0, 1, 2, 3].flatMap(beat => [[beat, 43], [beat + .5, 50, .5, .4], [beat + .75, 50, .5, .5]]) });
const shaker = (level = .1) => ({ instrument: 'shaker', level, pan: .5, hits: [[1, 60], [1.5, 60, .5, .4], [3, 60], [3.5, 60, .5, .4]] });
const hammer = (level = .3) => ({ instrument: 'woodblock', level, pan: .55, every: 2, hits: [[1, 84], [1.5, 84, .5, .7], [3, 79]] });
const clock = (level = .2) => ({ instrument: 'woodblock', level, pan: .55, hits: [[0, 84], [1, 79, .5, .7], [2, 84, .5, .9], [3, 79, .5, .7]] });
const wind = (level = .7) => ({ instrument: 'wave', level, pan: -.4, every: 2, hits: [[1, 60, 6]] });
const twinkle = (level = .14) => ({ instrument: 'glockenspiel', level, pan: .6, every: 2, transpose: 24, pattern: [[2, 1, 1], [2.5, 2, 1, .8], [3, 3, 1, .6]] });

const piece = score => Object.freeze({ beatsPerBar: 4, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  // A sunny morning: all three set off, each with their own instrument.
  farm: piece({ beat: .42, sections: [
    play(WALK_ASK, lead('flute', .75), strum(), bass(), shaker()),
    play(WALK_ANSWER, lead('fiddle', .7), second('clarinet', .3), picking(), bass(), drum(), shaker()),
    play(BUILD, lead('marimba', 1), second('strings', .22), strum(), bass(), hammer(.2), shaker()),
    play(WALK_ANSWER, lead('flute', .6), second('fiddle', .35), picking(), bass(), drum(), shaker()),
  ] }),
  // Pip is done in no time and plays his flute.
  straw: piece({ beat: .4, transpose: 2, sections: [
    play(BUILD, lead('flute', .75), strum(), bass(), shaker()),
    play(WALK_ANSWER, lead('flute', .75), second('clarinet', .3), picking(), bass(), twinkle()),
    play(WALK_ASK, lead('marimba', 1), second('flute', .35), plucks(), bass(), shaker()),
    play(BUILD, lead('flute', .75), second('strings', .22), picking(), bass(), drum(.22), shaker()),
  ] }),
  // Pod dances with his fiddle at the edge of the woods.
  sticks: piece({ beat: .36, sections: [
    play(WALK_ANSWER, lead('fiddle', .75), strum(), bass(), drum(), shaker()),
    play(BUILD, lead('fiddle', .75), second('clarinet', .3), picking(), bass(), clock(.14)),
    play(WALK_ASK, lead('clarinet', .7), second('fiddle', .35), strum(), bass(), shaker()),
    play(WALK_ANSWER, lead('fiddle', .75), lead('guitar', .4, { pan: .4 }), second('strings', .2), bass(), drum(), shaker(.13)),
  ] }),
  // Night: Penny taps on, brick by brick, under the stars.
  bricks: piece({ beat: .47, transpose: -2, room: .13, sections: [
    play(BUILD, lead('marimba', 1), picking(.35), bass(.5), hammer(.25)),
    play(WALK_ASK, lead('clarinet', .65), pad(), picking(.35), bass(.5), twinkle()),
    play(BUILD, lead('marimba', 1), second('strings', .25), plucks(), bass(.5), hammer(.25)),
    play(WALK_ANSWER, lead('musicBox', .8, { transpose: 12 }), second('clarinet', .3), picking(.35), bass(.45), twinkle(.1)),
  ] }),
  // Along comes Wolfie; Pip still plays, a little nervous.
  huff: piece({ beat: .44, room: .12, sections: [
    play(WOLF, lead('bassoon', .85), plucks(.35), tiptoe(), clock()),
    play(WOLF, lead('bassoon', .8), lead('clarinet', .35, { transpose: 12, pan: .35 }), tiptoe(), drum(.3), wind()),
    play(WALK_ASK, lead('flute', .7), plucks(), bass(), wind(.5)),
    play(WOLF, lead('clarinet', .7, { transpose: 12 }), pad(.14), tiptoe(), drum(.35), clock(.15), wind()),
  ] }),
  // Wolfie again, bolder; flute and fiddle hold on to each other.
  puff: piece({ beat: .4, transpose: 2, room: .12, sections: [
    play(WOLF, lead('bassoon', .85), strum(.22), tiptoe(), drum(.35)),
    play(WALK_ASK, lead('fiddle', .55), lead('flute', .4, { transpose: 12, pan: .35 }), plucks(), bass(), wind(.5)),
    play(WOLF, lead('clarinet', .65, { transpose: 12 }), lead('bassoon', .5, { pan: .3 }), tiptoe(), drum(.35), clock(.15), wind()),
    play(WOLF, lead('strings', .55), lead('bassoon', .6, { pan: .3 }), plucks(.35), tiptoe(), drum(.4), wind(.8)),
  ] }),
  // Run! A gallop all the way up the hill.
  chase: piece({ beat: .31, sections: [
    play(RUN, lead('fiddle', .7), strum(), bass(), gallop(), shaker()),
    play(WOLF, lead('bassoon', .85), strum(.22), tiptoe(), gallop(.35)),
    play(RUN, lead('flute', .7), second('strings', .28), strum(), bass(), gallop()),
    play(WOLF, lead('bassoon', .7), lead('clarinet', .4, { transpose: 12, pan: .35 }), tiptoe(), gallop(.35), clock(.15)),
    play(RUN, lead('fiddle', .6), lead('marimba', .5, { pan: .35 }), second('clarinet', .3), strum(), bass(), gallop(), shaker(.13)),
  ] }),
  // The bricks stay firm: Wolfie puffs, the marimba does not mind.
  strong: piece({ beat: .42, sections: [
    play(BUILD, lead('marimba', 1), second('strings', .25), strum(), bass(.7), drum(.35)),
    play(WOLF, lead('bassoon', .85), tiptoe(), plucks(.35), drum(.3), wind(.8)),
    play(WALK_ANSWER, lead('marimba', .9), second('fiddle', .35), picking(), bass(.7), hammer(.22), shaker()),
    play(WOLF, lead('bassoon', .8), pad(), tiptoe(), clock(.15), wind(.8)),
  ] }),
  // Up on the roof, down the chimney, plop into the bubbles.
  chimney: piece({ beat: .38, transpose: 2, sections: [
    play(WOLF, lead('clarinet', .7, { transpose: 12 }), plucks(), tiptoe(), clock()),
    play(BUILD, lead('glockenspiel', .5), second('flute', .4), strum(), bass(), drum(), shaker()),
    play(WOLF_FRIEND, lead('bassoon', .85), plucks(), tiptoe(), twinkle(.2), shaker()),
    play(WALK_ANSWER, lead('marimba', .9), lead('flute', .4, { transpose: 12, pan: .35 }), second('fiddle', .3), strum(), bass(), drum(), shaker()),
  ] }),
  // Warm soup by the fire, and at last everybody plays together.
  dinner: piece({ beat: .45, sections: [
    play(WALK_ASK, lead('fiddle', .65), pad(), picking(), bass(.5)),
    play(WOLF_FRIEND, lead('bassoon', .8), pad(.14), picking(.35), bass(.5), twinkle()),
    play(BUILD, lead('flute', .7), second('clarinet', .3), picking(), bass(.5), shaker(.08)),
    play(WALK_ANSWER, lead('fiddle', .5), lead('flute', .35, { transpose: 12, pan: .35 }), lead('marimba', .4, { pan: 0 }), second('bassoon', .35, { transpose: -12 }), strum(), bass(), drum(.25), shaker()),
  ] }),
});
