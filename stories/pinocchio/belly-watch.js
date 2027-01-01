// The film of scene 8 (docs/WATCH.md): inside Big Blue, Pinocchio finds Geppetto, they hug,
// a feather tickles the whale, and its great sneeze blows them all out to sea in the boat.
// The film places everyone itself (`stage` in belly-scene.js); nothing here runs in play.
import { createFilm } from '../../core/story-watch.js';
import { hold, smooth } from '../../core/story-timeline.js';

/** When each part starts (seconds). */
export const BELLY_FILM = Object.freeze({ inside: 0, walk: 7.5, myBoy: 17, hug: 24, safe: 32.5, feather: 41, tickle: 48.5, sneeze: 56, out: 64.5, end: 74 });
const F = BELLY_FILM;
/** What happens when; [from, to] for what takes a while. */
export const BELLY_FILM_STEPS = Object.freeze({
  walk: [7.6, 15.8], rise: [18.4, 19.6], run: [22.4, 23.5], kneel: [22.5, 23.9], hug: [23.9, 32], stand: [37.6, 39.2], back: [39.4, 40.8], show: [41.6, 46.4],
  toWall: [46.6, 49.4], tickle: [49.6, 53.2], fromWall: [53.4, 55.6], sneeze: 57.2, gust: 65.9, sail: [65.9, 68], away: [67.6, F.end],
});
const S = BELLY_FILM_STEPS;
/** Where he tickles: at a rib on the back wall. */
export const TICKLE_SPOT = Object.freeze({ x: .85, z: -3.75 });
const HUG_GAP = .47;

export function createBellyFilm({ hero, papa, chirp, candle, fish, belly, sound, walkIn, spots, stage, sneeze, gust, splash, start }) {
  const { home: P, seat: G, stand } = spots;
  const shots = [
    { at: F.inside, look: [G.x + .35, 1.15, G.z], angle: .35, distance: 3.9, height: .9 },
    { at: F.walk, look: [-2.3, 1.2, -.1], angle: -.25, distance: 4.4, height: .7 },
    { at: F.myBoy, look: [-.3, 1.25, -1.1], angle: .25, distance: 3.5, height: .5 },
    { at: F.hug, look: [-.65, .95, -1.25], angle: -.1, distance: 2.6, height: .35, drift: .26 },
    { at: F.safe, look: [-.45, 1.05, -1.25], angle: .35, distance: 2.9, height: .4 },
    { at: F.feather, look: [P.x - .1, 1.2, P.z], angle: .3, distance: 2.8, height: .35 },
    { at: F.tickle, look: [TICKLE_SPOT.x + .1, 1.5, TICKLE_SPOT.z], angle: .05, distance: 3.6, height: .5 },
    { at: F.sneeze, look: [-.3, 1.35, -1.2], angle: -.25, distance: 4.6, height: .9 },
    { at: F.out, look: [-7.2, 1.1, -.4], angle: .85, distance: 4.4, height: 1 },
  ];
  const mix = (a, b, k) => a + (b - a) * k, step = (t, [a, b]) => smooth((t - a) / (b - a));
  const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
  const during = (t, [a, b], edge = .6) => hold(t, [a, b - edge], edge);
  const faces = (from, to) => Math.atan2(to.x - from.x, to.z - from.z), midway = (t, span) => Math.sin(Math.PI * Math.max(0, Math.min(1, (t - span[0]) / (span[1] - span[0]))));
  const toBoy = faces(stand, P), close = { x: stand.x + Math.sin(toBoy) * HUG_GAP, z: stand.z + Math.cos(toBoy) * HUG_GAP }, toPapa = faces(P, stand);
  const mid = { x: .75, z: -2 }, toWall = faces(mid, TICKLE_SPOT); // past the table, to the rib

  function act(t, passed) {
    if (passed(F.inside + 4.4)) candle.onTap(); // a little heart in the flame: he thinks of his boy
    if (passed(F.walk + 3)) fish.onTap();
    if (passed(S.hug[0])) sound('heart');
    if (passed(F.myBoy + .8) || passed(F.feather + .6)) sound('yes');
    if (passed(S.tickle[0]) || passed(S.tickle[0] + 1.9)) { sound('tickle'); belly.shake(.4); }
    if (passed(S.tickle[0] + 1)) belly.onTap(); // "mmm"
    if (passed(S.sneeze)) sneeze();
    if (passed(S.gust)) gust();
    if (passed(S.gust + 1.25)) splash();

    const out = t >= F.out;
    stage({
      clock: t, feather: t > F.feather, tickle: Math.max(.5 * during(t, S.show, .6), during(t, [S.tickle[0] - .4, S.tickle[1]], .5)), reach: during(t, S.tickle, .4), mist: during(t, [F.hug + 1.5, F.safe + 3], .8),
      ride: out ? Math.max(0, Math.min(1, (t - S.sail[0]) / (S.sail[1] - S.sail[0]))) : -1, float: step(t, S.away), cheer: during(t, [S.gust + .5, F.end + 2], .5) * (.8 + .2 * Math.sin(t * 5)),
    });

    // Pinocchio comes in from the dark, looks about, and finds his papa.
    const boy = hero.travel, u = Math.max(0, Math.min(1, (t - S.walk[0]) / (S.walk[1] - S.walk[0]))), way = walkIn.progress(u + .16 * Math.sin(Math.PI * u) * u * (1 - u));
    hero.root.visible = t > S.walk[0] - .1;
    const run = step(t, S.run), back = step(t, S.back), go = Math.max(0, Math.min(1, (t - S.toWall[0]) / (S.toWall[1] - S.toWall[0]))), ret = Math.max(0, Math.min(1, (t - S.fromWall[0]) / (S.fromWall[1] - S.fromWall[0])));
    const along = smooth(go) * (1 - smooth(ret)), a = (1 - along) ** 2, b = 2 * along * (1 - along), c = along ** 2; // a bend past the table
    let x = way.position[0], z = way.position[2], yaw = turn(way.yaw, P.yaw, step(t, [15, 16.2]));
    x = mix(x, close.x, run * (1 - back)); z = mix(z, close.z, run * (1 - back));
    yaw = turn(yaw, toPapa, step(t, [21.9, 22.6])); yaw = turn(yaw, .25, step(t, [39.8, 41.2])); // (back a step, and round to us)
    x = a * x + b * mid.x + c * TICKLE_SPOT.x; z = a * z + b * mid.z + c * TICKLE_SPOT.z;
    yaw = turn(yaw, toWall, step(t, [46.3, 47.2])); yaw = turn(yaw, -.35, step(t, [53.2, 54.3]));
    Object.assign(boy, {
      weight: out ? 0 : 1, x, z, yaw, walk: Math.max(during(t, [S.walk[0] - .3, S.walk[1] + .2], .35), midway(t, S.run), .8 * midway(t, S.back), during(t, S.toWall, .4), during(t, S.fromWall, .4)),
      look: .7 * during(t, [S.walk[0] + .6, 13.4], .8) * Math.sin(t * 1.4), up: .35 * during(t, [S.walk[0] + .6, 13], .8) + .3 * during(t, [17, 22.4], .6) + .45 * during(t, [F.safe, S.stand[1]], .7) + .35 * during(t, [S.sneeze - .8, S.sneeze + 1], .4),
      sad: .5 * during(t, [S.walk[0], 14.4], .8), joy: Math.max(during(t, [15.4, 23.8], .5), .7 * during(t, [S.hug[1] - .5, 41], .6), during(t, [F.feather + .3, 56.6], .5), during(t, [58.6, F.end + 2], .4)),
      wave: during(t, [17.6, 20.6], .5), talk: during(t, [F.feather + .8, F.feather + 4.4], .2), hug: during(t, S.hug, .8), tilt: .6 * during(t, [F.feather + 1, F.feather + 4], .6),
    });

    // Geppetto sits alone and wipes a tear; he looks up, cannot believe it, and takes his boy in his arms.
    const up = step(t, S.rise), down = step(t, S.kneel) * (1 - step(t, S.stand));
    Object.assign(papa.travel, {
      weight: out ? 0 : 1, x: mix(G.x, stand.x, up), z: mix(G.z, stand.z, up), yaw: turn(turn(G.yaw, toBoy, step(t, [18, 19.4])), .55, step(t, [44, 45.4])), walk: 0, sit: 1 - up, seat: G.seat, kneel: down, hug: during(t, S.hug, .8),
      wipe: Math.max(during(t, [2.2, 5.6], .7), during(t, [33, 35.4], .6)), hope: Math.max(during(t, [.5, 18], .8), .7 * during(t, [F.hug, F.safe + 1], .8)), joy: Math.max(during(t, [18.2, 24.4], .5), .8 * during(t, [34.8, 57.4], .6), during(t, [60, F.end + 2], .6)),
      talk: Math.max(during(t, [F.myBoy + 1, F.myBoy + 3.6], .2), during(t, [F.safe + 2.6, F.safe + 6], .2)), look: .55 * during(t, [15.6, 18.6], .7) + .5 * during(t, [47.4, 54.4], .8), wish: .9 * during(t, [6, F.walk + 7], .8),
    });
    Object.assign(chirp.act, { look: .5 * during(t, [S.walk[0], F.feather], 1), cheer: Math.max(during(t, [F.hug + .5, F.hug + 5], .5), during(t, [S.gust + .8, F.end + 2], .5)) });
  }

  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: [F.inside, F.walk, F.myBoy, F.hug, F.safe, F.feather, F.tickle, F.sneeze, F.out], act, start });
}
