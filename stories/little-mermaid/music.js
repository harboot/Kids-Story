import { lead, second, play } from '../../core/score-parts.js';

// The background music of "The Little Mermaid" (core/score.js): only a harp, her humming
// voice, a soft choir, a music box and the sea. No bass, no drums, and room for silence.
// One melody, her song, runs through the story. When the witch takes her voice, the voice
// is gone from the music too: the music box remembers the song, until the last scene.
// Tunes list one bar per line as [beat, pitch, beats]; 60 is middle C.
const F = [53, 57, 60], Dm = [50, 57, 62], Bb = [46, 53, 58], C = [48, 55, 60], C7 = [48, 58, 64], Am = [45, 52, 60], Gm = [43, 55, 58];
const A7 = [45, 55, 61], Eb = [51, 58, 63];

// Her song, first half (A): asking the first time, answering the second.
const SONG_OPENING = [
  [[0, 72, 1], [1, 69, 1], [2, 72, 1]],
  [[0, 74, 1.5], [1.5, 72, .5], [2, 69, 1]],
  [[0, 70, 1], [1, 74, 1], [2, 77, 1]],
  [[0, 76, 1.5], [1.5, 74, .5], [2, 72, 1]],
  [[0, 72, 1], [1, 77, 1], [2, 81, 1]],
  [[0, 79, .5], [.5, 81, .5], [1, 77, 1], [2, 74, 1]],
];
const SONG_LOW = [[[0, 65, 3]], [[0, 65, 3]], [[0, 62, 2], [2, 65, 1]], [[0, 64, 3]], [[0, 69, 3]], [[0, 65, 3]]];
const SONG_ASK = {
  chords: [F, Dm, Bb, C, F, Dm, Gm, C7],
  tunes: {
    song: [...SONG_OPENING, [[0, 74, 1.5], [1.5, 72, .5], [2, 70, 1]], [[0, 72, 2], [2, 67, 1]]],
    second: [...SONG_LOW, [[0, 70, 2], [2, 67, 1]], [[0, 64, 3]]],
  },
};
const SONG_ANSWER = {
  chords: [F, Dm, Bb, C, F, Dm, C7, F],
  tunes: {
    song: [...SONG_OPENING, [[0, 76, 1], [1, 79, 1], [2, 76, 1]], [[0, 77, 2.6]]],
    second: [...SONG_LOW, [[0, 70, 2], [2, 67, 1]], [[0, 69, 3]]],
  },
};

// Her song, second half (B): long notes that reach up, as she longs for the world above.
const LONGING = {
  chords: [Bb, C, Am, Dm, Gm, C7, F, C7],
  tunes: {
    song: [
      [[0, 82, 2], [2, 81, 1]], [[0, 79, 2], [2, 76, 1]], [[0, 81, 2], [2, 79, 1]], [[0, 77, 2.8]],
      [[0, 74, 1], [1, 77, 1], [2, 82, 1]], [[0, 81, .5], [.5, 79, 1.5], [2, 76, 1]], [[0, 77, 1], [1, 81, 1], [2, 84, 1]], [[0, 79, 2.6]],
    ],
    second: [
      [[0, 74, 3]], [[0, 72, 2], [2, 67, 1]], [[0, 72, 3]], [[0, 69, 2], [2, 65, 1]],
      [[0, 70, 3]], [[0, 70, 2], [2, 67, 1]], [[0, 69, 3]], [[0, 70, 2], [2, 64, 1]],
    ],
  },
};

// The same song turned to minor for the storm.
const STORM = {
  chords: [Dm, Bb, Gm, A7, Dm, Gm, A7, Dm],
  tunes: {
    song: [
      [[0, 74, 1.5], [1.5, 76, .5], [2, 77, 1]], [[0, 74, 2], [2, 70, 1]], [[0, 70, 1.5], [1.5, 72, .5], [2, 74, 1]], [[0, 73, 2], [2, 69, 1]],
      [[0, 74, 1], [1, 77, 1], [2, 81, 1]], [[0, 79, 1.5], [1.5, 77, .5], [2, 74, 1]], [[0, 76, 1], [1, 73, 1], [2, 76, 1]], [[0, 74, 2.8]],
    ],
    second: [[[0, 65, 3]], [[0, 65, 3]], [[0, 62, 3]], [[0, 64, 3]], [[0, 69, 3]], [[0, 70, 3]], [[0, 67, 3]], [[0, 65, 3]]],
  },
};

// The sea witch: tiptoeing and a little crooked, more curious than scary.
const WITCH = {
  chords: [Dm, Dm, Eb, A7, Dm, Gm, A7, Dm],
  tunes: {
    song: [
      [[0, 62, .5], [1, 65, .5], [1.5, 69, .5], [2, 68, .5]], [[0, 69, .5], [1, 65, .5], [2, 62, .5]],
      [[0, 63, .5], [1, 67, .5], [1.5, 70, .5], [2, 69, .5]], [[0, 67, .5], [1, 64, .5], [2, 61, .5]],
      [[0, 62, .5], [1, 65, .5], [1.5, 69, .5], [2, 74, .5]], [[0, 74, .5], [.5, 72, .5], [1, 70, .5], [2, 67, .5]],
      [[0, 69, .5], [1, 64, .5], [1.5, 67, .5], [2, 61, .5]], [[0, 62, 1]],
    ],
  },
};

// A quick palace waltz for the dances.
const DANCE = {
  chords: [F, C7, C7, F, Bb, F, C7, F],
  tunes: {
    song: [
      [[0, 77, .5], [.5, 81, .5], [1, 84, 1], [2, 81, 1]], [[0, 79, .5], [.5, 82, .5], [1, 84, 1], [2, 79, 1]],
      [[0, 76, .5], [.5, 79, .5], [1, 82, 1], [2, 79, 1]], [[0, 81, 1], [1, 77, 1], [2, 72, 1]],
      [[0, 74, .5], [.5, 77, .5], [1, 82, 1], [2, 81, .5], [2.5, 79, .5]], [[0, 81, .5], [.5, 79, .5], [1, 77, 1], [2, 81, 1]],
      [[0, 79, .5], [.5, 81, .5], [1, 79, .5], [1.5, 76, .5], [2, 74, .5], [2.5, 76, .5]], [[0, 77, 2]],
    ],
    second: [[[0, 69, 3]], [[0, 70, 3]], [[0, 67, 3]], [[0, 69, 3]], [[0, 70, 3]], [[0, 69, 3]], [[0, 70, 2], [2, 67, 1]], [[0, 69, 2]]],
  },
};

// The open sea: four wide chords without a tune.
const SEA = { chords: [[41, 57, 60, 64], [46, 57, 62, 65], [50, 57, 60, 65], [48, 55, 62, 64]] };
const DEEP = { chords: [[38, 57, 62, 65], [46, 58, 62, 65], [43, 58, 62, 67], [45, 57, 61, 64]] };

const up = { transpose: 12 }, down = { transpose: -12 };
/** The harpist's hand sweeps over all the strings. */
const sweep = (level = .4, every = 1) => ({ instrument: 'harp', level, pan: .3, every, pattern: Array.from({ length: 11 }, (_, i) => [i * .16, i, 1.5, .55 + i * .04]) });
const harpSlow = (level = .45) => ({ instrument: 'harp', level, pan: .35, pattern: [[0, 0, 2.5], [1, 2, 1.5, .7], [2, 4, 1, .8]] });
const harpRoll = (level = .4) => ({ instrument: 'harp', level, pan: .35, pattern: [[0, 0, 3], [.1, 1, 3], [.2, 2, 3], [.3, 3, 3], [.4, 4, 3]] });
const harpStorm = (level = .5) => ({ instrument: 'harp', level, pan: .35, pattern: Array.from({ length: 12 }, (_, i) => [i / 4, [0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1][i], .5, i % 3 ? .7 : 1]) });
const waltz = (instrument, level = .3, more) => ({ instrument, level, pan: .3, pattern: [[0, 0, 1], [1, 1, .6, .8], [1, 2, .6, .8], [2, 1, .5, .6], [2, 2, .5, .6]], ...more });
const choir = (level = .3) => ({ instrument: 'choir', level, pan: -.2, pattern: [[0, 1, 2.9], [0, 2, 2.9], [0, 3, 2.9, .7]] });
const deepChoir = (level = .4) => ({ instrument: 'choir', level, pattern: [[0, 1, 2.9], [0, 2, 2.9]], ...down });
const waves = (level = .9) => ({ instrument: 'wave', level, pan: -.4, every: 2, hits: [[0, 60, 6]] });
const drops = (level = .16) => ({ instrument: 'glockenspiel', level, pan: .6, every: 2, transpose: 24, pattern: [[1.5, 2, 1], [2.2, 1, 1, .7], [3.4, 3, 1, .5]] });

const piece = score => Object.freeze({ beatsPerBar: 3, room: .24, loudness: .018, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  // Deep blue water, then she begins to hum.
  underTheSea: piece({ beat: .88, sections: [
    play(SEA, sweep(.5), choir(.34), waves(.7)),
    play(SONG_ASK, lead('voice', .9), harpSlow(.4)),
    play(LONGING, lead('voice', .9), second('voice', .35), sweep(.3, 2), choir(.14)),
  ] }),
  // An old music box, all alone at first.
  treasures: piece({ beat: .78, transpose: 2, loudness: .015, sections: [
    play(SONG_ASK, lead('musicBox', 1, up)),
    play(SEA, sweep(.45), choir(.3), drops()),
    play(SONG_ANSWER, lead('voice', .7), lead('musicBox', .5, { ...up, pan: .4 }), harpRoll(.3)),
  ] }),
  // The birthday on the ship: a bright little dance.
  birthday: piece({ beat: .46, transpose: 2, loudness: .022, sections: [
    play(DANCE, lead('harp', 1), waltz('musicBox', .22, up)),
    play(DANCE, lead('musicBox', .9, up), waltz('harp', .45), drops()),
    play(LONGING, lead('voice', .85), harpRoll(.4), choir(.16)),
    play(DANCE, lead('harp', .9, up), second('musicBox', .4), waltz('harp', .4)),
  ] }),
  // The sea roars; the choir is low and the harp tumbles.
  storm: piece({ beat: .55, loudness: .026, sections: [
    play(DEEP, sweep(.6), deepChoir(.8), waves(2.4)),
    play(STORM, lead('voice', .85), harpStorm(), deepChoir(.55), waves(2)),
    play(LONGING, lead('voice', .95), harpSlow(.4), waves(1.2)),
    play(STORM, lead('harp', .8, up), harpStorm(.5), deepChoir(.8), waves(2.4)),
  ] }),
  // Morning on the sand: her voice and the waves, nothing else.
  beach: piece({ beat: .96, transpose: -2, loudness: .015, sections: [
    play(SONG_ASK, lead('voice', .9), waves(1.1)),
    play(SONG_ANSWER, lead('harp', .9), waves(.8), choir(.12)),
    play(SEA, sweep(.35), waves(1), choir(.22)),
  ] }),
  // Evening lights over the water.
  palace: piece({ beat: .9, loudness: .016, sections: [
    play(LONGING, lead('voice', .85), harpRoll(.45)),
    play(SEA, sweep(.4), choir(.32), drops()),
    play(SONG_ANSWER, lead('harp', .9), second('choir', .4), drops(.12)),
  ] }),
  // The witch plucks low strings. Then the voice sings once more, and is gone.
  cave: piece({ beat: .58, room: .32, loudness: .017, sections: [
    play(WITCH, lead('harp', 1.1), drops(.2)),
    play(WITCH, lead('musicBox', .7), lead('harp', .6, down), deepChoir(.4)),
    play(SONG_ASK, lead('voice', .95), harpSlow(.25)),
    play(SONG_ASK, lead('musicBox', .8, up)),
  ] }),
  // The palace dances. She has no voice: only harp and music box from here on.
  garden: piece({ beat: .4, transpose: 2, loudness: .023, sections: [
    play(DANCE, lead('harp', 1, up), waltz('harp', .5)),
    play(DANCE, lead('musicBox', .9, up), waltz('harp', .5), drops()),
    play(SONG_ANSWER, lead('musicBox', .8, up), harpRoll(.35)),
    play(DANCE, lead('harp', .9), lead('musicBox', .5, { ...up, pan: .4 }), waltz('harp', .45), drops()),
  ] }),
  // Everybody dances, and in between there is her own quiet song.
  party: piece({ beat: .45, loudness: .02, sections: [
    play(DANCE, lead('musicBox', .9, up), waltz('harp', .5)),
    play(SONG_ASK, lead('musicBox', .8, up)),
    play(LONGING, lead('harp', .9), choir(.22), waves(.7)),
    play(DANCE, lead('harp', 1, up), waltz('musicBox', .2, up), waltz('harp', .35)),
  ] }),
  // Light as air: her voice is back, and it is not alone.
  air: piece({ beat: .88, transpose: 4, room: .3, sections: [
    play(SEA, sweep(.45), choir(.5), drops()),
    play(SONG_ANSWER, lead('voice', .9), second('voice', .45), harpRoll(.4), choir(.18)),
    play(LONGING, lead('voice', .7), lead('choir', .3, up), sweep(.35), drops(.18)),
  ] }),
});
