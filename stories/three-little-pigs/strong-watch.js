// The film of scene 8 (docs/WATCH.md): the three pigs are safe in the brick house;
// Wolfie knocks, huffs and puffs, and huffs again, until he has no breath left.
import { createFilm } from '../../core/story-watch.js';
import { walkWolf } from './wolf-walk.js';

/** When each part starts (seconds). */
export const STRONG_FILM = Object.freeze({ safe: 0, come: 10, knock: 20, no: 29, blow: 38, stands: 45, tired: 54, giggle: 64, end: 73 });
const F = STRONG_FILM;
/** What happens when. */
export const STRONG_STEPS = Object.freeze({ walk: [10.5, 19], knock: [20.5, 26], back: [30, 36.5], huffs: [39.5, 50] });

export function createStrongFilm({ wolfie, pigs, sound, legs, layout: L, wolf: W, door: DOOR, depth: D }) {
  const S = STRONG_STEPS, house = L.house;
  const shots = [
    { at: F.safe, look: [house.x, 1.9, house.z + D], angle: .2, distance: 8.6, height: 2, drift: .18 },
    { at: F.come, look: [2.8, 1.6, 2.8], angle: .2, distance: 6.6, height: 2 },
    { at: F.knock, look: [DOOR.x, 1.6, DOOR.z - .4], angle: .8, distance: 4, height: .9 },
    { at: F.no, look: [house.x - 2.1, 1.7, house.z + D], angle: .2, distance: 4.4, height: .7 },
    { at: F.blow, look: [W.x, 2, W.z], angle: -.6, distance: 3.6, height: .6 },
    { at: F.stands, look: [house.x + 1, 2.6, house.z], angle: .5, distance: 10, height: 3.4 },
    { at: F.tired, look: [W.x - .3, 1.5, W.z - .6], angle: 1.1, distance: 4.4, height: .9 },
    { at: F.giggle, look: [house.x, 1.8, house.z + D], angle: -.2, distance: 6.4, height: 1.2 },
  ];

  function act(t, passed) {
    walkWolf(wolfie, legs, S.knock, t);
    if (passed(S.knock[0] + 1)) sound('knock');
    for (const when of S.huffs) if (passed(when) && !wolfie.busy) wolfie.blow(); // three huffs and puffs, twice over
    if (passed(F.giggle + 1)) { sound('giggle'); for (const pig of pigs) pig.onTap(); }
  }

  return createFilm({ drift: .22, duration: F.end, shots, captionTimes: [F.safe, F.come, F.knock, F.no, F.blow, F.stands, F.tired, F.giggle], act,
    start() { for (const thing of [wolfie, ...pigs]) thing.reset(); },
    reset() { Object.assign(wolfie.travel, { weight: 0, walk: 0, knock: 0 }); } });
}
