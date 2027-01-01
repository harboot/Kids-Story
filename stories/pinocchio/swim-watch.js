// The film of scene 9 (docs/WATCH.md): the boat breaks on the big waves, Pinocchio
// swims to Geppetto, takes him on his back and brings him to the shore.
// swim-scene.js plays the story's own steps; the film says how fast and directs the faces.
import { createFilm, timeMap } from '../../core/story-watch.js';
import { hold } from '../../core/story-timeline.js';

/** When each part starts (seconds). */
export const SWIM_FILM = Object.freeze({ sea: 0, waves: 7.5, crack: 15.5, help: 22.5, climb: 31, away: 38.5, chirp: 46.5, dolphins: 55, shore: 63.5, end: 74 });
const F = SWIM_FILM;
/** [film seconds, story seconds (SWIM_STEPS)]: the leap and the fall take the time they really take. */
export const SWIM_FILM_MAP = Object.freeze([[0, 0], [7.5, .5], [15, 1.7], [17, 1.9], [18.1, 2.95], [22.5, 3.2], [30.5, 4.4], [31.6, 4.55], [34.6, 5.5], [38.5, 5.75], [47.2, 7.38], [55.6, 8.58], [63.6, 9.3], [69.6, 11], [74, 13.5]]);
export const swimStoryAt = timeMap(SWIM_FILM_MAP);

export function createSwimFilm({ at, start, boat: B, meet: M, chirp: C, village: V, hero, papa, cricket, whale }) {
  const shots = [
    { at: F.sea, look: [B.x + .2, 1, B.z], angle: .35, distance: 4.9, height: 1.7 },
    { at: F.waves, look: [B.x + .5, 1, B.z - .2], angle: 1.5, distance: 4.6, height: 1.5 },
    { at: F.crack, look: [B.x + 1, .7, B.z - .7], angle: 1.25, distance: 5, height: 2 },
    { at: F.help, look: [-3.7, .4, -1], angle: 2.1, distance: 3.7, height: 1.7 },
    { at: F.climb, look: [M.x, .4, M.z], angle: 2.3, distance: 3.1, height: 1.5 },
    { at: F.away, look: [-1.9, .4, -.8], angle: 2.3, distance: 3.6, height: 1.6 },
    { at: F.chirp, look: [C.x * .6, .75, C.z * .62], angle: -.35, distance: 4.4, height: 1.8 },
    { at: F.dolphins, look: [1.7, .5, -1.9], angle: -.3, distance: 6.4, height: 2 },
    { at: F.shore, look: [V.x, 1.5, V.z], angle: -.54, distance: 6.4, height: 2.2 },
  ];
  const during = (t, [a, b], edge = .6) => hold(t, [a, b - edge], edge);

  function act(t, passed) {
    at(swimStoryAt(t));
    if (passed(F.dolphins + 4.6) && !whale.busy) whale.onTap(); // Big Blue says goodbye far off
    // Homeward and happy; then the waves frighten them both; he calls, and his papa holds on.
    Object.assign(hero.travel, {
      joy: Math.max(during(t, [1, F.waves + .6], .6), during(t, [34.6, F.end + 2], .8)), wave: during(t, [2, 5], .5), sad: during(t, [F.waves + 1, F.help + 1], .7),
      look: .5 * during(t, [F.waves + .5, 15.4], .8) * Math.sin(t * 1.5), talk: Math.max(during(t, [F.help + 1, F.help + 4.6], .2), during(t, [F.away + .6, F.away + 3], .2)),
    });
    Object.assign(papa.travel, {
      joy: Math.max(during(t, [1, F.waves + .6], .6), during(t, [34.8, F.end + 2], .8)), hope: during(t, [F.waves + .8, 34.6], .8), look: .4 * during(t, [F.waves + 1, 15.4], .8) * Math.sin(t * 1.3 + 1),
      talk: Math.max(during(t, [4.6, 6.8], .2), during(t, [F.crack + 3.4, F.crack + 5.6], .2), during(t, [F.climb + 4, F.climb + 6.4], .2)),
    });
    Object.assign(cricket.act, { talk: during(t, [F.chirp + .6, F.chirp + 4], .3), cheer: during(t, [F.chirp + 4.6, F.dolphins + 6], .5) });
  }

  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: [F.sea, F.waves, F.crack, F.help, F.climb, F.away, F.chirp, F.dolphins, F.shore], act, start });
}
