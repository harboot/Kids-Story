import { bars, lead, play, theme } from '../../core/score-parts.js';

// The background music of "Thor and the Missing Hammer" (core/score.js): a barrel drum,
// brass in bare fifths, an anvil and deep voices that shout. No bass, no strings, no soft
// chords. The brass calls and the drums answer, with silence in between. The quiet scenes
// have a lyre and a whistle, and hardly anything else. All tunes are new.
const D5 = [38, 45, 50], C5 = [36, 43, 48], F5 = [41, 48, 53], G5 = [43, 50, 55], A5 = [45, 52, 57], B5 = [46, 53, 58];

/** A tune whose empty bars are filled by an `answer`, written as one bar of text. */
const calling = (beatsPerBar, chords, song, answer) => {
  const { tunes, ...rest } = theme(beatsPerBar, chords, song), [reply] = bars(answer);
  return { ...rest, tunes: { ...tunes, answer: tunes.song.map(bar => (bar.length ? [] : reply)) } };
};

const RAID = calling(4, [D5, D5, C5, C5, F5, C5, C5, D5], '62:1.5 62:.5 69:2 | -:4 | 60:1.5 60:.5 67:2 | -:4 | 72:1.5 69:.5 65 69 | 67:.5 65:.5 64 60:2 | 60 64 67 64 | 62:3 -', '45 45:.5 45:.5 48:.5 48:.5 41');
const GLORY = theme(4, [D5, D5, G5, D5, G5, D5, C5, D5], '69 74:1.5 69:.5 74 | 78:3 76 | 74 79:1.5 74:.5 79 | 81:4 | 83:1.5 81:.5 79 76 | 78 76 74:2 | 72 76 79 76 | 74:4');
// Where is it? Nobody answers, only a grumpy tuba.
const LOST = calling(4, [D5, D5, D5, D5, F5, A5], '69 - - 68:.5 69:.5 | -:4 | 74 - - 73:.5 74:.5 | -:4 | 77 76 74 72 | 69:2 -:2', '- 50:.5 -:.5 49:.5 -:.5 50');
const LOKI = calling(4, [D5, D5, D5, D5, G5, D5], '74:.5 -:.5 77:.5 76:.5 74:.5 -:.5 69 | -:4 | 74:.5 -:.5 77:.5 76:.5 79:.5 -:.5 81 | -:4 | 82:.5 81:.5 79:.5 77:.5 76 73 | 74 -:3', '- 62:.5 -:.5 61:.5 62:.5 -');
// The giant limps through the snow: five beats in a bar.
const THRYM = theme(5, [D5, D5, D5, A5, B5, G5, A5, D5], '50:2 53 50 48 | 50:3 -:2 | 50:2 53 55 56 | 57:3 -:2 | 58:2 57 55 53 | 55:2 53 50 48 | 45:2 48 50 52 | 50:3 -:2');
// Ho, ho, ho! His laugh falls down the stairs.
const LAUGH = theme(5, [D5, C5, D5, C5, B5, C5, D5, D5], '62 62 60 57 53 | 55 55 52 48:2 | 62 62 65 62 57 | 60 55 52 55:2 | 58 58 62 65 62 | 60 60 64 67 64 | 62 57 53 50 53 | 50:3 -:2');
const FREYA = theme(4, [G5, G5, C5, G5, G5, C5, D5, G5], '74:1.5 76:.5 79 78 | 74:2 71:2 | 72:1.5 74:.5 76 79 | 74:4 | 79:1.5 81:.5 83 81 | 79:2 76:2 | 74 72 71 69 | 67:4');
const NO = theme(4, [D5, D5], '62:.5 62:2.5 - | -:4');
const BRIDE = theme(4, [F5, B5, C5, F5, F5, G5, C5, F5], '65 69:.5 69:.5 72:2 | 70 74:.5 74:.5 77:2 | 76 72:.5 72:.5 67 70 | 69:3 - | 77 76:.5 74:.5 72 69 | 70 74:.5 70:.5 67:2 | 64 67 72 70 | 69:3 -');
const GOATS = theme(4, [D5, C5, D5, C5, B5, G5, A5, D5], '74:.5 74:.5 77 81 77 | 79:.5 77:.5 76 72:2 | 74:.5 74:.5 77 81 86 | 84:3 - | 86:.5 84:.5 82 81 77 | 79 82 81 79 | 77 76 74 73 | 74:3 -');
const FEAST = theme(3, [D5, C5, D5, G5, G5, D5, C5, D5], '74 78 81 | 79 76 72 | 74 78 81 | 83:2 81 | 79 83 86 | 81 78 74 | 72 76 79 | 74:2 -');
const TABLE = theme(3, [G5, G5, D5, D5, C5, G5, A5, D5], '71:1.5 74:.5 79 | 78:.5 76:.5 74 71 | 69:1.5 74:.5 78 | 81:2 78 | 76 72 76 | 74 71 74 | 73:.5 74:.5 76 79 | 74:2 -');
const STORM = { chords: [D5, D5, C5, D5] };

const up = { transpose: 12 }, down = { transpose: -12 }, fifth = { transpose: -5, pan: .25 };
const answer = (instrument, level = 1, more) => ({ instrument, tune: 'answer', level, ...more });
const boom = (level = 1) => ({ instrument: 'bigDrum', level, hits: [[0, 43], [1.5, 43, .5, .6], [2, 43, .5, .85]] });
const single = (level = 1, every = 1) => ({ instrument: 'bigDrum', level, every, hits: [[0, 43]] });
const toms = (level = .6) => ({ instrument: 'drum', level, pan: .3, hits: [[2.5, 52, .5, .6], [2.75, 52, .5, .6], [3, 48], [3.5, 45, .5, .9]] });
const gallop = (level = .6) => ({ instrument: 'drum', level, pan: .2, hits: [0, 1, 2, 3].flatMap(beat => [[beat, 45], [beat + .5, 52, .5, .5], [beat + .75, 52, .5, .7]]) });
const roll = (level = .7) => ({ instrument: 'drum', level, hits: Array.from({ length: 16 }, (_, i) => [i / 4, 45 + (i % 3) * 2, .5, .35 + i * .04]) });
const anvil = (level = .3) => ({ instrument: 'anvil', level, pan: -.5, hits: [[3, 81], [3.5, 81, .5, .6]] });
const ho = (level = .5) => ({ instrument: 'men', level, pattern: [[0, 1, .7], [0, 2, .7], [2, 1, .7, .8], [2, 2, .7, .8]] });
const drone = (level = .4) => ({ instrument: 'men', level, pattern: [[0, 1, 3.8], [0, 2, 3.8]] });
const lyre = (level = .4) => ({ instrument: 'hasapi', level, pan: .3, transpose: 12, pattern: [[0, 0, 1.5], [1, 1, 1, .7], [2, 2, 1, .8], [3, 1, 1, .6]] });
const pomp = (level = .5) => ({ instrument: 'tuba', level, pattern: [[0, 0, .5], [1, 2, .4, .6], [2, 1, .5, .9], [3, 2, .4, .6]] });
const stomp3 = (level = .8) => [{ instrument: 'bigDrum', level, hits: [[0, 43]] }, { instrument: 'clap', level: level * .5, hits: [[1, 60], [2, 60, .5, .8]] }];

const piece = score => Object.freeze({ beatsPerBar: 4, room: .17, loudness: .025, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  // The hammer flies: brass, boom, clang.
  training: piece({ beat: .48, sections: [
    play(RAID, lead('horn', .8), lead('horn', .6, fifth), single(1.1), answer('bigDrum', .9), anvil()),
    play(GLORY, lead('trumpet', .65), lead('horn', .5, fifth), boom(), toms(), ho()),
    play(RAID, lead('trumpet', .7, up), lead('horn', .7), lead('tuba', .5, down), boom(1.1), answer('drum', 1), anvil(.4), ho(.6)),
  ] }),
  // An empty room. A question, a pause, a grumble.
  missing: piece({ beat: .46, loudness: .013, sections: [
    play(LOST, lead('whistle', .7), answer('tuba', .8)),
    play(LOST, lead('hasapi', 1), answer('tuba', .8), single(.4, 2)),
    play(RAID, lead('whistle', .6, up), answer('hasapi', .9, up)),
    play(LOST, lead('tuba', .8, { transpose: -24 }), answer('whistle', .6, { transpose: 24 }), single(.5, 2)),
  ] }),
  // Loki tiptoes on the lyre, then spreads his feathers.
  search: piece({ beat: .4, loudness: .016, sections: [
    play(LOKI, lead('hasapi', 1.1), answer('tuba', .6)),
    play(LOKI, lead('whistle', .65), answer('hasapi', 1), single(.4, 2)),
    play(LOST, lead('hasapi', 1), answer('tuba', .7)),
    play(LOKI, lead('hasapi', 1), lead('whistle', .4, { pan: .4 }), answer('drum', .7, down)),
    play(FREYA, lead('whistle', .7), drone(.25), { instrument: 'wave', level: 1, every: 2, hits: [[0, 60, 8]] }),
  ] }),
  giant: piece({ beat: .46, beatsPerBar: 5, room: .24, loudness: .026, sections: [
    play(THRYM, lead('tuba', .9), { instrument: 'bigDrum', level: 1.1, hits: [[0, 43], [3, 43, .5, .7]] }),
    play(LAUGH, lead('men', .9), lead('horn', .5), { instrument: 'bigDrum', level: 1.1, hits: [[0, 43], [2, 43, .5, .6], [3, 43, .5, .8]] }, { instrument: 'anvil', level: .3, hits: [[4, 76]] }),
    play(THRYM, lead('horn', .7, up), lead('men', .7), lead('tuba', .6), { instrument: 'bigDrum', level: 1.2, hits: [[0, 43], [3, 43], [4, 43, .5, .7]] }),
  ] }),
  // A gentle lyre, until she says no.
  freya: piece({ beat: .48, loudness: .017, sections: [
    play(FREYA, lead('hasapi', 1.1)),
    play(FREYA, lead('whistle', .6), lyre()),
    play(NO, lead('trumpet', 1), lead('horn', 1, fifth), lead('tuba', .9, down), lead('bigDrum', 1.4, { transpose: -19 })),
    play(FREYA, lead('hasapi', 1), drone(.2)),
  ] }),
  // A wedding march for a tuba in a white dress.
  bride: piece({ beat: .42, loudness: .022, sections: [
    play(BRIDE, lead('tuba', .8, down), { instrument: 'clap', level: .4, hits: [[1, 60], [3, 60]] }),
    play(BRIDE, lead('trumpet', .6), pomp(), toms(.35)),
    play(LOKI, lead('hasapi', 1.1), answer('tuba', .8, down)),
    play(BRIDE, lead('whistle', .5, up), lead('tuba', .7, down), single(.8), { instrument: 'clap', level: .5, hits: [[1, 60], [2, 60, .5, .6], [2.5, 60, .5, .6], [3, 60]] }),
  ] }),
  chariot: piece({ beat: .3, loudness: .027, sections: [
    play(GOATS, lead('fiddle', .8), gallop(), single(.7)),
    play(RAID, lead('horn', .8), lead('horn', .6, fifth), gallop(.7), answer('bigDrum', .8), single(.9)),
    play(GOATS, lead('fiddle', .7), lead('whistle', .4, { ...up, pan: .4 }), gallop(.7), ho(.4)),
    play(GLORY, lead('trumpet', .7), lead('horn', .6, fifth), gallop(.8), boom(.9), ho()),
    play(GOATS, lead('fiddle', .75), gallop(.8), boom(.8), anvil(.35)),
  ] }),
  // Stamp, clap, clap: three beats, and everybody at the table joins in.
  feast: piece({ beat: .36, beatsPerBar: 3, loudness: .024, sections: [
    play(FEAST, lead('fiddle', .8), ...stomp3()),
    play(TABLE, lead('hasapi', 1), lead('tuba', .4, { transpose: -24 }), ...stomp3(.7)),
    play(FEAST, lead('men', .7, down), ...stomp3(1)),
    play(TABLE, lead('tuba', .8, { transpose: -24 }), { instrument: 'anvil', level: .3, hits: [[1, 81], [2, 81, .5, .7]] }),
    play(FEAST, lead('fiddle', .7), lead('men', .5, down), ...stomp3(1.1)),
  ] }),
  // The storm gathers, the hammer comes home.
  thunder: piece({ beat: .42, room: .24, loudness: .031, sections: [
    play(STORM, roll(.9), single(1.3), drone(.6)),
    play(RAID, lead('trumpet', .8), lead('horn', .7, fifth), lead('tuba', .6, down), boom(1.2), answer('bigDrum', 1.1), anvil(.5)),
    play(GLORY, lead('trumpet', .8), lead('horn', .6, fifth), boom(1.2), gallop(.6), ho(.7)),
    play(RAID, lead('trumpet', .7, up), lead('horn', .8), lead('tuba', .6, down), boom(1.3), roll(.45), answer('men', .7), anvil(.5)),
  ] }),
  // First drops of rain on the lyre, then the whole village sings.
  rainbow: piece({ beat: .48, loudness: .021, sections: [
    play(GLORY, lead('hasapi', 1.1), { instrument: 'wave', level: .8, every: 2, hits: [[0, 60, 8]] }),
    play(FREYA, lead('whistle', .65), lyre(.5), single(.6)),
    play(GLORY, lead('trumpet', .65), lead('men', .6, down), lead('horn', .5, fifth), boom(), toms(.5), anvil(.25)),
  ] }),
});
