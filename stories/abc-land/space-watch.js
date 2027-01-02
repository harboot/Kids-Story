// The film of scene 1 (docs/WATCH.md), a guessing game (user, 2027-01-02): the rocket lands,
// then each letter thing is shown with a question, a pause to think, and only then its
// letter lights up. At the end A to E hang over the three friends.
import { addGroup } from '../../core/geometry.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createFilm } from '../../core/story-watch.js';
import { addLetter } from './ar-letters.js';
import { CAST_LAYOUT } from './characters.js';
import { EYE, around } from './layout.js';
import { LETTER_COLORS, LETTER_LAYOUT } from './letter-objects.js';
import { terrainHeight } from './moon-base.js';

const ORDER = ['A', 'B', 'C', 'D', 'E'];
const ASK = 4.8, TELL = 4.1, FIRST = 11; // seconds to look and think, seconds with the letter lit
/** When each part starts (seconds): `ask` and `tell` per letter. */
export const SPACE_FILM = Object.freeze({
  land: 0, hello: 6,
  ask: ORDER.map((_, i) => FIRST + i * (ASK + TELL)), tell: ORDER.map((_, i) => FIRST + i * (ASK + TELL) + ASK),
  all: FIRST + 5 * (ASK + TELL), turn: FIRST + 5 * (ASK + TELL) + 5.5, end: FIRST + 5 * (ASK + TELL) + 10,
});
const F = SPACE_FILM;
export const SPACE_STEPS = Object.freeze({ descent: [0, 4.6], dust: [4.2, 6.4], hatch: [4.9, 5.7], out: 6, walk: [6.3, 8.9], wave: [8.8, 10.9] });
const S = SPACE_STEPS;
/** How high the rocket still is during its landing (0 = on the pad). */
export const rocketHeight = t => 18 * (1 - smooth(span(t, S.descent)));

/** A point given in a letter thing's own plane (x right, z towards the middle) as a world spot. */
const beside = (letter, x, z) => {
  const s = LETTER_LAYOUT[letter], c = Math.cos(s.yaw), k = Math.sin(s.yaw);
  return { x: s.x + x * c + z * k, z: s.z - x * k + z * c };
};
const heading = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
const turnTo = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;
const HATCH = around(-4, 6.6), HOME = CAST_LAYOUT.kid;

// Where the astronaut walks in from and stands while each letter is guessed; `see` is what
// it looks at, `after` where it stands once the letter is lit (another shot).
const moonward = around(152, 7.6), moon = LETTER_LAYOUT.C;
const VISITS = Object.freeze({
  A: { from: beside('A', -2.9, 4.3), to: beside('A', -2.2, 2.6), see: LETTER_LAYOUT.A },
  B: { from: beside('B', 1.9, 3.8), to: beside('B', 1.5, 2), see: LETTER_LAYOUT.B },
  C: { from: around(157, 5.9), to: moonward, see: moon, up: 1 },
  D: { from: beside('D', -3.6, 5), to: beside('D', -4.24, 3.24), see: LETTER_LAYOUT.D, after: beside('D', 2.1, 4.3) },
  E: { from: beside('E', -2.3, 3.4), to: beside('E', -1.9, 1.6), see: LETTER_LAYOUT.E },
});

const front = (letter, x, y, distance, height, more = {}) => {
  const s = beside(letter, x, 0);
  return { look: [s.x, y, s.z], angle: LETTER_LAYOUT[letter].yaw, distance, height, push: .12, drift: .16, ...more };
};
const sky = around(145, 10), toMoon = Math.atan2(moon.y - EYE, Math.hypot(moon.x, moon.z));
const crescent = beside('C', -3, 0); // the middle of its curve
const [a, b, c, d, e] = F.ask;
const SHOTS = [
  { at: F.land, look: [0, 2.9, -8], angle: .12, distance: 11.5, height: .2, push: .12, drift: .14 },
  { at: F.hello, look: [-.7, 1.15, -4.6], angle: .15, distance: 4.4, height: .7, push: .12, drift: -.24 },
  { at: a, ...front('A', -.5, 2.2, 9.6, .3) },
  { at: b, ...front('B', .3, 2.4, 8.6, .2, { drift: -.16 }) },
  // The crescent over the astronaut, then close to it, up in the sky.
  { at: c, look: [sky.x, 3.6, sky.z], angle: sky.yaw, distance: 10, height: -1.55, push: .05, drift: .05 },
  { at: F.tell[2], look: [crescent.x, moon.y, crescent.z], angle: moon.yaw, distance: 27 * Math.cos(toMoon), height: -27 * Math.sin(toMoon), push: .1, drift: .1 },
  // The dish from its open side is a round plate; from the side it is a D.
  { at: d, ...front('D', -.8, 2.5, 11, .4, { angle: LETTER_LAYOUT.D.yaw - 1.05, drift: .3 }) },
  { at: F.tell[3], ...front('D', 1, 3, 11.5, -.4, { drift: .06, push: .06 }) },
  { at: e, ...front('E', -.3, 2.2, 9, .2, { drift: -.16 }) },
  { at: F.all, look: [0, 1.75, -3.6], angle: 0, distance: 6.5, height: .5, push: .08, drift: .2 },
  { at: F.turn, look: [-.1, 1.5, -3.5], angle: 0, distance: 5.6, height: .4, push: .1, drift: -.2 },
];

/** A to E in a row over the friends' heads, popping up one after the other. */
function createLetterRow(THREE, kit, parent) {
  const row = addGroup(THREE, parent, 'Found letters', 0, 2.35, -3.8);
  const letters = ORDER.map((letter, i) => {
    const group = addGroup(THREE, row, `Found letter ${letter}`, (i - 2) * .8, 0, 0);
    addLetter(THREE, kit, group, letter, new THREE.MeshLambertMaterial({ color: LETTER_COLORS[letter], emissive: new THREE.Color(LETTER_COLORS[letter]).multiplyScalar(.35), flatShading: true }));
    return group;
  });
  row.visible = false;
  return { row, at: i => F.all + .7 + i * .65,
    update(t) {
      row.visible = t >= F.all;
      letters.forEach((group, i) => {
        const k = smooth(span(t, [this.at(i), this.at(i) + .45]));
        group.scale.setScalar(Math.max(.001, .8 * k * (1 + .25 * Math.sin(Math.PI * k))));
        group.position.y = .05 * Math.sin(t * 1.8 + i * .7);
      });
    } };
}

export function createSpaceFilm(THREE, { kit, scene, astronaut, robot, alien, reveal, rocket, badge, sound }) {
  const row = createLetterRow(THREE, kit, scene), travel = astronaut.travel;
  const alienHome = alien.object.position.clone(), alienYaw = alien.object.rotation.y;

  /** The astronaut walks up to a letter thing, thinks, and turns to the child when it is lit. */
  function visit(i, t) {
    const { from, to, see, up = 0, after } = VISITS[ORDER[i]], ask = F.ask[i], tell = F.tell[i], lit = t >= tell;
    const steps = [ask + .2, ask + 2], k = smooth(span(t, steps)), spot = lit && after ? after : to;
    const shot = SHOTS.findLast(s => t >= s.at), eye = { x: shot.look[0] + Math.sin(shot.angle) * shot.distance, z: shot.look[2] + Math.cos(shot.angle) * shot.distance };
    const looking = turnTo(heading(from, to), heading(to, see), smooth(span(t, [ask + 1.6, ask + 2.5])));
    Object.assign(travel, { weight: 1,
      x: lit ? spot.x : from.x + (to.x - from.x) * k, z: lit ? spot.z : from.z + (to.z - from.z) * k,
      yaw: lit ? turnTo(heading(spot, see), heading(spot, eye), smooth(span(t, [tell, tell + .8]))) : looking,
      walk: hold(t, steps, .4), wave: 0, lookUp: up * hold(t, [ask + 1.6, tell + .8], .7),
      think: hold(t, [ask + 2.2, tell + .3], .7) });
  }

  function act(t, passed) {
    rocket.rocket.position.y = rocketHeight(t);
    const burning = 1 - smooth(span(t, [S.descent[1] - .3, S.descent[1] + .3]));
    rocket.flame.visible = burning > .01;
    rocket.flame.scale.set(burning, burning * (1 + .12 * Math.sin(t * 23)), burning);
    rocket.hatch.rotation.y = -1.9 * smooth(span(t, S.hatch));
    rocket.dust = Math.sin(Math.PI * span(t, S.dust));
    if (passed(.2)) sound('rocketDescent');
    if (passed(S.descent[1] - .1)) sound('rocketLand');
    if (passed(S.wave[0])) sound('kidHello');

    astronaut.object.visible = t >= S.out;
    const i = F.ask.findLastIndex(at => t >= at);
    if (i < 0) {
      const k = smooth(span(t, S.walk));
      Object.assign(travel, { weight: 1, x: HATCH.x + (HOME.x - HATCH.x) * k, z: HATCH.z + (HOME.z - HATCH.z) * k,
        yaw: turnTo(heading(HATCH, HOME), HOME.yaw, smooth(span(t, [S.walk[1] - .8, S.walk[1] + .2]))), walk: hold(t, S.walk, .45), wave: hold(t, S.wave, .7), think: 0, lookUp: 0 });
    } else if (t < F.all) visit(i, t);
    else Object.assign(travel, { weight: 1, x: HOME.x, z: HOME.z, yaw: HOME.yaw, walk: 0, think: 0, lookUp: 0, wave: hold(t, [F.turn + .6, F.end - .3], .7) });
    // At home the astronaut stands as in play; anywhere else its feet follow the ground.
    astronaut.object.position.y = t >= F.ask[0] && t < F.all ? terrainHeight(travel.x, travel.z) : 0;

    // The letter lights up after the pause (once the picture is back, where there is a cut) and stays lit.
    ORDER.forEach((letter, n) => {
      const start = F.tell[n] + (letter === 'C' || letter === 'D' ? .5 : .25);
      reveal.trace(letter, t >= start && t < F.tell[n] + TELL ? t - start : -1);
      if (passed(start)) reveal.show(letter);
    });
    if (passed(F.hello + 2.6)) robot.onTap();
    if (passed(F.ask[1] + 1.5)) alien.onTap(); // the alien peeps out of its crater beside the tanks

    // Everyone together at the end: the alien has come out of its crater.
    if (t >= F.all) { alien.object.position.set(-.05, .3, -4.25); alien.object.rotation.y = 0; }
    row.update(t);
    ORDER.forEach((letter, n) => { if (passed(row.at(n))) { sound('found'); robot.signal(LETTER_COLORS[letter]); } });
    if (passed(row.at(4) + .7)) { astronaut.cheer(); alien.onTap(); }
    if (passed(F.turn + .6)) sound('kidHello');
  }

  return createFilm({ duration: F.end, shots: SHOTS, act,
    captionTimes: [F.land, F.hello, ...ORDER.flatMap((_, i) => [F.ask[i], F.tell[i]]), F.all, F.turn],
    reset() {
      resetTravel(travel);
      astronaut.object.position.y = 0;
      astronaut.object.visible = true;
      alien.object.position.copy(alienHome);
      alien.object.rotation.y = alienYaw;
      rocket.rocket.position.y = rocket.dust = 0;
      rocket.flame.visible = false;
      rocket.hatch.rotation.y = -1.9;
      row.row.visible = false;
      for (const letter of ORDER) reveal.trace(letter, -1);
      badge?.hide?.();
    } });
}
