// The film of this scene (docs/WATCH.md, core/paced-film.js): Tobo tastes a green strawberry, the robot looks, blows the
// leaves aside and picks the red ones; then one for Raka, and the green ones wait.
export const FARM_FILM = Object.freeze({
  end: 73.5,
  // [film seconds, seconds of the scene's FARM_STEPS]
  pace: [[0, 0], [2.5, .4], [5, 1.6], [7.5, 1.85], [12, 3.1], [14.5, 4.3], [19.5, 5.8], [25.5, 7], [33.5, 9], [37.5, 11], [41.5, 13], [45, 14.4], [46.5, 15.25]],
  shots: [
    { at: 0, look: [4.5, 1.3, 2.5], angle: -.35, distance: 4, height: 2 },
    { at: 6.5, look: [4.3, 1.4, 2.5], angle: -.5, distance: 3.8, height: 2 },
    { at: 12.3, look: [-2, 1.4, -2.2], angle: .15, distance: 4.8, height: 1.3 },
    { at: 19.5, look: [-1.8, 1.35, -2], angle: .3, distance: 3.6, height: 1.3 },
    { at: 25.8, look: [-1.6, 1.3, -2], angle: .3, distance: 3.3, height: 1.2 },
    { at: 33.6, look: [.9, 1.35, -2.1], angle: -.05, distance: 4.4, height: 1.3 },
    { at: 41.6, look: [1.6, 1.2, -1.8], angle: -.25, distance: 5, height: 1.6 },
    { at: 47, look: [2.4, 1.2, -2], angle: -.35, distance: 4.6, height: 1.3 },
    { at: 50.6, look: [4, 1.1, -.8], angle: -.7, distance: 5, height: 2.3, more: true },
    { at: 53.5, look: [2.6, 1.2, 1.3], angle: -.75, distance: 4.2, height: 1.9 },
    { at: 58.6, look: [2.6, 1.3, -1.8], angle: -.5, distance: 4.4, height: 1.5 },
    { at: 63, look: [.1, 1.4, -2], angle: -.2, distance: 7, height: 1.6 },
  ],
  cues: [[47.1, 'give'], [63, 'scan']],
});
