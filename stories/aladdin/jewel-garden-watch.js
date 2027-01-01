// The film of scene 3 (docs/WATCH.md): down the stairs, the garden where jewels grow, and the
// old lamp in its sunbeam. jewel-garden-scene.js plays its steps in these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const GARDEN_FILM = Object.freeze({ stairs: 0, trees: 7, ruby: 14.5, water: 22, think: 29.5, beam: 37, lamp: 43.5, lift: 50.5, rays: 58, mine: 65.5, end: 73 });
const F = GARDEN_FILM;

export function createJewelGardenFilm({ at, start }) {
  const shots = [
    { at: F.stairs, look: [10.1, 1.8, 10.1], angle: -2.5, distance: 6, height: .4 },
    { at: F.trees, look: [-.5, 2.1, -4.6], angle: .28, distance: 8.8, height: .7 },
    { at: F.ruby, look: [-5, 1.9, -6.8], angle: 1.25, distance: 4.9, height: .4 },
    { at: F.water, look: [-8.6, 1.25, 2.1], angle: 1.28, distance: 4.5, height: .7 },
    { at: F.think, look: [-3.1, 1.5, 2.5], angle: .42, distance: 3.6, height: .3 },
    { at: F.beam, look: [-.9, 1.75, .1], angle: .3, distance: 5.4, height: .7 },
    { at: F.lamp, look: [-.65, 1.35, -.25], angle: .62, distance: 3.5, height: .5 },
    { at: F.lift, look: [0, 1.75, 0], angle: -.2, distance: 4, height: .3 },
    { at: F.rays, look: [0, 2.3, -1], angle: .3, distance: 7, height: 1 },
    { at: F.mine, look: [0, 1.5, 0], angle: -.12, distance: 3.9, height: .4 },
  ];
  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), act: at, start });
}
