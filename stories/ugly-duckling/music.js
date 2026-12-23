import { lead, second, play } from '../../core/score-parts.js';

// The background music of "The Ugly Duckling" (core/score.js), one piece per scene over
// one year, all in 6/8. The grey duckling has a shy little tune on the clarinet
// (DUCKLING); alone in the marsh it turns to minor (ALONE). The swans have a wide,
// gliding one on the cello (SWAN). When he sees himself in the lake clarinet and
// cello play together, and the swans' tune finds its end at last (SWAN_HOME). Tunes list one bar per
// line as [beat, pitch, beats], six to a bar.
const F = [41, 48, 57], C = [48, 55, 64], C7 = [48, 58, 64], Bb = [46, 53, 62], Dm = [50, 57, 65], Gm = [43, 50, 58], A7 = [45, 55, 61];
const D7 = [50, 60, 66], Cm = [48, 55, 63];

const DUCKLING = {
  chords: [F, Dm, Bb, C, F, Dm, C7, F],
  tunes: {
    song: [
      [[0, 72, 1.6], [2, 69, 1], [3, 70, 1.6], [5, 72, 1]], [[0, 74, 2], [2, 72, 1], [3, 69, 2.6]],
      [[0, 70, 1.6], [2, 69, 1], [3, 67, 1.6], [5, 65, 1]], [[0, 67, 4.5]],
      [[0, 72, 1.6], [2, 69, 1], [3, 70, 1.6], [5, 72, 1]], [[0, 74, 2], [2, 76, 1], [3, 77, 2.6]],
      [[0, 76, 2], [2, 74, 1], [3, 70, 2], [5, 67, 1]], [[0, 69, 2], [2, 67, 1], [3, 65, 2.6]],
    ],
    second: [[[0, 65, 6]], [[0, 65, 6]], [[0, 62, 6]], [[0, 64, 6]], [[0, 65, 6]], [[0, 69, 6]], [[0, 64, 6]], [[0, 65, 3], [3, 60, 3]]],
  },
};
const ALONE = {
  chords: [Dm, Gm, Dm, A7, Dm, Bb, A7, Dm],
  tunes: {
    song: [
      [[0, 69, 1.6], [2, 65, 1], [3, 67, 1.6], [5, 69, 1]], [[0, 70, 2], [2, 69, 1], [3, 67, 2.6]],
      [[0, 65, 1.6], [2, 64, 1], [3, 62, 2.6]], [[0, 64, 4.5]],
      [[0, 69, 1.6], [2, 65, 1], [3, 67, 1.6], [5, 69, 1]], [[0, 70, 2], [2, 72, 1], [3, 74, 2.6]],
      [[0, 73, 2], [2, 70, 1], [3, 67, 2], [5, 64, 1]], [[0, 65, 2], [2, 64, 1], [3, 62, 2.6]],
    ],
    second: [[[0, 57, 6]], [[0, 58, 6]], [[0, 57, 6]], [[0, 57, 6]], [[0, 57, 6]], [[0, 62, 6]], [[0, 61, 6]], [[0, 57, 6]]],
  },
};
// Mother Duck and her line of ducklings.
const WADDLE = {
  chords: [F, C7, C7, F, Bb, F, C7, F],
  tunes: {
    song: [
      [[0, 77, .8], [1, 72, .8], [2, 72, .8], [3, 77, .8], [4, 72, .8], [5, 72, .8]], [[0, 79, .8], [1, 76, .8], [2, 72, .8], [3, 79, 1.8], [5, 76, .8]],
      [[0, 82, .8], [1, 79, .8], [2, 76, .8], [3, 74, .8], [4, 76, .8], [5, 79, .8]], [[0, 81, 2], [2, 79, 1], [3, 77, 2.6]],
      [[0, 82, .8], [1, 77, .8], [2, 77, .8], [3, 82, .8], [4, 77, .8], [5, 74, .8]], [[0, 81, .8], [1, 77, .8], [2, 77, .8], [3, 81, 1.8], [5, 84, .8]],
      [[0, 82, .8], [1, 79, .8], [2, 76, .8], [3, 72, .8], [4, 74, .8], [5, 76, .8]], [[0, 77, 2.6], [3, 77, 2]],
    ],
    second: [[[0, 69, 6]], [[0, 70, 6]], [[0, 67, 6]], [[0, 69, 6]], [[0, 74, 6]], [[0, 72, 6]], [[0, 70, 3], [3, 67, 3]], [[0, 69, 5]]],
  },
};
// Cluck, cluck: the farmyard gossips, more silly than mean.
const GOSSIP = {
  chords: [Gm, D7, D7, Gm, Cm, Gm, D7, Gm],
  tunes: {
    song: [
      [[0, 67, .5], [1, 67, .5], [2, 66, .5], [3, 67, .5], [5, 70, .5]], [[0, 69, .5], [1, 69, .5], [2, 68, .5], [3, 69, .5], [5, 72, .5]],
      [[0, 74, .5], [1, 72, .5], [2, 69, .5], [3, 66, .5], [4, 69, .5], [5, 72, .5]], [[0, 70, 1], [2, 69, .5], [3, 67, 1.5]],
      [[0, 75, .5], [1, 75, .5], [2, 74, .5], [3, 75, .5], [5, 79, .5]], [[0, 74, .5], [1, 74, .5], [2, 73, .5], [3, 74, .5], [5, 70, .5]],
      [[0, 72, .5], [1, 70, .5], [2, 69, .5], [3, 66, .5], [4, 67, .5], [5, 69, .5]], [[0, 67, 2.5]],
    ],
    second: [[[0, 62, 6]], [[0, 66, 6]], [[0, 60, 6]], [[0, 62, 6]], [[0, 63, 6]], [[0, 62, 6]], [[0, 60, 6]], [[0, 58, 5]]],
  },
};
const SWAN_OPENING = [
  [[0, 72, 3], [3, 77, 2], [5, 79, 1]], [[0, 81, 4], [4, 79, 1], [5, 77, 1]],
  [[0, 74, 3], [3, 77, 2], [5, 82, 1]], [[0, 81, 5]],
  [[0, 79, 2], [2, 81, 1], [3, 82, 3]], [[0, 84, 3], [3, 82, 1.5], [4.5, 79, 1.5]],
];
const SWAN_LOW = [[[0, 69, 6]], [[0, 69, 6]], [[0, 65, 6]], [[0, 72, 3], [3, 69, 3]], [[0, 70, 6]], [[0, 76, 6]]];
const SWAN = {
  chords: [F, Dm, Bb, F, Gm, C7, F, C7],
  tunes: {
    song: [...SWAN_OPENING, [[0, 81, 2], [2, 77, 1], [3, 72, 3]], [[0, 76, 2], [2, 79, 1], [3, 76, 2.6]]],
    second: [...SWAN_LOW, [[0, 69, 6]], [[0, 70, 6]]],
  },
};
const SWAN_HOME = {
  chords: [F, Dm, Bb, F, Gm, C7, C7, F],
  tunes: {
    song: [...SWAN_OPENING, [[0, 79, 2], [2, 76, 1], [3, 74, 2], [5, 76, 1]], [[0, 77, 5]]],
    second: [...SWAN_LOW, [[0, 70, 6]], [[0, 69, 5]]],
  },
};

// What the others play under the tunes. Voice 0 is the chord's lowest pitch.
const bass = (level = .5) => ({ instrument: 'bass', level, pattern: [[0, 0, 2.4], [3, 1, 2, .8]] });
const picks = (level = .5) => ({ instrument: 'pizzicato', level, pan: .3, pattern: [[0, 0, .5], [2, 2, .5, .7], [3, 1, .5, .9], [5, 3, .5, .7]] });
const guitar = (level = .3) => ({ instrument: 'guitar', level, pan: .35, pattern: [[0, 0, 3], [1, 1, 2, .8], [2, 2, 2, .8], [3, 3, 2], [4, 2, 2, .8], [5, 1, 1, .8]] });
const harp = (level = .3) => ({ instrument: 'harp', level, pan: .35, pattern: [[0, 0, 2], [1, 1, 2, .8], [2, 2, 2, .9], [3, 3, 2], [4, 4, 2, .9], [5, 2, 1, .7]] });
const water = (level = .26) => ({ instrument: 'harp', level, pan: .35, pattern: [0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1].map((voice, i) => [i / 2, voice, 1.5, i % 3 ? .7 : 1]) });
const pad = (level = .13) => ({ instrument: 'strings', level, pan: -.3, pattern: [[0, 1, 6], [0, 2, 6]] });
const feet = (level = .18) => ({ instrument: 'woodblock', level, pan: .5, hits: [[0, 77], [2, 82, .5, .6], [3, 77, .5, .8], [5, 82, .5, .6]] });
const drum = (level = .22) => ({ instrument: 'drum', level, hits: [[0, 43], [3, 47, .5, .7]] });
const shaker = (level = .1) => ({ instrument: 'shaker', level, pan: .5, hits: [[0, 60, .5, .7], [2, 60, .5, .5], [3, 60], [5, 60, .5, .5]] });
const tambourine = (level = .1) => ({ instrument: 'tambourine', level, pan: .5, hits: [[2, 60, .5, .6], [3, 60], [5, 60, .5, .6]] });
const sparkle = (level = .13) => ({ instrument: 'glockenspiel', level, pan: .6, every: 2, transpose: 24, pattern: [[3, 1, 2], [4, 2, 2, .8], [5, 3, 1, .6]] });
const snow = (level = .16) => ({ instrument: 'musicBox', level, pan: .5, transpose: 24, pattern: [[1, 3, 2], [2.5, 2, 2, .7], [4, 1, 2, .8]] });
const wind = (level = .6) => ({ instrument: 'wave', level, pan: -.4, every: 2, hits: [[0, 60, 11.5]] });

const piece = score => Object.freeze({ beatsPerBar: 6, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  // Summer: one egg, two eggs, and a big one that takes its time.
  hatch: piece({ beat: .26, sections: [
    play(WADDLE, lead('marimba', .85), picks(), bass(.4)),
    play(DUCKLING, lead('clarinet', .55), pad(), harp(), bass(.4), sparkle()),
    play(WADDLE, lead('oboe', .52), second('clarinet', .24), picks(), bass(), feet()),
    play(DUCKLING, lead('clarinet', .5), second('oboe', .22), guitar(), bass(.45), shaker(.08)),
  ] }),
  // Splash! In the water he is the best of them all.
  swim: piece({ beat: .24, transpose: 2, sections: [
    play(WADDLE, lead('oboe', .52), second('strings', .24), water(), bass(), feet(.12)),
    play(DUCKLING, lead('clarinet', .52), lead('flute', .3, { transpose: 12, pan: .3 }), water(), bass(), shaker()),
    play(SWAN, lead('flute', .5), second('clarinet', .26), water(), bass(), sparkle()),
    play(WADDLE, lead('marimba', .85), second('oboe', .22), picks(), bass(), drum(), shaker()),
  ] }),
  // The farmyard laughs, and a small tune grows smaller.
  yard: piece({ beat: .25, sections: [
    play(GOSSIP, lead('bassoon', .6), picks(), bass(), feet()),
    play(GOSSIP, lead('oboe', .5), second('bassoon', .26), picks(), bass(), drum(), tambourine()),
    play(DUCKLING, lead('clarinet', .52), pad(), guitar(.26), bass(.4)),
    play(GOSSIP, lead('trumpet', .3), lead('bassoon', .35, { transpose: -12, pan: .3 }), picks(), bass(), drum(), feet()),
    play(ALONE, lead('clarinet', .52), second('cello', .32), harp(.28), bass(.4)),
  ] }),
  // A wide marsh with nobody in it.
  marsh: piece({ beat: .31, room: .15, sections: [
    play(ALONE, lead('clarinet', .55), pad(), harp(.28), bass(.4), wind()),
    play(ALONE, lead('cello', .55), second('strings', .22), guitar(.26), bass(.4), wind()),
    play(SWAN, lead('horn', .42, { transpose: -12 }), pad(.12), harp(.28), bass(.4), wind(.5)),
    play(ALONE, lead('flute', .5), second('cello', .3), harp(.28), bass(.4), wind()),
  ] }),
  // A hen who asks for eggs and a cat who asks for purring.
  cottage: piece({ beat: .25, transpose: -2, sections: [
    play(GOSSIP, lead('oboe', .5), picks(), bass(.45), feet(.14)),
    play(GOSSIP, lead('cello', .5, { transpose: -12 }), second('clarinet', .22), picks(), bass(.45), drum(.16)),
    play(DUCKLING, lead('clarinet', .52), second('strings', .22), guitar(), bass(.4)),
    play(GOSSIP, lead('pizzicato', 1), lead('bassoon', .35, { transpose: -12, pan: .3 }), guitar(.26), bass(.4), feet()),
    play(DUCKLING, lead('flute', .48), pad(), water(.26), bass(.4)),
  ] }),
  // An autumn evening, and white wings going south.
  swans: piece({ beat: .3, transpose: 2, room: .14, sections: [
    play(ALONE, lead('clarinet', .5), pad(), harp(.28), bass(.4), wind(.5)),
    play(SWAN, lead('cello', .6), pad(), harp(), bass(.45), sparkle(.1)),
    play(SWAN, lead('strings', .4), second('horn', .26), water(.24), bass(.5), wind(.5)),
    play(DUCKLING, lead('clarinet', .5), second('cello', .3), harp(.28), bass(.4), sparkle(.09)),
  ] }),
  // Ice and snow, a kind farmer, and a warm fire.
  winter: piece({ beat: .31, room: .14, sections: [
    play(ALONE, lead('musicBox', .7, { transpose: 12 }), pad(), snow(), bass(.35), wind(.7)),
    play(ALONE, lead('clarinet', .5), second('strings', .24), snow(), bass(.4), wind(.7)),
    play(DUCKLING, lead('oboe', .5), second('cello', .32), guitar(), bass(.45)),
    play(DUCKLING, lead('cello', .5, { transpose: -12 }), lead('musicBox', .35, { transpose: 12, pan: .4 }), guitar(), pad(.11), bass(.45)),
  ] }),
  // Apple blossom, and wings that carry him.
  spring: piece({ beat: .25, transpose: 2, sections: [
    play(DUCKLING, lead('flute', .5), harp(), bass(.45), sparkle()),
    play(SWAN, lead('strings', .4), lead('clarinet', .28, { pan: .3 }), water(), bass(), shaker()),
    play(WADDLE, lead('marimba', .85), second('flute', .24), picks(), bass(), drum(.18), shaker()),
    play(SWAN_HOME, lead('flute', .48), second('horn', .26), water(), bass(), drum(.18), sparkle()),
  ] }),
  // Still water, and somebody beautiful in it.
  reflection: piece({ beat: .31, transpose: 2, room: .15, sections: [
    play(DUCKLING, lead('clarinet', .5), water(.26), bass(.4)),
    play(DUCKLING, lead('clarinet', .35), lead('cello', .42, { transpose: -12, pan: .25 }), harp(), pad(), bass(.4), sparkle(.1)),
    play(SWAN, lead('cello', .6), second('strings', .24), water(.24), bass(.45), sparkle()),
    play(SWAN_HOME, lead('strings', .4), lead('flute', .28, { pan: .3 }), second('horn', .26), water(), bass(.5), sparkle()),
  ] }),
  // Gliding side by side: his tune and theirs, all together.
  home: piece({ beat: .29, transpose: 4, room: .13, sections: [
    play(SWAN, lead('cello', .6), pad(), water(.24), bass(.45), sparkle()),
    play(DUCKLING, lead('clarinet', .48), second('cello', .32), harp(), bass(.45), shaker(.07)),
    play(SWAN, lead('voice', .5), second('strings', .24), water(), bass(.45), sparkle()),
    play(SWAN_HOME, lead('strings', .4), lead('clarinet', .26, { pan: .25 }), second('horn', .28), water(), bass(.5), drum(.18), sparkle()),
  ] }),
});
