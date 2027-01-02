// The film of scene 4 (docs/WATCH.md): a tired Snow White finds the cottage at dusk, looks at
// everything in sevens, tidies up, and falls asleep in the seventh bed, as in the Grimms' tale.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const COTTAGE_FILM = Object.freeze({ tired: 0, found: 7, knock: 14, peep: 20.5, chairs: 27.5, bowls: 34.5, beds: 41, tidy: 47.5, sweep: 54, short: 61, right: 68, asleep: 74.5, end: 83 });
const F = COTTAGE_FILM;
/** What happens when. */
export const COTTAGE_STEPS = Object.freeze({
  walk: [.01, F.found - .1], arrive: [F.found + .01, F.knock - 1.2], see: [F.found + 3.8, F.knock - .3], knock: [F.knock + .7, F.knock + 2.5], call: [F.knock + 3, F.knock + 5.6], open: F.peep - .7, lean: [F.peep + .9, F.peep + 3.2], enter: [F.peep + 3, F.chairs - .2],
  wonder: [F.chairs + .8, F.chairs + 4.6], point: [F.chairs + 2, F.chairs + 5.8], bowls: [F.bowls + .6, F.bowls + 5.4], beds: [F.beds + .01, F.beds + 2.4], count: [F.beds + 2.6, F.tidy - .5],
  hips: [F.tidy + .5, F.tidy + 2.8], laugh: [F.tidy + 1, F.tidy + 4.6], nod: [F.tidy + 3.6, F.tidy + 5.6], sweep: [F.sweep + .1, F.short - .3], yawn: [F.short + .2, F.short + 2], look: [F.short + 1.6, F.short + 4], shake: [F.short + 3.8, F.short + 6],
  pat: [F.right + .6, F.right + 3.2], happy: [F.right + 3.4, F.right + 5.8], sleep: F.asleep,
});

export function createLittleCottageFilm({ start, reset, act }) {
  const shots = [
    { at: F.tired, look: [2.5, 1.35, 9.2], angle: 2.75, distance: 4.6, height: .9 },
    { at: F.found, look: [.3, 2.1, 4.4], angle: .42, distance: 8.6, height: 1.5 },
    { at: F.knock, look: [-.1, 1.5, 4.5], angle: .95, distance: 4.3, height: .6 },
    { at: F.peep, look: [-.05, 1.45, 2.9], angle: 2.85, distance: 4.9, height: .7 },
    { at: F.chairs, look: [1.5, 1.15, .6], angle: -.45, distance: 5.6, height: 1.6 },
    { at: F.bowls, look: [1.75, 1.35, .25], angle: .2, distance: 4.2, height: 1 },
    { at: F.beds, look: [-1.95, 1, -1.5], angle: .42, distance: 6.2, height: 2.5 },
    { at: F.tidy, look: [-.1, 1.6, -.3], angle: .12, distance: 3.7, height: .5 },
    { at: F.sweep, look: [.15, 1.15, -.1], angle: -.25, distance: 5, height: 1.2 },
    { at: F.short, look: [-.85, 1.2, -2.1], angle: .55, distance: 4.5, height: 1.1 },
    { at: F.right, look: [-1.35, 1.2, -.3], angle: .3, distance: 4.5, height: 1 },
    { at: F.asleep, look: [-1.9, 1.05, -.45], angle: .62, distance: 4.4, height: 1.6 },
  ];
  return createFilm({ duration: F.end, shots, drift: .17, captionTimes: Object.values(F).slice(0, -1), start, reset, act });
}
