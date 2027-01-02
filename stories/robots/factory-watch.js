// The film of this scene (docs/WATCH.md, core/paced-film.js): a car without a door, Tobo and the giant bolt, the arm
// fetches the door and welds it on; then a new colour and a wave.
export const FACTORY_FILM = Object.freeze({
  end: 69.5,
  // [film seconds, seconds of the scene's FACTORY_STEPS]
  pace: [[0, 0], [6.5, 3.2], [9, 3.75], [12.4, 4.45], [13.8, 5.6], [17, 6], [19.5, 6.7], [27, 8.7], [35, 12.5], [36, 12.7], [40, 13.6], [41, 14], [47, 16.3], [47.8, 16.95]],
  shots: [
    { at: 0, look: [-2.4, 1.5, -1.5], angle: .2, distance: 6, height: 2.6 },
    { at: 7, look: [3.7, 1.2, 2.4], angle: -.15, distance: 4.2, height: 2.1 },
    { at: 12.6, look: [3.5, 1, 2.7], angle: -.25, distance: 4.3, height: 2.1 },
    { at: 19.5, look: [2.4, 2.2, -3], angle: -.35, distance: 6, height: 2.2 },
    { at: 27, look: [1.2, 2.5, -2], angle: -.25, distance: 6.6, height: 2.2 },
    { at: 35, look: [.1, 1.7, -1], angle: .1, distance: 4.8, height: 1.7 },
    { at: 41, look: [.8, 1.5, -1.2], angle: 0, distance: 5.8, height: 2 },
    { at: 48, look: [.2, 2, -1.6], angle: -.1, distance: 6.4, height: 2 },
    { at: 58.5, look: [.2, 2.7, -3], angle: .1, distance: 7, height: 1.6 },
  ],
  cues: [[48.2, 'paint'], [58.9, 'wave']],
});
