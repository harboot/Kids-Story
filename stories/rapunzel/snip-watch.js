// The film of scene 6 (docs/WATCH.md): Dame Gothel climbs in, Rapunzel lets the secret
// slip, the long braid is cut and she is sent away. snip-scene.js plays the story's own
// steps; the film says how fast.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const SNIP_FILM = Object.freeze({ climb: 0, walk: 9, slip: 18, oops: 26, frown: 34, snip: 43, sad: 54, send: 63, end: 74 });
const F = SNIP_FILM;
/** [film seconds, story seconds]. */
export const SNIP_FILM_MAP = Object.freeze([[0, 0], [9, 2.4], [18, 3.8], [26, 5.3], [34, 6.4], [43, 8.2], [54, 9.8], [63, 11.2], [74, 13]]);
export const snipStoryAt = timeMap(SNIP_FILM_MAP);

export function createSnipFilm({ at, start }) {
  const shots = [
    { at: F.climb, look: [0, 1.3, -3.4], angle: .35, distance: 2.5, height: 0.25 },
    { at: F.walk, look: [-.6, 1.5, -1.6], angle: -.5, distance: 1.9, height: 0.15 },
    { at: F.slip, look: [.6, 1.55, 1.2], angle: -2.45, distance: 1.7, height: 0.05 },
    { at: F.oops, look: [.6, 1.55, 1.2], angle: -2.2, distance: 1.6, height: 0.05 },
    { at: F.frown, look: [.55, 1.45, -2.2], angle: 1.1, distance: 1.8, height: 0.4 },
    { at: F.snip, look: [.35, 1.45, 1.15], angle: -2.75, distance: 1.8, height: 0.15 },
    { at: F.sad, look: [.35, 1.25, 1.45], angle: -.8, distance: 1.5, height: 0.4 },
    { at: F.send, look: [.2, 1.35, .6], angle: 2.6, distance: 2.1, height: 0.15 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.climb, F.walk, F.slip, F.oops, F.frown, F.snip, F.sad, F.send] });
}
