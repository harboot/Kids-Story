// The film of scene 8 (docs/WATCH.md): on a windy night the prince calls and climbs, but
// Dame Gothel waits at the window; he slides down, lets go and drops into the rose bush,
// and wanders away with his eyes shut, feeling his way with a branch. No hurt is shown. The
// acting is in fall-scene.js (FALL_STEPS), in the film's own seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each shot starts (seconds). At `top`, `slide` and `bush` the prince has changed place in the dark. */
export const FALL_FILM = Object.freeze({ night: 0, call: 6.5, braid: 13, climb: 19, top: 25.5, gone: 31.5, heart: 37.5, slide: 43.5, bush: 49.5, eyes: 55.5, branch: 61.5, away: 67.5, end: 76 });
const F = FALL_FILM;

export function createFallFilm({ at, start }) {
  const shots = [
    { at: F.night, look: [.6, 4.8, 0], angle: .42, distance: 10, height: -1.9, drift: .1 },
    { at: F.call, look: [-1.08, 1.76, 2.02], angle: .62, distance: 2.5, height: .05, push: .1 },
    { at: F.braid, look: [0, 5.4, 1.1], angle: .45, distance: 8, height: -2.3, drift: .1 },
    { at: F.climb, look: [.06, 3.6, 1.5], angle: 1.3, distance: 4.8, height: -.4, drift: .14 },
    { at: F.top, look: [.05, 8.75, 1.05], angle: .85, distance: 3.1, height: .2, push: .12 },
    { at: F.gone, look: [0, 9.35, .6], angle: .2, distance: 2.5, height: -.15, push: .12 },
    { at: F.heart, look: [.06, 7.75, 1.5], angle: 1.25, distance: 2.2, height: .15, push: .12 },
    { at: F.slide, look: [.35, 2.7, 1.9], angle: .95, distance: 6, height: .4 },
    { at: F.bush, look: [.9, 1.15, 2.45], angle: .75, distance: 3.1, height: .75, push: .1 },
    { at: F.eyes, look: [1.6, 1.5, 2.95], angle: .72, distance: 2.5, height: .2, drift: .12 },
    { at: F.branch, look: [2.3, 1.3, 3.8], angle: .95, distance: 3, height: .3, drift: .12 },
    { at: F.away, look: [3.3, 1.9, 4.7], angle: .74, distance: 6.3, height: .5, drift: .12 },
  ];
  return createFilm({ drift: .14, duration: F.end, shots, act: t => { at(t); }, start, captionTimes: shots.map(shot => shot.at) });
}
