// The film of scene 7 (docs/WATCH.md): twelve strokes, a run down the stairs, a lost slipper
// and a prince who finds it. midnight-scene.js acts in these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const MIDNIGHT_FILM = Object.freeze({ strike: 0, run: 6.5, stairs: 13.5, lose: 19, look: 25, court: 31, call: 37.5, twelve: 44, shine: 50.5, pick: 57, vow: 64.5, end: 74 });
const F = MIDNIGHT_FILM;
/** The twelve strokes of the tower clock go on until the garden is empty. */
export const STROKES = Object.freeze({ first: 1, every: 4 });
/** What happens when. */
export const MIDNIGHT_STEPS = Object.freeze({
  out: [F.run + .5, F.run + 3.2], down: [F.stairs + 2.1, F.lose + 1.7], lose: F.lose + .7, back: [F.look + .3, F.look + 4.2], leave: [F.look + 4, F.court], flee: [F.court, F.court + 4.6],
  prince: [F.call + .2, F.call + 2.4], follow: [F.twelve + .4, F.shine + 3.4], lift: [F.pick + .4, F.pick + 4.2], pick: [F.pick + 1.7, F.pick + 2.4], settle: F.end,
});

export function createMidnightFilm({ resetPose, render }) {
  const shots = [
    { at: F.strike, look: [-8.5, 13.4, -21.2], angle: .2, distance: 8.5, height: -1.8 },
    { at: F.run, look: [-.1, 4.75, -16], angle: -.3, distance: 5, height: 1 },
    { at: F.stairs, look: [.1, 3.4, -13.2], angle: -.3, distance: 5.9, height: .9 },
    { at: F.lose, look: [.4, 2.7, -11], angle: .42, distance: 4.3, height: 1.2 },
    { at: F.look, look: [.4, 2.3, -10.4], angle: -.5, distance: 4.5, height: 1.1 },
    { at: F.court, look: [3.9, 1.2, -1.3], angle: -.2, distance: 6, height: 1.2 },
    { at: F.call, look: [.2, 4.8, -15.6], angle: -.25, distance: 4.4, height: .4 },
    { at: F.twelve, look: [.3, 4.1, -14.2], angle: .3, distance: 6.4, height: -.3 },
    { at: F.shine, look: [.55, 2.45, -11.3], angle: -.35, distance: 2.7, height: .95 },
    { at: F.pick, look: [.75, 3.2, -11.8], angle: .35, distance: 3.6, height: .6 },
    { at: F.vow, look: [.7, 3.75, -11.9], angle: -.15, distance: 3.3, height: .35 },
  ];
  return createFilm({ duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), drift: .17, start: resetPose, act: render });
}
