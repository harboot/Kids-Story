// The film of this scene (docs/WATCH.md, core/paced-film.js): Teddy rolls in, hello, up on the bed, thump, thump, the star; then his mouth and his knee.
export const DOCTOR_FILM = Object.freeze({
  end: 69.5,
  // [film seconds, seconds of the scene's DOCTOR_STEPS]
  pace: [[0, 0], [6, .9], [13.5, 3.85], [18.5, 4.3], [20.2, 5.1], [23.2, 6.3], [24.6, 6.9], [26, 7.2], [28, 7.9], [34.5, 9], [36, 10], [38, 10.5], [39.5, 10.8], [42, 10.9], [46, 12.6], [47.5, 13.41]],
  shots: [
    { at: 0, look: [0, 4.9, 4.6], angle: .14, distance: 15, height: .6 },
    { at: 6, look: [-2.8, 1.2, .9], angle: .5, distance: 5.8, height: 1 },
    { at: 13.5, look: [-.7, 1.35, 1], angle: .2, distance: 4.6, height: .7 },
    { at: 19, look: [.7, 1.5, .2], angle: .05, distance: 5.4, height: .8 },
    { at: 26, look: [1, 1.8, 0], angle: -.12, distance: 4.6, height: .4 },
    { at: 36, look: [1.3, 1.45, .1], angle: -.2, distance: 3.9, height: .4 },
    { at: 42.3, look: [.1, 1.45, .1], angle: .05, distance: 6, height: .9 },
    { at: 48.3, look: [1.05, 1.75, .4], angle: .7, distance: 3.8, height: .5 },
    { at: 55.5, look: [1.05, 1.45, .5], angle: .7, distance: 3.8, height: .5 },
    { at: 62.9, look: [.1, 1.4, .3], angle: .05, distance: 6.2, height: .9 },
  ],
  cues: [[48.8, 'torch'], [56, 'hammer'], [63.4, 'hero'], [63.8, 'teddy'], [64.2, 'girl'], [64.6, 'boy'], [65, 'nurse']],
});
