import { lead, play } from '../../core/score-parts.js';
import { gending, slendro, pelog, saron, slenthem, peking, bonang, gambang, gongs, imbal, kethuk, kendang, ciblon } from '../../core/gamelan.js';

// The background music of "Prambanan" (core/score.js): a Javanese gamelan and nothing
// else, in number notation (core/gamelan.js). It has the two ways of a real gamelan: loud
// scenes are all bronze and drums, soft ones are a gender, a bowed rebab, a flute and a
// voice with long silences and a deep gong. When the village tricks the spirits there is
// no bronze at all, only wood. Daytime is slendro, the night of the spirits pelog. All
// tunes are new.
const GARDEN = {
  balungan: ['3 2 3 1', '3 2 1 2', '3 5 6 5', '3 5 2 3', "6 5 3 5", "6 1' 6 5", '3 2 3 5', '3 2 1 6,'],
  song: ['3 . 5 3 2 . 1 .', '2 3 5 3 2 1 2 .', "3 . 5 6 1' 6 5 .", '6 5 3 5 3 2 3 .', "6 . 1' 6 5 3 5 .", "6 . 1' 2' 1' 6 5 .", '3 5 6 5 3 2 5 .', '3 . 2 3 2 1 6, .'],
};
const PRINCE = {
  balungan: ['6 5 6 3', '6 5 6 3', '2 3 5 6', "1' 6 5 3", '5 3 5 2', '5 3 5 2', '1 2 3 5', '2 3 2 1'],
  song: ['6 . 6 5 6 . 3 .', "6 1' 6 5 6 5 3 .", '2 . 3 5 . 5 6 .', "1' . 2' 1' 6 5 3 .", '5 . 5 3 5 . 2 .', '5 6 5 3 5 3 2 .', '1 . 2 3 . 3 5 .', '3 5 3 2 3 2 1 .'],
};
const NIGHT = {
  balungan: ['1 2 1 6,', '1 2 3 2', '5 6 5 3', '2 3 2 1', '6 5 3 2', '3 5 6 5', '3 2 1 2', '3 2 1 6,'],
  song: ['1 . . 2 . 1 6, .', '1 2 3 . 5 3 2 .', "5 . 6 1' 6 5 3 .", '2 . 3 2 . 3 1 .', '6 . 5 . 3 5 2 .', "3 . 5 6 1' 6 5 .", '3 5 3 2 1 3 2 .', '3 . 2 1 . 2 6, .'],
};
const WORK = {
  balungan: ['5 3 5 6', '5 3 5 6', "1' 6 5 3", '6 5 3 2', '3 2 3 5', '3 2 3 5', '6 5 3 2', '3 1 2 3'],
  song: ['5 3 5 3 5 6 6 5', "5 3 5 3 5 1' 6 .", "1' . 6 1' 6 5 3 5", '6 5 3 5 3 2 2 .', '3 2 3 2 3 5 5 3', "3 2 3 5 6 1' 5 .", '6 5 6 3 5 3 2 .', '3 . 1 2 1 2 3 .'],
};
const STONE = {
  balungan: ['5 5 6 5', '3 5 3 2', '1 1 2 3', '5 3 2 1', '6 6 5 3', '5 6 5 3', '2 3 5 3', '2 1 2 6,'],
  song: ['5 . . 6 5 . 5 .', '3 . 5 3 . 2 2 .', '1 . . 2 . 3 3 .', '5 . 3 2 . 3 1 .', "6 . 1' 6 . 5 3 .", '5 . 6 5 . 3 3 .', '2 . 3 5 . 3 3 .', '2 . 1 2 1 . 6, .'],
};
// Panic: one tone, hammered over and over, with the gong right behind it.
const PANIC = {
  balungan: ['6 6 6 6', '6 6 6 6', '5 5 5 5', '6 6 6 6'],
  song: ["6 6 6 1'", "6 6 6 2'", '5 5 5 6', "6 6 1' 6"],
};
const themes = tuning => Object.fromEntries(Object.entries({ GARDEN, PRINCE, NIGHT, WORK, STONE, PANIC }).map(([name, tune]) => [name, gending(tuning, tune)]));
const DAY = themes(slendro), DARK = themes(pelog);

const up = { transpose: 12 };
const deepGong = (level = 1.2) => ({ instrument: 'gongAgeng', level, every: 2, pattern: [[0, 0, 3]], transpose: -12 });
/** The village pounds rice in a long wooden trough: beats that fit into each other. */
const lesung = (level = .9) => [
  { instrument: 'woodblock', level, pan: -.5, hits: [[0, 60], [1, 60, .5, .8], [1.5, 60, .5, .6], [2, 60], [3, 60, .5, .8]] },
  { instrument: 'woodblock', level: level * .8, pan: .5, hits: [[.5, 69], [.75, 69, .5, .6], [1.75, 69, .5, .7], [2.5, 69], [3.5, 69, .5, .8]] },
  { instrument: 'taganing', level: level * .45, hits: [[0, 48], [2, 45, .5, .8], [2.75, 48, .5, .6]] },
];
const claps = (level = .4) => ({ instrument: 'clap', level, pan: .2, hits: [[1, 60], [3, 60]] });
/** All the bronze at once, as loud as it gets. */
const bronze = (level = 1) => [saron(.75 * level), slenthem(.3 * level), peking(.3 * level), ...gongs(.8 * level)];

const piece = score => Object.freeze({ beatsPerBar: 4, room: .16, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  // Morning: one soft gender, then a flute over the garden.
  garden: piece({ beat: .6, loudness: .015, sections: [
    play(DAY.GARDEN, lead('gender', .9, up), ...gongs(.7)),
    play(DAY.STONE, lead('sulim', .6, up), gambang(.4), slenthem(.25), ...gongs(.7)),
    play(DAY.GARDEN, lead('voice', .6), lead('gender', .5, { ...up, pan: .3 }), slenthem(.25), kendang(.25), ...gongs(.7)),
  ] }),
  // The prince's procession: bronze and drums.
  proposal: piece({ beat: .42, loudness: .027, sections: [
    play(DAY.PRINCE, lead('saron', 1), ...bronze(), bonang(.5), kethuk(.4), ciblon(.6)),
    play(DAY.PRINCE, lead('talempong', 1, up), ...bronze(.9), kethuk(.4), kendang(.6)),
    play(DAY.GARDEN, lead('rabab', .4), slenthem(.25), ...gongs(.5)),
    play(DAY.PRINCE, lead('saron', 1, up), ...bronze(), bonang(.6), kethuk(.4), ciblon(.7)),
  ] }),
  // Dusk, and a clever thought.
  condition: piece({ beat: .58, loudness: .015, sections: [
    play(DARK.GARDEN, lead('rabab', .7), slenthem(.28), ...gongs(.7)),
    play(DARK.NIGHT, lead('gender', 1, up), gambang(.3), ...gongs(.7)),
    play(DARK.GARDEN, lead('rabab', .5), lead('sulim', .35, { ...up, pan: .3 }), gambang(.35), slenthem(.25), kendang(.25), ...gongs(.7)),
  ] }),
  // He sits very still. A deep gong, a long silence. Something hums back.
  summon: piece({ beat: .74, room: .3, loudness: .014, sections: [
    play(DARK.NIGHT, { instrument: 'gender', tune: 'second', level: .9, pan: -.2 }, deepGong()),
    play(DARK.STONE, lead('choir', .7), { instrument: 'talempong', tune: 'kenong', level: .5, pan: .5, ...up }, deepGong(1)),
  ] }),
  // Many small hands: two sarons share one racing line.
  builders: piece({ beat: .32, loudness: .024, sections: [
    play(DARK.WORK, ...imbal(.8), slenthem(.35), kethuk(.4), ...gongs(.8)),
    play(DARK.WORK, lead('talempong', .9, up), ...imbal(.6), slenthem(.3), ciblon(.6), ...gongs(.8)),
    play(DARK.PRINCE, lead('saron', .9), ...imbal(.5), ciblon(.6), ...gongs(.8)),
    play(DARK.WORK, lead('garantung', 1.2, up), kethuk(.4), kendang(.4), ...gongs(.5)),
    play(DARK.WORK, lead('talempong', .9, up), ...imbal(.8), ...bronze(.8), ciblon(.7)),
  ] }),
  // Alone on the porch, until the idea comes: a knock on wood.
  worry: piece({ beat: .62, loudness: .014, sections: [
    play(DARK.STONE, lead('rabab', .8), deepGong(.8)),
    play(DARK.STONE, lead('gender', 1), ...gongs(.6)),
    play(DARK.WORK, lead('garantung', 1.1, up), { instrument: 'woodblock', level: .7, pan: .4, hits: [[0, 60], [1.5, 69, .5, .7], [2, 60], [3, 69, .5, .8]] }, ...gongs(.4)),
  ] }),
  // Only wood and hands: pounding rice to wake the roosters.
  falseDawn: piece({ beat: .34, loudness: .023, room: .08, sections: [
    play(DAY.WORK, ...lesung(1.1), claps()),
    play(DAY.WORK, lead('garantung', 1.2, up), ...lesung(.8), claps()),
    play(DAY.WORK, lead('voice', .8), ...lesung(.7), claps(.5)),
    play(DAY.GARDEN, lead('garantung', 1, up), lead('voice', .5), gambang(.4), ...lesung(.9), claps(.6)),
  ] }),
  // Every spirit for himself!
  flee: piece({ beat: .27, loudness: .029, sections: [
    play(DARK.PANIC, lead('talempong', 1, up), ...bronze(1.1), kethuk(.5), ciblon(.9)),
    play(DARK.PANIC, lead('saron', 1, up), ...bronze(1.1), kethuk(.5), ciblon(.9)),
    play(DARK.WORK, lead('talempong', .9, up), ...imbal(.7), ...bronze(.9), ciblon(.9)),
    play(DARK.PANIC, { instrument: 'gandang', level: 1, hits: Array.from({ length: 16 }, (_, i) => [i / 4, i % 4 ? 60 : 43, .5, i % 4 ? .6 : 1]) }, ...gongs(1)),
    play(DARK.PRINCE, lead('saron', 1), ...bronze(1), bonang(.6), ciblon(.9)),
    play(DARK.PANIC, lead('talempong', 1, up), ...bronze(1.1), kethuk(.5), ciblon(1)),
    play(DARK.PANIC, lead('saron', 1, up), ...bronze(1.1), kethuk(.5), ciblon(1)),
  ] }),
  // She is stone now. A bow and the big gong, then a voice remembers her garden.
  statue: piece({ beat: .7, room: .28, loudness: .015, sections: [
    play(DARK.STONE, lead('rabab', .8), deepGong()),
    play(DARK.GARDEN, lead('voice', .8), lead('gender', .5, { pan: .3 }), deepGong(.9)),
  ] }),
  // Visitors everywhere, and her garden song on the whole orchestra.
  today: piece({ beat: .44, loudness: .023, sections: [
    play(DAY.GARDEN, lead('gender', 1, up), gambang(.4), kendang(.35), ...gongs(.7)),
    play(DAY.PRINCE, lead('talempong', .9, up), ...bronze(.8), kethuk(.4), ciblon(.6)),
    play(DAY.GARDEN, lead('sulim', .7, up), gambang(.45), slenthem(.25), kendang(.4), ...gongs(.7)),
    play(DAY.GARDEN, lead('voice', .7), lead('sulim', .4, { ...up, pan: .3 }), ...bronze(.6), bonang(.4), gambang(.3), ciblon(.6)),
  ] }),
});
