// The film of this scene (docs/WATCH.md, core/paced-film.js): the rooster, seeds, water, day after day, tall maize, the tractor, a carrot; then the harvest and the hens.
export const FARMER_FILM = Object.freeze({
  end: 71,
  // [film seconds, seconds of the scene's FARMER_STEPS]
  pace: [[0, 0], [5, 1], [10, 1.7], [19, 4.8], [21, 5.4], [27, 6.6], [29, 7.2], [39, 9.9], [45.5, 11.7], [47.5, 12.2], [49.5, 12.7], [51.5, 13.91]],
  shots: [
    { at: 0, look: [-2.1, 1.7, -2.4], angle: .25, distance: 5, height: .5 },
    { at: 5, look: [.2, 2, -1.6], angle: .1, distance: 11, height: 2.8 },
    { at: 10, look: [1.7, 1.2, 1.6], angle: .1, distance: 6.6, height: 1.1 },
    { at: 19.5, look: [.2, 1.5, .1], angle: 0, distance: 5.2, height: .8 },
    { at: 26.5, look: [3, .6, .6], angle: .1, distance: 4.8, height: .9 },
    { at: 33, look: [3, 1.5, -1], angle: -.1, distance: 6.6, height: .9 },
    { at: 40, look: [-1.8, 1.4, -2], angle: .1, distance: 8, height: 1.7 },
    { at: 45.8, look: [-.7, 1.6, -.1], angle: .1, distance: 4.4, height: .6 },
    { at: 52, look: [.8, 1.6, .1], angle: .05, distance: 7.4, height: 1.2 },
    { at: 62, look: [-1.1, 1.1, 1], angle: .12, distance: 6, height: 1.4 },
  ],
  cues: [[52.5, 'harvest'], [62.5, 'feed']],
});
