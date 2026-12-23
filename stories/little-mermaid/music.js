// The background music of "The Little Mermaid" (core/score.js): one waltz melody, her
// song, returns in every scene with other instruments, another tempo and another mood.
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

// What the instruments play under the tunes. Voice 0 is the chord's lowest pitch.
const lead = (instrument, level = 1, more) => ({ instrument, tune: 'song', level, pan: -.15, ...more });
const second = (instrument, level = .3, more) => ({ instrument, tune: 'second', level, pan: .3, ...more });
const harpRun = (level = .4) => ({ instrument: 'harp', level, pan: .35, pattern: [[0, 0, 1], [.5, 1, 1], [1, 2, 1], [1.5, 3, 1, 1.1], [2, 4, 1], [2.5, 2, .5, .8]] });
const harpSlow = (level = .45) => ({ instrument: 'harp', level, pan: .35, pattern: [[0, 0, 2], [1, 2, 1.5, .8], [2, 4, 1, .9]] });
const harpRoll = (level = .4) => ({ instrument: 'harp', level, pan: .35, pattern: [[0, 1, 3], [.12, 2, 3], [.24, 3, 3], [.36, 4, 3]] });
const waltz = (instrument, level = .3, more) => ({ instrument, level, pan: .3, pattern: [[1, 1, .6], [1, 2, .6], [2, 1, .5, .8], [2, 2, .5, .8]], ...more });
const bass = (level = .6) => ({ instrument: 'bass', level, pattern: [[0, 0, 1.8]] });
const bassWalk = (level = .6) => ({ instrument: 'bass', level, pattern: [[0, 0, .9], [2, 1, .7, .6]] });
const pad = (level = .16) => ({ instrument: 'strings', level, pan: -.3, pattern: [[0, 1, 3], [0, 2, 3], [0, 3, 3, .7]] });
const drum = (level = .3) => ({ instrument: 'drum', level, hits: [[0, 43], [2, 50, .5, .45]] });
const shaker = (level = .1) => ({ instrument: 'shaker', level, pan: .5, hits: [[1, 60], [2, 60, .5, .7], [2.5, 60, .5, .4]] });
const waves = (level = .5) => ({ instrument: 'wave', level, pan: -.4, every: 4, hits: [[0, 60, 11]] });
const twinkle = (level = .15) => ({ instrument: 'glockenspiel', level, pan: .6, every: 2, transpose: 24, pattern: [[1.5, 1, 1], [2, 2, 1, .8], [2.5, 3, 1, .6]] });

const play = (theme, ...parts) => ({ ...theme, parts });
const piece = score => Object.freeze({ beatsPerBar: 3, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  // Calm blue water: the flute sings, then the marimba plays like bubbles.
  underTheSea: piece({ beat: .5, sections: [
    play(SONG_ASK, lead('flute', .75), harpRun(), bass()),
    play(SONG_ANSWER, lead('marimba', 1), second('flute', .3), harpSlow(), bass(), shaker()),
    play(LONGING, lead('flute', .75), pad(), harpRun(.45), bass(), twinkle()),
    play(SONG_ANSWER, lead('musicBox', .7, { transpose: 12 }), second('strings', .3), waltz('marimba', .35), bassWalk(), shaker(), drum(.2)),
  ] }),
  // The old music box plays her song, and curious marimbas answer.
  treasures: piece({ beat: .48, transpose: 2, sections: [
    play(SONG_ASK, lead('musicBox', .9), harpSlow(.35), bass(.45)),
    play(SONG_ANSWER, lead('musicBox', .9), second('flute', .35), waltz('marimba', .4), bass(), shaker(.08)),
    play(LONGING, lead('marimba', 1), second('strings', .3), harpRun(.4), bassWalk(), twinkle()),
    play(SONG_ASK, lead('flute', .7), waltz('musicBox', .22, { transpose: 12 }), harpSlow(.4), bass(), shaker()),
  ] }),
  // A birthday under the stars: lanterns, dancing sailors and bells.
  birthday: piece({ beat: .42, transpose: 2, sections: [
    play(SONG_ANSWER, lead('flute', .75), waltz('harp', .4), bassWalk(), shaker(), twinkle()),
    play(DANCE, lead('marimba', 1), second('strings', .3), waltz('harp', .4), bassWalk(), drum(), shaker(.13)),
    play(LONGING, lead('flute', .75), pad(.18), harpRun(.45), bass(), twinkle(.15)),
    play(DANCE, lead('glockenspiel', .5), second('flute', .4), waltz('marimba', .4), bassWalk(), drum(), shaker(.13)),
  ] }),
  // Rolling waves in minor; when she holds him, her own song comes back.
  storm: piece({ beat: .4, room: .13, sections: [
    play(STORM, lead('strings', .7), harpRun(.45), bassWalk(.8), drum(.55), waves(.8)),
    play(STORM, lead('flute', .75), second('strings', .4), harpRun(.45), bassWalk(.8), drum(.55), shaker(.1), waves(.8)),
    play(LONGING, lead('strings', .7), second('flute', .3), harpRun(.45), bass(.7), drum(.3), waves(.7)),
    play(STORM, lead('marimba', .9), second('strings', .4), pad(.14), bassWalk(.8), drum(.5), waves(.8)),
  ] }),
  // A quiet morning on the sand.
  beach: piece({ beat: .56, transpose: -2, sections: [
    play(SONG_ASK, lead('harp', .9), pad(.12), bass(.45), waves()),
    play(SONG_ANSWER, lead('flute', .75), harpSlow(), bass(.5), waves()),
    play(LONGING, lead('strings', .55), second('harp', .5), harpRun(.35), bass(.5), waves()),
    play(SONG_ANSWER, lead('flute', .7), second('marimba', .5), harpSlow(), pad(.1), bass(.5), waves()),
  ] }),
  // Evening lights over the water: she dreams of the palace.
  palace: piece({ beat: .56, room: .13, sections: [
    play(LONGING, lead('flute', .7), harpRoll(), pad(.12), bass(.5)),
    play(SONG_ASK, lead('musicBox', .8), second('strings', .35), harpSlow(.4), bass(.5), twinkle(.09)),
    play(LONGING, lead('strings', .6), second('flute', .35), harpRun(.4), bass(.55), twinkle(.1)),
    play(SONG_ANSWER, lead('harp', .9), second('strings', .3), pad(.1), bass(.5)),
  ] }),
  // The witch tiptoes on low marimbas; then the voice leaves on a music box.
  cave: piece({ beat: .46, room: .15, sections: [
    play(WITCH, lead('marimba', 1), { instrument: 'bass', level: .6, pattern: [[0, 0, .6], [2, 1, .5, .6]] }, shaker(.07)),
    play(WITCH, lead('marimba', .9), lead('musicBox', .35, { transpose: 12, pan: .4 }), pad(.14), bassWalk(), drum(.3), shaker(.08)),
    play(LONGING, lead('flute', .75), harpRun(.4), pad(.12), bass(.5)),
    play(SONG_ASK, lead('musicBox', .8, { transpose: 12 }), second('strings', .28), harpRoll(.3), bass(.4)),
  ] }),
  // The palace orchestra: she dances and everyone smiles.
  garden: piece({ beat: .37, transpose: 2, sections: [
    play(DANCE, lead('flute', .75), waltz('harp', .45), bassWalk(), shaker()),
    play(DANCE, lead('strings', .6), second('flute', .4), waltz('marimba', .4), bassWalk(.7), drum(), shaker(.12)),
    play(SONG_ANSWER, lead('marimba', 1), second('strings', .35), waltz('harp', .45), bassWalk(), drum(.25), twinkle()),
    play(LONGING, lead('flute', .7), pad(.16), harpRun(.45), bass(), twinkle(.1)),
    play(DANCE, lead('flute', .6), lead('glockenspiel', .3, { pan: .4 }), second('strings', .35), waltz('harp', .45), bassWalk(.7), drum(), shaker(.12)),
  ] }),
  // A party for everyone else: a dance, then her own quiet song in between.
  party: piece({ beat: .44, sections: [
    play(DANCE, lead('marimba', 1), waltz('harp', .4), bassWalk(), drum(.25), shaker()),
    play(SONG_ASK, lead('flute', .75), pad(.15), harpSlow(.4), bass(.5)),
    play(LONGING, lead('strings', .6), second('harp', .5), harpRun(.35), bass(.55)),
    play(DANCE, lead('flute', .65), second('strings', .35), waltz('marimba', .35), bassWalk(), drum(.22), shaker()),
  ] }),
  // Sunrise: light as air, and higher than before.
  air: piece({ beat: .54, transpose: 4, room: .16, sections: [
    play(SONG_ASK, lead('harp', .9), pad(.14), bass(.4), twinkle(.09)),
    play(LONGING, lead('flute', .7), pad(.16), harpRun(.42), bass(.5), twinkle(.12)),
    play(SONG_ANSWER, lead('strings', .55), lead('musicBox', .4, { transpose: 12, pan: .4 }), harpRun(.42), bass(.5)),
    play(SONG_ANSWER, lead('flute', .7), second('strings', .35), harpRoll(.42), bass(.5), twinkle(.12)),
  ] }),
});
