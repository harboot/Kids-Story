import { lead, second, play, run } from '../../core/score-parts.js';

// The background music of "Jack and the Beanstalk" (core/score.js), an old folk tale with
// one piece per scene. Jack plays the tin whistle, his mother the oboe, the golden harp
// itself, and the giant a sleepy, stomping tuba. The beanstalk's own tune (CLIMB) goes up
// one leaf per bar. Tunes list one bar per line as [beat, pitch, beats].
const C = [48, 55, 64], F = [41, 48, 57], G = [43, 50, 59], G7 = [43, 53, 59], Am = [45, 52, 60], Dm = [50, 57, 65], Em = [40, 47, 55], E7 = [40, 50, 56];

const JACK = {
  chords: [C, F, C, G, Am, F, G7, C],
  tunes: {
    song: [
      [[0, 72, 1], [1, 74, .5], [1.5, 76, .5], [2, 79, 1], [3, 76, 1]], [[0, 81, 1.5], [1.5, 79, .5], [2, 77, 1], [3, 81, 1]],
      [[0, 79, 1], [1, 76, 1], [2, 72, 1], [3, 76, 1]], [[0, 74, 3]],
      [[0, 76, 1], [1, 77, .5], [1.5, 79, .5], [2, 81, 1], [3, 84, 1]], [[0, 84, 1.5], [1.5, 81, .5], [2, 77, 1], [3, 81, 1]],
      [[0, 79, .5], [.5, 77, .5], [1, 76, .5], [1.5, 74, .5], [2, 71, 1], [3, 74, 1]], [[0, 72, 3]],
    ],
    second: [[[0, 67, 4]], [[0, 69, 4]], [[0, 67, 4]], [[0, 71, 2], [2, 67, 2]], [[0, 72, 4]], [[0, 72, 4]], [[0, 65, 4]], [[0, 64, 3]]],
  },
};
// The empty milk pail: a little sad, never hopeless.
const PAIL = {
  chords: [Am, G, F, C, Dm, Am, G, Am],
  tunes: {
    song: [
      [[0, 69, 2], [2, 72, 1], [3, 74, 1]], [[0, 71, 2], [2, 67, 2]],
      [[0, 69, 1], [1, 72, 1], [2, 77, 1.5], [3.5, 76, .5]], [[0, 76, 3]],
      [[0, 77, 1.5], [1.5, 76, .5], [2, 74, 1], [3, 69, 1]], [[0, 72, 2], [2, 76, 2]],
      [[0, 74, 1.5], [1.5, 72, .5], [2, 71, 1], [3, 67, 1]], [[0, 69, 3]],
    ],
    second: [[[0, 64, 4]], [[0, 62, 4]], [[0, 65, 4]], [[0, 67, 4]], [[0, 65, 4]], [[0, 64, 4]], [[0, 62, 4]], [[0, 64, 3]]],
  },
};
// Leaf by leaf up into the clouds.
const leaf = (a, b, c, d, top) => [[0, a, .5], [.5, b, .5], [1, c, .5], [1.5, d, .5], [2, top, 2]];
const CLIMB = {
  chords: [C, Dm, Em, F, G, Am, F, G],
  tunes: {
    song: [
      leaf(60, 64, 67, 72, 76), leaf(62, 65, 69, 74, 77), leaf(64, 67, 71, 76, 79), leaf(65, 69, 72, 77, 81),
      [[0, 83, 1.5], [1.5, 81, .5], [2, 79, 2]], [[0, 84, 2], [2, 81, 1], [3, 79, 1]],
      [[0, 81, 1], [1, 77, 1], [2, 72, 1], [3, 77, 1]], [[0, 79, 3]],
    ],
    second: [[[0, 67, 4]], [[0, 69, 4]], [[0, 71, 4]], [[0, 72, 4]], [[0, 74, 4]], [[0, 76, 4]], [[0, 69, 4]], [[0, 74, 2], [2, 71, 2]]],
  },
};
// The giant's boots, one heavy step per beat.
const GIANT = {
  chords: [Am, Am, Dm, Am, F, C, E7, Am],
  tunes: {
    song: [
      [[0, 45, 1], [1, 45, .8], [2, 48, 1], [3, 52, 1]], [[0, 51, 1], [1, 48, 1], [2, 45, 1.6]],
      [[0, 50, 1], [1, 50, .8], [2, 53, 1], [3, 57, 1]], [[0, 52, 1], [1, 48, 1], [2, 45, 1.6]],
      [[0, 41, 1], [1, 45, 1], [2, 48, 1], [3, 53, 1]], [[0, 52, 1], [1, 48, 1], [2, 43, 1.6]],
      [[0, 44, 1], [1, 47, 1], [2, 50, 1], [3, 52, 1]], [[0, 45, 2.6]],
    ],
    second: [[[0, 69, 4]], [[0, 69, 4]], [[0, 74, 4]], [[0, 72, 4]], [[0, 72, 4]], [[0, 67, 4]], [[0, 68, 4]], [[0, 69, 3]]],
  },
};
// What the golden harp sings.
const HARP = {
  chords: [C, G, Am, Em, F, C, Dm, G7],
  tunes: {
    song: [
      [[0, 76, 1], [1, 79, 1], [2, 84, 2]], [[0, 83, 1], [1, 79, 1], [2, 74, 2]],
      [[0, 76, 1], [1, 81, 1], [2, 84, 1], [3, 83, 1]], [[0, 79, 3]],
      [[0, 81, 1], [1, 77, 1], [2, 72, 1], [3, 77, 1]], [[0, 76, 1], [1, 79, 1], [2, 72, 2]],
      [[0, 74, 1], [1, 77, 1], [2, 81, 1], [3, 77, 1]], [[0, 74, 3]],
    ],
    second: [[[0, 67, 4]], [[0, 67, 4]], [[0, 72, 4]], [[0, 71, 4]], [[0, 69, 4]], [[0, 67, 4]], [[0, 69, 4]], [[0, 65, 4]]],
  },
};
const CHASE = {
  chords: [Am, G, F, E7, Am, Dm, E7, Am],
  tunes: {
    song: [
      run(69, 72, 76, 72, 69, 72, 76), run(67, 71, 74, 71, 67, 71, 74), run(65, 69, 72, 69, 65, 69, 77),
      [[0, 76, .5], [.5, 74, .5], [1, 71, .5], [1.5, 68, .5], [2, 64, 1], [3, 68, 1]],
      run(81, 84, 81, 76, 72, 76, 81), run(77, 81, 77, 74, 69, 74, 77), run(76, 80, 83, 80, 76, 74, 71),
      [[0, 69, 1], [1, 76, 1], [2, 81, 1.5]],
    ],
    second: [[[0, 64, 4]], [[0, 62, 4]], [[0, 60, 4]], [[0, 62, 4]], [[0, 72, 4]], [[0, 69, 4]], [[0, 68, 4]], [[0, 64, 3]]],
  },
};

// What the others play under the tunes. Voice 0 is the chord's lowest pitch.
const bass = (level = .55) => ({ instrument: 'bass', level, pattern: [[0, 0, 1.4], [2, 1, 1.2, .8]] });
const strum = (level = .3) => ({ instrument: 'guitar', level, pan: .35, pattern: [1, 3].flatMap(beat => [[beat, 1, .5], [beat + .03, 2, .5], [beat + .06, 3, .5]]) });
const picking = (level = .36) => ({ instrument: 'guitar', level, pan: .35, pattern: [[0, 0, 1], [.5, 2, 1, .8], [1, 1, 1], [1.5, 3, 1, .8], [2, 0, 1], [2.5, 2, 1, .8], [3, 1, 1], [3.5, 3, .5, .8]] });
const harp = (level = .36) => ({ instrument: 'harp', level, pan: .35, pattern: [[0, 0, 2], [.5, 1, 1.5, .8], [1, 2, 1.5, .9], [1.5, 3, 1.5], [2, 4, 1.5], [2.5, 3, 1, .8], [3, 2, 1, .8], [3.5, 1, .5, .7]] });
const plucks = (level = .36) => ({ instrument: 'harp', level, pan: .35, pattern: [[1, 2, .5], [3, 3, .5, .8]] });
const pad = (level = .12) => ({ instrument: 'strings', level, pan: -.3, pattern: [[0, 1, 4], [0, 2, 4]] });
const drum = (level = .26) => ({ instrument: 'drum', level, hits: [[0, 43], [2, 47, .5, .7]] });
const steps = (level = .55) => ({ instrument: 'drum', level, hits: [[0, 36], [2, 38, .5, .8]] });
const gallop = (level = .28) => ({ instrument: 'drum', level, hits: [0, 1, 2, 3].flatMap(beat => [[beat, 43], [beat + .5, 50, .5, .4], [beat + .75, 50, .5, .5]]) });
const shaker = (level = .1) => ({ instrument: 'shaker', level, pan: .5, hits: [[1, 60], [1.5, 60, .5, .4], [3, 60], [3.5, 60, .5, .4]] });
const tambourine = (level = .11) => ({ instrument: 'tambourine', level, pan: .5, hits: [[1, 60], [3, 60], [3.5, 60, .5, .5]] });
const hooves = (level = .2) => ({ instrument: 'woodblock', level, pan: .55, hits: [[0, 77], [1, 82, .5, .7], [2, 77, .5, .9], [3, 82, .5, .7]] });
const chop = (level = .32) => ({ instrument: 'woodblock', level, pan: .4, every: 2, hits: [[0, 72], [2, 72]] });
const magic = (level = .15) => ({ instrument: 'glockenspiel', level, pan: .6, every: 2, transpose: 24, pattern: [[2, 1, 1], [2.5, 2, 1, .8], [3, 3, 1, .7], [3.5, 4, 1, .5]] });
const breeze = (level = .5) => ({ instrument: 'wave', level, pan: -.4, every: 2, hits: [[0, 60, 7.5]] });

const piece = score => Object.freeze({ beatsPerBar: 4, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  // An empty pail and a goodbye to the cow.
  farm: piece({ beat: .45, sections: [
    play(PAIL, lead('oboe', .7), picking(), bass(.45)),
    play(JACK, lead('whistle', .65), second('oboe', .28), strum(), bass(), hooves(.14)),
    play(PAIL, lead('fiddle', .55), second('strings', .22), picking(), bass(.5)),
    play(JACK, lead('whistle', .65), second('fiddle', .25), picking(), bass(), shaker(.08), hooves(.14)),
  ] }),
  // The busy market, and three beans that shine.
  magicBeans: piece({ beat: .4, transpose: 2, sections: [
    play(JACK, lead('fiddle', .6), strum(), bass(), drum(), tambourine()),
    play(HARP, lead('musicBox', .8), pad(.14), plucks(), bass(.45), magic(.2)),
    play(JACK, lead('whistle', .65), second('accordion', .22), strum(), bass(), hooves(), tambourine(.09)),
    play(CLIMB, lead('marimba', 1), second('clarinet', .28), picking(), bass(), magic(.18)),
  ] }),
  // It grows, and grows, and grows.
  beanstalk: piece({ beat: .42, sections: [
    play(CLIMB, lead('marimba', 1), harp(.3), bass(.45), magic()),
    play(CLIMB, lead('clarinet', .6), second('strings', .28), harp(), bass(), shaker(.08), magic()),
    play(JACK, lead('whistle', .65), second('oboe', .28), picking(), bass(), shaker()),
    play(CLIMB, lead('strings', .45), lead('glockenspiel', .3, { pan: .4 }), harp(), bass(), drum(), magic(.2)),
  ] }),
  // Wide and quiet above the clouds, then an enormous door.
  aboveClouds: piece({ beat: .46, transpose: 2, room: .15, sections: [
    play(CLIMB, lead('flute', .6), pad(.14), harp(), bass(.45), breeze()),
    play(HARP, lead('whistle', .55), second('strings', .28), harp(.32), bass(.45), breeze(), magic(.12)),
    play(GIANT, lead('tuba', .6), second('strings', .22), plucks(), steps(.4)),
    play(CLIMB, lead('oboe', .6), second('flute', .28), harp(), bass(.5), breeze(), magic(.12)),
  ] }),
  // Behind the teapot: boots, a hen, and a harp that makes the giant yawn.
  giantKitchen: piece({ beat: .45, room: .13, sections: [
    play(GIANT, lead('tuba', .65), plucks(), steps(), hooves(.12)),
    play(JACK, lead('bassoon', .6, { transpose: -12 }), lead('whistle', .22, { pan: .4 }), plucks(), bass(.45), hooves(.12)),
    play(HARP, lead('harp', .85), pad(), bass(.4), magic(.1)),
    play(GIANT, lead('tuba', .55), lead('harp', .4, { transpose: 24, pan: .4 }), pad(.14), steps(.35)),
  ] }),
  // The golden harp sings, until it sings too loud.
  singingHarp: piece({ beat: .42, transpose: 2, room: .14, sections: [
    play(HARP, lead('harp', .95), pad(.14), bass(.4), magic(.12)),
    play(HARP, lead('flute', .55), lead('harp', .45, { pan: .4 }), second('strings', .28), bass(.45), magic(.12)),
    play(GIANT, lead('tuba', .65), second('bassoon', .35, { transpose: -12 }), plucks(), steps(.6)),
    play(CHASE, lead('harp', .8), second('strings', .28), bass(), drum(.3), shaker()),
  ] }),
  // Thump, thump! Quick feet in front, heavy boots behind.
  cloudRun: piece({ beat: .3, sections: [
    play(CHASE, lead('whistle', .6), strum(), bass(), gallop()),
    play(GIANT, lead('tuba', .7), strum(.2), steps(.65), hooves(.16)),
    play(CHASE, lead('fiddle', .6), second('clarinet', .28), strum(), bass(), gallop(), shaker()),
    play(GIANT, lead('tuba', .6), lead('bassoon', .4, { transpose: 12, pan: .35 }), plucks(), steps(.65), gallop(.2)),
    play(CHASE, lead('whistle', .5), lead('fiddle', .35, { pan: .35 }), second('strings', .25), strum(), bass(), gallop(), tambourine()),
  ] }),
  // Down, down, down, with the hen in his bag.
  downBeanstalk: piece({ beat: .34, transpose: 2, sections: [
    play(CHASE, lead('marimba', 1), picking(), bass(), drum(), shaker()),
    play(JACK, lead('whistle', .62), second('fiddle', .28), strum(), bass(), gallop(.2)),
    play(GIANT, lead('tuba', .55), second('strings', .25), plucks(), steps(.45), breeze()),
    play(CLIMB, lead('oboe', .6), second('clarinet', .28), harp(), bass(), shaker(), breeze()),
    play(CHASE, lead('fiddle', .58), second('whistle', .25), strum(), bass(), gallop(.24), shaker()),
  ] }),
  // Chop, chop, and a shower of leaves.
  fallingBeanstalk: piece({ beat: .4, sections: [
    play(PAIL, lead('oboe', .65), strum(), bass(.65), steps(.35), chop()),
    play(CHASE, lead('fiddle', .55), second('strings', .28), strum(), bass(.65), drum(.32), chop()),
    play(CLIMB, lead('glockenspiel', .45), second('flute', .3), harp(), bass(.5), breeze(.7)),
    play(JACK, lead('whistle', .6), lead('oboe', .3, { pan: .35 }), second('strings', .25), strum(), bass(), drum(), tambourine()),
  ] }),
  // The pail is full again, and the whole village seems to play.
  happyHome: piece({ beat: .42, sections: [
    play(JACK, lead('oboe', .65), picking(), bass(.5), hooves(.12)),
    play(JACK, lead('whistle', .62), second('fiddle', .28), strum(), bass(), drum(), tambourine()),
    play(HARP, lead('harp', .9), second('oboe', .25), pad(.14), bass(.45), magic()),
    play(JACK, lead('fiddle', .45), lead('whistle', .4, { pan: .35 }), second('tuba', .4, { transpose: -24 }), strum(), bass(.4), drum(), tambourine(), magic(.1)),
  ] }),
});
