// The film of scene 7 (docs/WATCH.md): the Queen learns where Snow White is, makes the red apple
// and puts on her disguise. Make-believe magic only: no recipe, nothing scary.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const WORKSHOP_FILM = Object.freeze({ ask: 0, tell: 7, angry: 13.5, stir: 20, rise: 26.5, spell: 33, whirl: 39.5, old: 46, basket: 52.5, off: 59, end: 67 });
const F = WORKSHOP_FILM;
/** What happens when. */
export const WORKSHOP_STEPS = Object.freeze({
  enter: [.01, 3.2], ask: [3.4, 6.4], tell: [F.tell + .5, F.angry - .4], wow: [F.tell + 3, F.angry - .2], cross: [F.angry + .2, F.angry + 3.4], vow: [F.angry + 2.6, F.stir - .4], brew: [F.stir, F.whirl + 1], stir: [F.stir + .2, F.rise], cast: [F.rise, F.rise + 5], rise: [F.rise + .8, F.rise + 3.8],
  point: [F.spell + .6, F.spell + 5], swirl: [F.whirl + .6, F.whirl + 5.4], change: F.whirl + 3, bow: [F.old + .8, F.old + 2.8], wave: [F.old + 2.8, F.old + 5.6], reach: [F.basket + .4, F.basket + 4.6], fly: [F.basket + 1, F.basket + 4], leave: [F.off + .1, F.end + 1], farewell: [F.off + 3, F.off + 6.4],
});

export function createSecretWorkshopFilm({ start, reset, act }) {
  const shots = [
    { at: F.ask, look: [-1.55, 1.45, 1], angle: .42, distance: 5.2, height: .9 },
    { at: F.tell, look: [-2.35, 1.6, .9], angle: .5, distance: 3.2, height: .3 },
    { at: F.angry, look: [-1.3, 1.65, .5], angle: .12, distance: 3.6, height: .35 },
    { at: F.stir, look: [-.05, 1.35, -.2], angle: .22, distance: 4.5, height: 1 },
    { at: F.rise, look: [.05, 1.65, -.2], angle: -.12, distance: 4.2, height: .7 },
    { at: F.spell, look: [-.3, 1.75, -.25], angle: .42, distance: 3.9, height: .3 },
    { at: F.whirl, look: [-.86, 1.35, -.4], angle: .3, distance: 4.6, height: .7 },
    { at: F.old, look: [-.86, 1.3, -.3], angle: .08, distance: 3.7, height: .4 },
    { at: F.basket, look: [1.95, 1.4, .6], angle: -.28, distance: 4.1, height: .9 },
    { at: F.off, look: [.35, 1.2, 2.7], angle: .5, distance: 6, height: .9 },
  ];
  return createFilm({ duration: F.end, shots, drift: .18, captionTimes: Object.values(F).slice(0, -1), start, reset, act });
}
