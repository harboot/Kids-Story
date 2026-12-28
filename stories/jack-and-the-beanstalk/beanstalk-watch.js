// The film of scene 3 (docs/WATCH.md): Jack comes home with the beans, Mother tosses
// them out, night falls, and the beanstalk grows. beanstalk-scene.js plays the story's
// own steps; the film says how fast.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const GROWTH_FILM = Object.freeze({ home: 0, beans: 8, toss: 16, soil: 24, night: 33, crack: 41, grow: 49, tall: 58, morning: 67, end: 76 });
const F = GROWTH_FILM;
/** [film seconds, story seconds]. */
export const GROWTH_FILM_MAP = Object.freeze([[0, 0], [8, .8], [16, 1.8], [21.5, 2.5], [23.5, 3.75], [33, 3.9], [41, 6.3], [49, 7.5], [58, 9.6], [67, 11.75], [76, 13.5]]);
export const growthStoryAt = timeMap(GROWTH_FILM_MAP);

export function createGrowthFilm({ at, start }) {
  const shots = [
    { at: F.home, look: [.5, 1.1, 2], angle: 0.2, distance: 6.8, height: 2.6 },
    { at: F.beans, look: [.25, 1.17, .66], angle: -0.18, distance: 5, height: 1.8 },
    { at: F.toss, look: [.39, 1.01, .56], angle: 0.24, distance: 5.15, height: 1.62 },
    { at: F.soil, look: [1.2, .7, -.8], angle: 0.32, distance: 5.8, height: 2.8 },
    { at: F.night, look: [1, 1.2, -.3], angle: 0.1, distance: 8.2, height: 3 },
    { at: F.crack, look: [2.25, .46, -1.8], angle: 0.39, distance: 5, height: 2 },
    { at: F.grow, look: [2, 2.6, -1.5], angle: 0.3, distance: 8.4, height: 1 },
    { at: F.tall, look: [1.83, 6.4, -1.25], angle: 0.31, distance: 10.1, height: -1.65 },
    { at: F.morning, look: [1, 1.9, -.6], angle: 0.3, distance: 7.6, height: 1.6 },
  ];
  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: [F.home, F.beans, F.toss, F.soil, F.night, F.crack, F.grow, F.tall, F.morning], act: t => { at(t); }, start });
}
