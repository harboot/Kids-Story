import { lead, play, second, theme } from '../../core/score-parts.js';

// The background music of "From Egg to Butterfly" (core/score.js), one piece per scene, all in
// three. MILA is her own tune: a music box while she sleeps in the egg, and fuller as she
// grows. GARDEN is the tune of the garden round her.
const D = [50, 57, 66], Bm = [47, 54, 62], G = [43, 50, 59], A = [45, 52, 61], Em = [40, 52, 55];

export const MILA = theme(3, [D, Bm, G, A, D, G, A, D],
  '74:1.5 76:.5 78 | 81:2 78 | 79 78 76 | 76:3 | 74:1.5 76:.5 78 | 83:2 81 | 79 76 73 | 74:3');
export const GARDEN = theme(3, [G, D, A, D, G, D, Em, A],
  '83 81 79 | 78:2 74 | 76 78 79 | 78:3 | 83 81 79 | 81:2 78 | 79 78 76 | 76:2 -');
/** Little bites, for a caterpillar with a big appetite. */
export const NIBBLE = theme(3, [D, D, G, A, Bm, G, A, D],
  '74:.5 74:.5 78 76 | 74:.5 74:.5 81:2 | 79:.5 79:.5 83 81 | 76:2 - | 78:.5 78:.5 83 81 | 79:.5 79:.5 78 76 | 73 76 79 | 74:2 -');
/** Her coat: it pinches in short steps, then lets go in long ones. */
export const COAT = theme(3, [Bm, G, D, A, Em, G, A, D],
  '78:.5 79:.5 78 74 | 79:.5 81:.5 79 74 | 78:2 81 | 76:2 - | 79 78 76 | 83:2 81 | 79 78 76 | 74:3');
/** Rain on tiptoe: light drops, with small silences to listen for the bird. */
export const DRIP = theme(3, [Bm, Bm, G, A, Bm, Em, A, Bm],
  '78:.5 -:.5 74:.5 -:.5 78 | 81:.5 78:.5 74:2 | 79:.5 -:.5 74:.5 -:.5 79 | 76:2 - | 78:.5 -:.5 83:.5 -:.5 81 | 79 76:2 | 73:.5 76:.5 79 76 | 74:2 -');
/** The evening song: long notes that sink with the sun. */
export const DUSK = theme(3, [D, G, D, A, Bm, G, A, D],
  '81:2 78 | 79:2 74 | 78:1.5 76:.5 74 | 76:3 | 78:2 74 | 79 78 76 | 73:2 76 | 74:3');
/** A lullaby that rocks between two notes. */
export const LULLABY = theme(3, [D, G, D, A, Bm, G, A, D],
  '78:2 74 | 79:2 74 | 78 81 78 | 76:3 | 78:2 74 | 83:2 79 | 76 78 73 | 74:3');
/** Her wings unfold: every bar reaches a little higher. */
export const UNFOLD = theme(3, [D, Em, G, A, Bm, G, A, D],
  '69:2 74 | 71:2 76 | 74:2 79 | 76:3 | 78:2 83 | 81 79 78 | 76:2 73 | 74:3');
/** She flies: long leaps up, and a glide down. */
export const SOAR = theme(3, [D, G, D, A, Bm, G, A, D],
  '74:2 81 | 83:2 79 | 78 81 86 | 85:3 | 83:2 78 | 79 83 81 | 76 78 76 | 74:3');

const bass = (level = .42) => ({ instrument: 'bass', level, pattern: [[0, 0, 2.6]] });
const picks = (level = .45) => ({ instrument: 'pizzicato', level, pan: .3, pattern: [[0, 0, .5], [1, 2, .5, .7], [2, 1, .5, .8]] });
const harp = (level = .28) => ({ instrument: 'harp', level, pan: .35, pattern: [0, 1, 2, 3, 2, 1].map((voice, i) => [i / 2, voice, 1.5, i ? .75 : 1]) });
const pad = (level = .12) => ({ instrument: 'strings', level, pan: -.3, pattern: [[0, 1, 3], [0, 2, 3]] });
const dew = (level = .12) => ({ instrument: 'glockenspiel', level, pan: .6, every: 2, transpose: 24, pattern: [[1, 1, 1], [1.5, 2, 1, .8], [2, 3, 1, .6]] });
const taps = (level = .2) => ({ instrument: 'woodblock', level, pan: .5, hits: [[0, 77], [1.5, 82, .5, .6], [2, 82, .5, .7]] });
const guitar = (level = .3) => ({ instrument: 'guitar', level, pan: .35, pattern: [[0, 0, 3], [1, 1, 2, .8], [1.5, 2, 1.5, .7], [2, 3, 1, .8]] });
const shaker = (level = .08) => ({ instrument: 'shaker', level, pan: .5, hits: [[0, 60, .5, .7], [1, 60, .5, .5], [2, 60, .5, .5]] });

const piece = score => Object.freeze({ beatsPerBar: 3, ...score });
export const MUSIC = Object.freeze({
  // Morning dew, a butterfly mother, and a small tune asleep in an egg.
  egg: piece({ beat: .42, room: .14, sections: [
    play(MILA, lead('musicBox', .7), pad(), harp(), bass(.35)),
    play(GARDEN, lead('flute', .48), second('clarinet', .24), picks(), bass(), dew()),
    play(MILA, lead('clarinet', .5), lead('musicBox', .3, { transpose: 12, pan: .4 }), harp(), pad(.1), bass()),
    play(GARDEN, lead('marimba', .8), second('flute', .24), picks(), bass(), shaker(), dew(.1)),
  ] }),
  // Crack, crack: small wooden sounds, and Mila's tune wakes up on the clarinet.
  hatch: piece({ beat: .38, transpose: 2, sections: [
    play(NIBBLE, lead('pizzicato', .9), picks(.3), taps(), bass(.35)),
    play(MILA, lead('clarinet', .52), second('strings', .2), harp(), bass(), shaker()),
    play(NIBBLE, lead('marimba', .85), second('clarinet', .22), picks(), taps(.16), bass()),
    play(GARDEN, lead('flute', .48), lead('musicBox', .28, { transpose: 12, pan: .4 }), harp(), bass(), shaker(), dew(.1)),
  ] }),
  // All day long, row after row: a busy little tune that never stops chewing.
  feast: piece({ beat: .33, transpose: -2, sections: [
    play(NIBBLE, lead('marimba', .85), picks(), taps(.18), bass()),
    play(NIBBLE, lead('clarinet', .5), second('flute', .22), picks(), taps(), bass(), shaker(.1)),
    play(GARDEN, lead('fiddle', .42), second('clarinet', .24), harp(), bass(), shaker(.1)),
    play(NIBBLE, lead('bassoon', .5, { transpose: -12 }), lead('pizzicato', .55, { pan: .35 }), taps(.2), bass(), shaker(.1)),
    play(MILA, lead('flute', .48), second('strings', .22), harp(), bass(), dew()),
  ] }),
  // A tight little tune in the evening sun, which stretches and becomes wide.
  growing: piece({ beat: .4, transpose: -3, room: .13, sections: [
    play(COAT, lead('oboe', .5), picks(.35), bass(.38), taps(.12)),
    play(COAT, lead('clarinet', .48), second('cello', .28, { transpose: -12 }), guitar(), bass()),
    play(MILA, lead('horn', .42), second('flute', .22), harp(), pad(.1), bass()),
    play(COAT, lead('fiddle', .42), second('horn', .22), guitar(), bass(), shaker(), dew(.1)),
  ] }),
  // Raindrops on tiptoe, a hungry bird on the bassoon, and then the sun.
  rain: piece({ beat: .4, transpose: 1, sections: [
    play(DRIP, lead('pizzicato', .85), taps(.16), bass(.36), dew(.14)),
    play(DRIP, lead('bassoon', .5, { transpose: -12 }), lead('pizzicato', .4, { pan: .35 }), taps(.18), bass(), shaker(.1)),
    play(DRIP, lead('marimba', .8), second('clarinet', .24), picks(.3), bass(), dew(.12)),
    play(MILA, lead('flute', .48), second('strings', .22), harp(), bass(), shaker(), dew(.12)),
  ] }),
  // The sun goes down: a slow song that swings like a hammock.
  hanging: piece({ beat: .46, transpose: -1, room: .15, sections: [
    play(DUSK, lead('horn', .4), harp(), bass(.36), pad(.1)),
    play(MILA, lead('oboe', .46), second('strings', .2), guitar(.26), bass()),
    play(DUSK, lead('flute', .46), second('cello', .26, { transpose: -12 }), harp(), bass(), dew(.1)),
    play(MILA, lead('musicBox', .6), second('clarinet', .22), harp(), pad(.1), bass(.36)),
  ] }),
  // A lullaby for a long sleep; each round is another day.
  chrysalis: piece({ beat: .48, transpose: 2, room: .16, sections: [
    play(LULLABY, lead('musicBox', .66), harp(), pad(.1), bass(.32)),
    play(LULLABY, lead('flute', .42), second('clarinet', .22), harp(), bass(.36), dew(.12)),
    play(MILA, lead('cello', .44, { transpose: -12 }), lead('musicBox', .3, { transpose: 12, pan: .4 }), harp(), pad(.12), bass(.36)),
    play(LULLABY, lead('oboe', .44), second('strings', .2), guitar(.24), bass(.36), dew(.1)),
  ] }),
  // Mist, then light: the tune opens slowly, like her wings.
  emerge: piece({ beat: .43, room: .15, sections: [
    play(UNFOLD, lead('clarinet', .42), harp(.24), pad(.12), dew(.12)),
    play(UNFOLD, lead('fiddle', .38), second('cello', .26, { transpose: -12 }), harp(), bass(.36)),
    play(MILA, lead('flute', .48), second('horn', .22), harp(), pad(.12), bass(), dew()),
    play(UNFOLD, lead('oboe', .44), second('strings', .24), guitar(), bass(), shaker()),
  ] }),
  // A flying waltz: the biggest tune of the story.
  flight: piece({ beat: .38, transpose: 2, sections: [
    play(SOAR, lead('flute', .5), harp(), bass(), shaker(.1)),
    play(SOAR, lead('fiddle', .42), second('clarinet', .24), guitar(), bass(), shaker()),
    play(MILA, lead('horn', .42), lead('musicBox', .3, { transpose: 12, pan: .4 }), harp(), pad(.12), bass()),
    play(SOAR, lead('oboe', .46), second('strings', .28), harp(), guitar(.2), bass(), shaker()),
  ] }),
  // The circle closes: the garden's song, Mila's tune, and everybody together.
  circle: piece({ beat: .44, room: .14, sections: [
    play(GARDEN, lead('clarinet', .44), harp(), pad(.12), bass(.34)),
    play(MILA, lead('flute', .46), second('cello', .26, { transpose: -12 }), harp(), bass(), dew(.1)),
    play(SOAR, lead('fiddle', .4), second('horn', .24), guitar(.24), bass(), shaker(.12)),
    play(MILA, lead('oboe', .44), lead('musicBox', .3, { transpose: 12, pan: .4 }), second('strings', .24), harp(), bass()),
  ] }),
});
