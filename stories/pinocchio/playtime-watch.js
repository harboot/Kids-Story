// The film of scene 6 (docs/WATCH.md): the party boat brings Pinocchio and Wick to
// Playtime Island, they play until donkey ears pop out, and Pinocchio thinks of home.
// playtime-scene.js plays the story's own steps; the film says how fast and directs the two friends.
import { createFilm, timeMap } from '../../core/story-watch.js';
import { hold } from '../../core/story-timeline.js';

/** When each part starts (seconds). */
export const PLAYTIME_FILM = Object.freeze({ sea: 0, boat: 7.5, hop: 15.5, run: 24, climb: 32, play: 39.5, ears: 48, heehaw: 55.5, home: 62.5, end: 73 });
const F = PLAYTIME_FILM;
/** [film seconds, story seconds (PLAYTIME_STEPS)]: hops and leaps take the time they really take. */
export const PLAYTIME_FILM_MAP = Object.freeze([[0, 0], [15, 3.4], [20.4, 3.6], [21.1, 4.4], [24, 5.2], [31, 5.21], [37, 7.4], [37.8, 7.9], [40.2, 8.1], [44.6, 8.3], [48.8, 9], [56.2, 10.4], [63, 10.9], [71.5, 12.4], [73, 13]]);
/** When he leaps again (after the story's own leap), in seconds. */
export const FILM_LEAPS = Object.freeze([F.play + 2.4, F.play + 4.2, F.play + 6]);
export const playtimeStoryAt = timeMap(PLAYTIME_FILM_MAP);

export function createPlaytimeFilm({ at, start, chirp, others, hero, wick, ears, fireworks, carousel, lollipops, castle, kids, sound, leapUp, pinocchio: P, boat, dock }) {
  const shots = [
    { at: F.sea, look: [boat[0] + 5.5, 1.5, boat[1] - 5], angle: .5, distance: 8, height: 4 },
    { at: F.boat, look: [boat[0] - .35, 1.5, boat[1] + 1.1], angle: .75, distance: 5, height: 1.9 },
    { at: F.hop, look: [dock[0] - .3, 1.25, dock[1]], angle: .8, distance: 4.8, height: 1.6 },
    { at: F.run, look: [4.3, 1.5, -2.1], angle: 2.12, distance: 5, height: 2.2 },
    { at: F.climb, look: [2.1, 1.2, .9], angle: .25, distance: 5.2, height: 2.5 },
    { at: F.play, look: [.3, 1.95, 2.3], angle: .05, distance: 3.8, height: .6 },
    { at: F.ears, look: [.25, 1.65, 2.4], angle: .12, distance: 3.6, height: .35 },
    { at: F.heehaw, look: [P.x, 1.75, P.z], angle: -.05, distance: 2.7, height: .3 },
    { at: F.home, look: [.1, 1.6, 2.4], angle: -.25, distance: 3.6, height: .6 },
  ];
  const during = (t, [a, b], edge = .6) => hold(t, [a, b - edge], edge);

  function act(t, passed) {
    at(playtimeStoryAt(t));
    if (passed(F.run + 1) || passed(F.play + 3)) { for (const one of others) if (!one.busy) one.onTap(); castle.onTap(); }
    if (passed(F.run + 2)) carousel.onTap();
    if (passed(F.run + 4) || passed(F.play + 5)) kids[0].onTap();
    if (passed(F.play + .5)) lollipops.onTap();
    if (passed(F.boat + 5) || passed(F.play + 1)) fireworks.onTap();
    if (passed(F.home + 3.2) && !chirp.busy) chirp.onTap();
    for (const leap of FILM_LEAPS) if (passed(leap)) leapUp();
    if (passed(F.ears + 2.4)) { ears.wiggle(); wick.donkey.wiggle(); }
    if (passed(F.home - 2.6)) { wick.donkey.wiggle(); sound('giggle'); }
    // Pinocchio waves from the deck, gapes at the lights, laughs as he leaps, feels the ears
    // on his head, covers his mouth, and at last looks toward home.
    Object.assign(hero.travel, {
      joy: Math.max(during(t, [2, 14.6], .6), .8 * during(t, [20.6, 23.6], .4), during(t, [25, 37.6], .6), during(t, [F.play, F.ears + .6], .4), during(t, [71, F.end + 2], .6)),
      up: .5 * during(t, [15.6, 20], .8) + .45 * during(t, [24.4, 30.4], .8) + .55 * during(t, [F.ears + 1, F.ears + 4], .5),
      look: .7 * during(t, [15.8, 19.8], .8) * Math.sin(t * 1.1) + .6 * during(t, [25, 30.4], .8) * Math.sin(t * 1.2) - .75 * during(t, [F.ears + 3.4, 61.8], .8),
      sad: Math.max(.9 * during(t, [F.ears + 1.1, F.heehaw + .6], .4), during(t, [59.4, 63.6], .6)), talk: Math.max(during(t, [F.home + .8, F.home + 3.4], .2), during(t, [F.home + 4, F.home + 5.6], .2)),
    });
    // Wick shows off his island, laughs at the ears until he finds his own, and comes round in the end.
    Object.assign(wick.act, {
      wave: Math.max(during(t, [3, 7], .5), during(t, [F.home + 6.4, F.end + 2], .6)), talk: Math.max(during(t, [F.hop + .4, F.hop + 3.4], .2), during(t, [F.run + .6, F.run + 3.6], .2)),
      point: Math.max(during(t, [9, 12.4], .6), during(t, [F.hop + .8, F.hop + 4], .6), during(t, [F.run + .8, F.run + 5], .6), .9 * during(t, [F.ears + 2, F.ears + 4], .4)),
      joy: Math.max(during(t, [1, 20], .6), during(t, [F.run, F.climb + 5], .6), during(t, [F.play, F.ears], .5), during(t, [F.ears + 1.6, F.ears + 4.4], .4), during(t, [58.4, 62], .5)),
      gasp: Math.max(during(t, [F.ears + .8, F.ears + 1.8], .3), during(t, [F.ears + 4.6, F.ears + 6.6], .4)), still: Math.max(during(t, [0, 30.4], .6), during(t, [F.ears + .6, F.end + 2], .6)),
      look: .7 * during(t, [F.run + .8, F.run + 5], .8) + .75 * during(t, [F.ears + .8, F.ears + 4.4], .5) + .7 * during(t, [56, F.end + 2], .8),
    });
    Object.assign(chirp.act, { look: -.6 * during(t, [F.ears, F.end + 2], 1), cheer: during(t, [F.play + 1, F.ears], .5), talk: during(t, [F.home + 3.2, F.home + 6], .3) });
  }

  return createFilm({ drift: .2, duration: F.end, shots, captionTimes: [F.sea, F.boat, F.hop, F.run, F.climb, F.play, F.ears, F.heehaw, F.home], act, start });
}
