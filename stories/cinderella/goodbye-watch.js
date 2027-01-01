// The film of scene 3 (docs/WATCH.md): the coach below her window, goodbye, the ribbon from the
// mice, and a wish on the first star. goodbye-scene.js acts in these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const GOODBYE_FILM = Object.freeze({ hear: 0, coach: 6.5, call: 13, wave: 19.5, heavy: 26.5, alone: 33, mice: 39.5, ribbon: 46, thanks: 52.5, star: 59, wish: 66, end: 75 });
const F = GOODBYE_FILM;
/** What happens when. */
export const GOODBYE_STEPS = Object.freeze({
  window: [1.6, 5], call: [F.call + .6, F.wave + 2], wave: [F.wave + .7, F.heavy - .6], droop: [F.heavy + 1, F.mice + 1.4], walk: [F.heavy + 3.2, F.alone + .2], sink: [F.alone + 1, F.star - .2], scurry: F.mice - .2,
  give: [F.thanks + .8, F.thanks + 1.8], look: [F.star + .4, F.star + 2.4], star: F.star + 2.2, gaze: [F.star + 2.4, F.end - 1], plead: [F.wish + .8, F.end - .8], settle: F.end,
});

export function createGoodbyeFilm({ resetPose, render }) {
  const shots = [
    { at: F.hear, look: [-.4, 1.35, -2.4], angle: .3, distance: 4.3, height: .8 },
    { at: F.coach, look: [1.9, -1.3, -16.5], angle: -.12, distance: 6.6, height: 2 },
    { at: F.call, look: [.3, -1, -16.5], angle: -.18, distance: 4.8, height: 1.6 },
    { at: F.wave, look: [-.1, 1.5, -3.5], angle: Math.PI + .12, distance: 3.6, height: -.25 },
    { at: F.heavy, look: [-.3, 1.3, -2.9], angle: .6, distance: 3.5, height: .8 },
    { at: F.alone, look: [0, .95, -1.9], angle: .25, distance: 4.3, height: 1.1 },
    { at: F.mice, look: [2, .55, -2.9], angle: -.25, distance: 3.7, height: 1.1 },
    { at: F.ribbon, look: [.45, .7, -1.3], angle: .3, distance: 3.1, height: .9 },
    { at: F.thanks, look: [.15, 1, -1.5], angle: .15, distance: 3.1, height: .7 },
    { at: F.star, look: [.15, 2, -2.9], angle: -.05, distance: 4.7, height: .35 },
    { at: F.wish, look: [-.1, 1.65, -2.3], angle: 1.3, distance: 2.9, height: .2 },
  ];
  return createFilm({ duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), drift: .17, start: resetPose, act: render });
}
