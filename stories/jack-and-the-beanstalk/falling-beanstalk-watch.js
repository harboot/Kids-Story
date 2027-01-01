// The film of scene 9 (docs/WATCH.md): Jack begs Mother to cut the stalk, she chops, it
// falls into the empty field, and they hug. falling-beanstalk-scene.js plays its steps in
// these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const FALL_FILM = Object.freeze({ plan: 0, axe: 6.5, clear: 13, chop: 19, chips: 24.5, creak: 31, fall: 37.5, thud: 44, leaves: 50.5, sky: 57, cheer: 63.5, hug: 69.5, end: 76 });
const F = FALL_FILM;

export function createFallFilm({ at, start }) {
  const shots = [
    { at: F.plan, look: [.6, 1.3, .5], angle: .2, distance: 4.6, height: .9 },
    { at: F.axe, look: [.1, 1.25, -.7], angle: .25, distance: 6, height: 1 },
    { at: F.clear, look: [1, 1.2, .5], angle: .15, distance: 5.6, height: 1.2 },
    { at: F.chop, look: [1.95, 1.25, -1.2], angle: 2, distance: 5, height: .9 },
    { at: F.chips, look: [1.95, 1.1, -1.2], angle: 1.35, distance: 3.9, height: .8 },
    { at: F.creak, look: [2.2, 4.4, -1.6], angle: .1, distance: 9, height: -1.8 },
    { at: F.fall, look: [3.6, 5.6, -1.7], angle: -.12, distance: 14.5, height: 1.4 },
    { at: F.thud, look: [7.7, 2, -2.3], angle: -.06, distance: 14.4, height: 3.6 },
    { at: F.leaves, look: [3.4, 1.6, -1.2], angle: .12, distance: 9, height: 2 },
    { at: F.sky, look: [3.2, 10.4, -1.8], angle: .05, distance: 13, height: -4.5 },
    { at: F.cheer, look: [.55, 1.25, 1.4], angle: .25, distance: 4.2, height: 1 },
    { at: F.hug, look: [.8, 1.15, 1.35], angle: .05, distance: 3.8, height: .85 },
  ];
  return createFilm({ drift: .2, duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), act: at, start });
}
