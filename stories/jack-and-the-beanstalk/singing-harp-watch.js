// The film of scene 6 (docs/WATCH.md): Jack catches the hen, his elbow bumps the harp, the
// giant wakes and Jack runs for the door. singing-harp-scene.js plays its steps in these
// same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const SINGING_FILM = Object.freeze({ asleep: 0, creep: 6.5, edge: 13, slip: 19.5, catch: 25.5, hug: 32, bump: 38, sing: 44, wake: 50.5, still: 57, run: 63, door: 70, end: 77 });
const F = SINGING_FILM;

export function createSingingFilm({ at, start }) {
  const shots = [
    { at: F.asleep, look: [-3, 2, .5], angle: .2, distance: 7, height: .3 },
    { at: F.creep, look: [-2.4, 1.2, 3], angle: .3, distance: 4.9, height: .6 },
    { at: F.edge, look: [-.3, 2.8, -.3], angle: -.25, distance: 3.9, height: .5 },
    { at: F.slip, look: [.5, 2.75, .05], angle: .2, distance: 3.2, height: .35 },
    { at: F.catch, look: [.95, 1.9, .7], angle: -.35, distance: 5, height: .3 },
    { at: F.hug, look: [1, 1.95, .66], angle: -.75, distance: 3.2, height: .25 },
    { at: F.bump, look: [1.2, 2.2, .3], angle: -.35, distance: 4.3, height: .35 },
    { at: F.sing, look: [1.25, 3.2, -.3], angle: .3, distance: 3.9, height: .15 },
    { at: F.wake, look: [.45, 3.7, -2.9], angle: -.3, distance: 5.4, height: .1 },
    { at: F.still, look: [.9, 2.5, -.4], angle: -.3, distance: 6, height: .9 },
    { at: F.run, look: [4.3, 1.1, .5], angle: .25, distance: 5.4, height: 2.1 },
    { at: F.door, look: [7.3, 1.45, -1.3], angle: -.2, distance: 4.4, height: 1.15 },
  ];
  return createFilm({ drift: .2, duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), act: at, start });
}
