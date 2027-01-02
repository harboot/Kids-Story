// The film of this scene (docs/WATCH.md, core/paced-film.js): rain at the bus stop, a lonely child, Tobo's hug goes clunk,
// the soft fox wakes; then a nap in the lap.
export const CARE_FILM = Object.freeze({
  end: 69.8,
  // [film seconds, seconds of the scene's CARE_STEPS]
  pace: [[0, 0], [6, .7], [12, 1.9], [17.6, 3.95], [18.6, 4.25], [22.5, 5], [24.5, 5.4], [31, 7.25], [34.5, 8.1], [39, 9.2], [45, 10.4], [51, 12.9], [52, 13.25]],
  shots: [
    { at: 0, look: [0, 1.5, 2.5], angle: 2.6, distance: 6.4, height: 1.9 },
    { at: 6, look: [0, 1.2, 0], angle: .15, distance: 4, height: 1.7 },
    { at: 12, look: [1.2, 1.1, .8], angle: .8, distance: 4.6, height: 1.8 },
    { at: 18, look: [0, 1.1, .9], angle: .8, distance: 4.2, height: 1.6 },
    { at: 24.2, look: [-1, 1.1, .5], angle: .15, distance: 5.4, height: 1.7 },
    { at: 31, look: [.75, 1, .1], angle: -.2, distance: 3.4, height: 1.7 },
    { at: 39, look: [.4, 1.15, .1], angle: .05, distance: 3.6, height: 1.6 },
    { at: 45, look: [-.6, 1.25, .1], angle: .2, distance: 4, height: 1.6 },
    { at: 52.4, look: [.2, 1.1, .3], angle: -.2, distance: 3.8, height: 1.6 },
    { at: 56.8, look: [0, 1.15, .4], angle: .25, distance: 3.2, height: 1.6 },
    { at: 61.2, look: [.4, 1.1, .1], angle: .05, distance: 3.8, height: 1.6 },
  ],
  cues: [[52.7, 'sleep'], [64, 'child'], [65.5, 'raka'], [67, 'child']],
});
