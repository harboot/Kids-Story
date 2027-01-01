// The film of scene 8 (docs/WATCH.md): the magic flickers and goes out on the forest road,
// one slipper stays, and a new day begins. pumpkin-scene.js acts in these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const PUMPKIN_FILM = Object.freeze({ ride: 0, fade: 6.5, shrink: 13, mice: 19.5, dress: 26, sad: 32, find: 38, lift: 44.5, sun: 51, fawn: 57.5, home: 64.5, end: 74 });
const F = PUMPKIN_FILM;
/** What happens when: `change` is the swap of the two figures, in the burst of light. */
export const PUMPKIN_STEPS = Object.freeze({
  ride: [-1, F.shrink - 1.4], fading: [F.fade + 1.2, F.shrink + .8], shrink: [F.shrink + .9, F.shrink + 3.1], change: F.shrink + 2.9, fall: [F.shrink + 1, F.shrink + 3.3], kneel: [F.shrink + 2.8, F.lift + 4.2],
  lift: [F.lift + .6, F.lift + 2.4], sun: [F.lift + 2, F.sun + 5.4], come: [F.fawn + .1, F.fawn + 3.1], walk: [F.home + 1.6, F.end + .6], settle: F.end,
});

export function createPumpkinFilm({ resetPose, render }) {
  const shots = [
    { at: F.ride, look: [11, 1.8, -15.6], angle: -.5, distance: 7.6, height: 1 },
    { at: F.fade, look: [5.3, 1.8, -7.2], angle: -.5, distance: 6.6, height: .9 },
    { at: F.shrink, look: [2.9, 1.3, -3.6], angle: -.2, distance: 5.6, height: 1.2 },
    { at: F.mice, look: [1.25, .5, -.8], angle: .12, distance: 2.9, height: 1 },
    { at: F.dress, look: [1.35, .95, -1.4], angle: -.3, distance: 3.6, height: .8 },
    { at: F.sad, look: [1.5, .9, -1.6], angle: .35, distance: 3.2, height: .6 },
    { at: F.find, look: [1.05, .25, -.75], angle: -.25, distance: 2.5, height: 1.2 },
    { at: F.lift, look: [1.25, 1.1, -1.3], angle: .25, distance: 3.5, height: .7 },
    { at: F.sun, look: [.7, 2.1, -2.2], angle: .5, distance: 5.6, height: .2 },
    { at: F.fawn, look: [-.65, 1.05, .35], angle: .2, distance: 4, height: .8 },
    { at: F.home, look: [-2.25, 1.15, 1.75], angle: .55, distance: 5.8, height: 1.1 },
  ];
  return createFilm({ duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), drift: .17, start: resetPose, act: render });
}
