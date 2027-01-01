// The film of scene 2 (docs/WATCH.md): the walk through the desert, the magic words, the door
// that rumbles open, and Aladdin who goes inside. stone-door-scene.js plays its steps in
// these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const DOOR_FILM = Object.freeze({ lead: 0, hot: 7.5, rocks: 14.5, spell: 21.5, shake: 28.5, open: 35, point: 43, lamp: 50, brave: 57.5, inside: 65, end: 73 });
const F = DOOR_FILM;

export function createStoneDoorFilm({ at, start }) {
  const shots = [
    { at: F.lead, look: [4.2, 1.5, 5], angle: -1.1, distance: 5.8, height: 1.3 },
    { at: F.hot, look: [2.75, 1.45, 3.1], angle: -2.6, distance: 5, height: .5 },
    { at: F.rocks, look: [.7, 2.1, -2.6], angle: .2, distance: 6.6, height: 1.1 },
    { at: F.spell, look: [.95, 1.75, -1.7], angle: 2.45, distance: 4.1, height: .35 },
    { at: F.shake, look: [0, 1.35, -1.5], angle: -2.75, distance: 3.6, height: .35 },
    { at: F.open, look: [.1, 2.2, -5.4], angle: .04, distance: 8.6, height: .9 },
    { at: F.point, look: [.25, 1.6, -1.9], angle: .62, distance: 4.8, height: .6 },
    { at: F.lamp, look: [1.4, 2.1, -.85], angle: .1, distance: 5.5, height: .1 },
    { at: F.brave, look: [.3, 1.55, -2.55], angle: 2.2, distance: 3.5, height: .25 },
    { at: F.inside, look: [0, 1.9, -6.6], angle: -.22, distance: 6, height: .8 },
  ];
  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), act: at, start });
}
