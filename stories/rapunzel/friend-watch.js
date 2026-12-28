// The film of scene 5 (docs/WATCH.md): the prince climbs in, Rapunzel is startled then
// smiles, takes his silk and weaves a ladder. friend-scene.js plays the story's own
// steps; the film says how fast.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const FRIEND_FILM = Object.freeze({ climb: 0, surprise: 10, smile: 19, silk: 28, take: 36, carry: 44, weave: 52, evenings: 63, end: 74 });
const F = FRIEND_FILM;
/** [film seconds, story seconds]. */
export const FRIEND_FILM_MAP = Object.freeze([[0, 0], [10, 2.4], [19, 4.2], [28, 6.3], [36, 7.4], [44, 8], [52, 8.8], [63, 10.2], [74, 12]]);
export const friendStoryAt = timeMap(FRIEND_FILM_MAP);

export function createFriendFilm({ at, start }) {
  const shots = [
    { at: F.climb, look: [.1, 1.45, -3.4], angle: .14, distance: 2.4, height: 0.2 },
    { at: F.surprise, look: [-1.9, 1.5, -.8], angle: 2.2, distance: 1.8, height: 0.05 },
    { at: F.smile, look: [-1.95, 1.55, -.77], angle: 2.55, distance: 1.8, height: 0.05 },
    { at: F.silk, look: [-1.5, 1.4, -1.15], angle: .72, distance: 2, height: 0.1 },
    { at: F.take, look: [-1.55, 1.4, -1.15], angle: 1.1, distance: 2, height: 0.15 },
    { at: F.carry, look: [-.4, 1.35, -2.4], angle: .3, distance: 1.7, height: 0.12 },
    { at: F.weave, look: [.95, 1.4, -3.2], angle: 1, distance: 1.4, height: 0.15 },
    { at: F.evenings, look: [.3, 1.45, -3.3], angle: .75, distance: 1.7, height: .75 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.climb, F.surprise, F.smile, F.silk, F.take, F.carry, F.weave, F.evenings] });
}
