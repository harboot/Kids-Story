// The film of scene 8 (docs/WATCH.md): Aladdin paints, and behind his back the lamp is taken.
// lamp-gone-scene.js plays its steps in these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const GONE_FILM = Object.freeze({ paint: 0, lamp: 7.5, peek: 14, sneak: 21.5, statue: 29, grab: 36.5, flee: 43.5, done: 51, gone: 58.5, trail: 66, end: 74.5 });
const F = GONE_FILM;

export function createLampGoneFilm({ at, start }) {
  const shots = [
    { at: F.paint, look: [-.8, 1.45, 0], angle: .5, distance: 4.8, height: .9 },
    { at: F.lamp, look: [1.35, 1.3, -.35], angle: .5, distance: 3.9, height: .8 },
    { at: F.peek, look: [5.3, 1.6, -7], angle: -.78, distance: 5.2, height: 1.15 },
    { at: F.sneak, look: [3.9, 1.45, -3.6], angle: -.36, distance: 5.6, height: 1 },
    { at: F.statue, look: [.85, 1.4, 0], angle: -.3, distance: 7.6, height: 1.2 },
    { at: F.grab, look: [2.25, 1.4, -.6], angle: .3, distance: 4.2, height: .8 },
    { at: F.flee, look: [4.2, 1.5, -4.2], angle: -.2, distance: 6.2, height: 1.3 },
    { at: F.done, look: [-.75, 1.45, 0], angle: .42, distance: 4.8, height: .9 },
    { at: F.gone, look: [1.25, 1.35, -.2], angle: .2, distance: 4.5, height: .9 },
    { at: F.trail, look: [3, 1.1, -2.3], angle: -.12, distance: 6.6, height: 1.9 },
  ];
  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), act: at, start });
}
