// The film of this scene (docs/WATCH.md, core/paced-film.js): the captain and the boat, down into the dark, the lamps, a
// shy octopus and its photo; then the shell.
export const OCEAN_FILM = Object.freeze({
  end: 73,
  // [film seconds, seconds of the scene's OCEAN_STEPS]
  pace: [[0, .1], [6, 1.9], [13, 3.7], [16, 4.4], [19.5, 4.9], [26, 7.9], [30, 9.35], [32.5, 9.7], [35, 10.45], [37.5, 10.85], [43.5, 12.7], [49, 14.5], [50, 15.05]],
  shots: [
    { at: 0, look: [-3.2, 6.2, -3], angle: .2, distance: 6, height: 1.2 },
    { at: 6.5, look: [-.2, 3.1, -.3], angle: .1, distance: 5.6, height: .8 },
    { at: 13, look: [-.2, 2.7, -.2], angle: -.1, distance: 5.2, height: .7 },
    { at: 19.5, look: [-.2, 2.4, -.6], angle: -.2, distance: 6.6, height: 1 },
    { at: 26, look: [1.3, 1.8, -.7], angle: -.3, distance: 5.4, height: 1 },
    { at: 32.3, look: [1.6, 1.7, -.7], angle: -.35, distance: 4.8, height: 1 },
    { at: 38, look: [2.7, 1.4, -1.1], angle: -.4, distance: 4, height: 1.3 },
    { at: 44, look: [-4.1, 6.3, -3], angle: .3, distance: 5.6, height: 1 },
    { at: 50.4, look: [-1.6, 1.5, .7], angle: .2, distance: 5.2, height: 1.3 },
    { at: 62, look: [-.2, 2.5, 0], angle: .1, distance: 6.2, height: .8 },
  ],
  cues: [[50.5, 'shell'], [62.2, 'light']],
});
