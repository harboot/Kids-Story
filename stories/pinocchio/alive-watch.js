// The film of scene 2 (docs/WATCH.md): a star falls through the round window and becomes
// Stella; her wand touches the puppet, he opens his eyes and marvels at his own hands;
// Geppetto wakes, hurries over and kneels to take his boy in his arms.
import { createFilm } from '../../core/story-watch.js';
import { hold, smooth } from '../../core/story-timeline.js';

/** When each part starts (seconds). */
export const ALIVE_FILM = Object.freeze({ sleep: 0, star: 7, stella: 13.6, wish: 21, alive: 30, wake: 39, walk: 45, tears: 51.5, real: 61, end: 72.5 });
const F = ALIVE_FILM;
/** What happens when; [from, to] for what takes a while. */
export const ALIVE_STEPS = Object.freeze({
  fall: [7.3, 13.8], enter: [13.8, 15.4], bloom: 15.3, down: [15.4, 18.6], toBoy: [21.3, 23.6], speak: [22.6, 27.2], point: [26.4, 30.4], touch: 28.3, alive: 30.6,
  away: [31, 34], marvel: [32.2, 36], knees: 36.3, wake: 39.4, rub: 39.9, stand: [42.3, 43.8], walk: [45.6, 47.6], papa: [46.2, 48.6], close: [48.4, 50.2], kneel: [48.3, 49.9], hug: [49.9, 59],
  tear: 53.4, up: [60.4, 62], wipe: [62, 64.8], over: [61.2, 63.8], promise: [62.4, 67], dance: 67.4, twirl: 68.2,
});

/** Where everyone goes: beside him for the wand's touch, and together for the hug. */
export const TOUCH_SPOT = Object.freeze({ x: -.63, z: -.92, lift: -.36 });
export const PROMISE_SPOT = Object.freeze({ x: -.62, z: -1.35, lift: .12 });
export const HUG_GAP = .47;

export function createAliveFilm({ pinocchio, geppetto, stella, chirp, comet, stardust, sound, sparkle, start, layout: A, meet, seat, window: W }) {
  const S = ALIVE_STEPS, P = A.pinocchio, G = A.geppetto;
  const shots = [
    { at: F.sleep, look: [.5, 1.5, -1.2], angle: .15, distance: 9, height: 2.3, drift: .18 },
    { at: F.star, look: [-3, 5.5, -12], angle: .2, distance: 17, height: 1.5 },
    { at: F.stella, look: [W.x - .5, 1.75, W.z + .9], angle: -.1, distance: 6.4, height: .7 },
    { at: F.wish, look: [-.1, 1.3, -.85], angle: -.2, distance: 3.4, height: .35 },
    { at: F.alive, look: [P.x - .05, 1, P.z], angle: .12, distance: 2.8, height: .42 }, // the cut covers the moment he wakes
    { at: F.wake, look: [1.1, 1.2, -1.2], angle: .3, distance: 4.2, height: .7 },
    { at: F.walk, look: [.85, 1.15, -.95], angle: .05, distance: 3.9, height: .5 },
    { at: F.tears, look: [.72, 1.05, -.82], angle: .2, distance: 2.8, height: .35, drift: .26 },
    { at: F.real, look: [.05, 1.3, -1], angle: -.12, distance: 4.3, height: .6 },
  ];
  const mix = (a, b, k) => a + (b - a) * k;
  const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
  const step = (t, [a, b]) => smooth((t - a) / (b - a));
  const during = (t, [a, b], edge = .8) => hold(t, [a, b - edge], edge);
  const between = ([x0, y0, z0], [x1, y1, z1], k) => [mix(x0, x1, k), mix(y0, y1, k), mix(z0, z1, k)];
  const faces = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
  const toBoy = faces(meet, P), toPapa = faces(P, meet), touchYaw = faces(TOUCH_SPOT, P), promiseYaw = .75;
  const fx = Math.sin(G.yaw) * .08, fz = Math.cos(G.yaw) * .08, onSeat = { x: seat.x + fx, z: seat.z + fz };
  const hugAt = { x: P.x - Math.sin(toBoy) * HUG_GAP, z: P.z - Math.cos(toBoy) * HUG_GAP };
  const inside = [W.x, W.y, W.z + .5], bloomAt = [-.5, 1.95, -2.55];
  const ROOT = A.stella.float + .85; // the height of her heart above her root

  function act(t, passed) {
    // The star falls in a slow arc, slips through the round window and becomes Stella.
    const fall = step(t, S.fall), enter = step(t, S.enter);
    comet.visible = t > S.fall[0] && t < S.bloom + .35;
    const sky = between(A.starFrom, [W.x, W.y, W.z - .4], fall);
    sky[1] = A.starFrom[1] + (W.y - A.starFrom[1]) * Math.sin(fall * Math.PI / 2);
    comet.position.set(...(t < S.enter[0] ? sky : between(between([W.x, W.y, W.z - .4], inside, Math.min(1, enter * 2)), bloomAt, Math.max(0, enter * 2 - 1))));
    comet.rotation.z = t * 4;
    comet.scale.setScalar(mix(1, .35, step(t, [S.fall[1] - 2, S.enter[1]])));
    if (passed(S.fall[0])) sound('fairy');
    if (passed(S.bloom)) { sound('fairy'); stardust.burst(); sparkle(comet.position, 26); }

    // Stella floats down to her spot, over to the puppet, back a little, and up between them.
    const grown = smooth((t - S.bloom) / .7), down = step(t, S.down), near = step(t, S.toBoy), away = step(t, S.away), over = step(t, S.over);
    const start3 = [bloomAt[0], bloomAt[1] - ROOT, bloomAt[2]], home = [A.stella.x, 0, A.stella.z];
    let at = between(start3, home, down);
    at = between(at, [TOUCH_SPOT.x, TOUCH_SPOT.lift, TOUCH_SPOT.z], near);
    at = between(at, home, away);
    at = between(at, [PROMISE_SPOT.x, PROMISE_SPOT.lift, PROMISE_SPOT.z], over);
    stella.root.visible = grown > .01;
    stella.root.scale.setScalar(Math.max(.01, grown));
    stella.root.position.set(at[0] + Math.sin(down * Math.PI) * -.35, at[1] + Math.sin(near * Math.PI) * .2 + Math.sin(away * Math.PI) * .15, at[2]);
    stella.root.rotation.y = turn(turn(turn(turn(.2, A.stella.yaw, down), touchYaw, near), .95, away), promiseYaw, over);
    Object.assign(stella.act, {
      open: during(t, [16.6, 20], .9), talk: Math.max(during(t, S.speak, .3), during(t, S.promise, .3)),
      point: during(t, S.point, .9), clasp: Math.max(during(t, [32.5, 38.6], .8), during(t, [48, 60.6], .9)), look: during(t, [63, 71], 1) * .25,
    });
    if (passed(S.touch)) { sound('awaken'); stardust.burst(); sparkle(stella.wandStar.getWorldPosition(comet.position.clone()), 22); }
    if (passed(S.twirl)) { stella.onTap(); stardust.burst(); }

    // Pinocchio opens his eyes, marvels at his hands, dances, and turns to his papa.
    if (passed(S.alive)) { pinocchio.setAlive(true); sound('awaken'); sparkle(pinocchio.head.getWorldPosition(comet.position.clone()), 30); }
    if (passed(S.knees) || passed(S.dance)) pinocchio.onTap();
    const boy = pinocchio.travel, turned = step(t, [44.6, 46.4]), front = step(t, [60.2, 62]);
    Object.assign(boy, {
      weight: 1, x: P.x, z: P.z, yaw: turn(turn(P.yaw, toPapa, turned), .05, front),
      marvel: during(t, S.marvel, .7), joy: Math.max(during(t, [34, 36.4], .5), during(t, [47.4, F.end + 2], .6)) * (1 - during(t, S.hug, .6) * .4), talk: during(t, S.papa, .2),
      look: -.55 * during(t, [31.2, 32.6], .5) - .5 * during(t, [63, 67.2], .8), up: .5 * Math.max(during(t, [31.2, 32.6], .5), during(t, [45, 49.4], .8), during(t, [63, 67.2], .8)),
      wave: during(t, [45.8, 47.8], .5), hug: during(t, S.hug, .9),
    });

    // Geppetto sleeps on the barrel, rubs his eyes, hurries over, kneels and holds his boy.
    if (passed(S.wake)) sound('yawnSmall');
    if (passed(S.rub)) geppetto.onTap();
    const up = step(t, S.stand), walked = step(t, S.walk), close = step(t, S.close), risen = step(t, S.up), papa = geppetto.travel;
    const spot = { x: mix(mix(mix(mix(onSeat.x, G.x, up), meet.x, walked), hugAt.x, close), meet.x, risen), z: mix(mix(mix(mix(onSeat.z, G.z, up), meet.z, walked), hugAt.z, close), meet.z, risen) };
    Object.assign(papa, {
      weight: 1, ...spot, yaw: turn(turn(G.yaw, toBoy, step(t, [44.8, 46.2])), -.75, step(t, [60.6, 62.4])),
      sit: 1 - up, seat: .72 * seat.h, sleep: 1 - smooth((t - S.wake) / .8), walk: during(t, S.walk, .5) + .5 * during(t, [S.close[0], S.close[0] + 1], .4) + .5 * during(t, S.up, .5),
      kneel: step(t, S.kneel) * (1 - step(t, S.up)), hug: during(t, S.hug, 1), wipe: during(t, S.wipe, .7), carry: .6 * during(t, [46.4, 50.4], .9),
      talk: during(t, [45, 48], .2), joy: during(t, [44, F.end + 2], 1), hope: during(t, [50.5, 61], 1), look: .35 * during(t, [64.6, 68], .8),
    });
    if (passed(S.hug[0] + .5)) sound('heart');
    if (passed(S.tear)) { sound('heart'); sparkle(geppetto.head.getWorldPosition(comet.position.clone()), 10, 0xbfe6ff, .05); }

    // Chirp on his books: he cheers when the boy wakes.
    if (passed(33.5)) chirp.onTap();
    Object.assign(chirp.act, { cheer: Math.max(during(t, [33.8, 38], .5), during(t, [67, 71.6], .5)), look: .3 });
  }

  return createFilm({ drift: .2, duration: F.end, shots, captionTimes: [F.sleep, F.star, F.stella, F.wish, F.alive, F.wake, F.walk, F.tears, F.real], act, start });
}
