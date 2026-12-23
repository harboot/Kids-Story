import { lead, second, play } from '../../core/score-parts.js';
import { gending, slendro, pelog, saron, slenthem, peking, bonang, gambang, gongs, kethuk, kendang, ciblon } from '../../core/gamelan.js';

// The background music of "Prambanan" (core/score.js): a Javanese gamelan, one piece per
// scene, in number notation (core/gamelan.js). Daytime is in the bright slendro tuning,
// the night of the spirits in the darker pelog. A flute (suling), a bowed rebab, a
// plucked siter and a humming singer carry the melodies. All tunes are new.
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
const themes = tuning => Object.fromEntries(Object.entries({ GARDEN, PRINCE, NIGHT, WORK, STONE }).map(([name, tune]) => [name, gending(tuning, tune)]));
const DAY = themes(slendro), DARK = themes(pelog);

const up = { transpose: 12 };
const siter = (level = .34) => ({ instrument: 'hasapi', tune: 'bonang', level, pan: .35 });
const crickets = (level = .05) => ({ instrument: 'hesek', level, pan: .6, hits: [[.5, 98], [.75, 98, .5, .7], [2.5, 98], [2.75, 98, .5, .7]] });
const breeze = (level = .4) => ({ instrument: 'wave', level, pan: -.4, every: 2, hits: [[0, 60, 7.8]] });
// The village pounds rice in a long wooden trough: wooden beats that fit into each other.
const lesung = (level = .4) => [
  { instrument: 'woodblock', level, pan: -.35, hits: [[0, 67], [1, 67, .5, .8], [1.5, 67, .5, .6], [2, 67], [3, 67, .5, .8]] },
  { instrument: 'woodblock', level: level * .8, pan: .35, hits: [[.5, 74], [.75, 74, .5, .6], [1.75, 74, .5, .7], [2.5, 74], [3.5, 74, .5, .8]] },
];

const piece = score => Object.freeze({ beatsPerBar: 4, room: .12, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  // Morning in Rara's garden.
  garden: piece({ beat: .46, sections: [
    play(DAY.GARDEN, lead('sulim', .5, up), slenthem(), siter(), ...gongs(.45)),
    play(DAY.GARDEN, lead('gender', .7, up), gambang(), slenthem(.24), kethuk(.14), kendang(.2), ...gongs(.5)),
    play(DAY.PRINCE, lead('rabab', .4), second('sulim', .24, up), gambang(.2), slenthem(), kethuk(.14), kendang(.2), ...gongs(.5)),
    play(DAY.GARDEN, lead('sulim', .46, up), lead('voice', .32, { pan: .15 }), saron(.24), gambang(.2), peking(.1), kendang(.22), ...gongs()),
  ] }),
  // The mighty prince arrives with his procession.
  proposal: piece({ beat: .42, sections: [
    play(DAY.PRINCE, lead('saron', .5), slenthem(), bonang(), peking(), kethuk(), kendang(.34), ...gongs()),
    play(DAY.PRINCE, lead('horn', .4), saron(.32), bonang(.26), kethuk(), kendang(.32), ...gongs()),
    play(DAY.GARDEN, lead('rabab', .42), slenthem(), siter(), kendang(.18), ...gongs(.45)),
    play(DAY.PRINCE, lead('talempong', .6, up), saron(.4), peking(), gambang(.2), kethuk(), ciblon(.32), ...gongs()),
  ] }),
  // Dusk by the lotus pool, and a clever plan.
  condition: piece({ beat: .46, sections: [
    play(DARK.GARDEN, lead('sulim', .5, up), slenthem(), siter(), crickets(), ...gongs(.45)),
    play(DARK.NIGHT, lead('gender', .7, up), gambang(.18), slenthem(.24), kethuk(.14), kendang(.18), ...gongs(.5)),
    play(DARK.PRINCE, lead('saron', .42), bonang(.24), slenthem(), kethuk(), kendang(.32), ...gongs()),
    play(DARK.GARDEN, lead('rabab', .4), second('voice', .24), siter(), slenthem(), crickets(), kendang(.18), ...gongs(.5)),
  ] }),
  // He sits very still. Something answers.
  summon: piece({ beat: .48, room: .18, sections: [
    play(DARK.NIGHT, lead('gender', .75), breeze(), crickets(), ...gongs(.6)),
    play(DARK.NIGHT, lead('rabab', .44), slenthem(), second('strings', .2), breeze(), kendang(.24), ...gongs(.6)),
    play(DARK.STONE, lead('voice', .42), slenthem(), bonang(.2), breeze(), ...gongs(.6)),
    play(DARK.NIGHT, lead('talempong', .6), lead('sulim', .26, { transpose: 12, pan: .3 }), saron(.3), gambang(.18), kethuk(), kendang(.32), ...gongs(.65)),
  ] }),
  // Stone after stone flies through the moonlight.
  builders: piece({ beat: .34, sections: [
    play(DARK.WORK, lead('saron', .5), bonang(), slenthem(), kethuk(), ciblon(.32), ...gongs()),
    play(DARK.WORK, lead('garantung', .75, up), saron(.34), bonang(.26), kethuk(), ciblon(.34), ...gongs()),
    play(DARK.PRINCE, lead('sulim', .5, up), saron(.34), peking(.14), gambang(.2), ciblon(.32), ...gongs()),
    play(DARK.WORK, lead('talempong', .6, up), saron(.42), peking(), gambang(.2), kethuk(), ciblon(.36), ...gongs(.65)),
  ] }),
  // From the porch she counts, and thinks, and then: an idea!
  worry: piece({ beat: .44, sections: [
    play(DARK.STONE, lead('rabab', .44), slenthem(), siter(), crickets(), ...gongs(.45)),
    play(DARK.WORK, lead('gender', .55), bonang(.16), slenthem(.22), kethuk(.14), kendang(.22), crickets(), ...gongs(.5)),
    play(DARK.NIGHT, lead('sulim', .48, up), siter(), slenthem(), kendang(.18), crickets(), ...gongs(.45)),
    play(DARK.WORK, lead('pizzicato', .9, up), gambang(.24), siter(.26), kethuk(), ciblon(.26), ...gongs(.5)),
  ] }),
  // Pound the rice, light the straw, wake the roosters!
  falseDawn: piece({ beat: .33, sections: [
    play(DAY.WORK, lead('garantung', .8, up), ...lesung(), slenthem(), ...gongs(.45)),
    play(DAY.WORK, lead('sulim', .5, up), ...lesung(.32), gambang(.2), saron(.26), ciblon(.3), ...gongs()),
    play(DAY.GARDEN, lead('saron', .5), bonang(), peking(), ...lesung(.32), ciblon(.32), ...gongs()),
    play(DAY.WORK, lead('voice', .4), lead('garantung', .45, { transpose: 12, pan: .3 }), ...lesung(.36), saron(.36), bonang(.26), ciblon(.34), ...gongs(.65)),
  ] }),
  // Morning already? Every spirit for himself!
  flee: piece({ beat: .31, sections: [
    play(DARK.WORK, lead('talempong', .65, up), saron(.4), gambang(.24), kethuk(), ciblon(.38), ...gongs()),
    play(DARK.PRINCE, lead('sulim', .5, up), bonang(.3), slenthem(), gambang(.24), ciblon(.36), ...gongs()),
    play(DARK.WORK, lead('saron', .52), peking(), bonang(.3), kethuk(), ciblon(.38), ...gongs()),
    play(DARK.NIGHT, lead('rabab', .44), second('strings', .22), slenthem(), gambang(.22), kendang(.36), breeze(.5), ...gongs(.65)),
  ] }),
  // Nine hundred and ninety-nine … and one.
  statue: piece({ beat: .48, room: .17, sections: [
    play(DARK.PRINCE, lead('saron', .4), slenthem(), bonang(.2), kendang(.28), ...gongs(.6)),
    play(DARK.STONE, lead('rabab', .46), slenthem(), siter(.26), ...gongs(.55)),
    play(DARK.STONE, lead('voice', .44), lead('gender', .4, { transpose: 12, pan: .3 }), slenthem(), breeze(), ...gongs(.6)),
    play(DARK.GARDEN, lead('sulim', .48, up), second('voice', .22), gambang(.16), slenthem(), kendang(.16), ...gongs(.6)),
  ] }),
  // The temples today, full of visitors, and her garden song again.
  today: piece({ beat: .4, sections: [
    play(DAY.GARDEN, lead('gender', .7, up), siter(), slenthem(.24), kethuk(), kendang(.24), ...gongs(.5)),
    play(DAY.PRINCE, lead('talempong', .55, up), saron(.38), peking(), kethuk(), ciblon(.3), ...gongs()),
    play(DAY.GARDEN, lead('sulim', .5, up), second('strings', .2), gambang(), slenthem(), kendang(.26), ...gongs()),
    play(DAY.GARDEN, lead('voice', .4), lead('sulim', .3, { transpose: 12, pan: .3 }), saron(.36), bonang(.24), peking(.13), gambang(.18), kethuk(), ciblon(.3), ...gongs(.65)),
  ] }),
});
