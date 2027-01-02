// The film of this scene (docs/WATCH.md, core/paced-film.js): Tobo wakes up, a biscuit crumbles, the broom makes it
// worse, the cleaning robot eats every crumb; then the ramp and a ride for Miko.
export const HOME_FILM = Object.freeze({
  end: 73.5,
  // [film seconds, seconds of the scene's HOME_STEPS]
  pace: [[0, 0], [3, .6], [6, 1.6], [8, 2.2], [11, 2.7], [13, 2.95], [14.5, 3.72], [17.5, 3.95], [19, 4.45], [20.6, 5.6], [24, 5.85], [26, 6], [29, 6.58], [30.5, 6.8], [40.5, 11.45], [44, 12.3], [48.5, 13.1], [49.6, 13.95]],
  shots: [
    { at: 0, look: [3.2, 1.3, 1.9], angle: -.35, distance: 4.6, height: 1.6 },
    { at: 6, look: [3.4, 1.4, 2], angle: -.2, distance: 4.2, height: 1.2 },
    { at: 12, look: [2.6, 1, 2.2], angle: -.15, distance: 4, height: 2.2 },
    { at: 17.8, look: [1.9, .9, 2.1], angle: -.05, distance: 5, height: 2.6 },
    { at: 24.2, look: [-2.2, .6, -2.2], angle: .2, distance: 3.9, height: 1.8 },
    { at: 30, look: [-.3, .4, .5], angle: -.05, distance: 5.6, height: 3.6 },
    { at: 35.5, look: [-.9, .4, .6], angle: .2, distance: 5, height: 3, more: true },
    { at: 40.6, look: [-1.9, .7, -1.5], angle: .15, distance: 4.4, height: 2 },
    { at: 45, look: [3.1, 1.4, 1.8], angle: -.25, distance: 4.4, height: 1.3 },
    { at: 50, look: [-3.8, .8, 1.5], angle: .6, distance: 5.4, height: 2.8 },
    { at: 54.4, look: [-5.4, 1, -1], angle: .85, distance: 4.4, height: 1.9 },
    { at: 57.6, look: [-3, .5, 1.3], angle: .7, distance: 5.4, height: 3, more: true },
    { at: 61, look: [3.6, .9, -.9], angle: -.9, distance: 4.4, height: 1.9 },
    { at: 65.2, look: [.3, .6, .4], angle: -.5, distance: 5.8, height: 3 },
  ],
  cues: [[50, 'edge'], [61.1, 'cat']],
});
