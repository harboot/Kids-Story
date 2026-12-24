import { bars, lead, play, theme } from '../../core/score-parts.js';

// The background music of "Aladdin and the Magic Lamp" (core/score.js): a small desert band
// of a lute, a reed flute, a long zither, hand drums and a tambourine. No strings, no soft
// chords and no bass: only bare fifths under a tune in the hijaz scale (D, E flat, F sharp).
// All tunes are new.
const D5 = [50, 57, 62], G5 = [43, 50, 55], C5 = [48, 55, 60], A5 = [45, 52, 57];

/** A tune whose empty bars are filled by an `answer`, written as one bar of text. */
const calling = (chords, song, answer) => {
  const { tunes, ...rest } = theme(4, chords, song), [reply] = bars(answer);
  return { ...rest, tunes: { ...tunes, answer: tunes.song.map(bar => (bar.length ? [] : reply)) } };
};

// The seller calls, the street answers.
const CALL = calling([D5, D5, G5, D5, D5, C5, C5, D5], '74:1.5 75:.5 78 79 | -:4 | 79:.5 78:.5 75 74:2 | -:4 | 81:1.5 79:.5 78 75 | 72 74:.5 75:.5 78 75 | 79:.5 78:.5 75:.5 74:.5 72:2 | 74:3 -', '62:.5 63:.5 66:.5 63:.5 62 57');
// Aladdin runs through the crowd.
const RUN = theme(4, [D5, G5, D5, C5, G5, D5, C5, D5], '74:.5 75:.5 78:.5 79:.5 81 78 | 82:.5 81:.5 79:.5 78:.5 79:2 | 81:.5 79:.5 78:.5 75:.5 78 74 | 72:.5 74:.5 75:.5 72:.5 74:2 | 79:.5 81:.5 82:.5 81:.5 79 86 | 81:.5 79:.5 78 81:2 | 79:.5 78:.5 75:.5 78:.5 75 72 | 74:3 -');
// The silk unrolls: long, slow notes.
const SILK = theme(4, [D5, D5, G5, G5, A5, D5], '81:3 79:.5 78:.5 | 79:2 78 75 | 82:3 81:.5 79:.5 | 81:2 79:2 | 76 79:.5 78:.5 75 73 | 74:4');

const down = { transpose: -12 };
/** Three, three and two: the walking beat of the bazaar. */
const drums = (level = .8) => ({ instrument: 'taganing', level, pan: .2, hits: [[0, 45], [1.5, 57, .5, .7], [2, 57, .5, .35], [3, 57, .5, .8], [3.5, 57, .5, .3]] });
const busy = (level = .5) => ({ instrument: 'taganing', level, pan: -.3, hits: [[.5, 62, .5, .5], [.75, 62, .5, .4], [1, 62, .5, .6], [2.5, 62, .5, .5], [2.75, 62, .5, .5], [3.25, 62, .5, .4]] });
const jingle = (level = .16) => ({ instrument: 'tambourine', level, pan: .5, hits: [[1.5, 60], [3, 60, .5, .8]] });
const zither = (level = .3) => ({ instrument: 'guzheng', level, pan: .35, pattern: [[0, 0, 1], [.5, 1, 1, .6], [1.5, 2, 1, .8], [2.5, 1, 1, .6], [3, 2, 1, .8]] });
const shimmer = (level = .28) => ({ instrument: 'guzheng', level, pan: .35, pattern: Array.from({ length: 8 }, (_, i) => [i / 2, i % 6, 1.5, .5 + .08 * i]) });

const piece = score => Object.freeze({ beatsPerBar: 4, room: .13, loudness: .019, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  bazaar: piece({ beat: .42, sections: [
    play(CALL, lead('hasapi', 1), { instrument: 'taganing', tune: 'answer', level: .6, pan: .3 }, drums(.7), jingle()),
    play(RUN, lead('mandolin', .6), zither(), drums(), busy(), jingle()),
    play(SILK, lead('sulim', .75), shimmer(), { ...drums(.4), every: 2 }),
    play(RUN, lead('hasapi', 1), lead('sulim', .4, { pan: .4 }), { ...lead('mandolin', .3), ...down }, drums(.9), busy(.6), jingle(.2)),
  ] }),
});
