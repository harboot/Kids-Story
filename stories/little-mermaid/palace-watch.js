// The film of scene 6 (core/story-watch.js): her sisters bring her in from the sea, she
// cannot stop thinking of the prince, Pearl points to his palace, its lights come on,
// he steps out on the balcony, and she watches. Still cameras; no hurry.
import { between, createFilm } from '../../core/story-watch.js';
import { createPathMover } from '../../core/path-mover.js';

/** When each part starts (seconds). */
export const PALACE_FILM = Object.freeze({ swim: 0, think: 14, point: 28, palace: 40, balcony: 50, watch: 64, face: 76, end: 86 });
const F = PALACE_FILM;
export const PALACE_STEPS = Object.freeze({ swim: [1, 12], from: 9.5, point: [30, 38] });

const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const span = (s, [a, b]) => Math.max(0, Math.min(1, (s - a) / (b - a)));
const turnTo = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;

export function createPalaceFilm({ mermaids, palace, coast, sound, layout: L, prince: PRINCE }) {
  const P = PALACE_STEPS, [hero] = mermaids;
  const homes = [L.hero, ...L.sisters];
  const paths = homes.map((home, i) => createPathMover([[P.from + i * .4, 0, home.z + [0, -1, 1][i] * .6], [home.x + 1.6, 0, home.z + [0, -.4, .4][i]], [home.x, 0, home.z]]));
  const H = L.hero;

  const shots = [
    { at: F.swim, look: [5.6, 1, 1.3], angle: -1.2, distance: 6.4, height: 2, push: .1 },
    { at: F.think, look: [H.x, 1.5, H.z], angle: -1.2, distance: 2.8, height: .8, push: .1 },
    { at: F.point, look: [4.6, 1.3, 2], angle: -.25, distance: 5.4, height: 1.4, push: .08 },
    { at: F.palace, look: [-17, 6, L.palace.z], angle: 1.45, distance: 10, height: -.5, push: .1 },
    { at: F.balcony, look: [...PRINCE], angle: 1.5, distance: 7, height: .2, push: .1, drift: .1 },
    { at: F.watch, look: [1.4, 1.9, .8], angle: 1.8, distance: 6, height: .8, push: .08 },
    { at: F.face, look: [H.x, 1.5, H.z], angle: -1.9, distance: 2.8, height: .6, push: .08 },
  ];

  function act(t, passed) {
    mermaids.forEach((mermaid, i) => {
      // Swimming in together from the open sea, each to her own place.
      const u = span(t, P.swim), at = paths[i].progress(smooth(u)), home = homes[i], m = mermaid.travel;
      m.position.set(at.position[0], home.y + coast.seaHeight(at.position[0], at.position[2]) * .8, at.position[2]);
      m.yaw = turnTo(at.yaw, home.yaw, smooth((u - .8) / .2));
      m.weight = 1 - smooth((u - .85) / .15);
      m.swim = u < 1 ? smooth(u / .1) * (1 - smooth((u - .85) / .15)) * .8 : 0;
      m.point = m.tilt = m.nod = m.think = 0;
      if (i === 2 && u >= 1) { // Pearl turns and points out the palace
        const p = between(t, P.point[0], P.point[1], 1.5);
        m.position.set(home.x, home.y + coast.seaHeight(home.x, home.z) * .8, home.z);
        m.yaw = turnTo(home.yaw, -Math.PI / 2, p); m.point = p; m.weight = p; // eased, so she never jerks
      }
    });
    const h = hero.travel;
    const think = between(t, F.think + 2, F.point, 1.4), wonder = between(t, F.face + 1, F.end - .5, 1.4);
    if (think || wonder) { h.weight = Math.max(think, wonder); h.position.set(H.x, H.y + coast.seaHeight(H.x, H.z) * .8, H.z); h.yaw = H.yaw; }
    h.think = think; h.tilt = .7 * wonder;
    if (passed(P.swim[0])) sound('swimOn');
    if (passed(F.think + 8)) hero.onTap(); // she sighs, thinking of him
    if (passed(P.point[0])) sound('sister');
    // The windows light up and the prince comes out; each tap keeps him there about 6 script seconds.
    if (passed(F.palace + 2) || passed(F.balcony + .5) || passed(F.balcony + 7)) palace.palace.onTap();
    if (passed(F.watch + 6)) hero.onTap();
  }

  return createFilm({ tempo: 1.25, drift: .26, duration: F.end, shots, captionTimes: [F.swim, F.think, F.point, F.palace, F.balcony, F.watch, F.face], act,
    reset() { for (const { travel } of mermaids) travel.weight = travel.swim = travel.point = travel.think = travel.tilt = 0; } });
}
