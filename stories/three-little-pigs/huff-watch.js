// The film of scene 5 (docs/WATCH.md): Wolfie comes up to the straw house, knocks,
// then huffs and puffs until it blows away, and there is Pip, squealing in the straw.
import { createFilm } from '../../core/story-watch.js';
import { walkWolf } from './wolf-walk.js';

/** When each part starts (seconds). */
export const HUFF_FILM = Object.freeze({ home: 0, come: 9, knock: 19, answer: 28, threat: 36, blow: 45, whoosh: 51, pip: 61, end: 73 });
const F = HUFF_FILM;
/** What happens when. */
export const HUFF_STEPS = Object.freeze({ walk: [9.5, 18], knock: [19.5, 25], back: [30, 36], huff: 47 });

export function createHuffFilm({ wolfie, house, sound, legs, layout: L, wolf: W, door: DOOR }) {
  const S = HUFF_STEPS;
  const shots = [
    { at: F.home, look: [L.house.x + .6, 1.8, L.house.z + .4], angle: .25, distance: 8, height: 2.6, drift: .18 },
    { at: F.come, look: [3.6, 1.5, 1.6], angle: .2, distance: 6.4, height: 1.8 },
    { at: F.knock, look: [DOOR.x, 1.6, DOOR.z - .3], angle: .85, distance: 4.6, height: 1 },
    { at: F.answer, look: [DOOR.x - .2, 1.4, DOOR.z - .8], angle: .2, distance: 5.6, height: 1.6 },
    { at: F.threat, look: [W.x, 2, W.z], angle: -.6, distance: 4, height: .6 },
    { at: F.blow, look: [W.x * .4 + L.house.x * .6, 1.6, W.z * .4 + L.house.z * .6], angle: -.6, distance: 9.4, height: 2.8 }, // far enough to see him and the house
    { at: F.whoosh, look: [L.house.x + .6, 1.4, L.house.z + .2], angle: .4, distance: 8, height: 3 },
    { at: F.pip, look: [L.house.x, 1, L.house.z + .2], angle: .15, distance: 4.8, height: 1.7 },
  ];

  function act(t, passed) {
    walkWolf(wolfie, legs, S.knock, t);
    if (passed(S.knock[0] + 1)) sound('knock');
    for (const when of [S.knock[0] + 1, F.answer + 2]) if (passed(when) && !house.down) house.onTap(); // the flimsy house wobbles
    if (passed(S.huff) && !wolfie.busy) wolfie.blow(); // the big blow: the house strains and falls
    if (passed(F.pip + 3)) sound('pigScared');
  }

  return createFilm({ drift: .22, duration: F.end, shots, captionTimes: [F.home, F.come, F.knock, F.answer, F.threat, F.blow, F.whoosh, F.pip], act,
    start() { wolfie.reset(); },
    reset() { Object.assign(wolfie.travel, { weight: 0, walk: 0, knock: 0 }); } });
}
