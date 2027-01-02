// The film of this scene (docs/WATCH.md, core/paced-film.js): the bin burns, the bell rings, down the pole, off in the truck, water until the fire is out and a rainbow; only then the cat in the tree (user, 2027-01-02).
export const FIRE_FILM = Object.freeze({
  end: 71,
  // [film seconds, seconds of the scene's FIRE_STEPS]
  pace: [[0, 0], [8, .09], [13, .95], [15.6, 2.25], [18.6, 3.3], [19.8, 3.78], [21, 3.88], [26, 5.8], [27.2, 6.25], [29.4, 7.1], [37, 9], [42, 9.03], [44.2, 9.6], [48.8, 10.9], [50.6, 11.45], [55, 11.46], [60.5, 13.05], [62, 13.6], [63.2, 13.85], [64.5, 14.01]],
  shots: [
    { at: 0, look: [-2.5, 1, 2.6], angle: .35, distance: 4.6, height: .9 },
    { at: 8, look: [6.9, 6.2, -6.5], angle: -.18, distance: 6.2, height: .5 },
    { at: 12.6, look: [6.7, 2, -6], angle: -.1, distance: 5.8, height: .8 },
    { at: 16.7, look: [4.8, 1.5, -4.8], angle: .15, distance: 5.8, height: 1 },
    { at: 21, look: [.6, 1.5, -1.2], angle: .3, distance: 8, height: 1.5 },
    { at: 28, look: [-1.1, 1.3, 2.1], angle: .45, distance: 5.2, height: 1 },
    { at: 37.3, look: [-1.3, 1.6, 2.2], angle: .1, distance: 6, height: 1.1 },
    { at: 43, look: [-3, 4.5, -4.8], angle: .35, distance: 4.6, height: .3 },
    { at: 49.5, look: [-2.5, 4.5, -4.3], angle: .3, distance: 4.6, height: .3 },
    { at: 56, look: [0, 1.7, .2], angle: .28, distance: 7.4, height: 1 },
    { at: 65, look: [1.3, .95, 2.6], angle: .12, distance: 5.4, height: .8 },
  ],
  cues: [[4.5, 'grandma'], [37.8, 'hero'], [38, 'girl'], [38.5, 'boy'], [39, 'dog'], [52, 'cat'], [66, 'cat'], [66.8, 'hero']],
});
