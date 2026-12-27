// The film of scene 4 (core/story-watch.js): the storm heels the ship, the prince falls
// into the sea, the Little Mermaid swims to him, holds him tight and carries him slowly
// through the night. Still cameras, close; no hurry.
import { createFilm } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const STORM_FILM = Object.freeze({ storm: 0, rail: 9, fall: 17, dart: 25, hug: 34, carry: 44, night: 57, rest: 68, end: 78 });
const F = STORM_FILM;
/** What happens when: waves heel the ship, he falls, she darts to him, holds him, carries him to his spot. */
export const STORM_STEPS = Object.freeze({ fall: [19, 21], dart: [26, 30.5], hug: [30.5, 34], carry: [45, 66], home: [99, 100] });

const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const turnTo = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;

export function createStormFilm({ hero, prince, ship, sea, sound, rescue, rail: RAIL, splash: SPLASH, layout: L, clouds, waves }) {
  const S = STORM_STEPS;
  // The point on the deck he stands on, seen from the camera's side.
  const deck = [L.ship.x, 2.4, L.ship.z + 1];
  const rest = [L.prince.x + .5, .8, L.prince.z + .2];

  const shots = [
    { at: F.storm, look: [L.ship.x + .3, 2.6, L.ship.z + .5], angle: L.ship.yaw - .2, distance: 9.5, height: 1.4, push: .12 },
    { at: F.rail, look: deck, angle: L.ship.yaw - .1, distance: 5.4, height: .9, push: .12 },
    { at: F.fall, look: [SPLASH.x, 1.4, SPLASH.z], angle: .7, distance: 6, height: 1.2, push: .08 },
    { at: F.dart, look: [SPLASH.x + .6, .8, SPLASH.z + .6], angle: .15, distance: 5.4, height: 1.8, push: .08 },
    { at: F.hug, look: [SPLASH.x, .8, SPLASH.z], angle: 1.55, distance: 3.6, height: 1.3, push: .1 },
    { at: F.carry, look: [(SPLASH.x + .2) / 2, .7, (SPLASH.z - 2.3) / 2], angle: 1.4, distance: 6, height: 1.9, push: .06, drift: .12 },
    { at: F.night, look: [(.2 + L.prince.x) / 2, .7, (-2.3 + L.prince.z) / 2], angle: .9, distance: 5.4, height: 1.8, push: .08, drift: -.12 },
    { at: F.rest, look: rest, angle: 1, distance: 3.4, height: 1.5, push: .1 },
  ];

  const onDeck = ship.ship.root.position.clone();
  function act(t, passed) {
    for (const when of [1, 5, 12, 20, 38]) if (passed(when)) clouds.onTap({});
    if (passed(3) || passed(F.carry + 6)) waves.onTap({});
    if (passed(2) || passed(F.rail + 4) || passed(F.fall + 1)) ship.ship.onTap(); // tall waves heel her right over
    if (passed(S.hug[0])) sound('hug');
    const p = prince.travel;
    if (t < S.carry[0]) {
      // At the rail, then over the side into the sea, then afloat.
      ship.deckPoint(...RAIL, onDeck);
      const u = Math.max(0, Math.min(1, (t - S.fall[0]) / (S.fall[1] - S.fall[0]))), e = smooth(u);
      const water = sea.height(SPLASH.x, SPLASH.z) * .9;
      p.weight = 1; p.float = u >= 1; p.lie = e; p.flail = Math.sin(Math.PI * e);
      p.position.set(onDeck.x + (SPLASH.x - onDeck.x) * e, onDeck.y + (water - onDeck.y) * u + 1.6 * u * (1 - u), onDeck.z + (SPLASH.z - onDeck.z) * e);
      p.yaw = turnTo(L.ship.yaw, rescue.carryStart.yaw, e);
    }
    rescue.apply(t, hero, prince, sea);
    if (passed(S.fall[1])) { sea.splash.emit({ x: SPLASH.x, y: .2, z: SPLASH.z }, { amount: 16, speed: 2.4, spread: .6 }); sound('plank'); }
  }

  return createFilm({ tempo: 1.15, drift: .26, duration: F.end, shots, captionTimes: [F.storm, F.rail, F.fall, F.dart, F.hug, F.carry, F.night, F.rest], act,
    reset() { prince.travel.weight = 0; prince.travel.flail = 0; hero.travel.weight = hero.travel.swim = hero.travel.hold = 0; } });
}
