// The film of this scene (docs/WATCH.md, core/paced-film.js): the school bell, good morning, a bird out of the board, the volcano, a question; then the book and a butterfly.
export const TEACHER_FILM = Object.freeze({
  end: 72,
  // [film seconds, seconds of the scene's TEACHER_STEPS]
  pace: [[0, 0], [6, 1.2], [13, 3.7], [15, 4], [21, 5.6], [22.5, 5.8], [32, 9], [36, 10], [40, 11.2], [44, 11.9], [48, 12.6], [51, 13.3], [52.5, 13.91]],
  shots: [
    { at: 0, look: [0, 6.6, 4.6], angle: .1, distance: 15, height: .2 },
    { at: 6, look: [-1.3, 1.7, .6], angle: .15, distance: 7, height: 1.1 },
    { at: 13.5, look: [-.4, 2.2, -2], angle: .12, distance: 5.2, height: .5 },
    { at: 22, look: [0, 2.6, .2], angle: .1, distance: 8.4, height: .6 },
    { at: 31.5, look: [3.3, 1.4, .6], angle: -.12, distance: 4.9, height: .8 },
    { at: 37, look: [3, 1.5, .5], angle: -.05, distance: 5.4, height: .9 },
    { at: 43.3, look: [-4.5, 1.4, .3], angle: -.1, distance: 4.4, height: .6 },
    { at: 47.8, look: [1.4, 1.7, -1.2], angle: -.25, distance: 4.6, height: 1.1 },
    { at: 53, look: [-1.9, 1.6, -1.5], angle: .1, distance: 8.3, height: 1.2 },
    { at: 61.5, look: [0, 2.4, -.8], angle: .05, distance: 7.6, height: .6 },
  ],
  cues: [[53.5, 'read'], [62, 'draw']],
});
