// Small builders for the scores of core/score.js that every story's music.js shares.

/** The tune 'song' on one instrument, a little to the left. */
export const lead = (instrument, level = 1, more) => ({ instrument, tune: 'song', level, pan: -.15, ...more });
/** The softer tune 'second' beside it, a little to the right. */
export const second = (instrument, level = .3, more) => ({ instrument, tune: 'second', level, pan: .3, ...more });
/** A theme ({ chords, tunes }) played by these parts: one section of a score. */
export const play = (theme, ...parts) => ({ ...theme, parts });
/** One quick bar of a tune in four: six short notes and a longer seventh. */
export const run = (...pitches) => pitches.map((pitch, i) => [i / 2, pitch, i === 6 ? 1 : .5]);
/** Bars written as text: '72 74:.5 76:.5 -:2 | 77:4', each pitch with its beats (1 if left out), '-' a rest. */
export const bars = text => text.split('|').map(bar => {
  let at = 0;
  return bar.trim().split(/\s+/).flatMap(token => {
    const [pitch, beats = 1] = token.split(':'), start = at;
    at += Number(beats);
    return pitch === '-' ? [] : [[start, Number(pitch), Number(beats)]];
  });
});
/** Chords and a song; the soft second voice holds the top note of each chord. */
export const theme = (beatsPerBar, chords, song) => ({
  chords, tunes: { song: bars(song), second: chords.map(chord => [[0, chord[2] + (chord[2] < 60 ? 12 : 0), beatsPerBar]]) },
});
/** The same theme some half steps higher (or lower). */
export const shift = (steps, { chords, tunes }) => ({
  chords: chords.map(chord => chord.map(pitch => pitch + steps)),
  tunes: Object.fromEntries(Object.entries(tunes).map(([name, tune]) => [name, tune.map(bar => bar.map(([at, pitch, beats]) => [at, pitch + steps, beats]))])),
});
