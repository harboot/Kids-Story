// The film of scene 2 (docs/WATCH.md): the Queen wakes her mirror and asks her question, the
// mirror shows Snow White, and out of envy she sends for the huntsman.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const MIRROR_FILM = Object.freeze({ secret: 0, call: 7.5, oracle: 14, ask: 21, proud: 28.5, but: 35.5, vision: 42, shock: 50, envy: 56.5, plan: 63, send: 70, end: 77 });
const F = MIRROR_FILM;
/** What happens when. */
export const MIRROR_STEPS = Object.freeze({
  enter: [-1, F.call - 1.2], call: [F.call + .8, F.oracle + .6], wake: [F.call + 3, F.envy + 1], face: F.oracle, ask: [F.ask + .6, F.proud - .6], proud: [F.proud + .8, F.but - .4], answer: [F.proud + 2, F.but - .6],
  other: [F.but + 1.4, F.vision + 3.4], reveal: [F.vision + .6, F.envy + .4], greet: [F.vision + 3, F.shock - .4], shock: [F.shock + .6, F.envy - .4], envy: [F.envy + .4, F.end + 2], turnAway: F.envy + .6,
  there: [F.plan + .1, F.plan + 2.9], back: [F.plan + 3.6, F.plan + 6.4], send: [F.send + 1, F.end - .6],
});

export function createMagicMirrorFilm({ start, reset, act }) {
  const shots = [
    { at: F.secret, look: [-.3, 1.6, -1.6], angle: .1, distance: 6.6, height: 1.3 },
    { at: F.call, look: [-.85, 1.75, -1.2], angle: 1.02, distance: 4.3, height: .5 },
    { at: F.oracle, look: [.95, 2.05, -2.75], angle: .12, distance: 4, height: .35 },
    { at: F.ask, look: [-.2, 1.8, -1.7], angle: .42, distance: 5.8, height: .55 },
    { at: F.proud, look: [-1.15, 1.75, -.9], angle: .62, distance: 3.8, height: .45 },
    { at: F.but, look: [.95, 2.1, -2.75], angle: -.1, distance: 3.6, height: .3 },
    { at: F.vision, look: [.9, 1.95, -2.75], angle: .1, distance: 4, height: .4 },
    { at: F.shock, look: [-.85, 1.85, -1], angle: 1.05, distance: 4.3, height: .45 },
    { at: F.envy, look: [-1.1, 2, -.85], angle: .15, distance: 3.3, height: .25 },
    { at: F.plan, look: [-.2, 1.5, -.9], angle: .05, distance: 6.4, height: 1.2 },
    { at: F.send, look: [-1, 1.8, -.6], angle: .2, distance: 4.3, height: .35 },
  ];
  return createFilm({ duration: F.end, shots, drift: .17, captionTimes: Object.values(F).slice(0, -1), start, reset, act });
}
