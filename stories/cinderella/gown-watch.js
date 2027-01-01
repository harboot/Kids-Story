// The film of scene 5 (docs/WATCH.md): an old dress by the pond, a whirl of starlight, the
// gown, the slippers and the warning. gown-scene.js acts in these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const GOWN_FILM = Object.freeze({ pond: 0, kind: 6.5, cast: 13, spin: 19.5, gown: 27, mirror: 33.5, slippers: 40.5, wear: 47, dance: 53.5, clock: 61, promise: 68, end: 76 });
const F = GOWN_FILM;
/** What happens when: `change` is the swap of the two figures, in the middle of the whirl. */
export const GOWN_STEPS = Object.freeze({
  come: [.2, 4.2], cast: [F.cast + .8, F.cast + 4.6], stars: [F.cast + 2.4, F.gown + .6], spin: [F.spin - 1.2, F.gown + .8], change: F.gown - .6, joy: [F.gown + 1.6, F.mirror - .6],
  shore: [F.mirror + .2, F.mirror + 2.4], slippers: [F.slippers + .6, F.wear + 3], wear: [F.wear + .8, F.wear + 2.4], ring: [F.dance + .6, F.clock - 1], clock: [F.clock + .6, F.promise], curtsy: [F.promise + .5, F.promise + 2.3], leave: [F.promise + 2.8, F.end], settle: F.end,
});

export function createGownFilm({ resetPose, render }) {
  const shots = [
    { at: F.pond, look: [-.5, 1.25, .3], angle: .3, distance: 4.5, height: .9 },
    { at: F.kind, look: [-.95, 1.4, .05], angle: .05, distance: 3.9, height: .6 },
    { at: F.cast, look: [-1.3, 1.65, -.1], angle: .4, distance: 4.1, height: .6 },
    { at: F.spin, look: [0, 1.25, .6], angle: -.15, distance: 4.3, height: 1 },
    { at: F.gown, look: [0, 1.15, .6], angle: .14, distance: 4.2, height: .7 },
    { at: F.mirror, look: [-.75, 1.3, -2.7], angle: 3.35, distance: 3.9, height: .6 },
    { at: F.slippers, look: [.3, 1.2, .8], angle: .22, distance: 3.1, height: .6 },
    { at: F.wear, look: [.1, .5, .5], angle: .3, distance: 2.9, height: .95 },
    { at: F.dance, look: [0, 1.15, .2], angle: -.12, distance: 5.2, height: 1.3 },
    { at: F.clock, look: [-.7, 2.3, -1.6], angle: .04, distance: 5.6, height: .2 },
    { at: F.promise, look: [.5, 1.3, -.4], angle: -.3, distance: 4.9, height: .9 },
  ];
  return createFilm({ duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), drift: .17, start: resetPose, act: render });
}
