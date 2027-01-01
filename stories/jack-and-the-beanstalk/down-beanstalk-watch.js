// The film of scene 8 (docs/WATCH.md): Jack climbs down with the hen in his bag, the
// giant's hand shakes the stalk, and Mother comes out to meet them. down-beanstalk-scene.js
// plays its steps in these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const DESCENT_FILM = Object.freeze({ bag: 0, climb: 6.5, shake: 13, grab: 18.5, hold: 25, slip: 31, lower: 37.5, house: 44, jump: 50.5, mother: 56.5, look: 63, hen: 69.5, end: 76 });
const F = DESCENT_FILM;

export function createDescentFilm({ at, start }) {
  const shots = [
    { at: F.bag, look: [2.55, 12.7, -1.7], angle: .1, distance: 4.3, height: .3 },
    { at: F.climb, look: [2.4, 11.6, -1.5], angle: .25, distance: 6.2, height: .2 },
    { at: F.shake, look: [2.3, 9.9, -1.5], angle: .05, distance: 5.4, height: .1 },
    { at: F.grab, look: [2.9, 10.5, -1.4], angle: .1, distance: 7.6, height: -.3 },
    { at: F.hold, look: [2.35, 9.4, -1.6], angle: .25, distance: 3.9, height: .1 },
    { at: F.slip, look: [2.7, 9.4, -1.4], angle: .3, distance: 7.6, height: .4 },
    { at: F.lower, look: [2.4, 6, -1.4], angle: .1, distance: 7, height: .8 },
    { at: F.house, look: [.9, 3.2, -1.8], angle: .1, distance: 8, height: 1.9 },
    { at: F.jump, look: [2.35, 1.6, -.9], angle: .04, distance: 6.2, height: 1.3 },
    { at: F.mother, look: [.2, 1.3, .2], angle: .2, distance: 6.4, height: 1.2 },
    { at: F.look, look: [.15, 1.2, .85], angle: .1, distance: 4.5, height: .7 },
    { at: F.hen, look: [.65, 1.25, 1.15], angle: -.35, distance: 3.3, height: .9 },
  ];
  return createFilm({ drift: .2, duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), act: at, start });
}
