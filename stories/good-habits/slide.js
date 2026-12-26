import { addGroup } from '../../core/geometry.js';
import { createPathMover } from '../../core/path-mover.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, arc, lerp, shapesOf } from './props.js';

// The big slide of the playground (scene 5) and the routes over it. In its own space the chute
// runs along +x from `start` and the steps come down from the platform towards the camera.
export const SLIDE = Object.freeze({ start: Object.freeze([-2.2, -3.8]), yaw: -.3215, length: 3.9, top: 2.45, foot: .38, deck: -1.35, steps: 5 });
const { cos, sin } = Math, C = cos(SLIDE.yaw), N = sin(SLIDE.yaw);
/** A point of the slide's own space in the world. */
export const slidePoint = (x, y, z) => [SLIDE.start[0] + x * C + z * N, y, SLIDE.start[1] - x * N + z * C];
const height = s => SLIDE.foot + (SLIDE.top - SLIDE.foot) * (1 - .35 * s - .65 * smooth(s));
/** Where one sits on the chute, s = 0 (top) .. 1 (its end). */
export const chuteAt = s => slidePoint(s * SLIDE.length, height(s), 0);
/** The way up: before the first step, half-way, and on the platform. */
export const CLIMB = Object.freeze([slidePoint(SLIDE.deck, 0, 4), slidePoint(SLIDE.deck, SLIDE.top / 2, 2.475), slidePoint(SLIDE.deck, SLIDE.top, 0)]);

export function createSlide(THREE, scene, kit) {
  const slide = addGroup(THREE, scene, 'Slide body', SLIDE.start[0], 0, SLIDE.start[1], SLIDE.yaw), { box, ball, pipe, cone } = shapesOf(THREE, kit)(slide), RED = 0xf2705a, GOLD = 0xffd24a, BLUE = 0x58b4d8, WOOD = 0xe0b070, X = SLIDE.deck, T = SLIDE.top, PARTS = 16;
  for (let i = 0; i < PARTS; i++) {
    const a = i / PARTS, b = (i + 1) / PARTS, x = (a + b) / 2 * SLIDE.length, y = (height(a) + height(b)) / 2, run = SLIDE.length / PARTS, rise = height(b) - height(a), long = Math.hypot(run, rise) + .03, tilt = Math.atan2(rise, run);
    box(GOLD, x, y - .06, 0, long, .1, 2.3).rotation.z = tilt; for (const s of [-1, 1]) box(RED, x, y + .1, s * 1.18, long, .36, .12).rotation.z = tilt;
  }
  for (const s of [-1, 1]) { ball(RED, SLIDE.length, SLIDE.foot + .1, s * 1.18, .12, .19, .09); for (const at of [.45, .9]) pipe(BLUE, at * SLIDE.length, height(at) / 2, s * 1.05, .08, .08, height(at), 8); }
  box(WOOD, X, T - .08, 0, 2.7, .16, 2.7);
  for (const s of [-1, 1]) for (const d of [-1, 1]) { pipe(BLUE, X + s * 1.3, 2.7, d * 1.3, .1, .1, 5.4, 10); ball(GOLD, X + s * 1.3, 5.4, d * 1.3, .15); } box(RED, X - 1.3, T + .5, 0, .08, .7, 2.5); box(RED, X, T + .5, -1.3, 2.5, .7, .08); for (let i = 0; i < 4; i++) ball(GOLD, X - .9 + i * .6, T + .5, -1.24, .16, .16, .04);
  cone(RED, X, 6.05, 0, 2.3, 1.4, 8); pipe(0xfff2d8, X, 5.36, 0, 2.28, 2.28, .12, 8);
  for (let i = 0; i < SLIDE.steps; i++) box(i % 2 ? GOLD : WOOD, X, (i + .5) * T / 6, 1.575 + (SLIDE.steps - 1 - i) * .45, 1.9, (i + 1) * T / 6 - i * T / 6 + .02, .46);
  for (const s of [-1, 1]) { const rail = pipe(BLUE, X + s * 1.02, T / 2 + .75, 2.45, .05, .05, 3.2, 8); rail.rotation.x = -Math.atan2(1.8, T * 5 / 6) + .1; box(WOOD, X + s * .98, T / 4, 2.2, .08, .2, 1.6).rotation.x = .7; }
  return slide;
}

/**
 * A route made of legs that follow each other in time; each starts where the one before ended:
 *   { at: [t0, t1], path: [[x, y, z], …], hops, high }   hopping along a path
 *   { at: [t0, t1], slide: [s0, s1], even }              on the chute; `even` without speeding up
 * `at(t)` gives { x, y, z, yaw, moving, sliding, hop, u } (hop: progress 0..1 of the hop, or 0; u: of the leg).
 */
export function createRoute(legs) {
  const parts = legs.map(leg => ({ ...leg, mover: leg.path && createPathMover(leg.path, { smoothing: .4 }) })), out = { x: 0, y: 0, z: 0, yaw: 0, moving: false, sliding: false, hop: 0, u: 0 };
  return { at(t) {
    let leg = parts[0]; for (const one of parts) if (t >= one.at[0]) leg = one;
    const u = Math.max(0, Math.min(1, (t - leg.at[0]) / (leg.at[1] - leg.at[0]))), moving = u > 0 && u < 1;
    if (leg.slide) { const [x, y, z] = chuteAt(lerp(...leg.slide, leg.even ? smooth(u) : u ** 1.5)); return Object.assign(out, { x, y, z, yaw: .85, moving, sliding: true, hop: 0, u }); }
    const { position: [x, y, z], yaw } = leg.mover.progress(u), hop = moving ? u * (leg.hops ?? 1) % 1 : 0;
    return Object.assign(out, { x, y: y + arc(hop, leg.high ?? .35), z, yaw, moving, sliding: false, hop, u });
  } };
}

/** The round pads that show where to wait; `show(count)` lets them grow one after another. */
export function createPads(THREE, scene, kit, places) {
  const pads = places.map(([x, z], i) => {
    const pad = addGroup(THREE, scene, `Pad ${i + 1}`, x, .02, z), { pipe, ball } = shapesOf(THREE, kit)(pad), r = i === places.length - 1 ? 1.25 : .72; pipe(0xffffff, 0, 0, 0, r, r, .03, 26); pipe([0x8ccf6a, 0xffd24a, 0xff8fb4, 0x7accd8][i], 0, .012, 0, r * .88, r * .88, .03, 26);
    for (let n = 0; n < 12; n++) { const a = n / 12 * TAU; ball(0xffffff, sin(a) * r * .74, .03, cos(a) * r * .74, .05, .012, .05); } return pad;
  });
  return { show(count) { pads.forEach((pad, i) => { const k = smooth(count - i); pad.visible = k > .02; pad.scale.setScalar(Math.max(.02, k)); }); } };
}
