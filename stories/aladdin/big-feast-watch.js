// The film of scene 5 (docs/WATCH.md): home again with an empty bowl, and then the genie's
// dinner. big-feast-scene.js plays its steps in these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const FEAST_FILM = Object.freeze({ home: 0, empty: 7, wish: 14.5, hello: 21.5, serve: 29, dance: 36.5, table: 44, eat: 50.5, lights: 58, thanks: 65.5, end: 73 });
const F = FEAST_FILM;

export function createBigFeastFilm({ at, start }) {
  const shots = [
    { at: F.home, look: [-1.35, 1.35, -.2], angle: .3, distance: 4.6, height: .7 },
    { at: F.empty, look: [-.35, 1.1, .9], angle: .14, distance: 4.5, height: 1.15 },
    { at: F.wish, look: [.75, 1.05, -.3], angle: -.3, distance: 4, height: .6 },
    { at: F.hello, look: [.25, 2, -.6], angle: .1, distance: 6, height: .3 },
    { at: F.serve, look: [.75, 2.3, -.5], angle: -.18, distance: 6, height: .1 },
    { at: F.dance, look: [0, 1.8, .6], angle: .14, distance: 6.1, height: .7 },
    { at: F.table, look: [0, .85, 1.75], angle: -.2, distance: 3.9, height: 1.7 },
    { at: F.eat, look: [-.5, 1.2, .55], angle: .14, distance: 4.2, height: .7 },
    { at: F.lights, look: [-.2, 2.9, -3], angle: -.14, distance: 7.2, height: -.3 },
    { at: F.thanks, look: [.2, 2.1, -.4], angle: .08, distance: 6.3, height: .35 },
  ];
  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), act: at, start });
}
