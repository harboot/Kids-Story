// The song on a beat grid, measured from the sound file: 112.5 BPM, beats at OFFSET + n × BEAT.
// The second chorus repeats the first exactly 48 beats (25.60 s) later. Every picture is a function of
// these seconds, so a cue is moved here and nowhere else. Word times follow the sung notes, by
// measurement only: the listener corrects them (docs/MUSIC.md).
export const SONG = Object.freeze({ title: 'Kimci Ceria', src: './songs/kimci-ceria.mp3', duration: 57.408 });
export const BEAT = 60 / 112.5, OFFSET = .06;
/** The time of beat `n` and back; a bar has 4 beats, and the first chorus starts on beat 18. */
export const beat = n => OFFSET + n * BEAT;
export const beatAt = t => (t - OFFSET) / BEAT;
export const CHORUS = 18, VERSE = 42, CHORUS_2 = 66, OUTRO = 90, REPEAT = CHORUS_2 - CHORUS;

/** What sounds, in seconds: the whole song. The still picture before it starts is POSTER. */
export const CLIP = Object.freeze({ from: 0, to: 57.3 });
/** What is seen: a silent opening before the song and a silent ending after it (user, 2027-01-01). */
export const FILM = Object.freeze({ from: -10.4, to: 67.8 });
export const POSTER = beat(38.6);
/** The three claps are the three hits in the gap of the verse. */
export const CLAPS = [57, 57.5, 58];

const half = (from, count) => Array.from({ length: count }, (_, i) => from + i / 2);
// [beat, words, the beats of its syllables]
const CHORUS_LINES = [
  [18, 'Kimci, Kimci, senang sekali!', half(18, 9)],
  [26, 'Lompat kiri, lompat kanan.', [26, 26.5, 27, 27.5, 28.5, 29, 29.5, 30]],
  [32.5, 'Satu, dua, tiga, yey!', half(33, 7)],
  [37, 'Kimci sayang, I love you!', half(37, 7)],
  [40.3, '(I love you!)', [40.7, 41, 41.4]],
];
export const LINES = Object.freeze([
  [.5, 'Kimci, Kimci!', [1, 1.5, 3, 3.5]],
  [6.5, 'Ayo main!', [6.5, 7, 7.7, 8.2]],
  [13.8, '(Yuk, yuk!)', [14, 15, 16]],
  ...CHORUS_LINES,
  [41.9, 'Lari-lari, mutar-mutar.', [42, 42.5, 43, 43.5, 46, 46.5, 47, 47.5]],
  [49.8, 'Tepuk tangan, gembira.', [50, 50.5, 51, 51.5, 53, 53.5, 54]],
  [56.8, '(Prok, prok, prok!)', CLAPS],
  [58.5, 'Kimci tersenyum setiap hari!', half(58.5, 10)],
  ...CHORUS_LINES.map(([at, text, beats]) => [at + REPEAT, text, beats.map(n => n + REPEAT)]),
  [90, 'Kimci, Kimci, ayo lagi!', half(90, 8)],
  [94.8, 'Dada Kimci, dada!', [95, 95.5, 96, 96.5, 97.5, 98]],
  [99.4, '(Dada!)', [99.5, 100]],
].map(([at, text, syllables]) => Object.freeze({ at: beat(at), text, syllables: syllables.map(beat) })));

/** The line on screen at `time`. */
export const lineAt = time => time > CLIP.to ? '' : LINES.reduce((text, line) => (time >= line.at ? line.text : text), '');
