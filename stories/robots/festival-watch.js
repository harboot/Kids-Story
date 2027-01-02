// The film of this scene (docs/WATCH.md, core/paced-film.js): the lights, left foot, right foot, a wobble, all the
// robots dance, and a hug for Tobo; then a high five.
export const FESTIVAL_FILM = Object.freeze({
  end: 71.5,
  // [film seconds, seconds of the scene's FESTIVAL_STEPS]
  pace: [[0, .1], [5.5, 1.4], [12, 2.95], [18.5, 4.35], [24.5, 5.25], [33, 7.7], [41.5, 10], [44.5, 11.05], [49, 11.85], [53, 13], [54.2, 13.55]],
  shots: [
    { at: 0, look: [0, 2.8, -3], angle: 0, distance: 8.2, height: 1.2 },
    { at: 6, look: [-.6, 1.7, -1.8], angle: .1, distance: 5.6, height: 1 },
    { at: 12.4, look: [-.6, 1.7, -.7], angle: .3, distance: 4.6, height: 1 },
    { at: 18.8, look: [.5, 1.5, .3], angle: -.2, distance: 5, height: 1.3 },
    { at: 25, look: [0, 1.9, -1.6], angle: 0, distance: 7.6, height: 2.2 },
    { at: 33, look: [0, 1.6, -.8], angle: .12, distance: 6.6, height: 1.8 },
    { at: 42, look: [2, 1.3, 1.5], angle: -.15, distance: 4.2, height: 1.5 },
    { at: 48.6, look: [2.1, 1.3, 1.5], angle: .1, distance: 4.4, height: 1.5 },
    { at: 54.6, look: [.4, 1.7, -.4], angle: -.1, distance: 4.8, height: 1.2 },
    { at: 65, look: [1, 1.5, .4], angle: -.05, distance: 6.4, height: 1.6 },
  ],
  cues: [[54.7, 'five'], [65.2, 'raka'], [65.6, 'tobo'], [67.8, 'raka'], [68, 'tobo']],
});
