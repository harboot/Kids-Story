// The film of scene 7 (docs/WATCH.md): Chirp brings the news, Big Blue rises far out,
// and Pinocchio dives in and swims to look for Geppetto.
// shore-scene.js plays the story's own steps; the film says how fast and directs the faces.
import { createFilm, timeMap } from '../../core/story-watch.js';
import { hold } from '../../core/story-timeline.js';

/** When each part starts (seconds). */
export const SHORE_FILM = Object.freeze({ night: 0, chirp: 7.5, news: 16, whale: 25, spout: 32, point: 39, dive: 46, swim: 54, far: 64, end: 74 });
const F = SHORE_FILM;
/** [film seconds, story seconds (SHORE_STEPS)]; the dive and the swim run on their own clock. */
export const SHORE_FILM_MAP = Object.freeze([[0, 0], [7.5, 2], [14, 4.05], [17, 4.2], [25, 4.6], [31, 5.4], [32.5, 5.6], [39, 6.6], [46, 7.6], [74, 13]]);
export const shoreStoryAt = timeMap(SHORE_FILM_MAP);
/** When he leaves the rock and when he meets the water. */
export const SHORE_FILM_SPLASH = Object.freeze([F.dive + .45, F.dive + 1.1]);

export function createShoreFilm({ at, start, crab, moon, hero, chirp, bigBlue, pinocchio: P, whale: W }) {
  const shots = [
    { at: F.night, look: [P.x - .1, 1.5, P.z], angle: -.55, distance: 3.9, height: .9 },
    { at: F.chirp, look: [2.3, 1.1, -.2], angle: -.35, distance: 4.6, height: 1.3 },
    { at: F.news, look: [2.1, 1.25, -1.3], angle: .15, distance: 3.5, height: .6 },
    { at: F.whale, look: [W.x + 2, 1.4, W.z], angle: .3, distance: 15, height: 3.2 },
    { at: F.spout, look: [W.x + 3.4, 2.9, W.z + 1], angle: -.2, distance: 12, height: 1.9 },
    { at: F.point, look: [P.x, 1.65, P.z], angle: -.95, distance: 3.2, height: .5 },
    { at: F.dive, look: [P.x, .8, P.z - 2.2], angle: .85, distance: 5, height: 1.5 },
    { at: F.swim, look: [P.x, .3, P.z - 12], angle: .7, distance: 4.6, height: 1.9 },
    { at: F.far, look: [P.x + .7, .9, P.z - 23], angle: .45, distance: 6.4, height: 2 },
  ];
  const during = (t, [a, b], edge = .6) => hold(t, [a, b - edge], edge);

  function act(t, passed) {
    at(shoreStoryAt(t));
    if (passed(F.night + 3)) moon.onTap();
    if (passed(F.chirp + 2.5) && !crab.busy) crab.onTap();
    if (passed(F.far + 6) && !bigBlue.busy) bigBlue.onTap();
    // Pinocchio waits alone, hears the news and is frightened for his father, sees the whale
    // with an open mouth, and makes up his mind.
    Object.assign(hero.travel, {
      sad: Math.max(.7 * during(t, [1, F.chirp + 1], .8), during(t, [F.news + 2.4, F.whale + .6], .5), .6 * during(t, [F.point, F.point + 2.6], .5)),
      joy: Math.max(.5 * during(t, [F.chirp + 5, F.news + 1.4], .6), .5 * during(t, [F.far + 4, F.end + 2], 1)),
      talk: Math.max(during(t, [F.news + 5.6, F.news + 8], .2), during(t, [F.point + .6, F.point + 4.4], .2)),
      up: .5 * during(t, [F.night + 2.6, F.night + 5.8], .8) - .35 * during(t, [F.news, F.whale], .6), tilt: .5 * during(t, [F.news + 1, F.news + 5], .7),
      look: .35 * during(t, [F.night + 2, F.night + 6], .9) * Math.sin(t * .9),
    });
    Object.assign(chirp.act, { talk: during(t, [F.news, F.news + 6.4], .3), look: -.5 * during(t, [F.news, F.dive], .8), cheer: during(t, [F.dive + 1, F.dive + 6], .5) });
    Object.assign(bigBlue.act, { glad: Math.max(.5 * during(t, [F.spout, F.point], .8), during(t, [F.far, F.end + 2], 1.2)), look: -1 * during(t, [F.far, F.end + 2], 1) });
  }

  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: [F.night, F.chirp, F.news, F.whale, F.spout, F.point, F.dive, F.swim, F.far], act, start });
}
