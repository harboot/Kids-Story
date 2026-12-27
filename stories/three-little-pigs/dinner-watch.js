// The film of scene 10 (docs/WATCH.md): Wolfie was only hungry; Penny gives him soup,
// Mother Pig brings an apple pie, and they all eat together as friends.
import { createFilm } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const DINNER_FILM = Object.freeze({ table: 0, rumble: 9, soup: 19, mother: 28, pie: 38, eat: 46, party: 55, friends: 64, end: 73 });
const F = DINNER_FILM;
/** What happens when. */
export const DINNER_STEPS = Object.freeze({ walk: [28.5, 37.5], pie: 39, rumble: [10.5, 14.5], offer: 20.5, eat: 46.5, party: 54 });

const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const span = (s, [a, b]) => Math.max(0, Math.min(1, (s - a) / (b - a)));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

export function createDinnerFilm({ wolfie, mother, pigs, penny, holdPie, sound, way, layout: P, house: H, depth: D }) {
  const S = DINNER_STEPS;
  const shots = [
    { at: F.table, look: [H.x - .5, 1.3, H.z + .4], angle: .2, distance: 8, height: 2.6, drift: .16 },
    { at: F.rumble, look: [P.wolfie.x, 1.5, P.wolfie.z], angle: -.25, distance: 4.4, height: .7 },
    { at: F.soup, look: [P.penny.x + .7, 1.4, P.penny.z + .2], angle: .15, distance: 5, height: .9 },
    { at: F.mother, look: [H.x - .4, 1.3, H.z + D - .4], angle: -.3, distance: 6.4, height: 1.6 },
    { at: F.pie, look: [P.mother.x + .8, 1.3, P.mother.z], angle: .25, distance: 5, height: 1.2 },
    { at: F.eat, look: [P.wolfie.x, 1.4, P.wolfie.z], angle: -.35, distance: 4.2, height: .8 },
    { at: F.party, look: [H.x - .6, 1.2, H.z + .4], angle: .3, distance: 7.4, height: 2.4 },
    { at: F.friends, look: [H.x, 1.4, H.z], angle: -.15, distance: 8.4, height: 2.8 },
  ];

  function act(t, passed) {
    const hush = 1 - smooth((t - S.party) / 1.5);
    for (const pig of pigs) pig.travel.hush = hush; // all quiet, watching Wolfie, until the party starts
    const u = span(t, S.walk), now = way.progress(smooth(u)), first = way.progress(0).yaw, last = way.progress(1).yaw;
    const yaw = first + (wrap(now.yaw - first)) * smooth(u / .2) + wrap(P.mother.yaw - last) * smooth((u - .8) / .2);
    Object.assign(mother.travel, {
      x: now.position[0], z: now.position[2], yaw, walk: u > 0 && u < 1 ? smooth(u / .15) * (1 - smooth((u - .85) / .15)) : 0,
      weight: 1, carry: 1 - smooth((t - S.pie) / 1),
    });
    mother.root.visible = t >= F.mother - .1;
    holdPie(mother.travel.carry);
    for (const when of S.rumble) if (passed(when) && !wolfie.busy) wolfie.onTap(); // rumble... sorry
    if (passed(S.offer) && !penny.busy) penny.onTap(); // a ladle of soup, held out to him
    if (passed(S.eat)) wolfie.eat();
    if (passed(S.party)) sound('giggle');
    if (passed(F.friends + 1)) { wolfie.eat(); for (const pig of pigs) if (!pig.busy) pig.onTap(); }
  }

  return createFilm({ drift: .2, duration: F.end, shots, captionTimes: [F.table, F.rumble, F.soup, F.mother, F.pie, F.eat, F.party, F.friends], act,
    start() { for (const thing of [wolfie, ...pigs]) thing.reset(); },
    reset() {
      for (const pig of pigs) Object.assign(pig.travel, { weight: 0, walk: 0, carry: 0, hush: 0 });
      mother.root.visible = true;
      holdPie(0);
    } });
}
