// The film of scene 3 (docs/WATCH.md): little Samosir runs into Ibu's arms, grows,
// chases the hen and eats a banana. home-scene.js plays the steps.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const HOME_FILM = Object.freeze({ run: 0, hug: 9, grow: 21, chase: 31, play: 41, snack: 52, smile: 62, end: 74 });
const F = HOME_FILM;
/** [film seconds, story seconds]; actions keep about their own speed. */
export const HOME_FILM_MAP = Object.freeze([[0, 0], [9, 3.4], [17, 4.5], [21, 4.8], [28, 7.8], [41, 8.1], [52, 9], [62, 9.9], [74, 10.6]]);
export const homeStoryAt = timeMap(HOME_FILM_MAP);

export function createHomeFilm({ at, start }) {
  const shots = [
    { at: F.run, look: [-2.6, 0.7, -2.8], angle: 0.5, distance: 4.8, height: 1.3 },
    { at: F.hug, look: [0.3, 0.8, -0.25], angle: 0.1, distance: 2.8, height: 0.7 },
    { at: F.grow, look: [-0.2, 0.8, 0], angle: -0.05, distance: 3.4, height: 0.9 },
    { at: F.chase, look: [-0.9, 0.75, 0.7], angle: -0.15, distance: 4.4, height: 1.3 },
    { at: F.play, look: [-0.8, 0.85, 0.7], angle: 0.2, distance: 3.8, height: 1 },
    { at: F.snack, look: [-0.85, 1.0, 0.3], angle: 0.1, distance: 2.8, height: 0.6 },
    { at: F.smile, look: [-0.6, 1.0, 0.1], angle: 0.3, distance: 4.4, height: 1.1 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.run, F.hug, F.grow, F.chase, F.play, F.snack, F.smile] });
}
