// The film of scene 4 (docs/WATCH.md): the witch goes home, the prince watches from the
// bush, tiptoes to the tower and calls, Rapunzel hears a new voice and lets her braid down,
// he climbs it hand over hand, and two surprised faces meet at the window. The acting is in
// climb-scene.js (CLIMB_STEPS), in the film's own seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each shot starts (seconds). At `top` the prince is higher up when the picture comes back. */
export const CLIMB_FILM = Object.freeze({ leave: 0, pull: 7, peek: 13, owl: 19.5, step: 25, call: 31, window: 37, braid: 43.5, hold: 49.5, climb: 55.5, top: 63.5, end: 73 });
const F = CLIMB_FILM;

export function createClimbFilm({ at, start }) {
  const shots = [
    { at: F.leave, look: [-1.8, 1.6, 2.4], angle: -.95, distance: 4.4, height: .5, drift: .1 },
    { at: F.pull, look: [0, 6.6, .8], angle: -.25, distance: 7.6, height: -1.3, push: .16 },
    { at: F.peek, look: [-3.8, 1.45, 2.85], angle: 1.5, distance: 2.5, height: .35, drift: .1 },
    { at: F.owl, look: [4.9, 2.72, -4.4], angle: .42, distance: 2.3, height: -.4, drift: .12 },
    { at: F.step, look: [-1.7, 1.5, 2.4], angle: 1.15, distance: 4, height: .45 },
    { at: F.call, look: [-1.05, 1.75, 2], angle: 1.5, distance: 2.5, height: .05, drift: .1 },
    { at: F.window, look: [0, 9.2, .6], angle: -.35, distance: 2.8, height: -.05, push: .14 },
    { at: F.braid, look: [0, 4.8, 1.1], angle: .5, distance: 8.6, height: -1.9, drift: .1 },
    { at: F.hold, look: [.05, 1.6, 1.6], angle: .85, distance: 4, height: .55 },
    { at: F.climb, look: [.1, 4.2, 1.4], angle: 1.3, distance: 4.9, height: -.7, drift: .14 },
    { at: F.top, look: [.05, 8.85, 1.05], angle: .8, distance: 3, height: .3, push: .16, drift: .1 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start, captionTimes: shots.map(shot => shot.at) });
}
