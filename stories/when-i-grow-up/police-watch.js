// The film of this scene (docs/WATCH.md, core/paced-film.js): the whistle, stop, the children cross, a lost little girl, the ducks, Mum; and the ducks go home.
export const POLICE_FILM = Object.freeze({
  end: 68,
  // [film seconds, seconds of the scene's POLICE_STEPS]
  pace: [[0, 0], [7, 1.5], [9, 2.7], [11, 3.3], [15, 4.35], [23, 6.25], [30, 7.9], [36, 9.7], [44, 11.3], [48, 12.6], [50, 13.21]],
  shots: [
    { at: 0, look: [0, .8, 0], angle: .75, distance: 10, height: 6.5 },
    { at: 7, look: [0, 1.9, 0], angle: .3, distance: 4.6, height: .6 },
    { at: 11.5, look: [0, 1.6, .2], angle: .1, distance: 6.6, height: 1.4 },
    { at: 16, look: [-4, 1, 1], angle: .3, distance: 6.4, height: 1.5 },
    { at: 23, look: [-6.6, 1.1, 4], angle: .4, distance: 4.4, height: .8 },
    { at: 29, look: [4.9, .6, 1.8], angle: -.1, distance: 6, height: 1.6 },
    { at: 35.5, look: [-6.2, 1.15, 3.9], angle: .35, distance: 4.8, height: .9 },
    { at: 45, look: [-1.7, 1.4, 2.2], angle: .2, distance: 6.6, height: 1.4 },
    { at: 51, look: [2.2, 1.2, .6], angle: .05, distance: 8.2, height: 1.9 },
    { at: 61, look: [0, 1.7, .1], angle: .15, distance: 4.6, height: .7 },
  ],
  cues: [[51.5, 'story'], [62, 'hero']],
});
