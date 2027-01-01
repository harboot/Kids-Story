// The film of scene 10 (docs/WATCH.md): Pinocchio brings Geppetto a new coat, they hug,
// Stella comes and the friends clap. He stays a puppet: turning into a real boy is the
// child's own tap. home-scene.js plays the coat, Stella's coming and the clapping; the film
// says when, and places and directs the two of them itself (`stage`).
import { createFilm, timeMap } from '../../core/story-watch.js';
import { hold, smooth } from '../../core/story-timeline.js';
import { createPathMover } from '../../core/path-mover.js';
import { COAT_WALK, GIVE_SPOT } from './home-scene.js';

/** When each part starts (seconds). */
export const HOME_FILM = Object.freeze({ morning: 0, walk: 7, give: 15, coat: 24, hug: 31.5, stella: 41, brave: 48.5, friends: 56.5, wish: 65, end: 74 });
const F = HOME_FILM;
/** [film seconds, story seconds (HOME_STEPS)]. */
export const HOME_FILM_MAP = Object.freeze([[0, 0], [7.2, .3], [13.4, 2.6], [18, 3.2], [24.8, 3.9], [32, 4.8], [42, 6.2], [45, 7], [57.3, 8.4], [74, 12]]);
export const homeStoryAt = timeMap(HOME_FILM_MAP);
/** What happens when; [from, to] for what takes a while. */
export const HOME_FILM_STEPS = Object.freeze({ walk: [7.2, 13.4], give: 18, run: [32, 33.1], up: [33.1, 34], down: [38.2, 39], back: [39.2, 40.8] });
const S = HOME_FILM_STEPS;

export function createHomeFilm({ at, start, hero, papa, fairy, wick, bruno, folk, chirp, soup, sound, near, layout, stage, coat }) {
  const { pinocchio: P, geppetto: G, stella: St } = layout, walkIn = createPathMover(COAT_WALK);
  const shots = [
    { at: F.morning, look: [G.x - .5, 1.25, G.z - .1], angle: -.25, distance: 4.4, height: .8 },
    { at: F.walk, look: [1.15, 1.1, .6], angle: -.6, distance: 4.4, height: .8 },
    { at: F.give, look: [(G.x + GIVE_SPOT.x) / 2, 1.3, (G.z + GIVE_SPOT.z) / 2], angle: .2, distance: 3, height: .45 },
    { at: F.coat, look: [coat.x - .55, 1.45, coat.z + .1], angle: -.95, distance: 3.3, height: .35 },
    { at: F.hug, look: [1.3, 1.45, -1.1], angle: .25, distance: 3.1, height: .25 },
    { at: F.stella, look: [St.x + .25, 1.65, St.z], angle: .25, distance: 3.6, height: .35 },
    { at: F.brave, look: [-.55, 1.45, -.95], angle: -.1, distance: 3.9, height: .45 },
    { at: F.friends, look: [0, 1.4, -.5], angle: 0, distance: 9.6, height: 2.6 },
    { at: F.wish, look: [P.x, 1.25, P.z], angle: .12, distance: 2.8, height: .25 },
  ];
  const mix = (a, b, k) => a + (b - a) * k, step = (t, [a, b]) => smooth((t - a) / (b - a));
  const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
  const during = (t, [a, b], edge = .6) => hold(t, [a, b - edge], edge), midway = (t, [a, b]) => Math.sin(Math.PI * Math.max(0, Math.min(1, (t - a) / (b - a))));
  const faces = (from, to) => Math.atan2(to.x - from.x, to.z - from.z), toPapa = G.yaw + Math.PI, hugAt = { x: G.x + Math.sin(G.yaw) * near, z: G.z + Math.cos(G.yaw) * near };
  const atPeg = { papa: { x: coat.x - .62, z: coat.z + .42 }, boy: { x: coat.x - 1.45, z: coat.z + .75 } }, toStella = faces(P, St);

  function act(t, passed) {
    at(homeStoryAt(t));
    if (passed(2) || passed(F.hug + 5)) soup.onTap();
    if (passed(F.walk + 1)) chirp.onTap();
    if (passed(S.up[0])) sound('happyDance');
    if (passed(F.wish + 1)) sound('yes');
    const pegged = t >= F.coat && t < F.hug; // (the cuts take them to the peg and back)
    stage({ hug: during(t, [S.run[1] - .5, S.down[1] - .2], .5), lift: step(t, S.up) * (1 - step(t, S.down)), dance: during(t, [S.up[1], S.down[0]], .5) });

    // Pinocchio comes in with his present, gives it, is lifted up, and stands before Stella.
    const boy = hero.travel, u = Math.max(0, Math.min(1, (t - S.walk[0]) / (S.walk[1] - S.walk[0]))), way = walkIn.progress(u), run = step(t, S.run), back = step(t, S.back);
    hero.root.visible = t > S.walk[0] - .1;
    Object.assign(boy, {
      weight: 1, x: mix(mix(way.position[0], hugAt.x, run), P.x, back), z: mix(mix(way.position[2], hugAt.z, run), P.z, back),
      yaw: turn(turn(turn(way.yaw, toPapa, step(t, [S.walk[1] - .6, S.walk[1] + .5])), toStella, back), .12, step(t, [55.4, 57])),
      walk: Math.max(during(t, [S.walk[0] - .3, S.walk[1] + .2], .35), .7 * midway(t, S.run), .8 * midway(t, S.back)), carry: 1 - step(t, [S.give, S.give + .7]),
      joy: Math.max(during(t, [S.walk[0], F.stella], .6), during(t, [F.brave + 2, F.end + 2], .6)), up: .35 * during(t, [S.walk[1], F.coat], .6) + .45 * during(t, [41.8, 55.4], .8), marvel: 0,
      talk: Math.max(during(t, [F.give + .5, F.give + 2.9], .2), during(t, [F.wish + 1, F.wish + 3], .2)), wave: Math.max(during(t, [59, 62], .5), during(t, [F.wish + 3.2, F.wish + 7], .5)), tilt: .6 * during(t, [F.wish + .8, F.wish + 4], .7), sad: 0,
    });
    if (pegged) Object.assign(boy, { x: atPeg.boy.x, z: atPeg.boy.z, yaw: faces(atPeg.boy, coat) + .2, walk: 0, carry: 0 });

    // Geppetto is at his morning soup; he takes the coat, cannot believe it, hangs it up, and lifts his boy.
    Object.assign(papa.travel, {
      weight: 1, x: pegged ? atPeg.papa.x : G.x, z: pegged ? atPeg.papa.z : G.z, yaw: pegged ? faces(atPeg.papa, coat) : turn(turn(G.yaw + Math.sin(t * 4) * .2 * during(t, [S.up[1], S.down[0]], .5) + .5 * (1 - step(t, [9, 11])), faces(G, St), step(t, [42, 43.4])), -.25, step(t, [55.6, 57])), walk: 0,
      carry: pegged ? 0 : during(t, [S.give - .5, F.coat + 1], .6), joy: Math.max(during(t, [11, F.stella], .6), during(t, [44, F.end + 2], .6)), hope: Math.max(during(t, [S.give + .4, F.coat], .5), .8 * during(t, [42, F.friends], .8)),
      talk: during(t, [S.give + 1.4, S.give + 4], .2), lean: .5 * during(t, [S.give + .6, F.coat - .2], .6), look: .5 * during(t, [6.6, 10.6], .7), reach: pegged ? during(t, [F.coat - 1, F.coat + 3], .6) : 0,
      wipe: Math.max(during(t, [F.coat + 3.4, F.hug - .1], .6) * (pegged ? 1 : 0), during(t, [F.brave + 1.4, F.brave + 5], .7)), wave: during(t, [58, 61.5], .5),
    });
    // Stella comes down in starlight and praises him.
    Object.assign(fairy.act, { open: Math.max(during(t, [42.4, 46.6], .8), during(t, [F.friends, F.end + 2], 1)), talk: during(t, [F.brave + .4, F.brave + 6], .3), point: during(t, [F.brave + 1, F.brave + 4.6], .8), clasp: during(t, [F.brave + 5, F.friends], .7), look: .4 * during(t, [F.stella + 1, F.friends], 1) });
    Object.assign(wick.act, { joy: during(t, [F.friends, F.end + 2], .6), wave: during(t, [F.friends + 1, F.friends + 6], .6) });
    if (bruno.travel) Object.assign(bruno.travel, { joy: during(t, [F.friends, F.end + 2], .6), clap: during(t, [F.friends + .8, F.end + 2], .6) });
    if (passed(F.friends + 4) || passed(F.wish + 3.4)) for (const one of folk) if (!one.busy) one.onTap();
  }

  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: [F.morning, F.walk, F.give, F.coat, F.hug, F.stella, F.brave, F.friends, F.wish], act, start });
}
