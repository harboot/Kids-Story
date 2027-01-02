// The film of scene 3 (docs/WATCH.md): the walk into the forest, the huntsman who cannot harm
// Snow White and lets her go, and the fawn that keeps her company. No weapon, no violence.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const FOREST_FILM = Object.freeze({ order: 0, deep: 7, where: 14, still: 20.5, truth: 27, fear: 34, heart: 41, path: 48, thanks: 55, run: 61.5, fawn: 68.5, end: 77 });
const F = FOREST_FILM;
/** What happens when. */
export const FOREST_STEPS = Object.freeze({
  walk: [.01, F.deep - .1], deep: [F.deep, F.where - .3], ask: [F.where + .8, F.still - 1], turn: F.still + .6, sigh: [F.still + 1.6, F.truth + .6], tell: [F.truth + .8, F.truth + 5], fear: [F.truth + 3, F.heart + 2.4], sad: [F.fear + .6, F.heart + 3],
  kneel: [F.heart + .4, F.path - .6], point: [F.path + .8, F.path + 5.6], look: [F.path + 1.6, F.thanks - .8], curtsy: [F.thanks + .8, F.thanks + 3], wave: [F.thanks + 3.6, F.run + .2], bow: [F.thanks + 2, F.thanks + 4.6],
  run: [F.run + .1, F.fawn + .4], farewell: [F.run + .4, F.fawn - .8], join: [F.fawn, F.end + 2],
});

export function createHuntsmanFilm({ start, reset, act }) {
  const shots = [
    { at: F.order, look: [-1.1, 1.35, -6.6], angle: .25, distance: 6.2, height: 1.3 },
    { at: F.deep, look: [-.6, 1.3, -2.4], angle: -.28, distance: 6.3, height: 1 },
    { at: F.where, look: [.05, 1.6, -.1], angle: -.55, distance: 4.3, height: .5 },
    { at: F.still, look: [-.95, 1.5, .1], angle: .5, distance: 4.2, height: .45 },
    { at: F.truth, look: [-.35, 1.45, .05], angle: .12, distance: 4.8, height: .6 },
    { at: F.fear, look: [.35, 1.75, .1], angle: -.45, distance: 3.3, height: .25 },
    { at: F.heart, look: [-.35, 1.3, .1], angle: .2, distance: 4.6, height: .6 },
    { at: F.path, look: [-.3, 1.5, .1], angle: -.1, distance: 5, height: .8 },
    { at: F.thanks, look: [-.1, 1.45, .1], angle: -.3, distance: 4.7, height: .6 },
    { at: F.run, look: [1, 1.2, 2.3], angle: .3, distance: 7.2, height: 1.9 },
    { at: F.fawn, look: [3.5, 1.1, 8.2], angle: .3, distance: 7, height: 1.2 },
  ];
  return createFilm({ duration: F.end, shots, drift: .18, captionTimes: Object.values(F).slice(0, -1), start, reset, act });
}
