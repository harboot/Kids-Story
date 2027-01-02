// The film of this scene (docs/WATCH.md, core/paced-film.js): the clinic waits, Tobo jumps with a paper propeller, the
// drone flies over the hills and the box comes down on a parachute; then birds.
export const DRONE_FILM = Object.freeze({
  end: 68.5,
  // [film seconds, seconds of the scene's DRONE_STEPS]
  pace: [[0, .1], [6, 1.9], [10.5, 2.3], [11.8, 2.45], [13.3, 3.6], [17.8, 4], [23.5, 5.15], [33, 8.3], [40, 10.85], [45, 12], [50, 13.35], [51, 13.85]],
  shots: [
    { at: 0, look: [5, 1.4, -7.8], angle: -.3, distance: 6, height: 2.2 },
    { at: 6.3, look: [-1, 1.5, 3.5], angle: .1, distance: 4.4, height: 1.8 },
    { at: 11.2, look: [1, 1.3, 3.5], angle: .1, distance: 5.2, height: 1.9 },
    { at: 18, look: [-4.2, 2.2, 2.3], angle: .25, distance: 5.4, height: 1 },
    { at: 24, look: [-1.8, 3.9, -.8], angle: -.1, distance: 7.6, height: .6 },
    { at: 28.6, look: [3.6, 3.7, -5.6], angle: -.35, distance: 6.6, height: .6, more: true },
    { at: 33.2, look: [5.2, 2.4, -7.4], angle: -.3, distance: 6, height: .9 },
    { at: 40, look: [4.8, 1.2, -7.4], angle: -.15, distance: 4.4, height: 1.6 },
    { at: 45, look: [-3.6, 2.2, 1.6], angle: .2, distance: 7, height: 1.2 },
    { at: 51.5, look: [-.8, 3.1, -.2], angle: 0, distance: 10, height: 1 },
    { at: 63, look: [-1.1, 1.4, 3.5], angle: .1, distance: 4.4, height: 1.6 },
  ],
  cues: [[51.6, 'birds'], [63.3, 'raka'], [64, 'tobo'], [66, 'tobo']],
});
