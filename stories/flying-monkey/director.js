import { createPathMover } from '../../core/path-mover.js';
import { hold, smooth } from '../../core/story-timeline.js';

// What one figure does over time, written down once and played for any second: the same part serves a
// film and a story tap. Times are seconds; places are [x, y, z]; channels are those of the figure.
//
//   part(miko).walk(1, 4, [2, 0, 1]).climb(4, 7, [2, 3, 1], Math.PI).leap(8, 9.1, [5, 3, 1], .8)
//     .fly(12, 18, [[6, 5, 0], [0, 6, -3], [1, 2, 2]]).face(18, 0).on('wave', 19, 22).put(30, [0, 0, 2], 0)
//
// `put` moves a figure at once: only at a cut of the film, in the dark.
const mix = (a, b, u) => a + (b - a) * u;
/** A rounded path through points, as many short lines. */
export function curve(points, steps = 14) {
  const out = [points[0]], at = i => points[Math.max(0, Math.min(points.length - 1, i))];
  for (let i = 0; i < points.length - 1; i++) for (let k = 1; k <= steps; k++) {
    const t = k / steps, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    out.push(b.map((v, n) => .5 * (2 * v + (c[n] - a[n]) * t + (2 * a[n] - 5 * v + 4 * c[n] - d[n]) * t * t + (3 * v - a[n] - 3 * c[n] + d[n]) * t ** 3)));
  }
  return out;
}

export function part(figure) {
  const { home } = figure, moves = [], faces = [], cues = [];
  let at = [home.x, home.y, home.z];
  const add = (a, b, to, how) => { moves.push({ a, b, from: at, to, ...how }); at = to; return api; };
  const headed = (from, to, yaw) => yaw ?? (Math.hypot(to[0] - from[0], to[2] - from[2]) > .02 ? Math.atan2(to[0] - from[0], to[2] - from[2]) : undefined);
  const api = {
    get at() { return at; },
    go: (a, b, to, { gait, yaw, arc = 0, edge = .25 } = {}) => add(a, b, to, { gait, yaw: headed(at, to, yaw), arc, edge }),
    walk: (a, b, to, yaw) => api.go(a, b, to, { gait: 'walk', yaw }),
    climb: (a, b, to, yaw) => api.go(a, b, to, { gait: 'climb', yaw }),
    leap: (a, b, to, arc = .8, yaw) => api.go(a, b, to, { gait: 'leap', arc, yaw }),
    drop: (a, b, to, yaw) => api.go(a, b, to, { yaw }),
    /** A flight through `points` (the last is where it ends); gait 'fly', or 'hover' upright. */
    fly(a, b, points, { gait = 'fly', yaw, roll = .3 } = {}) { const path = createPathMover(curve([at, ...points]), { smoothing: .7 }); moves.push({ a, b, from: at, to: points.at(-1), path, gait, yaw, roll, edge: .35 }); at = points.at(-1); return api; },
    put(t, to, yaw) { moves.push({ a: t, b: t, from: to, to, yaw, arc: 0, edge: 1 }); at = to; return api; },
    face(t, yaw) { faces.push({ a: t, yaw }); return api; },
    /** A channel (or several, in a list) up from `a` to `b`, `level` high; `edge` seconds to come and go. */
    on(keys, a, b = Infinity, level = 1, edge = .5) { for (const key of [keys].flat()) cues.push({ key, a, b, level, edge }); return api; },
    play(t) {
      figure.idle();
      const { state } = figure;
      let now = null;
      for (const move of moves) if (move.a <= t) now = move;
      let turned = -Infinity;
      if (now) {
        const u = now.b > now.a ? Math.min(1, (t - now.a) / (now.b - now.a)) : 1, k = smooth(u);
        if (now.path) {
          const { position, yaw } = now.path.progress(k), ahead = now.path.progress(Math.min(1, k + .03)).yaw;
          [state.x, state.y, state.z] = position; state.yaw = now.yaw ?? yaw;
          if (now.gait === 'fly' && u < 1) state.roll = -Math.max(-1, Math.min(1, Math.atan2(Math.sin(ahead - yaw), Math.cos(ahead - yaw)) * 3)) * now.roll;
        } else { state.x = mix(now.from[0], now.to[0], k); state.y = mix(now.from[1], now.to[1], k) + now.arc * Math.sin(Math.PI * u) ** 2; state.z = mix(now.from[2], now.to[2], k); }
        for (const move of moves) { if (move.a > t) break; if (move.yaw !== undefined) state.yaw = move.yaw, turned = move.a; else if (move.path) state.yaw = move === now ? state.yaw : move.path.progress(1).yaw, turned = move.a; }
        if (now.gait && u < 1) state[now.gait] = Math.max(state[now.gait] ?? 0, hold(t, [now.a, now.b - now.edge], now.edge));
      }
      for (const { a, yaw } of faces) if (a <= t && a >= turned) { state.yaw = yaw; turned = a; }
      for (const { key, a, b, level, edge } of cues) if (t > a) state[key] = Math.max(state[key] ?? 0, level * smooth((t - a) / edge) * (b === Infinity ? 1 : 1 - smooth((t - b + edge) / edge)));
    },
  };
  return api;
}
