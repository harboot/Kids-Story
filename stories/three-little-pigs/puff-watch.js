// The film of scene 6 (docs/WATCH.md): two little pigs peek out of the stick house;
// Wolfie knocks, then huffs and puffs until it tumbles down.
import { createFilm } from '../../core/story-watch.js';
import { walkWolf } from './wolf-walk.js';

/** When each part starts (seconds). */
export const PUFF_FILM = Object.freeze({ safe: 0, peek: 9, come: 18, knock: 28, no: 36, blow: 44, crack: 51, help: 61, end: 73 });
const F = PUFF_FILM;
/** What happens when. */
export const PUFF_STEPS = Object.freeze({ walk: [19, 27], knock: [28.5, 34], back: [36.5, 42.5], huff: 46 });

export function createPuffFilm({ wolfie, house, peekers, sound, legs, layout: L, wolf: W, door: DOOR }) {
  const S = PUFF_STEPS;
  const shots = [
    { at: F.safe, look: [L.house.x + .3, 1.5, L.house.z + .8], angle: .25, distance: 7.4, height: 2.4, drift: .18 },
    { at: F.peek, look: [L.house.x, 1.3, L.house.z + 1.5], angle: .05, distance: 4.4, height: .8 },
    { at: F.come, look: [.4, 1.5, 2.4], angle: .5, distance: 6.4, height: 1.8 },
    { at: F.knock, look: [DOOR.x, 1.6, DOOR.z - .4], angle: .85, distance: 4.4, height: 1 },
    { at: F.no, look: [L.house.x + .2, 1.4, L.house.z + 1.5], angle: -.25, distance: 5, height: 1.2 },
    { at: F.blow, look: [W.x * .3 + L.house.x * .7, 1.5, W.z * .3 + L.house.z * .7], angle: -.7, distance: 10.4, height: 3 }, // far enough to see him and the house
    { at: F.crack, look: [L.house.x + .8, 1.5, L.house.z], angle: .8, distance: 7.8, height: 2.8 },
    { at: F.help, look: [L.house.x, 1, L.house.z + .3], angle: .2, distance: 4.8, height: 1.6 },
  ];

  function act(t, passed) {
    walkWolf(wolfie, legs, S.knock, t);
    if (passed(F.peek + 2)) for (const pig of peekers) pig.onTap();
    if (passed(S.knock[0] + 1)) sound('knock');
    for (const when of [S.knock[0] + 1, F.no + 2]) if (passed(when) && !house.down) house.onTap(); // tok tok: the house wobbles
    if (passed(S.huff) && !wolfie.busy) wolfie.blow();
    if (passed(F.help + 3)) sound('pigScared');
  }

  return createFilm({ drift: .22, duration: F.end, shots, captionTimes: [F.safe, F.peek, F.come, F.knock, F.no, F.blow, F.crack, F.help], act,
    start() { for (const thing of [wolfie, ...peekers]) thing.reset(); },
    reset() { Object.assign(wolfie.travel, { weight: 0, walk: 0, knock: 0 }); } });
}
