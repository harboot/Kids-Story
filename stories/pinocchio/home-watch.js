// The film of scene 10 (docs/WATCH.md): Pinocchio brings Geppetto a new coat, they hug,
// Stella comes and the friends clap. He stays a puppet: turning into a real boy is the
// child's own tap. home-scene.js plays the story's own steps; the film only says how fast.
import { createFilm } from '../../core/story-watch.js';
import { timeMap } from './time-map.js';

/** When each part starts (seconds). */
export const HOME_FILM = Object.freeze({ morning: 0, walk: 9, give: 18, coat: 27, hug: 35, stella: 44, brave: 52, friends: 59, wish: 67, end: 76 });
const F = HOME_FILM;
/** [film seconds, story seconds (HOME_STEPS)]. */
export const HOME_FILM_MAP = Object.freeze([[0, 0], [3, .3], [15, 2.6], [20, 3.2], [28, 3.9], [36, 4.8], [45, 6.2], [52, 7], [60, 8.4], [76, 12]]);
export const homeStoryAt = timeMap(HOME_FILM_MAP);

export function createHomeFilm({ at, start, pinocchio: P, stella: St, coat }) {
  const shots = [
    { at: F.morning, look: [1.4, 1.3, .6], angle: .2, distance: 8.4, height: 2.6 },
    { at: F.walk, look: [1.2, 1.2, .8], angle: .4, distance: 6.6, height: 1.9 },
    { at: F.give, look: [1, 1.4, -1], angle: -.25, distance: 5.8, height: .9 },
    { at: F.coat, look: [(coat.x + P.x) / 2 + .4, 1.6, -1.4], angle: -.1, distance: 6.6, height: 1 },
    { at: F.hug, look: [1.4, 1.7, -1], angle: .15, distance: 5.8, height: .8 },
    { at: F.stella, look: [St.x + 1, 1.6, St.z], angle: .3, distance: 5.8, height: 1 },
    { at: F.brave, look: [-.5, 1.5, -1], angle: -.2, distance: 6.4, height: 1 },
    { at: F.friends, look: [0, 1.4, -.5], angle: 0, distance: 10.5, height: 3 },
    { at: F.wish, look: [P.x, 1.5, P.z], angle: .15, distance: 5.6, height: .8 },
  ];
  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: [F.morning, F.walk, F.give, F.coat, F.hug, F.stella, F.brave, F.friends, F.wish], act: t => at(homeStoryAt(t)), start });
}
