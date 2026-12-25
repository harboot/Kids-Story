import { addGroup } from '../../core/geometry.js';
import { createShipModel, waveAt } from './harbour.js';
import { HOUSES, ISLAND, PALMS } from './island.js';
import { TAU, chance, createInstances, createPropSet, shapesOf } from './props.js';

// The quiet village in the rain: an empty hammock, a garden left half done, a cold hearth,
// and ships far out. Every tap is slow and gentle: nothing here is a game.
export const UNFAIR_PLACES = Object.freeze({
  hammock: Object.freeze([-7.4, -6]), garden: Object.freeze([3.2, 2.2]), hearth: Object.freeze([-3.2, 2.4]), ships: Object.freeze([8, -28]),
});
const BULK = [['hammock', 1.8, 2], ['garden', 1.2, .8], ['hearth', 1, .9], ['ships', 8, 9]];
export const friendsGround = (x, z) => Math.max(z < ISLAND.shore ? ISLAND.sea : 0,
  ...BULK.map(([id, r, height]) => (Math.hypot(x - UNFAIR_PLACES[id][0], z - UNFAIR_PLACES[id][1]) < r ? height : -1)),
  ...PALMS.map(([px, pz]) => (Math.hypot(x - px, z - pz) < 2 ? 6 : -1)), ...HOUSES.map(([px, pz]) => (Math.hypot(x - px, z - pz) < 3 ? 5 : -1)));

const DARK = 0x6a4428;

/** Grey clouds and soft rain that falls all round. `set(k)` says how hard it rains (0…1). */
export function createRain(THREE, scene) {
  const R = 95, geometry = new THREE.SphereGeometry(R, 24, 18), at = geometry.attributes.position, colors = [], c = new THREE.Color(), low = new THREE.Color(0xb4bec8), high = new THREE.Color(0x64748a);
  for (let i = 0; i < at.count; i++) { c.copy(low).lerp(high, Math.min(1, Math.max(0, at.getY(i) / R) / .6)); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); dome.name = 'Sky dome'; dome.renderOrder = -2; scene.add(dome);
  const COUNT = 220, group = addGroup(THREE, scene, 'Rain'), drops = createInstances(THREE, group, 'Rain drops', new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xdcecff, transparent: true, opacity: .55, depthWrite: false }), COUNT);
  const spot = Array.from({ length: COUNT }, (_, i) => { const a = chance(i) * TAU, r = 1.5 + 16 * Math.sqrt(chance(i + 300)); return [Math.sin(a) * r, Math.cos(a) * r, chance(i + 600) * 9]; });
  let time = 0, amount = 1;
  const draw = () => { spot.forEach(([x, z, from], i) => { const y = ((from - time * 6) % 9 + 9) % 9, s = i < COUNT * amount ? 1 : .001; drops.put(i, [x, y, z], [.018 * s, .34 * s, .018 * s]); }); };
  draw();
  return { set(k) { amount = k; }, update(dt) { time += dt; draw(); }, reset() { time = 0; amount = 1; draw(); } };
}

export function createUnfairFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const own = shapesOf(THREE, kit), P = UNFAIR_PLACES, set = createPropSet(THREE, scene, sound);

  set.prop('hammock', 'Empty hammock', P.hammock, .6, { y: 1, radius: 1.5 }, 'soft', object => {
    const { pipe } = own(object); for (const s of [-1, 1]) pipe(DARK, s * 1.4, 1, 0, .09, .12, 2, 7);
    const swing = addGroup(THREE, object, 'Hammock bed', 0, 1.6, 0), h = own(swing);
    for (let i = -5; i <= 5; i++) h.box(i % 2 ? 0xd8d0c0 : 0xa85a48, i * .23, -.9 + (i / 5) ** 2 * .6, 0, .24, .06, .66);
    return (k, t, phase) => { swing.rotation.x = .07 * Math.sin(t * .8) + .2 * k * Math.sin(phase * .2); };
  });

  set.prop('garden', 'Garden', P.garden, 0, { y: .35, radius: 1 }, 'grow', object => {
    const { ball, box, pipe } = own(object); for (const [x, z] of [[-.55, -.3], [.5, -.45], [-.35, .5]]) { ball(0x8a6440, x, .08, z, .36, .2, .36); pipe(0x6a7a3a, x, .34, z, .025, .03, .34, 5); ball(0x6a8a4a, x, .52, z, .18, .06, .12); }
    ball(0x8a6440, .35, .07, .35, .34, .18, .34); box(0x9a7248, .9, .05, .1, .08, .08, 1.1);
    const sprout = addGroup(THREE, object, 'Sprout', .35, .22, .35), s = own(sprout); s.pipe(0x5ac050, 0, .14, 0, .02, .03, .28, 5); for (const x of [-.1, .1]) s.ball(0x6ad060, x, .28, 0, .12, .04, .08);
    sprout.scale.setScalar(.35);
    return (k, t) => { sprout.scale.setScalar(.35 + .65 * k); sprout.rotation.z = .05 * Math.sin(t * 1.2); };
  });

  set.prop('hearth', 'Cold hearth', P.hearth, 0, { y: .5, radius: .9 }, 'soft', object => {
    const { pipe, ball } = own(object); for (let i = 0; i < 8; i++) ball(0x8a8078, Math.sin(i / 8 * TAU) * .6, .1, Math.cos(i / 8 * TAU) * .6, .18, .14, .18);
    pipe(0x4a4048, 0, .08, 0, .42, .46, .1, 12); pipe(0x9a5a34, 0, .72, 0, .5, .45, .09, 14); for (let i = 0; i < 3; i++) pipe(DARK, Math.sin(i / 3 * TAU) * .42, .4, Math.cos(i / 3 * TAU) * .42, .06, .06, .6, 6);
    const smoke = [0, 1, 2].map(i => { const puff = addGroup(THREE, object, 'Smoke', 0, .9, 0); own(puff).ball(0xc8ccd4, 0, 0, 0, .1); return puff; });
    const glow = addGroup(THREE, object, 'Ember', 0, .16, 0); own(glow).ball(0xff8a3a, 0, 0, 0, .14, .08, .14);
    return (k, t) => { glow.scale.setScalar(.3 + 1.3 * k); smoke.forEach((puff, i) => { const up = (t * .25 + i / 3) % 1; puff.position.set(.12 * Math.sin(t + i * 2), .85 + up * .9, 0); puff.scale.setScalar(Math.max(.01, Math.sin(up * Math.PI)) * (1 + k)); }); };
  });

  // Many ships of settlers, far out in the grey.
  set.prop('ships', 'Ships of the settlers', P.ships, -.2, { y: 2.6, radius: 8 }, 'soft', object => {
    const ships = [[0, 0, .7], [-9, -5, .55], [8, -4, .55], [-3, -10, .45], [14, -9, .45]].map(([x, z, size]) => { const ride = addGroup(THREE, object, 'Far ship', x, 0, z); ride.scale.setScalar(size); createShipModel(THREE, kit, ride, { band: 0x6a5a60, sail: 0xb8bcc4, cross: true }); return ride; });
    return (k, t) => ships.forEach((ride, i) => { ride.position.y = waveAt(P.ships[0] + i * 6, P.ships[1], t) - .1; ride.rotation.z = (.03 + .03 * k) * Math.sin(t * .7 + i); });
  }, { duration: 2.6 });

  return { targets: set.targets, update(dt) { set.update(dt); }, reset() { set.reset(); } };
}
