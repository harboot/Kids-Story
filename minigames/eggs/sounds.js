// Every sound of the game, rendered once while the first card is open.
import { CHORDS, bass, blocks, plucks, ripple, shaker, strum } from '../../core/band.js';
import { lead, play, second, theme } from '../../core/score-parts.js';
import { bubble, finish, note, rush, stereo, voice } from '../shared/synth.js';

const arch = t => Math.sin(Math.PI * Math.min(1, t * 1.02)) ** .6;
/** One syllable of a hen: a nasal voice that falls a little, with a short breath in front. */
const bok = (out, at, pitch, seconds, level) => voice(out, at, seconds, level, t => pitch * (1.12 - .34 * t), arch, 1150);
const cheep = (out, at, pitch, level) => voice(out, at, .11, level, t => pitch * (.82 + .34 * Math.sin(Math.PI * Math.min(1, t * 1.3))), arch, 3100);
/** The egg lands in the hay: a soft thump and a bright note; five in a row climb a scale. */
const caught = pitch => () => {
  const out = stereo(1);
  bubble(out, .002, 150, .5, 0, false, 30);
  rush(out, { low: 500, high: 2600, level: .5, seed: pitch, envelope: t => Math.min(1, t * 200) * Math.exp(-t * 34) });
  note(out, 'marimba', pitch, .012, .22); note(out, 'glockenspiel', pitch + 12, .07, .06, { pan: .25 });
  return finish(out, .42);
};
export const SCALE = Object.freeze([67, 69, 72, 74, 76]);

/** name: renders the sound as [left, right]. */
export const SOUNDS = Object.freeze({
  // "Bok, bok": an egg is coming.
  cluck() { const out = stereo(.62); bok(out, .01, 430, .1, .2); bok(out, .2, 410, .1, .17); bok(out, .38, 470, .15, .2); return finish(out, .26); },
  // "Be-gawk!" and the egg pops out.
  lay() {
    const out = stereo(.7);
    bok(out, .005, 440, .08, .14); voice(out, .11, .26, .2, t => 470 + 330 * Math.sin(Math.PI * Math.min(1, t * 1.25)), arch, 1500);
    bubble(out, .1, 520, .35, 0, false, 26); return finish(out, .3);
  },
  ...Object.fromEntries(SCALE.map((pitch, i) => ['catch' + (i + 1), caught(pitch)])),
  // A shell cracks and lands softly: never harsh.
  crack() {
    const out = stereo(.8);
    for (const [at, pitch] of [[.002, 1900], [.022, 2500], [.05, 1600], [.085, 2900]]) bubble(out, at, pitch, .22, 0, false, 150);
    rush(out, { low: 300, high: 2200, level: .8, seed: 61, envelope: t => Math.min(1, t * 90) * Math.exp(-t * 20) });
    bubble(out, .07, 210, .5, 0); note(out, 'pizzicato', 55, .1, .16); return finish(out, .34);
  },
  hatch() { const out = stereo(.6); for (const [at, pitch] of [[.002, 2100], [.03, 2700]]) bubble(out, at, pitch, .12, 0, false, 140); cheep(out, .1, 2100, .16); cheep(out, .27, 2350, .18); return finish(out, .26); },
  chirp() { const out = stereo(1.1); [[0, 2250, -.1], [.17, 2450], [.42, 2150], [.58, 2550], [.76, 2350]].forEach(([at, pitch]) => cheep(out, at + .005, pitch, .17)); return finish(out, .22); },
  // Six wing beats on the way down.
  flap() {
    const out = stereo(1.8);
    rush(out, { low: 200, high: 1500, level: .9, seed: 67, envelope: t => Math.max(0, Math.sin(Math.PI * 2 * 7 * t)) ** 2 * Math.sin(Math.PI * t) });
    bok(out, .3, 520, .1, .1); bok(out, .75, 480, .12, .1); return finish(out, .28);
  },
  cheer() {
    const out = stereo(3.2);
    [55, 62, 67, 71, 74, 79].forEach((pitch, i) => note(out, 'marimba', pitch, i * .09, .15 + i * .012, { pan: -.4 + i * .16 }));
    for (const pitch of [55, 62, 67, 71]) note(out, 'guitar', pitch, .62, .14, { seconds: 1.2 });
    [79, 83, 86, 91].forEach((pitch, i) => note(out, 'glockenspiel', pitch, .62 + i * .11, .075, { pan: .5 - i * .3 }));
    return finish(out, .5);
  },
  ohno() {
    const out = stereo(1.8);
    for (const [pitch, at, seconds] of [[67, 0, .26], [66, .3, .26], [65, .6, .75]]) { note(out, 'clarinet', pitch, at, .2, { seconds }); note(out, 'pizzicato', pitch - 12, at, .14); }
    return finish(out, .36);
  },
  sparkle() { const out = stereo(1.6); [91, 95, 98, 103].forEach((pitch, i) => note(out, 'musicBox', pitch, i * .07, .1, { pan: i * .3 - .45 })); return finish(out, .2); },
});

// Morning on the farm: a skipping country tune of the game's own, under the hens.
const { C, D, Em, G, Am } = CHORDS;
const YARD = theme(4, [G, C, G, D, G, C, D, G],
  '67:.5 71:.5 74 71 - | 76:.5 74:.5 72 76 - | 74:.5 71:.5 67 71 74 | 69:2 - 74 | 67:.5 71:.5 74 79 - | 76:.5 79:.5 76 72 - | 74:.5 72:.5 71 69 66 | 67:3 -');
const LANE = theme(4, [Em, C, G, D, Em, Am, D, G],
  '79:1.5 76:.5 71 - | 76:1.5 74:.5 72 - | 74 71 67 71 | 69:3 - | 79:1.5 76:.5 71 - | 72:.5 76:.5 81 76 - | 74:.5 78:.5 81 78 74 | 79:3 -');
export const FARM_DAY = Object.freeze({ beat: .42, beatsPerBar: 4, room: .12, loudness: .02, sections: [
  play(YARD, lead('guitar', .85), strum(.16), bass(.42), blocks(.07)),
  play(LANE, lead('clarinet', .4), second('musicBox', .14), ripple('guitar', .2), bass(.42), shaker(.06)),
  play(YARD, lead('marimba', .7), plucks(.28), strum(.1), bass(.42), shaker(.07)),
] });
