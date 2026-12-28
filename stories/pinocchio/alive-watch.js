// The film of scene 2 (docs/WATCH.md): a star falls, Stella brings Pinocchio to life,
// and Geppetto wakes to hug his new boy with happy tears. alive-scene.js plays the
// story's own steps; the film only says how fast (ALIVE_FILM_MAP).
import { createFilm } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const ALIVE_FILM = Object.freeze({ sleep: 0, star: 8, stella: 18, wish: 26, alive: 31.5, wake: 38, walk: 44, tears: 53, real: 63, end: 75 });
const F = ALIVE_FILM;
/** [film seconds, story seconds (ALIVE_STEPS)], straight lines in between. */
export const ALIVE_FILM_MAP = Object.freeze([[0, 0], [8, 0], [18, 2.6], [23, 3.6], [27, 4.4], [31.5, 5], [38, 6.6], [44, 8.2], [50, 9.8], [53, 10.3], [62, 12.3], [64, 12.4], [70, 13.6], [75, 13.9]]);
export function storyAt(t) {
  let i = 1;
  while (i < ALIVE_FILM_MAP.length - 1 && t > ALIVE_FILM_MAP[i][0]) i++;
  const [a, from] = ALIVE_FILM_MAP[i - 1], [b, to] = ALIVE_FILM_MAP[i];
  return from + (to - from) * Math.max(0, Math.min(1, (t - a) / (b - a)));
}

export function createAliveFilm({ pinocchio, stella, at, start, sound, layout: A, meet, window: W }) {
  const shots = [
    { at: F.sleep, look: [0, 2.1, -1.2], angle: .15, distance: 10.5, height: 3, drift: .18 },
    { at: F.star, look: [-3, 5.5, -12], angle: .2, distance: 17, height: 1.5 },
    { at: F.stella, look: [W.x - .4, 1.9, W.z + .5], angle: -.1, distance: 7.4, height: 1 },
    { at: F.wish, look: [A.pinocchio.x - .9, 1.4, A.pinocchio.z], angle: -.25, distance: 5.6, height: .8 },
    { at: F.alive, look: [A.pinocchio.x, 1.2, A.pinocchio.z], angle: .1, distance: 5.4, height: .7 }, // the cut covers the moment he wakes
    { at: F.wake, look: [.6, 1.3, -1.3], angle: .35, distance: 6.6, height: 1.4 },
    { at: F.walk, look: [.8, 1.3, -1], angle: .15, distance: 5.8, height: 1 },
    { at: F.tears, look: [meet.x, 1.4, meet.z], angle: .45, distance: 5.4, height: .8 },
    { at: F.real, look: [-.1, 1.3, -1], angle: -.15, distance: 6.6, height: 1.4 },
  ];

  function act(t, passed) {
    at(storyAt(t));
    if (passed(F.real + 2)) { if (!stella.busy) stella.onTap(); if (!pinocchio.busy) pinocchio.onTap(); }
    if (passed(F.star)) sound('fairy');
  }

  return createFilm({ drift: .2, duration: F.end, shots, captionTimes: [F.sleep, F.star, F.stella, F.wish, F.alive, F.wake, F.walk, F.tears, F.real], act, start });
}
