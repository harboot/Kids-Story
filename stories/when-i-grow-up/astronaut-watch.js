// The film of this scene (docs/WATCH.md, core/paced-film.js): above the Earth, the hatch, mending, the wing unfolds, ten hats on a roof at home, a somersault.
export const ASTRONAUT_FILM = Object.freeze({
  end: 71,
  // [film seconds, seconds of the scene's ASTRONAUT_STEPS]
  pace: [[0, 0], [7, .3], [11, 1.5], [15, 2.6], [20, 3.8], [22, 4.5], [28, 5.1], [30, 5.6], [31.5, 5.9], [37, 7.7], [41, 8.1], [43, 8.7], [57, 12.1], [59.5, 13], [61, 13.81]],
  shots: [
    { at: 0, look: [0, 1.2, -4], angle: 1, distance: 16, height: -.6 },
    { at: 7, look: [.2, 1.9, -3.2], angle: -.2, distance: 6.4, height: .7 },
    { at: 14.5, look: [.8, 1.9, .5], angle: -.25, distance: 5.8, height: .7 },
    { at: 20.5, look: [1.2, 1.9, 1], angle: .05, distance: 4.6, height: .4 },
    { at: 31, look: [2.4, 1.4, .4], angle: .15, distance: 8, height: 1.5 },
    { at: 40.7, look: [-4.3, 1.75, -4.4], angle: .16, distance: 5, height: .5 },
    { at: 50, look: [-4.35, 1.8, -4.4], angle: .02, distance: 4.6, height: .4 },
    { at: 61.3, look: [.1, 2.1, .5], angle: -.1, distance: 8.6, height: .9 },
  ],
  cues: [[62, 'flip']],
});
