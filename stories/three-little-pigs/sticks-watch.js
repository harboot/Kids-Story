// The film of scene 3 (docs/WATCH.md): Pod gathers sticks at the edge of the woods,
// builds his house with the round door, then dances and plays his fiddle.
import { between, createFilm } from '../../core/story-watch.js';
import { createPathMover } from '../../core/path-mover.js';

/** When each part starts (seconds). */
export const STICKS_FILM = Object.freeze({ woods: 0, pile: 10, idea: 18, walls: 27, roof: 36, watch: 45, done: 54, dance: 63, end: 75 });
const F = STICKS_FILM;
/** What happens when. */
export const STICKS_STEPS = Object.freeze({ toPile: [1, 9.5], drop: 11.5, toHouse: [19, 25], build: [28, 43], toSpot: [54.5, 58.5], dance: [63.5, 73] });
export const STICKS_SPOTS = Object.freeze({ woods: { x: 4.6, z: -4.6 }, pile: { x: 2.7, z: -.2 }, watch: { x: 1.7, z: -.4 } });

const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const span = (s, [a, b]) => Math.max(0, Math.min(1, (s - a) / (b - a)));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const turnTo = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;
const facing = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const walking = k => (k > 0 && k < 1 ? smooth(k / .15) * (1 - smooth((k - .85) / .15)) : 0);

export function createSticksFilm({ THREE, pod, house, pile, squirrels, rabbits, twigs, loop, sound, layout: L, reducedMotion }) {
  const S = STICKS_STEPS, P = STICKS_SPOTS;
  const legs = [
    { when: S.toPile, path: createPathMover([[P.woods.x, 0, P.woods.z], [3.8, 0, -2.4], [P.pile.x, 0, P.pile.z]]), then: facing(P.pile, L.pile) },
    { when: S.toHouse, path: createPathMover([[P.pile.x, 0, P.pile.z], [2.3, 0, .2], [P.watch.x, 0, P.watch.z]]), then: facing(P.watch, L.house) },
    { when: S.toSpot, path: createPathMover([[P.watch.x, 0, P.watch.z], [L.pod.x, 0, L.pod.z]]), then: L.pod.yaw },
  ];
  const at = new THREE.Vector3(), from = { x: L.pile.x - .4, z: L.pile.z - .2 };
  const push = [(L.house.x - from.x) * .35, (L.house.z - from.z) * .35];

  const shots = [
    { at: F.woods, look: [3.6, 1.2, -2.2], angle: .35, distance: 6, height: 1.8 },
    { at: F.pile, look: [3.1, 1, -.5], angle: -.25, distance: 4.4, height: 1.4 },
    { at: F.idea, look: [2, 1.2, 0], angle: .15, distance: 4.6, height: 1.2 },
    { at: F.walls, look: [L.house.x + .9, 1.4, L.house.z + .8], angle: .3, distance: 7.8, height: 2.8, drift: .2 },
    { at: F.roof, look: [L.house.x + .6, 2.1, L.house.z + .4], angle: -.2, distance: 7.6, height: 2.8, drift: .2 },
    { at: F.watch, look: [2.4, .8, 1.6], angle: -.1, distance: 5.8, height: 2 },
    { at: F.done, look: [1.5, 1.4, .6], angle: .2, distance: 4.4, height: 1.1 },
    { at: F.dance, look: [0, 1.2, 1.2], angle: .1, distance: 6.2, height: 2.2, drift: .18 },
  ];

  const start = legs[0].path.progress(0).yaw;
  function act(t, passed) {
    let spot = legs[0].path.progress(0).position, yaw = start, walk = 0, fiddle = 0;
    for (const leg of legs) {
      const u = span(t, leg.when);
      if (u <= 0) break;
      const way = leg.path.progress(smooth(u));
      spot = way.position;
      // Both turns are measured from the path's ends, so they never flip direction half way.
      const first = leg.path.progress(0).yaw, last = leg.path.progress(1).yaw;
      yaw += (wrap(first - yaw) + wrap(way.yaw - first)) * smooth(u / .25);
      yaw += wrap(leg.then - last) * smooth((u - .8) / .2);
      walk = walking(u);
    }
    const u = span(t, S.dance);
    if (u > 0) { // once round the clearing, fiddling
      const way = loop.progress(smooth(u));
      spot = way.position;
      yaw = turnTo(turnTo(L.pod.yaw, way.yaw, smooth(u / .2)), L.pod.yaw, smooth((u - .8) / .2));
      walk = walking(u);
      fiddle = between(t, S.dance[0], S.dance[1], .8);
    }
    Object.assign(pod.travel, { x: spot[0], z: spot[2], yaw, walk, fiddle, weight: 1 });
    pod.travel.wave = between(t, F.done + 5, F.dance + .2, .9);
    house.setBuilt(smooth(span(t, S.build)));
    for (let k = 0, when = S.build[0]; when < S.build[1] - .6; k++, when += .17) if (passed(when) && !(reducedMotion() && k % 4)) { // sticks fly over
      const q = (k * .23) % 1;
      twigs.emit(at.set(from.x + (L.house.x - from.x) * q, .8 + Math.sin(Math.PI * q) * 2.2, from.z + (L.house.z - from.z) * q), 2, .3, .3, push);
    }
    if (passed(S.drop) && !pile.busy) pile.onTap(); // the sticks hop as he adds his armful
    if (passed(S.build[0])) sound('sticksRebuild');
    for (const when of [F.watch + 1, F.watch + 5, S.dance[0] + 2]) if (passed(when)) for (const animal of [squirrels, rabbits]) if (!animal.busy) animal.onTap();
    for (const when of [S.dance[0], S.dance[0] + 4]) if (passed(when)) sound('fiddle');
  }

  return createFilm({ drift: .22, duration: F.end, shots, captionTimes: [F.woods, F.pile, F.idea, F.walls, F.roof, F.watch, F.done, F.dance], act,
    start() { for (const thing of [pod, pile, squirrels, rabbits]) thing.reset(); },
    reset() { Object.assign(pod.travel, { weight: 0, walk: 0, wave: 0, fiddle: 0 }); house.setBuilt(1); } });
}
