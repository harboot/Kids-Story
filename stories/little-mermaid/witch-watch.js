// The film of scene 7 (core/story-watch.js): she swims in through the whirlpool, stops,
// unsure, and goes on; the old sea witch turns from her cauldron and speaks; the Little
// Mermaid agrees and sings, and her voice flies into the bottle. The camera glides slowly round
// each moment; the story keeps moving (user, 2026-12-28: about 70 s).
import { between, createFilm } from '../../core/story-watch.js';
import { createPathMover } from '../../core/path-mover.js';

/** When each part starts (seconds). */
export const WITCH_FILM = Object.freeze({ gate: 0, halfway: 8, witch: 16, staff: 25, offer: 33, yes: 44, sing: 50, bottle: 57, face: 62, end: 70 });
const F = WITCH_FILM;
export const WITCH_STEPS = Object.freeze({ swim: [.5, 6.5], pause: [8, 11], swimOn: [11, 15], turn: [18, 21] });

const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const span = (s, [a, b]) => Math.max(0, Math.min(1, (s - a) / (b - a)));
const turnTo = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;

export function createWitchFilm({ hero, witch, cauldron, sound, layout: L, gate: GATE }) {
  const W = WITCH_STEPS, H = L.hero;
  const swimIn = createPathMover([[GATE.x, 2.2, GATE.z + .4], [.5, 2.6, -3.5], [H.x, H.y, H.z]]);
  const half = Math.hypot(.5 - GATE.x, -3.5 - GATE.z - .4) / swimIn.length; // where she stops, unsure
  const toCauldron = Math.atan2(L.cauldron.x - L.witch.x, L.cauldron.z - L.witch.z);

  const shots = [
    { at: F.gate, look: [-.8, 2.6, -4.6], angle: .45, distance: 6.4, height: 1, push: .14, drift: .3 },
    { at: F.halfway, look: [1.2, 2.8, -1.8], angle: -.15, distance: 6, height: .6, push: .14, drift: -.25 },
    { at: F.witch, look: [L.witch.x, 2.5, L.witch.z], angle: .8, distance: 3.6, height: .6, push: .14, drift: .3 },
    { at: F.staff, look: [-1.4, 2.2, -.9], angle: .35, distance: 5, height: .9, push: .14, drift: -.3 },
    { at: F.offer, look: [-.05, 2.6, .1], angle: 0, distance: 7.4, height: .9, push: .14, drift: .25 },
    { at: F.yes, look: [H.x, 2.9, H.z], angle: H.yaw + .6, distance: 2.8, height: .3, push: .14, drift: -.3 },
    { at: F.sing, look: [(H.x + L.potion.x) / 2, 2.4, (H.z + L.potion.z) / 2], angle: .1, distance: 4.6, height: .8, push: .14, drift: .25 },
    { at: F.bottle, look: [L.potion.x, 1.5, L.potion.z], angle: .25, distance: 2.8, height: .9, push: .14, drift: -.3 },
    { at: F.face, look: [H.x, 2.9, H.z], angle: H.yaw + .4, distance: 2.6, height: .2, push: .14, drift: .3 },
  ];

  function act(t, passed) {
    // In through the whirlpool; halfway she looks round, then goes on.
    const first = span(t, W.swim), second = span(t, W.swimOn), at = swimIn.progress(half * smooth(first) + (1 - half) * smooth(second));
    const h = hero.travel;
    h.position.set(...at.position);
    h.yaw = second >= 1 ? H.yaw : at.yaw + Math.sin((t - W.pause[0]) * 1.2) * .7 * between(t, W.pause[0], W.pause[1], 1);
    h.weight = 1 - smooth((second - .8) / .2);
    h.swim = .7 * (between(t, W.swim[0], W.swim[1], 1.5) + between(t, W.swimOn[0], W.swimOn[1], 1.2));
    const think = between(t, F.offer + 4, F.yes, 1.2), nod = between(t, F.yes + 1, F.yes + 5, 1), tilt = between(t, F.face + 2, F.end - 1, 1.4);
    h.think = think; h.nod = .8 * nod; h.tilt = .6 * tilt;
    if (think || nod || tilt) { h.weight = Math.max(think, nod, tilt); h.position.set(H.x, H.y, H.z); h.yaw = H.yaw; }
    // The witch, busy at her cauldron, turns to face her visitor.
    const w = witch.travel;
    w.position.set(L.witch.x, L.witch.y, L.witch.z);
    w.yaw = turnTo(toCauldron, L.witch.yaw, smooth(span(t, W.turn)));
    w.weight = 1 - smooth(span(t, W.turn));
    if (passed(W.swim[0])) sound('whirlpool');
    if (passed(F.staff + 2)) { witch.onTap(); cauldron.onTap(); } // the staff rises, the cauldron bubbles in colours
    if (passed(F.offer + 2)) witch.onTap();
    if (passed(F.sing + 2) || passed(F.bottle + 1)) hero.onTap(); // she sings, her voice flies into the bottle
  }

  return createFilm({ duration: F.end, shots, captionTimes: [F.gate, F.halfway, F.witch, F.staff, F.offer, F.yes, F.sing, F.bottle, F.face], act,
    reset() { for (const { travel } of [hero, witch]) travel.weight = travel.swim = travel.think = travel.nod = travel.tilt = 0; } });
}
