import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { TAU, chance, createInstances, createReaction, lambert } from './props.js';

// The whole city comes to the party (scene 10): a fleet of small boats round the quay, each
// with 2 to 5 people, and a crowd on the shore. All of them are instanced; every boat can be
// tapped, and then its people jump and wave.
/** [x, z, how many people, the way the bow points]. Outside the things of BAY and the bridge. */
export const FLEET = Object.freeze([
  [-3.8, -13, 4, .5], [4.2, -13.2, 5, -.4], [-8.6, -12, 3, 1.1], [9, -12, 4, -1], [13.3, -8.2, 3, .4], [-13.2, -8.4, 5, -.5], [-14.2, -2, 2, .2], [14.4, -2.4, 4, -.3], [-14.8, 4, 4, .7], [14.4, 3.6, 2, -.6],
  [-5.4, -18, 5, -1.2], [5.8, -18.4, 3, 1.3], [-11.4, -17.4, 4, .4], [11.8, -17.2, 5, -.3], [18.6, -10.6, 4, 1], [-18.6, -10.8, 3, -1], [-20, -3.6, 5, .2], [20, -3.8, 3, 0], [19.6, 4, 5, .5], [-20, 4.2, 3, -.4],
  [-7.6, -24.2, 3, 1.4], [7.8, -24.6, 4, -1.4], [-16.8, -20.4, 5, .8], [17.2, -20.4, 2, -.8], [24.6, -9, 5, .3], [-24.8, -9, 4, -.2],
  [-12.4, 9.6, 3, .9], [12.8, 9.4, 4, -.9], [-6.6, 14, 5, 1.4], [6.8, 14.2, 3, -1.3], [0, 17.6, 4, 1.5], [-18, 12.6, 4, .3], [18.4, 12.4, 5, -.2],
].map(Object.freeze));
const lengthOf = people => 1.5 + .66 * people, SHORE = 120, ROBES = [0xe0486e, 0x2aa8a8, 0xffb03c, 0x8a5ad8, 0x4a90e0, 0x5cb870, 0xff7a5a, 0xf0e0ff], SKINS = [0xd8a276, 0xc48a60, 0xe8b88c, 0xb87a52], LIGHTS = [0xffd070, 0xff9a7a, 0xffe8a0, 0xffb0d0, 0xa0e8f0];
/** How high the boats reach where the camera flies; 0 between them. */
export const fleetGround = (x, z) => (FLEET.some(([u, v, people]) => Math.hypot(x - u, z - v) < lengthOf(people) / 2 + .3) ? 2.3 : 0);

/** `n` small people in robes; `put(i, [x, y, z], size, yaw, lean, left, right)`: the arms go from 0 (down) to 1 (up). */
function createFolk(THREE, parent, name, n) {
  const white = lambert(THREE, 0xffffff), many = (part, geometry, count, material = white) => createInstances(THREE, parent, `${name} ${part}`, geometry, material, count);
  const robes = many('robes', new THREE.ConeGeometry(.31, 1.15, 8).translate(0, .57, 0), n), belts = many('belts', new THREE.CylinderGeometry(.165, .19, .1, 8, 1, true).translate(0, .55, 0), n), heads = many('heads', new THREE.SphereGeometry(.19, 9, 7), n), hats = many('hats', new THREE.SphereGeometry(.215, 9, 4, 0, TAU, 0, Math.PI / 2), n), knobs = many('hat knobs', new THREE.OctahedronGeometry(.06, 0), n), eyes = many('eyes', new THREE.OctahedronGeometry(.03, 0), n * 2, lambert(THREE, 0x201418)), arms = many('arms', new THREE.CylinderGeometry(.045, .06, .6, 5).translate(0, .3, 0), n * 2), lamps = many('lanterns', new THREE.OctahedronGeometry(.15, 0).scale(1, 1.3, 1), n, lambert(THREE, 0xffffff, { emissive: 0xff9a30, emissiveIntensity: .75 }));
  for (let i = 0; i < n; i++) { const tint = ROBES[Math.floor(chance(i + 2) * 8)], other = ROBES[Math.floor(chance(i + 60) * 8)]; robes.color(i, tint); belts.color(i, 0xffe0a0); hats.color(i, other); knobs.color(i, 0xffc93c); heads.color(i, SKINS[i % 4]); lamps.color(i, LIGHTS[i % 5]); for (const m of [0, 1]) arms.color(i * 2 + m, tint); }
  return { put(i, [x, y, z], s, yaw, lean, left, right) {
    const cos = Math.cos(yaw), sin = Math.sin(yaw), at = (side, up, ahead) => [x + (side * cos + ahead * sin) * s, y + up * s, z + (ahead * cos - side * sin) * s], tip = -lean * 1.2, turn = [0, yaw, lean];
    robes.put(i, [x, y, z], s, turn); belts.put(i, [x, y, z], s * 1.04, turn); heads.put(i, at(tip, 1.25, 0), s, turn); hats.put(i, at(tip, 1.3, 0), s, turn); knobs.put(i, at(tip, 1.54, 0), s, turn);
    [left, right].forEach((up, m) => { const side = m ? 1 : -1, angle = .45 + 2.25 * up; eyes.put(i * 2 + m, at(tip + side * .075, 1.27, .18), s, turn); arms.put(i * 2 + m, at(side * .15, .92, 0), s, [0, yaw, -side * angle]); if (m) lamps.put(i, at(.15 + Math.sin(angle) * .66, .92 + Math.cos(angle) * .66, 0), s, [0, yaw, 0]); });
  } };
}

export function createPartyBoats(THREE, scene, kit, water, { sound = () => {} } = {}) {
  const fleet = addGroup(THREE, scene, 'Party boats'), n = FLEET.length, white = kit.matte(0xffffff), many = (name, geometry, count, material = white) => createInstances(THREE, fleet, name, geometry, material, count), glow = lambert(THREE, 0xffffff, { emissive: 0xff9a30, emissiveIntensity: .8 });
  const hulls = many('Boat hulls', new THREE.SphereGeometry(1, 14, 5, 0, TAU, Math.PI / 2, Math.PI / 2), n, lambert(THREE, 0xffffff, { side: THREE.DoubleSide })), rims = many('Boat rims', new THREE.TorusGeometry(1, .055, 5, 20).rotateX(Math.PI / 2), n, kit.matte(0xffc93c)), decks = many('Boat decks', new THREE.CylinderGeometry(1, 1, .05, 16), n, kit.matte(0xb87e64)), tips = many('Boat tips', new THREE.ConeGeometry(.13, .75, 6).translate(0, .3, 0), n * 2, kit.matte(0xffc93c)), poles = many('Boat poles', new THREE.CylinderGeometry(.035, .045, 2.5, 6).translate(0, 1.25, 0), n * 2, kit.matte(0x8a5a4c)), beads = many('Boat lights', new THREE.OctahedronGeometry(.11, 0).scale(1, 1.25, 1), n * 6, glow), flags = many('Boat flags', new THREE.ConeGeometry(.2, .6, 3).rotateZ(-Math.PI / 2).scale(1, 1, .12).translate(.32, 0, 0), n * 2);
  for (let i = 0; i < n; i++) { hulls.color(i, [0xa03c5a, 0x2a7a9a, 0x6a4ab0, 0xc8603c, 0x3a8a6a, 0x3a5ab0][i % 6]); for (const m of [0, 1]) flags.color(i * 2 + m, ROBES[(i + m * 3) % 8]); for (let b = 0; b < 6; b++) beads.color(i * 6 + b, LIGHTS[(i + b) % 5]); }
  const crew = FLEET.flatMap(([, , people], boat) => Array.from({ length: people }, (_, seat) => ({ boat, seat, people }))), folk = createFolk(THREE, fleet, 'Boat people', crew.length), shore = createFolk(THREE, fleet, 'Shore people', SHORE);
  const boats = FLEET.map(([x, z, people, bow], i) => { const object = addGroup(THREE, scene, 'Party boat', x, 0, z), reaction = createReaction(() => sound('crowd'), { duration: 2.8 }); return { id: `party-boat-${i + 1}`, object, hit: createHitBox(THREE, object, { y: .7, radius: 1.35, name: 'Party boat hit area' }), onTap: reaction.onTap, reaction, x, z, bow, long: lengthOf(people) / 2, amount: 0 }; });
  const banks = Array.from({ length: SHORE }, (_, i) => { const a = Math.PI + .12 + (i + .3 * chance(i)) / SHORE * (TAU - .24), r = 32.6 + .7 * (i % 2); return [Math.sin(a) * r, water + .25, Math.cos(a) * r, a + Math.PI, 1.05 + .25 * chance(i + 8)]; });
  let time = 0, swing = 0;

  /** `cheer` 0..1: everybody at once, for the big moments. */
  function show(cheer) {
    boats.forEach((boat, i) => {
      const y = .06 * Math.sin(time * 1.1 + i * 1.7), roll = .035 * Math.sin(time * .9 + i), yaw = boat.bow + .12 * Math.sin(time * .23 + i), wide = .78, sin = Math.sin(yaw), cos = Math.cos(yaw), { x, z, long } = boat, at = (side, up, along) => [x + side * cos + along * sin, y + up, z + along * cos - side * sin], turn = [0, yaw, roll];
      hulls.put(i, at(0, water + .5, 0), [wide, .72, long], turn); rims.put(i, at(0, water + .5, 0), [wide, 1, long], turn); decks.put(i, at(0, water + .16, 0), [wide * .84, 1, long * .84], turn);
      [-1, 1].forEach((s, m) => { tips.put(i * 2 + m, at(0, water + .5, s * long * .97), 1, [s * .5, yaw, 0]); poles.put(i * 2 + m, at(0, water + .3, s * long * .82), 1, turn); flags.put(i * 2 + m, at(0, water + 2.75, s * long * .82), 1, [0, .5 * Math.sin(time * 2 + i + m) - .4, 0]); });
      for (let b = 0; b < 6; b++) { const u = (b + .5) / 6, sway = .05 * Math.sin(time * 1.6 + i + b); beads.put(i * 6 + b, at(sway, water + 2.62 - 1.1 * u * (1 - u), (2 * u - 1) * long * .82), 1 + .15 * Math.sin(time * 3 + b + i)); }
    });
    crew.forEach(({ boat: b, seat, people }, i) => {
      const boat = boats[b], k = Math.max(cheer, boat.amount), yaw = boat.bow + .12 * Math.sin(time * .23 + b), along = (seat - (people - 1) / 2) * .6, side = (seat % 2 ? .2 : -.2) * (people > 2 ? 1 : .4), hop = .05 * Math.abs(Math.sin(time * 2.2 + i)) + .24 * k * Math.abs(Math.sin(swing + i * .8)), base = .06 * Math.sin(time * 1.1 + b * 1.7);
      const x = boat.x + side * Math.cos(yaw) + along * Math.sin(yaw), z = boat.z + along * Math.cos(yaw) - side * Math.sin(yaw), face = Math.atan2(-x, -z) + .5 * (chance(i) - .5);
      folk.put(i, [x, water + .2 + base + hop, z], .86 + .24 * chance(i + 9), face, .07 * Math.sin(time * 1.6 + i), .1 + .85 * k + .05 * Math.sin(swing + i), .72 + .16 * Math.sin(time * 1.9 + i) + .1 * k);
    });
    banks.forEach(([x, y, z, yaw, s], i) => shore.put(i, [x, y + .3 * cheer * Math.abs(Math.sin(swing + i)), z], s, yaw, .07 * Math.sin(time * 1.5 + i), .1 + .8 * cheer, .7 + .2 * Math.sin(time * 1.7 + i)));
  }
  return {
    targets: boats, cheer: 0,
    update(dt) { time += dt; swing += dt * 4.4; for (const boat of boats) boat.amount = boat.reaction.step(dt); show(this.cheer); },
    reset() { time = swing = this.cheer = 0; for (const boat of boats) { boat.reaction.reset(); boat.amount = 0; } show(0); },
  };
}
