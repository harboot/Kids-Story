// The film of scene 7 (docs/WATCH.md): Pip and Pod run up the hill, stopping for
// breath, Wolfie behind them; Penny calls them in and SLAM. chase-scene.js moves
// everyone from the timetables here.
import { createFilm } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const CHASE_FILM = Object.freeze({ run: 0, wolf: 10, penny: 19, faster: 28, inside: 37, slam: 45.5, sore: 54, giggle: 63, end: 73 });
const F = CHASE_FILM;
/** What happens when. */
export const CHASE_STEPS = Object.freeze({
  open: 19, out: [19.5, 23.5], wave: [23.5, 36], in: [36, 40], shut: 46.3, slam: 46.55,
  startle: [47.2, 51.5], rub: [53, 60], back: [61, 67], giggle: 64,
});
/** How far up their paths the runners are: [seconds, 0..1] points, still in between equal ones. */
export const CHASE_TRACKS = Object.freeze({
  pip: [[0, .1], [9, .38], [12, .38], [19, .6], [27, .6], [34, .74], [38, .74], [44, 1]],
  pod: [[1, .06], [10, .32], [13, .32], [21, .54], [28, .54], [35, .68], [39.5, .68], [45.5, 1]],
  wolf: [[10, 0], [18, .28], [23, .28], [31, .46], [36, .46], [46.8, 1]],
});

const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
/** Where a track is at `t`, and how much of a walk that is (eased in and out). */
export function trackAt(points, t) {
  let u = points[0][1], walk = 0;
  for (let i = 1; i < points.length; i++) {
    const [a, from] = points[i - 1], [b, to] = points[i];
    if (t <= a) break;
    const k = Math.min(1, (t - a) / (b - a));
    u = from + (to - from) * smooth(k);
    if (to !== from && k < 1) walk = smooth(k / .2) * (1 - smooth((k - .8) / .2));
  }
  return { u, walk };
}

export function createChaseFilm({ house, sound, at, start, layout: L, door: FRONT, path }) {
  const S = CHASE_STEPS;
  const shots = [
    { at: F.run, look: [path(6.5), 1, 6.5], angle: .7, distance: 7, height: 2.8 },
    { at: F.wolf, look: [path(5.5), 1.2, 5.8], angle: -.8, distance: 6.6, height: 2.2 },
    { at: F.penny, look: [L.door.x, 1.4, FRONT + .4], angle: .5, distance: 5.4, height: 1.4 },
    { at: F.faster, look: [path(2.5), 1.2, 2.6], angle: -.55, distance: 7.2, height: 2.6 },
    { at: F.inside, look: [L.door.x, 1.3, FRONT + .5], angle: .3, distance: 5.4, height: 1.5 },
    { at: F.slam, look: [L.door.x, 1.6, L.door.z], angle: -.8, distance: 4.2, height: .9 },
    { at: F.sore, look: [L.door.x, 1.5, L.door.z + .1], angle: .5, distance: 4, height: .8 },
    { at: F.giggle, look: [.3, 1.6, -1], angle: -.15, distance: 7.6, height: 2.4 },
  ];

  function act(t, passed) {
    at(t);
    if (passed(S.open)) sound('doorCreak');
    for (const [when, name] of [[1, 'pigRun'], [S.out[1], 'pigCall'], [F.faster + 1, 'pigScared'], [F.faster + 7, 'pigRun'], [S.giggle, 'giggle']]) if (passed(when)) sound(name);
    if (passed(S.slam)) { sound('slam'); house.withstand(); }
  }

  return createFilm({ drift: .2, duration: F.end, shots, captionTimes: [F.run, F.wolf, F.penny, F.faster, F.inside, F.slam, F.sore, F.giggle], act, start, reset: () => at(0) });
}
