// The film of this scene (docs/WATCH.md, core/paced-film.js): the robot goes round and round, the code, the bug on her hand, click, green; a new dance and a rocket.
export const IT_FILM = Object.freeze({
  end: 70,
  // [film seconds, seconds of the scene's IT_STEPS]
  pace: [[0, 0], [6, .9], [13, 2], [15, 2.9], [17, 3.3], [22, 5], [24, 5.4], [27.5, 7], [33, 7.7], [34.5, 8], [37, 8.7], [41.5, 9.8], [43.5, 10.2], [46, 11], [49.5, 12.6], [51, 13.2], [52, 13.81]],
  shots: [
    { at: 0, look: [0, 5.2, 4.6], angle: .12, distance: 15, height: .6 },
    { at: 6, look: [1.9, 1.1, 1.9], angle: .12, distance: 5.6, height: 1.1 },
    { at: 13.5, look: [.8, 1.7, -.3], angle: -.1, distance: 4.8, height: .7 },
    { at: 18, look: [2.1, 2.7, -1], angle: -.05, distance: 6, height: .4 },
    { at: 23.7, look: [.6, 2, 0], angle: .12, distance: 4.4, height: .4 },
    { at: 34, look: [1.2, 2.6, -1], angle: .05, distance: 6, height: .6 },
    { at: 39, look: [2.4, 1.4, .9], angle: .05, distance: 5.6, height: 1 },
    { at: 45.5, look: [1.6, 1.5, .7], angle: .1, distance: 6, height: 1.1 },
    { at: 52.3, look: [2, 1.5, .8], angle: .05, distance: 6, height: 1 },
    { at: 60.3, look: [-1, 2.9, -1.4], angle: .08, distance: 9, height: .4 },
  ],
  cues: [[9, 'girl'], [52.8, 'dance'], [61, 'rocket']],
});
