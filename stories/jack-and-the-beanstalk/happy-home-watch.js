// The film of scene 10 (docs/WATCH.md): a golden egg brings the cow home, the pail is full,
// Mother hugs Jack, and they dance at their party. happy-home-scene.js plays its steps in
// these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const HOME_FILM = Object.freeze({ egg: 0, plan: 6.5, home: 13, moo: 19.5, wave: 26, cow: 32, milk: 38.5, hug: 45, table: 51.5, party: 57.5, dance: 63.5, happy: 70, end: 77 });
const F = HOME_FILM;

export function createHomeFilm({ at, start }) {
  const shots = [
    { at: F.egg, look: [-.5, .75, 2.95], angle: -.12, distance: 3.6, height: 1.5 },
    { at: F.plan, look: [.05, 1.15, 2.3], angle: .1, distance: 4.2, height: 1.1 },
    { at: F.home, look: [1.9, 1.1, 5.2], angle: 2.8, distance: 4, height: 1.8 },
    { at: F.moo, look: [1.3, 1, 3.3], angle: 2.2, distance: 4, height: 1.8 },
    { at: F.wave, look: [1.1, 1.2, 1], angle: .1, distance: 5.4, height: 1.3 },
    { at: F.cow, look: [-.2, 1, .9], angle: .25, distance: 6.2, height: 1.7 },
    { at: F.milk, look: [-1.4, .85, 1], angle: .2, distance: 4.5, height: 1.4 },
    { at: F.hug, look: [1.05, 1.2, .65], angle: -.1, distance: 3.9, height: .9 },
    { at: F.table, look: [3.7, 1, .1], angle: -.25, distance: 4.2, height: 1.3 },
    { at: F.party, look: [1.1, 1.45, 0], angle: .1, distance: 8, height: 2.3 },
    { at: F.dance, look: [1.3, 1.25, .8], angle: -.15, distance: 5, height: 1.3 },
    { at: F.happy, look: [.9, 1.3, .6], angle: .2, distance: 7, height: 1.9 },
  ];
  return createFilm({ drift: .2, duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), act: at, start });
}
