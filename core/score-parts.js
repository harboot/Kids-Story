// Small builders for the scores of core/score.js that every story's music.js shares.

/** The tune 'song' on one instrument, a little to the left. */
export const lead = (instrument, level = 1, more) => ({ instrument, tune: 'song', level, pan: -.15, ...more });
/** The softer tune 'second' beside it, a little to the right. */
export const second = (instrument, level = .3, more) => ({ instrument, tune: 'second', level, pan: .3, ...more });
/** A theme ({ chords, tunes }) played by these parts: one section of a score. */
export const play = (theme, ...parts) => ({ ...theme, parts });
/** One quick bar of a tune in four: six short notes and a longer seventh. */
export const run = (...pitches) => pitches.map((pitch, i) => [i / 2, pitch, i === 6 ? 1 : .5]);
