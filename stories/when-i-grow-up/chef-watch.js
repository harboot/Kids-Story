// The film of this scene (docs/WATCH.md, core/paced-film.js): an order, the dough flies, sauce, vegetables, the oven, dinner; then higher, a smiling pizza and juggled tomatoes.
export const CHEF_FILM = Object.freeze({
  end: 75,
  // [film seconds, seconds of the scene's CHEF_STEPS]
  pace: [[0, 0], [6, 1.25], [10, 1.9], [13, 2.55], [14.6, 4], [16.5, 4.7], [20, 5.6], [27, 7.05], [28.5, 7.6], [32, 8.9], [33.5, 9.5], [41, 10.3], [42.5, 10.75], [46, 12.1], [47.5, 12.6], [49.5, 13.3], [51, 14.01]],
  shots: [
    { at: 0, look: [0, 5.2, 4.6], angle: -.12, distance: 15, height: .6 },
    { at: 6, look: [.6, 1.8, -.3], angle: .05, distance: 5.4, height: .8 },
    { at: 12.5, look: [.3, 2.9, -.3], angle: .12, distance: 6.2, height: -.6 },
    { at: 17, look: [.3, 1.5, .1], angle: 0, distance: 4.4, height: 1.7 },
    { at: 22.3, look: [.3, 1.4, .2], angle: -.12, distance: 4, height: 1.7 },
    { at: 28.2, look: [2.8, 1.6, -1.5], angle: -.5, distance: 5.2, height: 1 },
    { at: 35, look: [3.2, 1.5, -1.9], angle: -.62, distance: 4.8, height: 1 },
    { at: 43.5, look: [.2, 1.6, .1], angle: 0, distance: 5.6, height: 1.1 },
    { at: 51.5, look: [.3, 2.9, -.3], angle: -.1, distance: 6.8, height: -.5 },
    { at: 59, look: [.3, 1.4, .25], angle: .05, distance: 4.3, height: 2 },
    { at: 66.5, look: [.3, 2.2, -.3], angle: .1, distance: 5.2, height: .4 },
  ],
  cues: [[51.9, 'toss'], [59.3, 'picture'], [67, 'juggle']],
});
