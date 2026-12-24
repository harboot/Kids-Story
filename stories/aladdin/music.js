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
// The magician: a tune that creeps up by half steps, with a gap where he looks over his shoulder.
const CREEP = calling([D5, D5, D5, A5, G5, D5], '62 - 63 62 | -:4 | 66:.5 67:.5 66 63 - | -:4 | 70 69:.5 67:.5 66 63 | 62:2 -:2', '- - 74:.5 75:.5 73');
// The door opens: wide steps upward into the light.
const DOOR = theme(4, [D5, G5, C5, D5], '62:1.5 69:.5 74:2 | 74:1.5 79:.5 82:2 | 84:1.5 82:.5 79 78 | 81:4');
// The jewel garden: drops that fall far apart, and an echo that answers from the walls.
const DROPS = calling([D5, D5, G5, D5, C5, D5], '86:1.5 81:.5 78:2 | -:4 | 82:1.5 79:.5 74:2 | -:4 | 84 82:.5 79:.5 78:2 | 74:4', '- 78:.5 75:.5 74:2');
// Every tree lights up: little runs that climb a step higher each time.
const GLITTER = theme(4, [D5, G5, C5, D5, G5, D5], '74:.5 78:.5 81:.5 78:.5 86:2 | 74:.5 79:.5 82:.5 79:.5 87:2 | 72:.5 75:.5 79:.5 84:.5 82 79 | 81:.5 78:.5 75:.5 78:.5 74:2 | 79:.5 82:.5 86:.5 87:.5 86 82 | 81:1.5 78:.5 74:2');
// The genie: big, round and jolly, with steps so wide that the whole cave hums.
const GENIE = theme(4, [D5, D5, G5, D5, G5, D5, A5, D5], '62 62:.5 66:.5 69 66 | 74:1.5 72:.5 69:2 | 67 67:.5 70:.5 74 70 | 69:3 - | 79:1.5 78:.5 75 74 | 78:1.5 75:.5 74 69 | 70:.5 69:.5 67:.5 66:.5 67 64 | 62:3 -');
// The feast: a round dance that everybody can clap to.
const FEAST = theme(4, [D5, D5, C5, D5, G5, G5, C5, D5], '74 78:.5 79:.5 81:2 | 81:.5 82:.5 81:.5 79:.5 78 74 | 72 75:.5 79:.5 84 82 | 81:.5 79:.5 78:.5 75:.5 74:2 | 79 82:.5 86:.5 86:2 | 87:.5 86:.5 82:.5 79:.5 82 79 | 84:.5 82:.5 79:.5 75:.5 79 72 | 74:3 -');
// The princess: a light tune that skips upward, and its answer on another instrument.
const BADRA = theme(4, [D5, G5, D5, C5, G5, D5], '78:1.5 79:.5 81 86 | 87:.5 86:.5 82 79:2 | 81:1.5 78:.5 75 74 | 72:.5 75:.5 79 84:2 | 82:.5 79:.5 82 86 82 | 81:3 -');
// The palace grows: every bar starts one step higher than the last.
const BUILD = theme(4, [D5, G5, D5, C5, G5, D5, C5, D5], '62:.5 66:.5 69 69:.5 66:.5 69 | 67:.5 70:.5 74 74:2 | 69:.5 74:.5 78 78:.5 74:.5 78 | 72:.5 75:.5 79 79:2 | 74:.5 79:.5 82 82:.5 79:.5 82 | 81:.5 78:.5 81:.5 86:.5 86:2 | 84:.5 82:.5 79:.5 75:.5 79 72 | 74:3 -');
// Sleep well: a rocking tune that sinks a little lower with every line.
const LULL = theme(4, [D5, C5, G5, D5, G5, C5, A5, D5], '81:2 78 74 | 79:2 75 72 | 74:1.5 75:.5 79:2 | 78:4 | 79:2 74 70 | 75:2 72:2 | 69:1.5 70:.5 73:2 | 74:4');
// On tiptoe: three short steps, a held breath, and three more.
const HUSH = theme(4, [D5, D5, G5, D5, C5, D5], '62:.5 -:.5 66:.5 -:.5 69:.5 -:1.5 | 70:.5 -:.5 69:.5 -:.5 66:.5 -:1.5 | 67:.5 -:.5 70:.5 -:.5 74:2 | 73:.5 74:.5 69 66:2 | 72:.5 -:.5 70:.5 -:.5 67:.5 -:.5 63 | 62:2 -:2');
// The lantern party: the seller's call from the first scene comes back as a dance.
const PARTY = theme(4, [D5, G5, C5, D5, G5, D5, C5, D5], '74:.5 74:.5 78 81:.5 79:.5 78 | 79:.5 79:.5 82 86:2 | 84:.5 82:.5 79 82:.5 79:.5 75 | 78:1.5 75:.5 74:2 | 86:.5 86:.5 82 87:.5 86:.5 82 | 81:.5 82:.5 81 78 74 | 72:.5 75:.5 79:.5 82:.5 84 82 | 81:.5 78:.5 75:.5 78:.5 74:2');

const down = { transpose: -12 };
/** Three, three and two: the walking beat of the bazaar. */
const drums = (level = .8) => ({ instrument: 'taganing', level, pan: .2, hits: [[0, 45], [1.5, 57, .5, .7], [2, 57, .5, .35], [3, 57, .5, .8], [3.5, 57, .5, .3]] });
const busy = (level = .5) => ({ instrument: 'taganing', level, pan: -.3, hits: [[.5, 62, .5, .5], [.75, 62, .5, .4], [1, 62, .5, .6], [2.5, 62, .5, .5], [2.75, 62, .5, .5], [3.25, 62, .5, .4]] });
const jingle = (level = .16) => ({ instrument: 'tambourine', level, pan: .5, hits: [[1.5, 60], [3, 60, .5, .8]] });
const zither = (level = .3) => ({ instrument: 'guzheng', level, pan: .35, pattern: [[0, 0, 1], [.5, 1, 1, .6], [1.5, 2, 1, .8], [2.5, 1, 1, .6], [3, 2, 1, .8]] });
const shimmer = (level = .28) => ({ instrument: 'guzheng', level, pan: .35, pattern: Array.from({ length: 8 }, (_, i) => [i / 2, i % 6, 1.5, .5 + .08 * i]) });

const breeze = (level = .5) => ({ instrument: 'wave', level, pan: -.4, every: 2, hits: [[0, 60, 7]] });

/** Drops of water in the dark. */
const drops = (level = .5) => ({ instrument: 'woodblock', level, pan: .4, every: 2, hits: [[1.5, 91], [1.75, 86, .5, .5], [6.25, 88, .5, .7]] });

/** Hands that clap after the beat. */
const claps = (level = .4) => ({ instrument: 'hesek', level, pan: -.4, hits: [[1, 72], [2.5, 72, .5, .7], [3, 72]] });

/** Somebody on tiptoe: tock, tock, and a wait. */
const tiptoe = (level = .4) => ({ instrument: 'woodblock', level, pan: -.3, hits: [[0, 67], [1, 72, .5, .7], [2, 67, .5, .8], [2.5, 72, .5, .5]] });

/** The sleeper: in, and out. */
const snoring = (level = .45) => ({ instrument: 'bassoon', level, pan: .4, every: 2, hits: [[0, 38, 2.5], [4, 45, 3, .6]] });

const piece = score => Object.freeze({ beatsPerBar: 4, room: .13, loudness: .019, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  bazaar: piece({ beat: .42, sections: [
    play(CALL, lead('hasapi', 1), { instrument: 'taganing', tune: 'answer', level: .6, pan: .3 }, drums(.7), jingle()),
    play(RUN, lead('mandolin', .6), zither(), drums(), busy(), jingle()),
    play(SILK, lead('sulim', .75), shimmer(), { ...drums(.4), every: 2 }),
    play(RUN, lead('hasapi', 1), lead('sulim', .4, { pan: .4 }), { ...lead('mandolin', .3), ...down }, drums(.9), busy(.6), jingle(.2)),
  ] }),
  // Empty desert, a sly man, and a door as big as a house.
  'stone-door': piece({ beat: .48, loudness: .016, room: .24, sections: [
    play(CREEP, lead('hasapi', .9), { instrument: 'sulim', tune: 'answer', level: .45, pan: .4 }, breeze()),
    play(SILK, lead('sulim', .7), { ...drums(.35), every: 2 }, breeze()),
    play(CREEP, lead('hasapi', 1), { ...lead('bassoon', .35), ...down }, { instrument: 'mandolin', tune: 'answer', level: .45, pan: .4 }, drums(.45)),
    play(DOOR, lead('sulim', .8), { ...lead('men', .4), ...down }, { instrument: 'gong', level: .5, every: 2, hits: [[0, 50, 6]] }, shimmer(.35), { instrument: 'bigDrum', level: .7, hits: [[0, 43], [2.5, 43, .5, .6]] }),
  ] }),
  // A cave full of light: bowls and bells, drops of water, and hardly any beat.
  'jewel-garden': piece({ beat: .5, loudness: .015, room: .38, sections: [
    play(DROPS, lead('gender', .9), { instrument: 'glockenspiel', tune: 'answer', level: .35, pan: .5 }, drops()),
    play(GLITTER, lead('yangqin', .7), { ...lead('gender', .4), ...down }, drops(.35)),
    play(DROPS, { ...lead('sulim', .75), ...down }, { instrument: 'yangqin', tune: 'answer', level: .4, pan: .5 }, shimmer(.24), drops(.35)),
    play(GLITTER, lead('glockenspiel', .4), lead('hasapi', .7, { pan: .2, transpose: -12 }), shimmer(.3), { instrument: 'gong', level: .35, every: 3, hits: [[0, 50, 6]] }),
  ] }),
  // Dark and careful at first; then the genie struts in.
  'hello-genie': piece({ beat: .42, loudness: .017, room: .26, sections: [
    play(DROPS, { ...lead('sulim', .7), ...down }, { instrument: 'gender', tune: 'answer', level: .5, pan: .5 }, drops(.5), { ...drums(.3), every: 2 }),
    play(GENIE, lead('bassoon', .8), { instrument: 'bigDrum', level: .6, hits: [[0, 43], [2, 43, .5, .6]] }, jingle(.18), drums(.5)),
    play(GENIE, lead('sarune', .5), { ...lead('men', .5), ...down }, zither(.3), { instrument: 'bigDrum', level: .7, hits: [[0, 43], [2, 43, .5, .7]] }, drums(.8), jingle(.2)),
    play(RUN, lead('hasapi', .9), lead('sulim', .4, { pan: .4 }), busy(.5), jingle(.2), { instrument: 'gong', level: .4, every: 4, hits: [[0, 50, 6]] }),
  ] }),
  // Quiet for one round, because the bowl is empty; then a dance that gets fuller, like the table.
  'big-feast': piece({ beat: .4, loudness: .018, sections: [
    play(SILK, lead('sulim', .75), { ...drums(.3), every: 2 }),
    play(FEAST, lead('accordion', .55), { instrument: 'bassoon', level: .45, pan: .3, pattern: [[0, 0, 1], [2, 1, 1, .8]] }, claps(), jingle(.16)),
    play(FEAST, lead('hasapi', 1), { ...lead('accordion', .3, { pan: .4 }), ...down }, drums(.8), claps(.5), jingle(.2)),
    play(GENIE, lead('sarune', .45), { ...lead('bassoon', .5), ...down }, zither(.3), drums(.9), busy(.5), claps(.5)),
  ] }),
  // A morning in the garden: plucked strings and flutes, no drums until the two of them dance.
  princess: piece({ beat: .46, loudness: .016, room: .18, sections: [
    play(BADRA, lead('harp', .9), { instrument: 'glockenspiel', level: .16, pan: .5, every: 2, hits: [[3, 86], [3.5, 90, .5, .7]] }),
    play(CALL, lead('hasapi', .85), { instrument: 'sulim', tune: 'answer', level: .5, pan: .4 }, zither(.24)),
    play(BADRA, lead('sulim', .75), { ...lead('harp', .45, { pan: .3 }), ...down }, shimmer(.24)),
    play(BADRA, lead('harp', .8), lead('hasapi', .7, { pan: .3, transpose: -12 }), lead('sulim', .3), drums(.5), jingle(.18)),
  ] }),
  // One long climb from night to morning: a music box under the stars, then more players join in.
  'new-palace': piece({ beat: .44, loudness: .017, room: .2, sections: [
    play(BUILD, { ...lead('glockenspiel', .5) }, breeze(.3), shimmer(.2)),
    play(BUILD, lead('hasapi', .9), { ...lead('gender', .35), ...down }, { instrument: 'woodblock', level: .35, pan: -.4, hits: [[0, 74], [1, 79, .5, .6], [2, 74], [2.5, 79, .5, .5], [3, 79, .5, .7]] }),
    play(GENIE, lead('bassoon', .6), { ...lead('hasapi', .5, { pan: .3 }) }, drums(.6)),
    play(BUILD, lead('sulim', .75), lead('hasapi', .6, { pan: .3 }), lead('glockenspiel', .2), drums(.8), jingle(.2), { instrument: 'gong', level: .35, every: 4, hits: [[0, 50, 6]] }),
  ] }),
  // Deep night: a lullaby on small bells, and between its lines somebody on tiptoe.
  'lamp-gone': piece({ beat: .46, loudness: .015, room: .3, sections: [
    play(LULL, lead('glockenspiel', .5), { ...lead('gender', .35), ...down }, breeze(.35)),
    play(CREEP, lead('bassoon', .6), { instrument: 'harp', tune: 'answer', level: .5, pan: .4 }, tiptoe()),
    play(LULL, lead('sulim', .6), shimmer(.18), breeze(.3)),
    play(CREEP, lead('hasapi', .85), { ...lead('bassoon', .35), ...down }, { instrument: 'harp', tune: 'answer', level: .5, pan: .4 }, tiptoe(.5), drums(.3)),
  ] }),
  // A bear of a bassoon snores while plucked notes creep past it; then the genie's tune, very softly.
  'sleepy-magician': piece({ beat: .47, loudness: .016, room: .22, sections: [
    play(HUSH, lead('harp', .85), snoring(), tiptoe(.25)),
    play(GENIE, { ...lead('gender', .55) }, { ...lead('sulim', .35, { pan: .3 }) }, breeze(.3)),
    play(HUSH, lead('hasapi', .8), { ...lead('glockenspiel', .16, { pan: .5 }) }, snoring(.35), tiptoe(.35)),
    play(BADRA, lead('sulim', .6), { ...lead('harp', .5, { pan: .3 }), ...down }, shimmer(.18)),
  ] }),
  // Everybody plays: the dance, the tunes of the city and the princess, and the whole band at the end.
  'lantern-party': piece({ beat: .42, loudness: .019, sections: [
    play(PARTY, lead('hasapi', 1), drums(.8), claps(.45), jingle(.2)),
    play(BADRA, lead('sulim', .75), { ...lead('harp', .5, { pan: .3 }), ...down }, drums(.5), shimmer(.22)),
    play(RUN, lead('mandolin', .65), { ...lead('bassoon', .4), ...down }, drums(.9), busy(.55), jingle()),
    play(PARTY, lead('sulim', .7), lead('hasapi', .75, { pan: .3 }), { ...lead('men', .3), ...down }, lead('glockenspiel', .15), drums(1), busy(.6), claps(.5), jingle(.22)),
  ] }),
});
