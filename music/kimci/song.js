// The song on a beat grid, measured from the sound file: 112.5 BPM, beats at OFFSET + n × BEAT.
// The second chorus repeats the first exactly 25.60 s later. Every picture is a function of these
// seconds, so a cue is moved here and nowhere else. Word times follow the sung notes, by
// measurement only: the listener corrects them (docs/MUSIC.md).
export const SONG = Object.freeze({ title: 'Kimci Ceria', src: './songs/kimci-ceria.mp3', duration: 57.408 });
export const BEAT = 60 / 112.5, OFFSET = .06;
/** The time of beat `n`; a bar has 4 beats, and the first chorus starts on beat 18. */
export const beat = n => OFFSET + n * BEAT;
export const CHORUS = beat(18), CHORUS_END = beat(42), CHORUS_REPEAT = 25.6;

/** The part of the song that has a picture so far: one beat of lead-in and the first chorus. */
export const CLIP = Object.freeze({ from: beat(17), to: beat(41.5) });

// [beat, words, the beats of its syllables]
const CHORUS_LINES = [
  [18, 'Kimci, Kimci, senang sekali!', [18, 18.5, 19, 19.5, 20, 20.5, 21, 21.5, 22]],
  [26, 'Lompat kiri, lompat kanan.', [26, 26.5, 27, 27.5, 28.5, 29, 29.5, 30]],
  [32.5, 'Satu, dua, tiga, yey!', [33, 33.5, 34, 34.5, 35, 35.5, 36]],
  [37, 'Kimci sayang, I love you!', [37, 37.5, 38, 38.5, 39, 39.5, 40]],
  [40.6, '(I love you!)', []],
];
export const LINES = Object.freeze(CHORUS_LINES.map(([at, text, syllables]) => Object.freeze({ at: beat(at), text, syllables: syllables.map(beat) })));

/** The line on screen at `time`. */
export const lineAt = time => LINES.reduce((text, line) => (time >= line.at ? line.text : text), '');
