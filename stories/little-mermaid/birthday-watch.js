// The film of scene 3 (core/story-watch.js): she rises to the surface for the first time,
// feels the night air, watches the ship of lanterns sail in and sees the prince laughing;
// fireworks, her sisters and the dolphins join in. Still cameras; no hurry.
import { smooth } from '../../core/story-timeline.js';
import { between, createFilm, glide } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const BIRTHDAY_FILM = Object.freeze({ rise: 0, sky: 12, ship: 22, prince: 36, face: 48, fireworks: 57, end: 72 });
const F = BIRTHDAY_FILM;
const SAIL_FROM = -13;

export function createBirthdayFilm({ hero, sisters, dolphins, ship, sea, sound, layout: L, prince }) {
  const travel = hero.travel, H = L.hero, shipRoot = ship.ship.root;
  const HOME = [H.x, H.y, H.z], UNDER = [H.x, -2.6, H.z];
  const toShip = Math.atan2(L.ship.x - H.x, L.ship.z - H.z);
  const over = (dx, dy) => shipRoot.localToWorld(hero.travel.position.clone().set(dx, dy, 0));

  const shots = [
    { at: F.rise, look: [H.x, .7, H.z], angle: H.yaw + .9, distance: 3.6, height: 1.5, push: .08 },
    { at: F.sky, look: [H.x, .9, H.z], angle: H.yaw + .25, distance: 2.5, height: .7, push: .08 },
    { at: F.ship, look: [1.8, .8, -2], angle: .2, distance: 5.5, height: 1, push: .1, drift: .06 },
    { at: F.prince, look: [...prince], angle: .2, distance: 3.4, height: .3, push: .12 },
    { at: F.face, look: [H.x, .9, H.z], angle: toShip + .35, distance: 2.6, height: .7, push: .08 },
    { at: F.fireworks, look: [1.5, 1.9, .3], angle: .15, distance: 5.6, height: .1, push: .06 },
  ];

  function act(t, passed) {
    travel.weight = 1;
    travel.nod = travel.tilt = travel.think = travel.greet = travel.lean = 0;
    shipRoot.position.x = SAIL_FROM + (L.ship.x - SAIL_FROM) * smooth((t - F.ship - .5) / 11);
    if (t < F.sky) { // up through the water
      glide(travel, t, .8, 8, UNDER, HOME, H.yaw);
    } else if (t < F.ship) { // the night sky, for the first time
      glide(travel, 1, 0, 1, HOME, HOME, H.yaw);
      travel.nod = -.9 * between(t, F.sky + 1, F.ship, 1.6);
      travel.tilt = .7 * Math.sin((t - F.sky) * .9) * between(t, F.sky + 3, F.ship, 1.4);
    } else { // she turns to the ship and watches
      const turn = smooth((t - F.ship - 1) / 2.5);
      glide(travel, 1, 0, 1, HOME, HOME, H.yaw + (toShip - H.yaw) * turn);
      travel.nod = -.4 * between(t, F.ship + 3, F.face, 1.6);
      travel.think = between(t, F.face + 1, F.fireworks - .5, 1.2);
      travel.tilt = .7 * between(t, F.face + 2, F.fireworks, 1.4);
      travel.greet = between(t, F.fireworks + 8, F.end - 1.5);
    }
    sisters.forEach((sister, i) => { // her sisters come close to watch the fireworks with her
      const side = i ? 1 : -1, to = [H.x + side * 1.1, H.y, H.z - 1.2];
      sister.travel.weight = t >= F.fireworks ? 1 : 0;
      glide(sister.travel, t, F.fireworks, F.fireworks + 6, [to[0] + side * 2.5, H.y, to[2]], to, 0);
      sister.travel.yaw = (Math.PI - side * .4) * smooth((t - F.fireworks - 4.5) / 2.5);
    });
    if (passed(8.4)) hero.onTap(); // the surface: a splash from her tail
    if (passed(F.ship + 1)) sound('ship');
    if (passed(F.prince + 2) || passed(F.prince + 7)) ship.prince.onTap();
    for (const [i, at] of [2, 4.5, 8, 11].entries()) if (passed(F.fireworks + at)) sea.burst(over((i % 3) - 1, 9 + (i % 2) * 2));
    if (passed(F.fireworks + 3)) for (const sister of sisters) sister.onTap();
    if (passed(F.fireworks + 7)) for (const dolphin of dolphins) dolphin.onTap();
  }

  return createFilm({ tempo: 1.1, drift: .26, duration: F.end, shots, captionTimes: [F.rise, F.sky, F.ship, F.prince, F.face, F.fireworks, F.fireworks + 7], act,
    reset() { shipRoot.position.x = L.ship.x; } });
}
