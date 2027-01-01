// The film of scene 4 (docs/WATCH.md): Jack climbs the beanstalk, a cloud tickles his nose,
// and he crosses the bridge to an enormous door. above-clouds-scene.js plays its steps in
// these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const CLOUD_FILM = Object.freeze({ climb: 0, hands: 6, below: 12, brave: 18.5, puff: 25, push: 31.5, castle: 38, path: 45, wonder: 51.5, door: 58, thump: 64.5, inside: 71, end: 78 });
const F = CLOUD_FILM;

export function createCloudFilm({ at, start }) {
  const shots = [
    { at: F.climb, look: [-2.1, 1.7, 2.6], angle: -.5, distance: 6.4, height: 1.2 },
    { at: F.hands, look: [-2, 1.9, 2.7], angle: -.68, distance: 3.9, height: .9 },
    { at: F.below, look: [-1.9, 1.9, 2.4], angle: -.3, distance: 7.6, height: 3.6 },
    { at: F.brave, look: [-2, 2.95, 2.7], angle: -.6, distance: 3.2, height: .7 },
    { at: F.puff, look: [-1.95, 3.35, 2.7], angle: -.5, distance: 3.5, height: .5 },
    { at: F.push, look: [-1.8, 3.7, 2.7], angle: -.55, distance: 4, height: .9 },
    { at: F.castle, look: [-.5, 5.2, -2.6], angle: -.22, distance: 11.5, height: 2 },
    { at: F.path, look: [-.5, 4.3, .9], angle: 2.5, distance: 4.2, height: 1.1 },
    { at: F.wonder, look: [-.15, 4.45, -1.3], angle: 2.35, distance: 3.9, height: .8 },
    { at: F.door, look: [.1, 5.1, -4], angle: .3, distance: 8.6, height: 1.5 },
    { at: F.thump, look: [.4, 4.6, -4.2], angle: 1.15, distance: 4.2, height: .9 },
    { at: F.inside, look: [.2, 4.8, -4.7], angle: .5, distance: 6.4, height: 1.1 },
  ];
  return createFilm({ drift: .2, duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), act: at, start });
}
