// The film of scene 1 (docs/WATCH.md): sweeping and scrubbing, the bells, the stepsisters and
// their gown, and the bread she shares. hearth-scene.js acts in these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const HEARTH_FILM = Object.freeze({ sweep: 0, scrub: 7.5, bells: 15, enter: 20.5, faster: 28, gown: 34.5, curtsy: 41, bread: 47.5, mice: 54, share: 60, smile: 68, end: 76 });
const F = HEARTH_FILM;
/** What happens when. */
export const HEARTH_STEPS = Object.freeze({
  sweep: [-1, F.scrub + .2], scrub: [F.scrub - .5, F.bells + .2], ring: [F.bells - .2, F.enter + 1.4], enter: [F.enter + .2, F.enter + 5.4], call: [F.faster + .5, F.faster + 5.2],
  toss: [F.gown + 1.7, F.gown + 2.7], curtsy: [F.curtsy + 1.4, F.curtsy + 4], walk: [F.bread + 1.2, F.bread + 4.6], scurry: F.mice + 1, kneel: [F.share - 1, F.end - 1.2], eat: [F.share + 2.6, F.end - .6], settle: F.end,
});

export function createHearthFilm({ resetPose, render }) {
  const shots = [
    { at: F.sweep, look: [-1, 1.2, -2.3], angle: .35, distance: 4.5, height: 1 },
    { at: F.scrub, look: [-.35, .6, -1.1], angle: .55, distance: 3.7, height: 1.2 },
    { at: F.bells, look: [3.95, 4.2, -5.1], angle: -.2, distance: 3.7, height: -.5 },
    { at: F.enter, look: [3.85, 1.15, -4], angle: -.2, distance: 4.7, height: .75 },
    { at: F.faster, look: [2.15, 1.15, -2.3], angle: .05, distance: 5.2, height: .8 },
    { at: F.gown, look: [2, 1.05, -2.45], angle: -.25, distance: 4.7, height: .95 },
    { at: F.curtsy, look: [.6, 1.25, -1.75], angle: .35, distance: 3.5, height: .4 },
    { at: F.bread, look: [.15, 1.15, -.5], angle: .2, distance: 4.3, height: .8 },
    { at: F.mice, look: [.9, .35, -4.5], angle: -.38, distance: 3.1, height: 1.05 },
    { at: F.share, look: [.3, .75, .95], angle: .25, distance: 3.5, height: .9 },
    { at: F.smile, look: [.05, .95, .6], angle: .05, distance: 4.5, height: .9 },
  ];
  return createFilm({ duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), drift: .2, start: resetPose, act: render });
}
