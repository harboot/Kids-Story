// The film of scene 5 (core/story-watch.js): at dawn she brings the prince onto the
// sand and hides behind the rock; the kind girl runs to him, kneels and he wakes;
// the Little Mermaid watches, unseen. Still cameras, close; no hurry.
import { between, createFilm } from '../../core/story-watch.js';
import { createPathMover } from '../../core/path-mover.js';

/** When each part starts (seconds). */
export const BEACH_FILM = Object.freeze({ shore: 0, hide: 17, run: 29, kneel: 43, wake: 53, face: 62, watch: 72, end: 84 });
const F = BEACH_FILM;
/** What happens when: she pushes him ashore, hides, and the girl runs down to him. */
export const BEACH_STEPS = Object.freeze({
  push: [2, 13], pushFrom: 4.8, bell: 15, hide: [18, 26], run: [30, 42], runFrom: [-7.5, 4.6],
});

const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const span = (s, [a, b]) => Math.max(0, Math.min(1, (s - a) / (b - a)));
const turnTo = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;

export function createBeachFilm({ hero, prince, girl, chapel, beach, sound, layout: L, peek: PEEK }) {
  const B = BEACH_STEPS;
  const middle = [(L.prince.x + L.girl.x) / 2, .8, (L.prince.z + L.girl.z) / 2];
  const hidePath = createPathMover([[3.8, 0, L.prince.z], [5.1, 0, -.3], [6.7, 0, 1.1], [L.hero.x, 0, L.hero.z]]);
  const [runX, runZ] = B.runFrom, runYaw = Math.atan2(L.girl.x - runX, L.girl.z - runZ);
  const toPrince = Math.atan2(L.prince.x - PEEK.x, L.prince.z - PEEK.z);

  const shots = [
    { at: F.shore, look: [3.2, .7, .6], angle: 2.75, distance: 6, height: 2.3, push: .1 },
    { at: F.hide, look: [4.8, .8, 1.2], angle: .75, distance: 6.2, height: 2.4, push: .06 },
    { at: F.run, look: [-2.6, 1, 2.4], angle: .55, distance: 6.6, height: 1.8, push: .1 },
    { at: F.kneel, look: middle, angle: .35, distance: 4.2, height: 1.8, push: .1 },
    { at: F.wake, look: [middle[0], .7, middle[2]], angle: 1.15, distance: 3.8, height: 1.9, push: .1 },
    { at: F.face, look: [PEEK.x, 1.45, PEEK.z], angle: -1.75, distance: 2.4, height: .7, push: .08 },
    { at: F.watch, look: [3.6, .9, 1.1], angle: 1.35, distance: 5, height: 1.8, push: .06 },
  ];

  const setHero = (x, y, z, yaw) => { hero.travel.position.set(x, y + beach.seaHeight(x, z) * .8, z); hero.travel.yaw = yaw; };
  function act(t, passed) {
    const h = hero.travel;
    h.hold = h.swim = h.nod = h.tilt = 0;
    const push = smooth(span(t, B.push)), px = B.pushFrom + (L.prince.x - B.pushFrom) * push;
    prince.travel.weight = push < 1 ? 1 : 0; prince.travel.x = px;
    if (t < B.hide[0]) { // behind him, pushing him through the shallows
      setHero(Math.max(px + 1.3, 3.8), .3, L.prince.z, -Math.PI / 2);
      h.weight = 1; h.swim = .6 * Math.sin(Math.PI * span(t, B.push)); h.hold = 1 - smooth((t - B.push[1]) / 1);
    } else if (t < F.face) { // round the rock to hide
      const u = span(t, B.hide), at = hidePath.progress(smooth(u));
      // She turns round gently at both ends of the swim.
      const yaw = turnTo(-Math.PI / 2, at.yaw, smooth(u / .3));
      setHero(at.position[0], .3 + .3 * u, at.position[2], turnTo(yaw, L.hero.yaw, smooth((u - .8) / .2)));
      h.weight = 1 - smooth((u - .75) / .25); h.swim = .7 * between(t, B.hide[0], B.hide[1], 1.5);
    } else { // up beside the rock, looking at him
      const up = smooth((t - F.face) / 2.5);
      setHero(L.hero.x + (PEEK.x - L.hero.x) * up, L.hero.y + (PEEK.y - L.hero.y) * up, L.hero.z + (PEEK.z - L.hero.z) * up,
        L.hero.yaw + (toPrince - L.hero.yaw) * up);
      h.weight = 1;
      h.tilt = .7 * between(t, F.face + 4, F.watch, 1.4);
      h.nod = .5 * between(t, F.watch + 3, F.end - 1, 1.6);
    }
    const run = span(t, B.run), e = smooth(run);
    girl.travel.weight = 1 - smooth((t - B.run[1]) / .6);
    girl.travel.x = runX + (L.girl.x - runX) * e; girl.travel.z = runZ + (L.girl.z - runZ) * e;
    girl.travel.yaw = runYaw;
    girl.travel.walk = run > 0 && run < 1 ? smooth(run / .1) * (1 - smooth((run - .9) / .1)) : 0;
    if (passed(B.push[0])) sound('swimOn');
    if (passed(B.bell) || passed(B.run[0] - .5)) chapel.onTap();
    for (const when of [F.kneel + 2, F.kneel + 6]) if (passed(when) && !girl.busy) girl.onTap(); // she kneels beside him
    for (const when of [F.wake + 1, F.wake + 5]) if (passed(when) && !prince.busy) prince.onTap(); // he opens his eyes
    if (passed(F.face + 3)) { hero.onTap(); sound('peek'); }
  }

  return createFilm({ tempo: 1.25, drift: .26, duration: F.end, shots, captionTimes: [F.shore, F.hide, F.run, F.kneel, F.wake, F.face, F.watch], act,
    reset() { prince.travel.weight = girl.travel.weight = girl.travel.walk = 0; hero.travel.weight = hero.travel.swim = hero.travel.hold = 0; } });
}
