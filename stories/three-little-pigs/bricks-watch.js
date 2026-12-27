// The film of scene 4 (docs/WATCH.md): late at night Penny lays brick after brick; her
// brothers climb the hill and laugh, but she just smiles and works on.
import { between, createFilm } from '../../core/story-watch.js';
import { createPathMover } from '../../core/path-mover.js';

/** When each part starts (seconds). */
export const BRICKS_FILM = Object.freeze({ night: 0, pile: 9, lay: 18, brothers: 28, laugh: 38, smile: 47, strong: 56, stars: 65, end: 75 });
const F = BRICKS_FILM;
/** What happens when. */
export const BRICKS_STEPS = Object.freeze({ lay: [3, 62], stroll: [29, 36], stagger: .5, turn: [46.5, 49], back: [63, 65.5] });
export const BROTHERS_FROM = Object.freeze({ pip: { x: 3.2, z: 7.2 }, pod: { x: 4.4, z: 6.8 } });

const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const span = (s, [a, b]) => Math.max(0, Math.min(1, (s - a) / (b - a)));
const turnTo = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;
const walking = k => (k > 0 && k < 1 ? smooth(k / .15) * (1 - smooth((k - .85) / .15)) : 0);

export function createBricksFilm({ penny, pip, pod, pile, owl, lay, layout: L, work: WORK }) {
  const S = BRICKS_STEPS, H = L.penny, B = [pip, pod];
  const paths = B.map(({ id }) => createPathMover([[BROTHERS_FROM[id].x, 0, BROTHERS_FROM[id].z], [L[id].x, 0, L[id].z]]));
  const us = .35; // turned from her wall to us

  const shots = [
    { at: F.night, look: [-1.4, 1.8, -2.6], angle: .15, distance: 8.6, height: 2.6 },
    { at: F.pile, look: [L.pile.x - .2, .9, L.pile.z], angle: -.25, distance: 4.6, height: 1.8 },
    { at: F.lay, look: [WORK[0] - .2, 1.8, WORK[2] + .4], angle: .55, distance: 4.4, height: 1.9 },
    { at: F.brothers, look: [2.4, .9, 4], angle: -.2, distance: 6, height: 1.9 },
    { at: F.laugh, look: [1.9, 1, 2.2], angle: -.45, distance: 3.8, height: .9 },
    { at: F.smile, look: [H.x, 1.8, H.z], angle: us + .1, distance: 3.4, height: .4 },
    { at: F.strong, look: [L.house.x - .6, 2.4, L.house.z + 2.4], angle: .1, distance: 8.4, height: 2.6 },
    { at: F.stars, look: [-1.6, 2.4, -2.4], angle: .35, distance: 6.4, height: 1 },
  ];

  function act(t, passed) {
    lay(.05 + .95 * span(t, S.lay)); // brick after brick
    B.forEach((brother, i) => {
      const u = span(t, [S.stroll[0] + i * S.stagger, S.stroll[1] + i * S.stagger]), way = paths[i].progress(smooth(u));
      Object.assign(brother.travel, { x: way.position[0], z: way.position[2], yaw: turnTo(way.yaw, L[brother.id].yaw, smooth((u - .8) / .2)), walk: walking(u), weight: 1 });
    });
    const turn = smooth(span(t, S.turn)) - smooth(span(t, S.back));
    Object.assign(penny.travel, { x: H.x, z: H.z, yaw: turnTo(H.yaw, us, turn), weight: 1 });
    penny.travel.wave = between(t, F.smile + 3, F.strong, 1.2);
    if (passed(F.pile + 2) && !pile.busy) pile.onTap();
    for (const when of [F.lay + 1, F.lay + 6, F.stars + 2]) if (passed(when) && !penny.busy) penny.onTap();
    for (const when of [F.laugh + .5, F.laugh + 4.5]) if (passed(when)) for (const brother of B) { brother.reset(); Object.assign(brother.travel, { x: L[brother.id].x, z: L[brother.id].z, yaw: L[brother.id].yaw, weight: 1 }); brother.onTap(); } // "You work too hard!"
    for (const when of [F.strong + 2, F.stars + 4]) if (passed(when) && !owl.busy) owl.onTap();
  }

  return createFilm({ drift: .22, duration: F.end, shots, captionTimes: [F.night, F.pile, F.lay, F.brothers, F.laugh, F.smile, F.strong, F.stars], act,
    start() { for (const thing of [penny, pip, pod, pile, owl]) thing.reset(); },
    reset() { for (const { travel } of [penny, ...B]) travel.weight = travel.walk = travel.wave = 0; lay(1); } });
}
