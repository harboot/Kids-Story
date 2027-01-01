// The film of scene 10 (docs/WATCH.md): they ride home, her mother and father cannot believe
// it, everyone runs and hugs, the prince is welcomed, and at night the lanterns light and
// they dance. The acting is in home-scene.js (HOME_STEPS), in the film's own seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each shot starts (seconds). At `welcome` they have let go of each other in the dark. */
export const HOME_FILM = Object.freeze({ ride: 0, there: 7, door: 13, wonder: 19, run: 24.5, hug: 30.5, girl: 37, welcome: 43, lights: 50, cake: 57.5, dance: 63.5, together: 71, end: 80 });
const F = HOME_FILM;

export function createHomeFilm({ at, start }) {
  const shots = [
    { at: F.ride, look: [-.6, 2, 5.6], angle: 2.3, distance: 4.8, height: .3, drift: .12 },
    { at: F.there, look: [-.25, 2.35, 3.45], angle: 2.2, distance: 2.7, height: .05, push: .12 },
    { at: F.door, look: [-3.9, 1.5, .05], angle: 1.2, distance: 3.4, height: .2, push: .12 },
    { at: F.wonder, look: [-4.15, 1.6, .05], angle: 1.25, distance: 2.2, height: .05, push: .12 },
    { at: F.run, look: [-1.5, 1.35, 1.1], angle: 1.45, distance: 4.6, height: .5, drift: .12 },
    { at: F.hug, look: [-1.6, 1.5, .73], angle: 1.5, distance: 2.5, height: .1, push: .12 },
    { at: F.girl, look: [-1.55, 1.58, .65], angle: 1.25, distance: 2, height: .15, push: .1 },
    { at: F.welcome, look: [-1.35, 1.45, 1.1], angle: 1.78, distance: 3.3, height: .5, drift: .12 },
    { at: F.lights, look: [-1.4, 2.2, .6], angle: 1.4, distance: 4, height: -.3, drift: .12 },
    { at: F.cake, look: [-1, 1.1, -1.2], angle: .95, distance: 2, height: .5, push: .12 },
    { at: F.dance, look: [-.85, 1.45, 1.1], angle: 1.45, distance: 3.1, height: .3, drift: .14 },
    { at: F.together, look: [-1.4, 1.75, .6], angle: 1.3, distance: 4.3, height: .5, drift: .12 },
  ];
  return createFilm({ drift: .14, duration: F.end, shots, act: t => { at(t); }, start, captionTimes: shots.map(shot => shot.at) });
}
