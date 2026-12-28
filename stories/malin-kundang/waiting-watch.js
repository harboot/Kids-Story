// The film of scene 5 (docs/WATCH.md): every evening Ibu walks out to the headland and
// watches the sea, but the sail that passes is not Malin's. waiting-scene.js plays the steps.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const WAITING_FILM = Object.freeze({ sea: 0, walk: 9, arrive: 21, look: 31, wave: 42, sail: 52, sad: 62, end: 74 });
const F = WAITING_FILM;
/** [film seconds, story seconds]. */
export const WAITING_FILM_MAP = Object.freeze([[0, 0], [9, 1.2], [21, 3.2], [31, 4.4], [42, 6.6], [52, 7.9], [62, 9.2], [74, 11.8]]);
export const waitingStoryAt = timeMap(WAITING_FILM_MAP);

export function createWaitingFilm({ at, start }) {
  const shots = [
    { at: F.sea, look: [0, 1, 4], angle: 0.2, distance: 12, height: 4.2 },
    { at: F.walk, look: [-1.9, 1.3, -.6], angle: -0.7, distance: 5.6, height: 1.6 },
    { at: F.arrive, look: [-.2, 1.3, 2.4], angle: -1.1, distance: 5, height: 1.3 },
    { at: F.look, look: [.3, 1.4, 3.3], angle: 0.35, distance: 3.6, height: 0.6 },
    { at: F.wave, look: [.3, 1.4, 3.3], angle: -0.4, distance: 4, height: 0.6 },
    { at: F.sail, look: [1.3, 1.1, 5.8], angle: -2.75, distance: 6.6, height: 1.4 },
    { at: F.sad, look: [.3, 1.3, 3.3], angle: -0.4, distance: 3.2, height: 0.35 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.sea, F.walk, F.arrive, F.look, F.wave, F.sail, F.sad] });
}
