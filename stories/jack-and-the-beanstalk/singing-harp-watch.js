// The film of scene 6 (docs/WATCH.md): Jack catches the hen, his elbow brushes the harp
// and the giant wakes. singing-harp-scene.js plays the story's own steps; the film says
// how fast.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const SINGING_FILM = Object.freeze({ asleep: 0, creep: 8, slip: 17, catch: 22, bump: 34, sing: 42, wake: 50, run: 59, door: 68, end: 76 });
const F = SINGING_FILM;
/** [film seconds, story seconds]. */
export const SINGING_FILM_MAP = Object.freeze([[0, 0], [8, 1.2], [17, 3.4], [20.5, 4.03], [22, 5.36], [34, 5.62], [42, 6.66], [50, 8.43], [59, 9.5], [68, 11.6], [76, 13.5]]);
export const singingStoryAt = timeMap(SINGING_FILM_MAP);

export function createSingingFilm({ at, start }) {
  const shots = [
    { at: F.asleep, look: [-3, 2, .7], angle: .2, distance: 7, height: .5 },
    { at: F.creep, look: [-.6, 2, .9], angle: 0.05, distance: 6, height: 0.3 },
    { at: F.slip, look: [1, 2.4, .3], angle: -0.18, distance: 5.2, height: 0.1 },
    { at: F.catch, look: [1.08, 1.95, .66], angle: 0.25, distance: 4.74, height: 0.43 },
    { at: F.bump, look: [1.3, 2.5, .3], angle: 0.1, distance: 5, height: 0.3 },
    { at: F.sing, look: [1.38, 2.96, -.38], angle: 0.27, distance: 5.65, height: 0.14 },
    { at: F.wake, look: [.45, 3.35, -2.17], angle: 0.31, distance: 7.47, height: 0.48 },
    { at: F.run, look: [1.8, 2.4, -.2], angle: 0.25, distance: 6.8, height: 0.2 },
    { at: F.door, look: [2.43, 2.28, .15], angle: 0.2, distance: 7.19, height: 0.03 },
  ];
  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: [F.asleep, F.creep, F.slip, F.catch, F.bump, F.sing, F.wake, F.run, F.door], act: t => { at(t); }, start });
}
