// The film of this scene (docs/WATCH.md, core/paced-film.js): the wheel, a salute, the buttons, take-off, up through the clouds; then a turn, three rings and a heart.
export const PILOT_FILM = Object.freeze({
  end: 72,
  // [film seconds, seconds of the scene's PILOT_STEPS]
  pace: [[0, 0], [5, 1.3], [7, 1.8], [11, 2], [12.5, 2.7], [14, 3.05], [16.5, 3.15], [18, 3.7], [19.4, 4.6], [21, 4.92], [25.5, 5.6], [29, 6.1], [34, 8.4], [41, 11.5], [44.5, 12.7], [46, 13.41]],
  shots: [
    { at: 0, look: [0, 2.4, -3], angle: .35, distance: 13, height: 3.5 },
    { at: 5, look: [2.1, 1.2, 1.7], angle: .5, distance: 4.8, height: .8 },
    { at: 12, look: [1.6, 1.5, 1.2], angle: .6, distance: 5.6, height: .9 },
    { at: 20.5, look: [1, 1.9, 0], angle: .85, distance: 4.6, height: .8 },
    { at: 27.5, look: [1.2, 1.7, -.4], angle: .75, distance: 8, height: 1.1 },
    { at: 34, look: [.4, 1.7, 0], angle: .45, distance: 8.6, height: .6 },
    { at: 40.5, look: [.1, 1.8, 0], angle: .4, distance: 8.6, height: 1.4 },
    { at: 47, look: [0, 1.9, 0], angle: .4, distance: 10, height: 2.2 },
    { at: 55.2, look: [.9, 2, 0], angle: .55, distance: 10.5, height: 2.2 },
    { at: 63.2, look: [-2, 3.2, -3], angle: .5, distance: 12, height: 1 },
  ],
  cues: [[22.5, 'boy'], [47.2, 'turn'], [55.6, 'rings'], [63.6, 'heart']],
});
