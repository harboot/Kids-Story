// The film of scene 9 (docs/WATCH.md): at sunrise the prince walks with his eyes shut, hears
// the song, Rapunzel runs to him, her happy tears let him see, and they ride off together.
// The acting is in found-scene.js (FOUND_STEPS), in the film's own seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each shot starts (seconds). At `hug` they already hold each other; at `ride` they sit in the saddle. */
export const FOUND_FILM = Object.freeze({ walk: 0, sun: 7, song: 13, knows: 19.5, sees: 25.5, run: 31.5, hug: 37.5, tears: 43.5, see: 50, smile: 56.5, horse: 62.5, ride: 69, end: 78 });
const F = FOUND_FILM;

export function createFoundFilm({ at, start }) {
  const shots = [
    { at: F.walk, look: [4, 1.5, 1.55], angle: -.5, distance: 6.4, height: .4, drift: .12 },
    { at: F.sun, look: [2.02, 1.62, .88], angle: -1.15, distance: 2.5, height: .1, push: .12 },
    { at: F.song, look: [-3.55, 1.6, -1.8], angle: .75, distance: 3.6, height: .15, drift: .12 },
    { at: F.knows, look: [1.85, 1.62, .83], angle: -1.05, distance: 2.2, height: .05, push: .12 },
    { at: F.sees, look: [-3.65, 1.6, -1.85], angle: 1, distance: 2.2, height: .05, push: .1 },
    { at: F.run, look: [-1.3, 1.3, -.4], angle: .42, distance: 4.9, height: .35, drift: .12 },
    { at: F.hug, look: [0, 1.5, .2], angle: .6, distance: 2.4, height: .1, push: .1 },
    { at: F.tears, look: [0, 1.62, .2], angle: .25, distance: 1.7, height: .05, push: .1 },
    { at: F.see, look: [.15, 1.65, .2], angle: -.6, distance: 1.7, height: .05, push: .1 },
    { at: F.smile, look: [-.12, 1.62, .2], angle: .6, distance: 1.8, height: .05, push: .1 },
    { at: F.horse, look: [1.3, 1.35, -.2], angle: .25, distance: 4.7, height: .4, drift: .12 },
    { at: F.ride, look: [2, 1.75, 2.3], angle: .08, distance: 6, height: .4, drift: .12 },
  ];
  return createFilm({ drift: .14, duration: F.end, shots, act: t => { at(t); }, start, captionTimes: shots.map(shot => shot.at) });
}
