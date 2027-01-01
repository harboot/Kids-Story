// The film of scene 7 (docs/WATCH.md): Rapunzel walks far away with her bundle, finds a
// quiet valley, builds her own little home, a sparrow comes to her hand, and every evening
// she sings. The acting is in away-scene.js (AWAY_STEPS), in the film's own seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each shot starts (seconds). At `gather`, `build`, `home` and `bird` Rapunzel has changed place in the dark. */
export const AWAY_FILM = Object.freeze({ walk: 0, alone: 7, valley: 13, heart: 19, gather: 25, build: 31, roof: 37.5, home: 44, bird: 50, miss: 56, sing: 62.5, evening: 68.5, end: 76 });
const F = AWAY_FILM;

export function createAwayFilm({ at, start }) {
  const shots = [
    { at: F.walk, look: [6.4, 1.2, 1.2], angle: -1.2, distance: 4.6, height: .55, drift: .1 },
    { at: F.alone, look: [.5, 1.48, -.58], angle: -1.15, distance: 2.3, height: .05, push: .12 },
    { at: F.valley, look: [-1, 1.9, -1.5], angle: 1.02, distance: 4.6, height: .9, drift: .14 },
    { at: F.heart, look: [.4, 1.52, -.6], angle: -.75, distance: 1.9, height: .05, push: .12 },
    { at: F.gather, look: [.85, .95, -2.95], angle: .15, distance: 3.2, height: .85, drift: .12 },
    { at: F.build, look: [-2.7, 1.35, -2.7], angle: .75, distance: 4.3, height: .6, drift: .12 },
    { at: F.roof, look: [-3.3, 2, -2.7], angle: .5, distance: 4.9, height: .3, drift: .12 },
    { at: F.home, look: [-3, 1.55, -2.2], angle: .72, distance: 4.6, height: .5, push: .12 },
    { at: F.bird, look: [-.6, 1.45, -.8], angle: .75, distance: 1.9, height: .12 },
    { at: F.miss, look: [-.66, 1.55, -.86], angle: .25, distance: 1.55, height: .03, push: .12 },
    { at: F.sing, look: [-.75, 1.3, -.8], angle: .6, distance: 2.9, height: .35, drift: .14 },
    { at: F.evening, look: [-1.7, 2.1, -1.9], angle: .58, distance: 5, height: .7, drift: .12 },
  ];
  return createFilm({ drift: .14, duration: F.end, shots, act: t => { at(t); }, start, captionTimes: shots.map(shot => shot.at) });
}
