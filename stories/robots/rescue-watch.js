// The film of this scene (docs/WATCH.md, core/paced-film.js): a meow from the fallen house, Tobo bumps into the beam, the
// snake robot finds the kitten, the rescuer lifts the beam; then the two are friends.
export const RESCUE_FILM = Object.freeze({
  end: 70,
  // [film seconds, seconds of the scene's RESCUE_STEPS]
  pace: [[0, .1], [2, .45], [6, .9], [10.5, 2.5], [12.8, 3.02], [17.5, 4.3], [26, 6.3], [32, 7.5], [37.5, 8.15], [44, 9.9], [52, 12.9], [57.5, 14.4], [58.6, 14.95]],
  shots: [
    { at: 0, look: [.2, 1, -1.8], angle: 0, distance: 6.6, height: 2.4 },
    { at: 6.4, look: [.8, 1.1, -.6], angle: .15, distance: 5, height: 1.7 },
    { at: 12.4, look: [.3, 1.2, -1], angle: .3, distance: 4.2, height: 1.6 },
    { at: 18, look: [-.6, .5, 1], angle: .25, distance: 4.6, height: 2.3 },
    { at: 26, look: [.7, .6, -2.5], angle: -.15, distance: 5, height: 4.2 },
    { at: 32, look: [1.7, .5, -3], angle: -.2, distance: 4, height: 3.3 },
    { at: 37.8, look: [-.8, 1.5, -1.4], angle: .15, distance: 6.4, height: 1.6 },
    { at: 44.3, look: [.3, .6, -.8], angle: .05, distance: 5, height: 2.2 },
    { at: 53, look: [1, .9, .4], angle: -.1, distance: 4.8, height: 1.7 },
    { at: 59, look: [.5, .7, .9], angle: .1, distance: 3.6, height: 1.9 },
  ],
  cues: [[59.1, 'look']],
});
