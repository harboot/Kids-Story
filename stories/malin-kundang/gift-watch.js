// The film of scene 7 (docs/WATCH.md): a fisherman brings the news, Ibu cooks Malin's
// favourite food, wraps it in a banana leaf and hurries to the shore. gift-scene.js plays it.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const GIFT_FILM = Object.freeze({ run: 0, news: 9, cook: 20, serve: 31, wrap: 42, hurry: 52, wave: 62, end: 74 });
const F = GIFT_FILM;
/** [film seconds, story seconds]. */
export const GIFT_FILM_MAP = Object.freeze([[0, 0], [9, 1.8], [20, 3.8], [31, 6], [42, 8.3], [52, 10], [62, 11.8], [74, 13.7]]);
export const giftStoryAt = timeMap(GIFT_FILM_MAP);

export function createGiftFilm({ at, start }) {
  const shots = [
    { at: F.run, look: [1.2, 1.5, 7.2], angle: 2.9, distance: 4.5, height: 1.4 },
    { at: F.news, look: [0.4, 1.2, 1.8], angle: -0.1, distance: 5, height: 0.9 },
    { at: F.cook, look: [2, 1, 0.5], angle: 0.35, distance: 3.2, height: 1 },
    { at: F.serve, look: [1.4, 0.95, 0.6], angle: 0.2, distance: 3, height: 1.1 },
    { at: F.wrap, look: [1.0, 0.85, 0.6], angle: 0.12, distance: 2.8, height: 1.2 },
    { at: F.hurry, look: [0.7, 1.1, 2], angle: 0.72, distance: 4.4, height: 0.8 },
    { at: F.wave, look: [1.0, 1.2, 3.1], angle: 0.55, distance: 3.4, height: 0.5 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.run, F.news, F.cook, F.serve, F.wrap, F.hurry, F.wave] });
}
