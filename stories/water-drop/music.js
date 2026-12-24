import { lead, play, second, theme } from '../../core/score-parts.js';
import { CHORDS, bass3, oomPah3, pad, tambourine3, twinkle } from '../../core/band.js';

// The background music of "The Journey of a Water Drop" (core/score.js), one piece per
// scene. Water sounds like harp, marimba and glockenspiel; Plip's own tune travels along
// through every scene and comes home to the sea at the end. All tunes are new.
const { C, Dm, Em, F, G, Am, D } = CHORDS;

// Plip's tune: it rolls like a small wave.
const PLIP = theme(3, [C, Am, F, G, C, Em, G, C], '72 76 79 | 81:2 79 | 77 76 77 | 74:3 | 76 79 84 | 83:2 79 | 77 74 71 | 72:3');
// Good morning, Sun!
const SUNRISE = theme(3, [F, C, Dm, Am, F, G, G, C], '69 72 77 | 76:2 72 | 74 77 81 | 76:3 | 84 81 77 | 79:2 74 | 77:1.5 76:.5 74 | 72:3');

// Up, up and away: long steps into the air.
const FLY = theme(3, [C, G, Am, Em, F, C, G, C], '67 72 76 | 79:2 74 | 76 81 84 | 83:3 | 81 84 86 | 84:2 79 | 77 79 83 | 84:3');

// Soft and high, like walking on cotton.
const CLOUDS = theme(3, [F, Am, Dm, C, F, Em, G, C], '81:2 77 | 76:3 | 74 77 81 | 79:2 76 | 84:2 81 | 79 76 71 | 74:2 77 | 76:3');

// Hold on tight: the wind runs up and down the hills.
const WIND = theme(3, [G, C, D, G, Em, C, D, G], '74:.5 76:.5 79 83 | 84:2 79 | 78:.5 79:.5 81 78 | 79:3 | 83 81:.5 79:.5 76 | 79 76 72 | 74 78 81 | 79:3');

// Pitter, patter: short drops, then a long rainbow.
const RAIN = theme(3, [Am, F, C, G, Am, F, G, C], '76:.5 76:.5 72 69 | 77:.5 77:.5 72 69 | 76:.5 79:.5 76 72 | 74:3 | 81:.5 81:.5 76 72 | 77:2 81 | 79:.5 77:.5 74 71 | 72:3');

// Down in the soft dark: slow steps, warm and a little sly.
const ROOTS = theme(3, [Am, Dm, G, C, F, Dm, Em, Am], '69 72 76 | 74:2 69 | 71 74 79 | 76:3 | 77 76 72 | 74:2 77 | 76 74 71 | 69:3');

// Down the river: it runs and runs.
const RIVER = theme(3, [C, G, Am, F, C, F, G, C], '79:.5 76:.5 72:.5 76:.5 79 | 79:.5 78:.5 74 71 | 81:.5 79:.5 76:.5 79:.5 81 | 77:3 | 76:.5 79:.5 84 79 | 81:.5 77:.5 72 77 | 79 77 74 | 72:3');

// A sunny village dance.
const VILLAGE = theme(3, [G, C, G, D, Em, C, D, G], '74 79:.5 81:.5 83 | 84 83:.5 81:.5 79 | 83:2 79 | 81:3 | 79 76:.5 79:.5 83 | 84:2 79 | 81 78:.5 76:.5 74 | 79:3');

// Click, clack, clean: a tidy little machine.
const WORKS = theme(3, [C, F, G, C, Am, Dm, G, C], '72:.5 76:.5 79:.5 76:.5 72 | 77:.5 81:.5 84:.5 81:.5 77 | 79:.5 83:.5 79 74 | 76:3 | 81:.5 76:.5 72 76 | 77:.5 74:.5 69 74 | 71 74 79 | 72:3');

// Home in the evening: long, warm notes, like the last waves of the day.
const EVENING = theme(3, [F, C, G, Am, F, C, G, C], '69:2 72 | 76:3 | 74:2 71 | 72:3 | 77:2 81 | 79:2 76 | 74 77 71 | 72:3');

const up = { transpose: 12 }, right = { pan: .35 };
/** Broken chords in three: up and down again, like the water. */
const roll = (instrument = 'harp', level = .32) => ({ instrument, level, pan: .35, pattern: [[0, 0, 1], [.5, 1, 1, .8], [1, 2, 1, .9], [1.5, 3, 1, .8], [2, 2, 1, .85], [2.5, 1, .5, .7]] });
const surf = (level = .5) => ({ instrument: 'wave', level, pan: -.4, every: 2, hits: [[0, 60, 5.6]] });

const piece = score => Object.freeze({ beatsPerBar: 3, room: .15, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  sea: piece({ beat: .42, sections: [
    play(PLIP, lead('glockenspiel', .3), roll(), pad(.16), bass3(.4), surf(.6)),
    play(PLIP, lead('flute', .5), roll(), second('clarinet', .18), bass3(), surf()),
    play(SUNRISE, lead('horn', .46), pad(.22), roll('harp', .28), bass3(), surf(.4)),
    play(PLIP, lead('marimba', .9), oomPah3('pizzicato', .36), bass3(), tambourine3(.07), twinkle(.09)),
    play(SUNRISE, lead('flute', .42), lead('glockenspiel', .16, { ...up, ...right }), pad(.2), roll(), bass3(), tambourine3(.08), surf(.4)),
  ] }),
  rising: piece({ beat: .4, room: .2, sections: [
    play(FLY, lead('harp', .8), pad(.2), bass3(.35), surf(.55)),
    play(FLY, lead('flute', .5), roll('harp', .3), pad(.14), bass3(.4), twinkle(.08)),
    play(PLIP, lead('clarinet', .46), second('voice', .2), roll('marimba', .3), bass3(), surf(.4)),
    play(SUNRISE, lead('fiddle', .42), oomPah3('pizzicato', .34), bass3(), tambourine3(.07)),
    play(FLY, lead('flute', .42), lead('glockenspiel', .15, { ...up, ...right }), pad(.22), roll(), bass3(), tambourine3(.08), surf(.35)),
  ] }),
  cloud: piece({ beat: .43, room: .22, sections: [
    play(CLOUDS, lead('glockenspiel', .28), roll('harp', .3), pad(.2), bass3(.35), surf(.3)),
    play(CLOUDS, lead('voice', .46), roll('harp', .3), pad(.16), bass3(.4), twinkle(.08)),
    play(PLIP, lead('clarinet', .46), second('flute', .2), oomPah3('pizzicato', .34), bass3()),
    play(FLY, lead('marimba', .85), roll('guitar', .26), bass3(), tambourine3(.07), twinkle(.08)),
    play(CLOUDS, lead('voice', .38), lead('flute', .28, right), pad(.22), roll(), bass3(), tambourine3(.07)),
  ] }),
  wind: piece({ beat: .37, sections: [
    play(WIND, lead('flute', .5), roll('harp', .3), bass3(), surf(.55)),
    play(WIND, lead('fiddle', .46), oomPah3('guitar', .3), bass3(), tambourine3(.09), surf(.35)),
    play(PLIP, lead('horn', .44), roll('marimba', .3), pad(.18), bass3(), surf(.4)),
    play(FLY, lead('accordion', .42), oomPah3('pizzicato', .36), bass3(), tambourine3(.09)),
    play(WIND, lead('fiddle', .4), lead('flute', .3, right), pad(.18), oomPah3('guitar', .28), bass3(), tambourine3(.1), surf(.3)),
  ] }),
  rain: piece({ beat: .39, sections: [
    play(RAIN, lead('marimba', .85), roll('harp', .28), pad(.16), bass3(.4)),
    play(RAIN, lead('clarinet', .46), oomPah3('pizzicato', .36), bass3(), tambourine3(.08), twinkle(.09)),
    play(PLIP, lead('flute', .48), roll('marimba', .3), bass3(), twinkle(.08)),
    play(SUNRISE, lead('horn', .44), second('voice', .18), roll('harp', .3), pad(.18), bass3()),
    play(RAIN, lead('fiddle', .4), lead('glockenspiel', .15, { ...up, ...right }), oomPah3('pizzicato', .34), bass3(), tambourine3(.1)),
  ] }),
  roots: piece({ beat: .44, room: .24, sections: [
    play(ROOTS, lead('clarinet', .48), roll('marimba', .28), pad(.16), bass3(.42)),
    play(ROOTS, lead('marimba', .85), oomPah3('pizzicato', .34), bass3(), twinkle(.09)),
    play(PLIP, lead('horn', .42), second('clarinet', .18), roll('harp', .3), bass3()),
    play(CLOUDS, lead('voice', .4), roll('harp', .3), pad(.2), bass3(.4), twinkle(.08)),
    play(ROOTS, lead('clarinet', .4), lead('flute', .26, { ...up, ...right }), roll('marimba', .28), bass3(), tambourine3(.06)),
  ] }),
  river: piece({ beat: .35, sections: [
    play(RIVER, lead('flute', .5), roll('harp', .32), bass3(), surf(.5)),
    play(RIVER, lead('fiddle', .44), oomPah3('guitar', .32), bass3(), tambourine3(.1)),
    play(PLIP, lead('marimba', .85), roll('harp', .3), bass3(), tambourine3(.07), surf(.35)),
    play(WIND, lead('accordion', .4), oomPah3('pizzicato', .36), bass3(), tambourine3(.1)),
    play(RIVER, lead('fiddle', .4), lead('flute', .3, right), pad(.16), oomPah3('guitar', .3), bass3(), tambourine3(.1), surf(.4)),
  ] }),
  village: piece({ beat: .38, sections: [
    play(VILLAGE, lead('flute', .5), roll('marimba', .32), bass3(), tambourine3(.07)),
    play(VILLAGE, lead('marimba', .85), oomPah3('guitar', .32), bass3(), tambourine3(.1)),
    play(PLIP, lead('clarinet', .46), second('flute', .2), roll('harp', .3), bass3(), surf(.3)),
    play(SUNRISE, lead('accordion', .42), oomPah3('pizzicato', .36), bass3(), tambourine3(.09)),
    play(VILLAGE, lead('fiddle', .4), lead('glockenspiel', .15, { ...up, ...right }), pad(.16), oomPah3('guitar', .3), bass3(), tambourine3(.1)),
  ] }),
  waterworks: piece({ beat: .38, sections: [
    play(WORKS, lead('marimba', .85), roll('harp', .28), bass3()),
    play(WORKS, lead('glockenspiel', .28), oomPah3('pizzicato', .38), bass3(), tambourine3(.08)),
    play(PLIP, lead('flute', .48), second('clarinet', .18), roll('marimba', .3), bass3(), twinkle(.08)),
    play(VILLAGE, lead('clarinet', .44), oomPah3('guitar', .32), bass3(), tambourine3(.09)),
    play(WORKS, lead('flute', .42), lead('marimba', .5, right), pad(.16), oomPah3('pizzicato', .34), bass3(), tambourine3(.09)),
  ] }),
  home: piece({ beat: .5, sections: [
    play(EVENING, lead('guitar', .7), roll('harp', .3), surf(.5)),
    play(PLIP, lead('flute', .46), second('clarinet', .18), roll('harp', .3), bass3(), surf(.45)),
    play(EVENING, lead('fiddle', .38), pad(.2), oomPah3('guitar', .3), bass3(), surf(.4)),
    play(SUNRISE, lead('clarinet', .44), roll('marimba', .28), bass3(), twinkle(.08), surf(.4)),
    play(PLIP, lead('flute', .42), lead('glockenspiel', .16, right), pad(.18), roll('harp', .3), bass3(), surf(.5)),
  ] }),
});
