// The film of scene 6 (docs/WATCH.md): a jewel for the princess, and a day of play in the
// palace garden. princess-scene.js plays its steps in these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const COURT_FILM = Object.freeze({ walk: 0, meet: 7.5, gift: 15, shine: 22, give: 29, bloom: 36.5, animals: 44, dance: 51.5, flower: 59, friends: 66.5, end: 74 });
const F = COURT_FILM;

export function createPrincessFilm({ at, start }) {
  const shots = [
    { at: F.walk, look: [0, 1.25, 7.6], angle: 2.85, distance: 5.6, height: .9 },
    { at: F.meet, look: [-.35, 1.45, -1.7], angle: .24, distance: 5.6, height: .8 },
    { at: F.gift, look: [-.75, 1.3, -.15], angle: -.16, distance: 4.4, height: .6 },
    { at: F.shine, look: [-.4, 1.4, 0], angle: .34, distance: 3.5, height: .5 },
    { at: F.give, look: [-.85, 1.4, -.15], angle: -.1, distance: 4, height: .5 },
    { at: F.bloom, look: [-.6, 1, -1.4], angle: .2, distance: 7.2, height: 2 },
    { at: F.animals, look: [3.95, 1.35, -6.7], angle: -.42, distance: 6.4, height: 1 },
    { at: F.dance, look: [-.55, 1.35, -.1], angle: .2, distance: 5.2, height: .9 },
    { at: F.flower, look: [-.55, 1.9, -.1], angle: -.14, distance: 5.9, height: .5 },
    { at: F.friends, look: [-.5, 1.75, -.5], angle: .08, distance: 6.6, height: .3 },
  ];
  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), act: at, start });
}
