// The film of scene 6 (docs/WATCH.md): the witch climbs up with her basket, Rapunzel lets
// the secret slip, the witch sees the silk ladder, the long braid is cut and Rapunzel must
// go. The acting is in snip-scene.js (SNIP_STEPS), in the film's own seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each shot starts (seconds). At `snip`, `fall`, `send` and `goodbye` people have changed place in the dark. */
export const SNIP_FILM = Object.freeze({ enter: 0, basket: 6.5, slip: 13, oops: 19.5, frown: 25.5, ladder: 31.5, snip: 37.5, fall: 43.5, sad: 49.5, send: 55.5, goodbye: 61.5, end: 69 });
const F = SNIP_FILM;

export function createSnipFilm({ at, start }) {
  const shots = [
    { at: F.enter, look: [0, 1.4, -3.3], angle: .35, distance: 2.6, height: .25, push: .1 },
    { at: F.basket, look: [-.5, 1.25, -2.9], angle: -.45, distance: 2.3, height: .3, drift: .12 },
    { at: F.slip, look: [.6, 1.5, 1.2], angle: -2.45, distance: 1.7, height: .05, push: .1 },
    { at: F.oops, look: [.6, 1.52, 1.2], angle: -2.9, distance: 1.45, height: .05, push: .1 },
    { at: F.frown, look: [-.4, 1.62, -.9], angle: .1, distance: 1.55, height: -.05, push: .14 },
    { at: F.ladder, look: [.42, 1.4, -2.5], angle: -.28, distance: 2.8, height: .3, drift: .1 },
    { at: F.snip, look: [.32, 1.42, 1.18], angle: -2.75, distance: 1.8, height: .12, push: .1 },
    { at: F.fall, look: [.05, .2, 1.72], angle: -2.6, distance: 1.9, height: 1.35, drift: .14 },
    { at: F.sad, look: [.52, 1.45, 1.28], angle: -.8, distance: 1.5, height: .1, push: .12 },
    { at: F.send, look: [.95, 1.5, .45], angle: -2.85, distance: 2.1, height: .1, drift: .12 },
    { at: F.goodbye, look: [.35, 1.42, -.5], angle: 2.6, distance: 1.9, height: .12, drift: .14 },
  ];
  return createFilm({ drift: .14, duration: F.end, shots, act: t => { at(t); }, start, captionTimes: shots.map(shot => shot.at) });
}
