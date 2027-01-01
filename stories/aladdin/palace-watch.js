// The film of scene 7 (docs/WATCH.md): a wish on the hill, a palace that flies together in one
// night, and the first morning in it. palace-scene.js plays its steps in these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const PALACE_FILM = Object.freeze({ climb: 0, wish: 7.5, spell: 15, walls: 22, towers: 29.5, domes: 37, amazed: 44.5, dawn: 51.5, hug: 59, home: 66.5, end: 75 });
const F = PALACE_FILM;

export function createPalaceFilm({ at, start }) {
  const shots = [
    { at: F.climb, look: [.1, 1.2, 7.6], angle: 2.98, distance: 5.5, height: .9 },
    { at: F.wish, look: [.1, 1.9, -.5], angle: .12, distance: 6.9, height: .6 },
    { at: F.spell, look: [1.2, 2.3, -1], angle: -.16, distance: 5.6, height: .3 },
    { at: F.walls, look: [0, 3.4, -13.5], angle: -.1, distance: 15.6, height: .9 },
    { at: F.towers, look: [.3, 4.9, -14.5], angle: .1, distance: 17.6, height: .4 },
    { at: F.domes, look: [0, 6.4, -14], angle: .02, distance: 19.8, height: .4 },
    { at: F.amazed, look: [-.9, 1.5, .1], angle: 3.36, distance: 4.5, height: .7 },
    { at: F.dawn, look: [0, 5.7, -14.3], angle: -.06, distance: 22.4, height: .7 },
    { at: F.hug, look: [-1.2, 1.4, -.25], angle: .3, distance: 4.5, height: .7 },
    { at: F.home, look: [0, 3.3, -9], angle: -.06, distance: 13, height: -.2 },
  ];
  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), act: at, start });
}
