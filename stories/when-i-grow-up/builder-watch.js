// The film of this scene (docs/WATCH.md, core/paced-film.js): two villages, the plan, digging, brick by brick, the crane, click, hello neighbour; then flags and a birdhouse.
export const BUILDER_FILM = Object.freeze({
  end: 75,
  // [film seconds, seconds of the scene's BUILDER_STEPS]
  pace: [[0, 0], [7, 1.1], [10, 1.8], [14, 2.1], [17, 3], [23, 4.2], [31, 5.6], [33, 6.2], [41, 9], [42.6, 9.45], [48, 11], [50.5, 11.8], [54, 12.3], [56.5, 13.1], [58, 13.61]],
  shots: [
    { at: 0, look: [0, 1.2, -3], angle: .1, distance: 15, height: 5.5 },
    { at: 7, look: [-1.4, 1.5, 4], angle: .1, distance: 4.4, height: .6 },
    { at: 14.5, look: [-7.6, 1.2, -1.8], angle: .15, distance: 8.3, height: 1.5 },
    { at: 23, look: [-.4, .9, 0], angle: .2, distance: 8, height: 1.9 },
    { at: 31.5, look: [4.6, 3.2, -.8], angle: -.1, distance: 9.5, height: .2 },
    { at: 39, look: [0, 1.5, 0], angle: .3, distance: 6.6, height: 1.4 },
    { at: 45, look: [0, 1.7, 0], angle: .36, distance: 5.6, height: 1 },
    { at: 51.5, look: [0, 1.9, 0], angle: .25, distance: 4.8, height: .7 },
    { at: 58.5, look: [1.6, 2.6, 0], angle: .1, distance: 9.5, height: 1.3 },
    { at: 67, look: [-2.6, 1.4, 4.4], angle: .1, distance: 3.8, height: .6 },
  ],
  cues: [[59.2, 'gate'], [67.6, 'birdhouse']],
});
