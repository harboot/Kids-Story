// The film of scene 10 (docs/WATCH.md): the hen lays a golden egg, Jack brings the cow
// home, Mother hugs him and they have a party. happy-home-scene.js plays the story's own
// steps; the film says how fast.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const HOME_FILM = Object.freeze({ egg: 0, home: 9, moo: 18, wave: 26, cow: 34, milk: 42, hug: 51, party: 60, happy: 68, end: 76 });
const F = HOME_FILM;
/** [film seconds, story seconds]. */
export const HOME_FILM_MAP = Object.freeze([[0, 0], [9, 2], [18, 4], [26, 5.4], [34, 7], [42, 8.5], [51, 9.6], [60, 11.4], [68, 12.4], [76, 13.5]]);
export const homeStoryAt = timeMap(HOME_FILM_MAP);

export function createHomeFilm({ at, start }) {
  const shots = [
    { at: F.egg, look: [-.5, .75, 2.9], angle: 0.35, distance: 3.8, height: 1.5 },
    { at: F.home, look: [1.9, 1.1, 5], angle: -.4, distance: 8, height: 2.4 },
    { at: F.moo, look: [1.2, 1.1, 3], angle: -0.2, distance: 6, height: 1.9 },
    { at: F.wave, look: [.8, 1.1, 1.9], angle: 0.1, distance: 6.2, height: 1.8 },
    { at: F.cow, look: [0, 1, .9], angle: 0.2, distance: 6.4, height: 1.8 },
    { at: F.milk, look: [-1.1, .8, .8], angle: 0.25, distance: 4.4, height: 1.4 },
    { at: F.hug, look: [1, 1.2, .6], angle: -0.35, distance: 4.4, height: 1.1 },
    { at: F.party, look: [1, 1.45, 0], angle: 0.1, distance: 8.2, height: 2.5 },
    { at: F.happy, look: [1, 1.3, .3], angle: 0.2, distance: 6.6, height: 2 },
  ];
  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: [F.egg, F.home, F.moo, F.wave, F.cow, F.milk, F.hug, F.party, F.happy], act: t => { at(t); }, start });
}
