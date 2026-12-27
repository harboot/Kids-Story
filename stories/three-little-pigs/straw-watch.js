// The film of scene 2 (docs/WATCH.md): Pip finds a cart of golden straw, builds his
// straw house while the ducks and rabbits watch, then plays his flute.
import { between, createFilm } from '../../core/story-watch.js';
import { createPathMover } from '../../core/path-mover.js';

/** When each part starts (seconds). */
export const STRAW_FILM = Object.freeze({ road: 0, cart: 10, need: 18, walls: 27, roof: 36, watch: 45, done: 54, flute: 63, end: 73 });
const F = STRAW_FILM;
/** What happens when. */
export const STRAW_STEPS = Object.freeze({ toCart: [1, 9], pat: 12, toHouse: [19, 25], build: [28, 43], toSpot: [55, 60] });
export const STRAW_SPOTS = Object.freeze({ road: { x: 6.8, z: 2.2 }, cart: { x: 4.6, z: -1.7 }, watch: { x: 1.9, z: -.3 } });

const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const span = (s, [a, b]) => Math.max(0, Math.min(1, (s - a) / (b - a)));
const turnTo = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;
const facing = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const walking = k => (k > 0 && k < 1 ? smooth(k / .15) * (1 - smooth((k - .85) / .15)) : 0);

export function createStrawFilm({ THREE, pip, house, cart, ducks, rabbits, straw, sound, layout: L, reducedMotion }) {
  const S = STRAW_STEPS, P = STRAW_SPOTS;
  const legs = [
    { when: S.toCart, path: createPathMover([[P.road.x, 0, P.road.z], [5.3, 0, .3], [P.cart.x, 0, P.cart.z]]), then: facing(P.cart, L.cart) },
    { when: S.toHouse, path: createPathMover([[P.cart.x, 0, P.cart.z], [3.2, 0, -.8], [P.watch.x, 0, P.watch.z]]), then: facing(P.watch, L.house) },
    { when: S.toSpot, path: createPathMover([[P.watch.x, 0, P.watch.z], [L.pip.x, 0, L.pip.z]]), then: L.pip.yaw },
  ];
  const at = new THREE.Vector3(), from = { x: L.cart.x - .6, z: L.cart.z + .4 };
  const push = [(L.house.x - from.x) * .35, (L.house.z - from.z) * .35];

  const shots = [
    { at: F.road, look: [5.6, 1.1, .8], angle: .7, distance: 6, height: 1.8 },
    { at: F.cart, look: [5, 1.1, -2.3], angle: .25, distance: 4.6, height: 1.4 },
    { at: F.need, look: [3, 1.2, -.8], angle: .1, distance: 4.8, height: 1.2 },
    { at: F.walls, look: [L.house.x + .8, 1.5, L.house.z + .8], angle: .35, distance: 8, height: 2.8, drift: .2 },
    { at: F.roof, look: [L.house.x + .7, 2.4, L.house.z + .4], angle: -.15, distance: 7.8, height: 3, drift: .2 },
    { at: F.watch, look: [3, .7, .6], angle: -.15, distance: 4.8, height: 1.7 },
    { at: F.done, look: [1.6, 1.3, .4], angle: .3, distance: 4.4, height: 1 },
    { at: F.flute, look: [L.pip.x, 1.2, L.pip.z], angle: -.25, distance: 3.6, height: .8 },
  ];

  // Where Pip is and which way he faces: along each walk, then turned to what he looks at.
  let start = legs[0].path.progress(0).yaw;
  function walkPip(t) {
    let spot = legs[0].path.progress(0).position, yaw = start, walk = 0;
    for (const leg of legs) {
      const u = span(t, leg.when);
      if (u <= 0) break;
      const way = leg.path.progress(smooth(u));
      spot = way.position;
      yaw = turnTo(turnTo(yaw, way.yaw, smooth(u / .2)), leg.then, smooth((u - .8) / .2));
      walk = walking(u);
    }
    Object.assign(pip.travel, { x: spot[0], z: spot[2], yaw, walk, weight: 1 });
  }

  function act(t, passed) {
    walkPip(t);
    pip.travel.wave = between(t, F.done + 7, F.flute + .3, .9);
    house.setBuilt(smooth(span(t, S.build)));
    for (let k = 0, when = S.build[0]; when < S.build[1] - .6; k++, when += .15) if (passed(when) && !(reducedMotion() && k % 4)) { // straw flies over
      const u = (k * .23) % 1;
      at.set(from.x + (L.house.x - from.x) * u, 1 + Math.sin(Math.PI * u) * 2.4, from.z + (L.house.z - from.z) * u);
      straw.emit(at, 2, .3, .3, push);
    }
    if (passed(S.pat) && !cart.busy) cart.onTap(); // a pat: straw bounces off
    if (passed(S.pat + 4) && !cart.busy) cart.onTap();
    if (passed(S.build[0])) sound('strawRebuild');
    for (const when of [F.watch + 1, F.watch + 5]) if (passed(when)) for (const animal of [ducks, rabbits]) if (!animal.busy) animal.onTap();
    for (const when of [F.flute + 1, F.flute + 5]) if (passed(when) && !pip.busy) pip.onTap(); // he plays his flute and dances
  }

  return createFilm({ drift: .22, duration: F.end, shots, captionTimes: [F.road, F.cart, F.need, F.walls, F.roof, F.watch, F.done, F.flute], act,
    start() { for (const thing of [pip, cart, ducks, rabbits]) thing.reset(); },
    reset() { pip.travel.weight = pip.travel.walk = pip.travel.wave = 0; house.setBuilt(1); } });
}
