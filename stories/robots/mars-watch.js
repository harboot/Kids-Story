// The film of this scene (docs/WATCH.md, core/paced-film.js): the red planet, Raka and Tobo on Earth, six wheels, the
// drill, a piece of rock, a dream and a photo; then the tracks.
import { EARTH_TURN } from './mars.js';

export const MARS_FILM = Object.freeze({
  end: 71,
  // [film seconds, seconds of the scene's MARS_STEPS]
  pace: [[0, 0], [6, .35], [12, 2.5], [13, 2.85], [20.5, 6.4], [22, 6.75], [28, 9], [34, 10.5], [40, 12.9], [43.5, 13.75], [47, 14.3], [52, 15.8], [53.2, 16.45]],
  shots: [
    { at: 0, look: [5, 1.6, -4], angle: .1, distance: 9.6, height: 1.6 },
    { at: 6, look: [-5.6, 1.5, 2.9], angle: EARTH_TURN - .2, distance: 4.4, height: 2.1 },
    { at: 12.6, look: [4.8, .8, 0], angle: -.3, distance: 6, height: 1.9 },
    { at: 17, look: [2.4, .8, 0], angle: -.35, distance: 5.2, height: 1.9, more: true },
    { at: 21, look: [.9, .7, 0], angle: -.3, distance: 4.2, height: 2 },
    { at: 28, look: [1.1, .9, 0], angle: .15, distance: 4, height: 1.8 },
    { at: 34.3, look: [2.6, 1.1, -1.6], angle: .1, distance: 5.8, height: 1.6 },
    { at: 40.5, look: [.6, 1.7, -1.2], angle: .5, distance: 6, height: .9 },
    { at: 47, look: [-5, 1.6, 2.6], angle: EARTH_TURN - .4, distance: 5.4, height: 1.8 },
    { at: 53.4, look: [3.8, .7, 0], angle: -.1, distance: 7.4, height: 2.6 },
    { at: 65.8, look: [-5.5, 1.4, 2.9], angle: EARTH_TURN - .2, distance: 4.6, height: 2 },
  ],
  cues: [[53.5, 'tracks'], [66, 'raka'], [66.6, 'tobo'], [68.6, 'raka']],
});
