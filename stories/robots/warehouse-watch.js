// The film of this scene (docs/WATCH.md, core/paced-film.js): boxes everywhere, Tobo builds a tower that topples,
// a flat robot brings the right shelf and the present; then "after you" and a star.
export const WAREHOUSE_FILM = Object.freeze({
  end: 69,
  // [film seconds, seconds of the scene's WAREHOUSE_STEPS]
  pace: [[0, 0], [5, .6], [11, 2.6], [13.6, 3.95], [14.8, 5], [18, 5.3], [22.5, 7.55], [25, 8.45], [32, 11.85], [33.5, 12.55], [36, 14.2], [39.8, 15.55], [41, 16.35]],
  shots: [
    { at: 0, look: [1, 1.2, -.6], angle: -.05, distance: 6.8, height: 5.2 },
    { at: 6, look: [4, 1.4, 3.8], angle: -.5, distance: 3.9, height: 2.8 },
    { at: 12.2, look: [4.7, 1.1, 4], angle: -.55, distance: 3.9, height: 3 },
    { at: 18, look: [0, .9, -3.6], angle: .1, distance: 5.6, height: 2.4 },
    { at: 25, look: [0, 1.5, -2.2], angle: .15, distance: 6, height: 2.6 },
    { at: 33, look: [.7, 1.2, 2.9], angle: -.9, distance: 6, height: 2 },
    { at: 41.5, look: [0, .6, .9], angle: -.1, distance: 5.6, height: 2.8 },
    { at: 52.8, look: [0, .6, -1], angle: 0, distance: 6.8, height: 5.6 },
    { at: 63.5, look: [2.5, 1.3, 4], angle: -.75, distance: 3.7, height: 1.7 },
  ],
  cues: [[41.5, 'pass'], [53, 'star'], [64, 'raka'], [64.6, 'tobo'], [66.8, 'tobo']],
});
