// The film of scene 9 (docs/WATCH.md): the slipper pops off both stepsisters, and Cinderella
// has the other one in her pocket. slipper-scene.js acts in these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const SLIPPER_FILM = Object.freeze({ arrive: 0, family: 7, first: 13, pop: 19.5, second: 26, tight: 32.5, no: 39, come: 46, fit: 53, pocket: 59.5, found: 66, end: 76 });
const F = SLIPPER_FILM;
/** What happens when. `first`, `second` and `fit`: the slipper at the foot of Prunella, Marigold and Cinderella. */
export const SLIPPER_STEPS = Object.freeze({
  arrive: [.05, 6.6], sit: [F.first + .3, F.first + 1.2], first: [F.first + 1.6, F.pop + .5], leave: [F.pop + 1.7, F.pop + 2.6], away: [F.pop + 2.7, F.second + 1],
  sitToo: [F.second + .3, F.second + 1.2], second: [F.second + 1.6, F.tight + .5], rise: [F.tight + 1.7, F.tight + 2.6], back: [F.tight + 2.7, F.no + 1.5],
  block: [F.tight + 3.2, F.no + .6], no: [F.no + 2.6, F.come - .2], aside: [F.come + 1, F.come + 4.4], walk: [F.come + 2.4, F.come + 6], seat: [F.come + 6, F.come + 6.9], fit: [F.fit + 1, F.fit + 2.6],
  pocket: [F.pocket + .6, F.found - .9], stand: [F.found, F.found + .9], home: [F.found + 1, F.found + 3.6], hands: [F.found + 4.4, F.end + 1], settle: F.end,
});

export function createSlipperFilm({ resetPose, render }) {
  const shots = [
    { at: F.arrive, look: [.35, 1.5, -6], angle: -.2, distance: 4.7, height: 1 },
    { at: F.family, look: [-4.3, 1.3, -3.4], angle: .95, distance: 3.3, height: .5 },
    { at: F.first, look: [1.05, .95, -1.5], angle: .95, distance: 3.4, height: 1 },
    { at: F.pop, look: [.35, 1.5, -1.4], angle: .5, distance: 4.5, height: .7 },
    { at: F.second, look: [1.05, .95, -1.5], angle: -.95, distance: 3.2, height: 1.1 },
    { at: F.tight, look: [.75, 1.5, -1.3], angle: .98, distance: 4.3, height: .7 },
    { at: F.no, look: [-1.95, 1.3, .15], angle: .15, distance: 3.4, height: .5 },
    { at: F.come, look: [-.5, 1.15, -.6], angle: -.12, distance: 4.4, height: .9 },
    { at: F.fit, look: [1, .85, -1.3], angle: .9, distance: 2.9, height: 1 },
    { at: F.pocket, look: [1.1, 1, -1.5], angle: .62, distance: 3, height: .7 },
    { at: F.found, look: [.45, 1.3, .1], angle: .25, distance: 4.3, height: .7 },
  ];
  return createFilm({ duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), drift: .17, start: resetPose, act: render });
}
