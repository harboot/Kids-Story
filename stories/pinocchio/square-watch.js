// The film of scene 3 (docs/WATCH.md): Geppetto carries his only coat to the stall and hangs
// it up, turns round with a school book, hurries to his boy and kneels to give it to him;
// Pinocchio skips once round the fountain past his neighbours and waves from his step.
import { createFilm } from '../../core/story-watch.js';
import { hold, smooth } from '../../core/story-timeline.js';

/** When each part starts (seconds). */
export const SQUARE_FILM = Object.freeze({ morning: 0, coat: 7.5, book: 15.5, walk: 22.5, give: 30, off: 38.5, skip: 45, folk: 54, wave: 62, end: 72 });
const F = SQUARE_FILM;
/** What happens when; [from, to] for what takes a while. */
export const SQUARE_STEPS = Object.freeze({
  bring: [1, 6.6], hang: [9, 10.8], fond: [11.6, 14.6], coin: 12.6, book: 15.6, show: [16.4, 21], walk: [23, 27.6], hello: [24, 26.6],
  kneel: [30.3, 31.8], give: 33.6, marvel: [34, 37.6], up: [38.7, 40.3], off: [40.4, 44], skip: [45.4, 61.4], wave: [54.4, 57], folk: [54.6, 56.4, 57.6], goodbye: [62.8, 70.4],
});

export function createSquareFilm({ geppetto, pinocchio, coat, giftBook, chirp, people, others, fountain, ducks, sound, sparkle, start, layout: L, stall, wait, toStall, toBoy, round }) {
  const S = SQUARE_STEPS, G = L.geppetto, P = L.pinocchio;
  const shots = [
    { at: F.morning, look: [-3, 1.5, 3.6], angle: .25, distance: 6.6, height: 1.9 },
    { at: F.coat, look: [-4, 1.55, 5.3], angle: 2.3, distance: 3.9, height: .7 },
    { at: F.book, look: [-3.8, 1.5, 5], angle: 1.55, distance: 3.4, height: .4 },
    { at: F.walk, look: [-1.7, 1.25, 4.2], angle: .45, distance: 4.9, height: .7 },
    { at: F.give, look: [-.85, 1.02, 4], angle: .12, distance: 3, height: .35 },
    { at: F.off, look: [-.75, 1.3, 4], angle: .5, distance: 4, height: .55 },
    { at: F.skip, look: [-1.8, 1.1, -.2], angle: -1.35, distance: 5.4, height: 1.3 },
    { at: F.folk, look: [1.8, 1.1, .9], angle: 1.2, distance: 5.6, height: 1.4 },
    { at: F.wave, look: [.5, 1.6, 3.4], angle: .3, distance: 5, height: .9 },
  ];
  const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
  const step = (t, [a, b]) => smooth((t - a) / (b - a));
  const during = (t, [a, b], edge = .8) => hold(t, [a, b - edge], edge);
  const pick = (path, t, span) => path.progress(step(t, span));
  // A walk turns calmly out of the yaw before it and into the one after it.
  const along = (t, span, before, after, yaw) => turn(turn(before, yaw, step(t, [span[0] - .5, span[0] + .7])), after, step(t, [span[1] - .7, span[1] + .6]));

  function act(t, passed) {
    const papa = geppetto.travel, boy = pinocchio.travel;
    // Geppetto: to the stall with his coat, then over to his boy with the book.
    const first = pick(toStall, t, S.bring), second = pick(toBoy, t, S.walk), away = t > (S.bring[1] + S.walk[0]) / 2;
    const place = away ? second : first;
    Object.assign(papa, {
      weight: 1, x: place.position[0], z: place.position[2],
      yaw: away ? along(t, S.walk, turn(stall.yaw, stall.yaw + 1.6, step(t, [14.9, 15.5])), G.yaw, second.yaw) : along(t, S.bring, first.yaw, stall.yaw, first.yaw),
      walk: during(t, S.bring, .5) + during(t, S.walk, .5),
      carry: Math.max(.85 * during(t, [-1, S.hang[0] + .6], 1), .9 * during(t, [S.walk[1] - 1.4, S.give + .5], .8)),
      grip: Math.max(during(t, [S.hang[0] - .2, S.hang[1] + .7], .8), during(t, S.show, .8) * .9), lift: step(t, S.hang) * (1 - step(t, [S.hang[1] + .2, S.hang[1] + 1.2])) + .15 * during(t, S.show, .8),
      reach: .72 * during(t, S.fond, .9), stroke: during(t, S.fond, .9), lean: .5 * during(t, S.fond, .9) + .35 * during(t, [S.kneel[1], S.up[0]], .9),
      kneel: step(t, S.kneel) * (1 - step(t, S.up)),
      wave: Math.max(during(t, S.off, .8), during(t, S.goodbye, .8)),
    });
    // The coat: in his hands, then up onto the rail (square-scene.js moves it there).
    coat.carried = 1 - step(t, [S.hang[0] + .7, S.hang[1] + .3]);
    if (passed(S.hang[1] + .3)) coat.onTap();
    if (passed(S.coin)) { people.grandpa.onTap(); sound('cling'); }
    giftBook.visible = t >= S.book && t < S.give;
    giftBook.over = step(t, [S.give - .9, S.give]);
    pinocchio.book.visible = t >= S.give;
    if (passed(S.book)) sound('pages');
    if (passed(S.give)) { sound('pages'); sparkle(pinocchio.book); }
    if (passed(S.off[0])) sound('goodbye');

    // Pinocchio waits, gets his book, skips round the fountain and hops up onto his step.
    const run = pick(round, t, S.skip), up = step(t, [S.skip[1] - .5, S.skip[1] + .3]);
    const u = step(t, S.skip), [ax, , az] = round.progress(Math.max(0, u - .035)).position, [bx, , bz] = round.progress(Math.min(1, u + .035)).position;
    const heading = turn(wait.yaw, Math.atan2(bx - ax, bz - az), step(t, [S.skip[0] - .5, S.skip[0] + .7])); // he leans into the bends, never snaps
    Object.assign(boy, {
      weight: 1, x: run.position[0], z: run.position[2], yaw: turn(heading, P.yaw, step(t, [S.skip[1] - .4, S.skip[1] + 1])),
      ground: 1 - up, skip: during(t, [S.skip[0], S.skip[1] + .2], .6),
      wave: Math.max(during(t, S.hello, .7), during(t, S.wave, .8), during(t, S.goodbye, .8)),
      joy: Math.max(during(t, [S.hello[0], S.hello[1] + 1], .5), during(t, [S.give, F.end + 2], .5)), up: .35 * during(t, [28, 41], 1) * (1 - during(t, S.marvel, .8) * 1.6),
      talk: during(t, [36.2, 38.2], .2), look: .45 * during(t, [S.wave[0], S.wave[1]], .8),
    });
    if (passed(S.skip[0] + .1)) sound('hop');

    // The neighbours: a greeting each as he comes by.
    if (passed(2.5)) { chirp.onTap(); ducks.onTap(); }
    if (passed(S.skip[0] + 3)) fountain.onTap();
    S.folk.forEach((at, i) => { if (passed(at)) for (const [k, one] of others.entries()) if (k % S.folk.length === i) one.onTap(); });
    if (passed(S.goodbye[0])) sound('hello');
    Object.assign(chirp.act, { cheer: during(t, [64, 70.5], .5), look: during(t, [56, F.end + 2], .8) * .5 });
  }

  return createFilm({ drift: .2, duration: F.end, shots, captionTimes: [F.morning, F.coat, F.book, F.walk, F.give, F.off, F.skip, F.folk, F.wave], act, start });
}
