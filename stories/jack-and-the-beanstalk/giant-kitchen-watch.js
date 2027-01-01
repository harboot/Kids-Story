// The film of scene 5 (docs/WATCH.md): Jack tiptoes in and hides, the giant brings his hen
// and his harp, an egg of gold is laid, and a soft tune sends the giant to sleep.
// giant-kitchen-scene.js plays its steps in these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const KITCHEN_FILM = Object.freeze({ tiptoe: 0, cups: 6.5, hide: 12.5, giant: 19, table: 26, sit: 33, egg: 39.5, wow: 46, play: 52, tune: 58.5, heavy: 65, snore: 71, end: 78 });
const F = KITCHEN_FILM;

export function createKitchenFilm({ at, start }) {
  const shots = [
    { at: F.tiptoe, look: [-1.7, 1.5, 4.1], angle: -.15, distance: 4.9, height: .5 },
    { at: F.cups, look: [-4.8, 1.15, 4.1], angle: .35, distance: 3.9, height: .8 },
    { at: F.hide, look: [-4.5, 1.25, 2.6], angle: .22, distance: 5.2, height: .8 },
    { at: F.giant, look: [4.9, 3.1, -4.3], angle: -.36, distance: 7.6, height: -.5 },
    { at: F.table, look: [.2, 3.2, -2.2], angle: .08, distance: 6.4, height: .2 },
    { at: F.sit, look: [-.3, 3.4, -2.4], angle: -.18, distance: 5.8, height: .3 },
    { at: F.egg, look: [-1.5, 2.75, -.5], angle: -.12, distance: 3.5, height: .7 },
    { at: F.wow, look: [-5.1, 1.25, 1.85], angle: .36, distance: 3.3, height: .5 },
    { at: F.play, look: [.9, 3.4, -2.2], angle: .14, distance: 5.9, height: .2 },
    { at: F.tune, look: [1.5, 3.2, -.9], angle: .34, distance: 3.4, height: .3 },
    { at: F.heavy, look: [.45, 3.9, -3.1], angle: -.06, distance: 4.8, height: 0 },
    { at: F.snore, look: [-.6, 3, -1.6], angle: -.2, distance: 7.4, height: -.4 },
  ];
  return createFilm({ drift: .2, duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), act: at, start });
}
