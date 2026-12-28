// The film of scene 4 (docs/WATCH.md): Jack climbs the beanstalk, a cloud tickles his
// face, and he walks to the giant's castle. above-clouds-scene.js plays the story's own
// steps; the film says how fast.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const CLOUD_FILM = Object.freeze({ foot: 0, grab: 8, higher: 17, brave: 26, puff: 34, castle: 43, path: 51, wonder: 60, door: 68, end: 76 });
const F = CLOUD_FILM;
/** [film seconds, story seconds]. */
export const CLOUD_FILM_MAP = Object.freeze([[0, 0], [8, .5], [17, 2], [26, 3.6], [34, 5.05], [43, 6.4], [51, 7.15], [60, 9], [68, 10.5], [76, 13]]);
export const cloudStoryAt = timeMap(CLOUD_FILM_MAP);

export function createCloudFilm({ at, start }) {
  const shots = [
    { at: F.foot, look: [-1.93, 1.29, 2.7], angle: 0.63, distance: 5.6, height: 2 },
    { at: F.grab, look: [-1.93, 1.6, 2.7], angle: 0.5, distance: 5, height: 1.7 },
    { at: F.higher, look: [-1.8, 3, 2.6], angle: 0.75, distance: 5.7, height: 2.4 },
    { at: F.brave, look: [-1.6, 4.4, 2.4], angle: 0.55, distance: 5.8, height: 2 },
    { at: F.puff, look: [-1.1, 4.9, 2], angle: 0.68, distance: 5.6, height: 2.1 },
    { at: F.castle, look: [-.12, 5.6, -2.6], angle: 0.45, distance: 11.5, height: 3.1 },
    { at: F.path, look: [-.9, 4.7, 1.6], angle: 0.5, distance: 7, height: 2.6 },
    { at: F.wonder, look: [0, 5.6, -2], angle: 0.3, distance: 10, height: 3 },
    { at: F.door, look: [0, 5.6, -3.4], angle: 0.34, distance: 11.5, height: 3.2 },
  ];
  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: [F.foot, F.grab, F.higher, F.brave, F.puff, F.castle, F.path, F.wonder, F.door], act: t => { at(t); }, start });
}
