// Javanese gamelan music for the scores of core/score.js. A piece is written in number
// notation, one string per bar (a gatra of four beats): the tones 1 2 3 5 6, with ' for
// the octave above and , for the one below. A bar's numbers share it evenly; a dot holds
// the tone before it. As in a real gamelan each bar leans on its LAST beat, where the
// big gong closes the eight bars.

// Steps of the five tones above tone 1, in semitones. Neither tuning is on the piano:
// that is what makes a gamelan sound like one. Every gamelan differs a little.
const TONES = ['1', '2', '3', '5', '6'];
export const slendro = Object.freeze([0, 2.35, 4.75, 7.1, 9.6]);
export const pelog = Object.freeze([0, 1.3, 2.7, 6.9, 7.9]);

const stepOf = token => {
  const step = TONES.indexOf(token[0]);
  if (step < 0) throw new Error(`Unknown gamelan tone: ${token}`);
  return step + 5 * ((token.match(/'/g)?.length ?? 0) - (token.match(/,/g)?.length ?? 0));
};
/** [beat, step, beats] for one bar of number notation. */
function readBar(bar) {
  const tokens = bar.split(' '), length = 4 / tokens.length, notes = [];
  tokens.forEach((token, i) => {
    if (token !== '.') notes.push([i * length, stepOf(token), length]);
    else if (notes.length) notes.at(-1)[2] += length;
  });
  return notes;
}
const below = (pitch, top) => { while (pitch >= top) pitch -= 12; return pitch; };

/**
 * A theme ({ chords, tunes }) from a skeleton melody (`balungan`, four tones a bar) and
 * the singing melody (`song`). The other instruments follow the skeleton by rule:
 * `peking` doubles every tone, `bonang` walks ahead in pairs, `gambang` ripples round
 * it, `kenong`, `kempul` and `gong` mark the form, `second` rests on each bar's goal.
 */
export function gending(tuning, { balungan, song }, base = 60) {
  const pitch = step => base + 12 * Math.floor(step / 5) + tuning[((step % 5) + 5) % 5];
  const skeleton = balungan.map(bar => readBar(bar).map(([, step]) => step));
  if (skeleton.some(bar => bar.length !== 4)) throw new Error('A balungan bar has four tones');
  const goals = skeleton.map(bar => bar[3]), last = skeleton.length - 1;
  return {
    chords: goals.map(goal => [pitch(goal - 5), pitch(goal - 2), pitch(goal)]),
    tunes: {
      song: song.map(bar => readBar(bar).map(([at, step, beats]) => [at, pitch(step), beats])),
      second: goals.map((goal, i) => [[0, pitch(goals[i ? i - 1 : last]), 3], [3, pitch(goal), 1]]),
      balungan: skeleton.map(bar => bar.map((step, i) => [i, pitch(step), 1])),
      peking: skeleton.map(bar => bar.flatMap((step, i) => [[i, pitch(step), .5], [i + .5, pitch(step), .5, .8]])),
      bonang: skeleton.map(([a, b, c, d]) => [a, b, a, b, c, d, c, d].map((step, i) => [i / 2, pitch(step), .5, i % 2 ? .8 : 1])),
      gambang: skeleton.map(bar => bar.flatMap((step, i) => [step, step + 1, step, step - 1].map((s, k) => [i + k / 4, pitch(s), .25, k ? .7 : 1]))),
      // Two players share one quick line: each fills the other's gaps (imbal).
      imbalOne: goals.map(goal => Array.from({ length: 8 }, (_, i) => [i / 2, pitch(goal + (i % 2 ? 2 : 0)), .25, i % 4 ? .8 : 1])),
      imbalTwo: goals.map(goal => Array.from({ length: 8 }, (_, i) => [i / 2 + .25, pitch(goal + (i % 2 ? 3 : 1)), .25, .8])),
      kenong: goals.map((goal, i) => (i % 2 ? [[3, pitch(goal), 1]] : [])),
      kempul: goals.map((goal, i) => (i % 2 || !i ? [] : [[3, below(pitch(goal), 60), 1]])),
      gong: goals.map((goal, i) => (i === last ? [[3, below(pitch(goal), 48), 1]] : [])),
    },
  };
}

const part = (instrument, tune, level, more) => ({ instrument, tune, level, ...more });
/** The bronze heart of the orchestra: skeleton, its doubling and the marks of the form. */
export const saron = (level = .4) => part('saron', 'balungan', level, { pan: -.2 });
export const slenthem = (level = .3) => part('gender', 'balungan', level, { transpose: -12 });
export const peking = (level = .16) => part('saron', 'peking', level, { pan: .4, transpose: 12 });
export const bonang = (level = .3) => part('talempong', 'bonang', level, { pan: .45 });
export const imbal = (level = .4) => [part('saron', 'imbalOne', level, { pan: -.7 }), part('saron', 'imbalTwo', level, { pan: .7 })];
export const gambang = (level = .22) => part('garantung', 'gambang', level, { pan: -.45 });
export const gongs = (level = .6) => [part('gongAgeng', 'gong', level * 1.5), part('gong', 'kempul', level * .8, { pan: .2 }), part('kenong', 'kenong', level * .8, { pan: -.3 })];
export const kethuk = (level = .2) => ({ instrument: 'kethuk', level, pan: .3, hits: [[0, 58], [2, 58]] });
/** The kendang drum: calm, or lively for dances and hard work. */
export const kendang = (level = .28) => ({ instrument: 'gandang', level, hits: [[0, 60, .5, .4], [1, 43, .5, .8], [2, 60, .5, .5], [2.5, 60, .5, .35], [3, 41]] });
export const ciblon = (level = .28) => ({ instrument: 'gandang', level, hits: [[0, 62, .5, .7], [.5, 62, .5, .4], [.75, 43, .5, .6], [1.5, 62, .5, .6], [2, 45, .5, .8], [2.25, 62, .5, .4], [2.75, 62, .5, .5], [3, 41], [3.5, 62, .5, .45]] });
