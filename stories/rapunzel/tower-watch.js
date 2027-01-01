// The film of scene 2 (docs/WATCH.md): a tower without a door, Rapunzel singing to the
// birds at its window, Dame Gothel calling, the golden braid tumbling down, the climb, a
// stern word at the window, and Rapunzel who watches the birds fly free. The acting is in
// tower-scene.js (TOWER_STEPS), in the film's own seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each shot starts (seconds). At `hold`, `inside` and `alone` people change places in the dark. */
export const TOWER_FILM = Object.freeze({ tower: 0, door: 6.5, sing: 12.5, birds: 19, arrive: 25.5, call: 32, toss: 38, fall: 41.2, hold: 46.5, climb: 52.5, inside: 59.5, alone: 67.5, end: 76 });
const F = TOWER_FILM;

export function createTowerFilm({ at, start }) {
  const shots = [
    { at: F.tower, look: [0, 5.6, 0], angle: -.6, distance: 11, height: -2, push: .16, drift: .1 },
    { at: F.door, look: [0, 4.5, .2], angle: .45, distance: 8.4, height: -1.95, drift: .14 },
    { at: F.sing, look: [0, 9.2, .6], angle: .3, distance: 2.9, height: .1, push: .18 },
    { at: F.birds, look: [.22, 9.1, .8], angle: -.5, distance: 2.2, height: .25, drift: .1 },
    { at: F.arrive, look: [.35, 1.25, 3.7], angle: .25, distance: 5.4, height: .9 },
    { at: F.call, look: [2.15, 1.7, 3.75], angle: -1.95, distance: 2.6, height: -.1, drift: .1 },
    { at: F.toss, look: [0, 9, .85], angle: .42, distance: 2.9, height: .35, drift: .06 },
    { at: F.fall, look: [0, 4.5, 1.1], angle: -.32, distance: 8.6, height: -1.9, drift: .1 },
    { at: F.hold, look: [.1, 1.6, 1.7], angle: .8, distance: 4.1, height: .6 },
    { at: F.climb, look: [0, 3.5, 1.4], angle: .95, distance: 5, height: -.9, drift: .12 },
    { at: F.inside, look: [0, 9.2, .5], angle: -.12, distance: 2.9, height: .12, push: .12 },
    { at: F.alone, look: [0, 9.15, .7], angle: .55, distance: 3.1, height: .1, push: -.35, drift: .2 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.tower, F.door, F.sing, F.birds, F.arrive, F.call, F.toss, F.hold, F.climb, F.inside, F.alone] });
}
