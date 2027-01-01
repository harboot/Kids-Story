// The film of scene 4 (docs/WATCH.md): tears among the pumpkins, a godmother out of the stars,
// the pumpkin coach and the mouse horses. godmother-scene.js acts in these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const GODMOTHER_FILM = Object.freeze({ weep: 0, appear: 6.5, greet: 14, promise: 21, cast: 27, grow: 34, admire: 41.5, mice: 48, horses: 54.5, joy: 61.5, dress: 68, end: 76 });
const F = GODMOTHER_FILM;
/** What happens when. */
export const GODMOTHER_STEPS = Object.freeze({
  kneel: [2.2, F.greet + 3.6], appear: [F.appear + 1, F.appear + 4.6], cast: [F.cast + 1, F.cast + 4.4], fly: [F.cast + 3, F.cast + 5], grow: [F.grow + .6, F.grow + 5], run: F.mice + .2,
  horses: [F.horses + 1.4, F.horses + 3.4], joy: [F.joy + .6, F.joy + 5], dress: [F.dress + 2.2, F.end - 1], settle: F.end,
});

export function createGodmotherFilm({ resetPose, render }) {
  const shots = [
    { at: F.weep, look: [.15, .9, .4], angle: .28, distance: 3.6, height: 1 },
    { at: F.appear, look: [-1.05, 1.5, -.1], angle: .32, distance: 4.4, height: .9 },
    { at: F.greet, look: [-.95, 1.25, 0], angle: .1, distance: 3.9, height: .75 },
    { at: F.promise, look: [-1.55, 1.4, -.2], angle: .6, distance: 3.2, height: .5 },
    { at: F.cast, look: [-1.3, 1.6, -.5], angle: .14, distance: 4.3, height: .8 },
    { at: F.grow, look: [1, 1.35, -7.3], angle: .28, distance: 5.9, height: 1.4 },
    { at: F.admire, look: [.9, 1.9, -7.6], angle: -.22, distance: 4.4, height: .5 },
    { at: F.mice, look: [2.9, .8, -6.9], angle: -.12, distance: 5, height: 1.5 },
    { at: F.horses, look: [4.5, 1.15, -7.8], angle: .32, distance: 5, height: 1 },
    { at: F.joy, look: [-.55, 1.2, .1], angle: .25, distance: 4.3, height: .8 },
    { at: F.dress, look: [-.15, 1.2, .25], angle: -.15, distance: 3.5, height: .5 },
  ];
  return createFilm({ duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), drift: .17, start: resetPose, act: render });
}
