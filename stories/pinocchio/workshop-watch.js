// The film of scene 1 (docs/WATCH.md): Geppetto carves a puppet, lifts him to his feet,
// straightens his bow and names him, wishes on the first star at the round window, and
// comes back; behind his back the puppet's head tilts toward him, just a little.
import { createFilm } from '../../core/story-watch.js';
import { hold, smooth } from '../../core/story-timeline.js';

/** When each part starts (seconds). */
export const WORKSHOP_FILM = Object.freeze({ home: 0, carve: 8, stand: 17, name: 26, star: 35, walk: 41.5, wish: 48.5, back: 58, hope: 65, end: 74 });
const F = WORKSHOP_FILM;
/** What happens when. His walks are [from, to]; `lift` is how long he raises the puppet. */
export const WORKSHOP_STEPS = Object.freeze({
  whistle: 2, shavings: 13.4, near: [17.4, 18.8], lift: [19.4, 22.4], bow: [27, 30.6], cuckoo: 31.6, look: [32, 34.6], star: 36.6,
  walk: [41.8, 45.6], wish: [47.6, 57.2], twinkle: 52.5, back: [58.4, 62.2], pat: [66, 72.5], glance: [69, 72.2], tilt: [69.6, 73.6],
});
/** Where he stands beside the puppet, at the end of the bench. */
export const PUPPET_SPOT = Object.freeze({ x: .9, z: -1.8 });

export function createWorkshopFilm({ pinocchio, geppetto, set, sound, sparkle, start, layout: L, spot: W, window: O }) {
  const S = WORKSHOP_STEPS, puppet = L.pinocchio, G = L.geppetto, N = PUPPET_SPOT;
  const toPuppet = Math.atan2(puppet.x - N.x, puppet.z - N.z), away = Math.atan2(W.x - N.x, W.z - N.z), home = Math.atan2(N.x - W.x, N.z - W.z);
  const shots = [
    { at: F.home, look: [0, 1.9, -1.2], angle: .15, distance: 9.4, height: 2.3, drift: .18 },
    { at: F.carve, look: [.95, 1.35, -1.7], angle: -.5, distance: 3.6, height: .7 },
    { at: F.stand, look: [.6, 1.65, -1.9], angle: -.1, distance: 4.6, height: .6 },
    { at: F.name, look: [.6, 1.85, -1.9], angle: -.32, distance: 3.7, height: .35 },
    { at: F.star, look: [O.x - 1, O.y + 1.4, O.z], angle: .4, distance: 8, height: 1.4 },
    { at: F.walk, look: [.75, 1.7, -2.3], angle: -.2, distance: 5, height: .8 },
    { at: F.wish, look: [.5, 1.85, -3], angle: -1, distance: 2.9, height: .5, drift: .12 },
    { at: F.back, look: [.75, 1.6, -2.2], angle: .12, distance: 5, height: .8 },
    { at: F.hope, look: [.55, 1.85, -1.95], angle: -.22, distance: 3.9, height: .4 },
  ];
  const mix = (a, b, k) => a + (b - a) * k;
  const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
  const during = (t, [a, b], edge = .8) => hold(t, [a, b - edge], edge);
  const step = (t, [a, b]) => smooth((t - a) / (b - a));

  function act(t, passed) {
    if (passed(S.whistle)) geppetto.onTap(); // whistling as he carves, then a puff at the shavings
    if (passed(S.shavings)) { set.bench.onTap(); set.shavings.onTap(); }
    if (passed(S.lift[0] + .3)) sound('creak');
    if (t < S.lift[1] + .5) pinocchio.setHeap(1 - step(t, S.lift));
    if (passed(S.lift[1])) { sound('heart'); sparkle(); }
    if (passed(S.bow[0] + .8)) sound('swirl');
    if (passed(S.cuckoo)) set.clock.onTap();
    if (passed(S.star)) { set.windowTarget.onTap(); sound('fairy'); }
    if (passed(S.twinkle)) { set.windowTarget.onTap(); sound('fairy'); }
    if (passed(S.tilt[0])) { sound('creak'); sparkle(); }
    // Beside the puppet, to the window, and back to the puppet; he turns before he sets off.
    const near = step(t, S.near), out = step(t, S.walk), back = step(t, S.back), { travel } = geppetto;
    travel.weight = smooth((t - S.near[0] + .6) / .6);
    travel.x = mix(mix(mix(G.x, N.x, near), W.x, out), N.x, back);
    travel.z = mix(mix(mix(G.z, N.z, near), W.z, out), N.z, back);
    const calm = [S.walk[0] - .9, S.walk[0] + .3], there = [S.walk[1] - .7, S.walk[1] + .7], round = [S.back[0] - 1.1, S.back[0] + .3], settle = [S.back[1] - .7, S.back[1] + .7];
    travel.yaw = turn(turn(turn(turn(turn(G.yaw, toPuppet, near), away, step(t, calm)), W.yaw, step(t, there)), home, step(t, round)), toPuppet, step(t, settle));
    travel.walk = during(t, S.near, .5) + during(t, S.walk, .5) + during(t, S.back, .5);
    // Both hands lift the puppet, one hand straightens his bow, later pats his shoulder.
    travel.grip = during(t, [S.lift[0] - .9, S.lift[1] + 1.2], .8);
    travel.lift = step(t, S.lift) * .88;
    travel.reach = Math.max(during(t, S.bow), during(t, S.pat, 1));
    travel.stroke = Math.max(during(t, S.bow), during(t, S.pat, 1));
    travel.lean = Math.max(during(t, [S.lift[0] - .4, S.lift[1]], 1) * .7, during(t, S.bow, 1) * .6, during(t, S.pat, 1) * .6);
    travel.look = during(t, S.look, .6) * -.8 + during(t, S.glance, .8) * -.9; // to the clock; later back to the star
    travel.wish = during(t, S.wish, 1);
    // His face: he names the puppet and says his wish aloud; he smiles, then hopes.
    travel.talk = Math.max(during(t, [27.6, 30.8], .2), during(t, [49.6, 54], .2));
    travel.joy = Math.max(during(t, [S.lift[1] - .6, 34]), during(t, [S.pat[0], F.end + 2]));
    travel.hope = during(t, [S.star, F.hope + .6], 1.2);
    pinocchio.travel.tilt = during(t, [S.tilt[0], F.end + 2], 1.2);
  }

  return createFilm({ drift: .2, duration: F.end, shots, captionTimes: [F.home, F.carve, F.stand, F.name, F.star, F.walk, F.wish, F.back, F.hope], act, start });
}
