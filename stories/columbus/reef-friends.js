import { addGroup } from '../../core/geometry.js';
import { createShipModel, waveAt } from './harbour.js';
import { HOUSES, ISLAND, PALMS } from './island.js';
import { TAU, chance, createInstances, createPropSet, lerp, shapesOf } from './props.js';

// The night on the reef off Hispaniola: the tilted Santa María, the canoes that go and come,
// the cargo saved on the beach, and the moon over it all. Inside the camera's ring all is low.
export const REEF_PLACES = Object.freeze({
  wreck: Object.freeze([-5, -22]), canoes: Object.freeze([6, -14]), chest: Object.freeze([-3, -2.6]), cargo: Object.freeze([7.6, -7]),
  torch: Object.freeze([3.4, -3]), crab: Object.freeze([-3, 2.4]), moon: Object.freeze([24, -62]),
});
const BULK = [['chest', .9, .9], ['cargo', 2, 2], ['torch', .6, 2.1], ['crab', .7, .5], ['wreck', 8, 9]];
export const friendsGround = (x, z) => Math.max(z < ISLAND.shore ? ISLAND.sea : 0,
  ...BULK.map(([id, r, height]) => (Math.hypot(x - REEF_PLACES[id][0], z - REEF_PLACES[id][1]) < r ? height : -1)),
  ...PALMS.map(([px, pz]) => (Math.hypot(x - px, z - pz) < 2 ? 6 : -1)), ...HOUSES.map(([px, pz]) => (Math.hypot(x - px, z - pz) < 3 ? 5 : -1)));

const WOOD = 0xa87848, DARK = 0x6a4428, SKIN = 0xb8764c, INK = 0x2a1f22;

/** A sky of deep blue with stars. */
export function createNight(THREE, scene) {
  const R = 95, geometry = new THREE.SphereGeometry(R, 24, 18), at = geometry.attributes.position, colors = [], c = new THREE.Color(), low = new THREE.Color(0x35548a), high = new THREE.Color(0x0a1234);
  for (let i = 0; i < at.count; i++) { c.copy(low).lerp(high, Math.min(1, Math.max(0, at.getY(i) / R) / .6)); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); dome.name = 'Sky dome'; dome.renderOrder = -2; scene.add(dome);
  const stars = createInstances(THREE, addGroup(THREE, scene, 'Stars'), 'Star field', new THREE.OctahedronGeometry(1), new THREE.MeshBasicMaterial({ color: 0xfff6d0, fog: false }), 150);
  for (let i = 0; i < 150; i++) { const a = chance(i + 3) * TAU, up = .12 + 1.2 * chance(i + 210), r = 88, s = .2 + .3 * chance(i + 71) ** 3; stars.put(i, [Math.sin(a) * Math.cos(up) * r, Math.sin(up) * r, Math.cos(a) * Math.cos(up) * r], [s, s, s]); }
}

export function createReefFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh } = kit, own = shapesOf(THREE, kit), P = REEF_PLACES, set = createPropSet(THREE, scene, sound);
  // Set by the scene: how far the ship has leaned over, how much cargo is ashore, how hard the canoes paddle.
  const state = { tilt: 1, saved: 1, hurry: 0 };
  const flat = color => new THREE.MeshBasicMaterial({ color, fog: false });

  set.prop('wreck', 'Santa Maria', P.wreck, .35, { y: 3.4, radius: 5 }, 'creak', object => {
    const ride = addGroup(THREE, object, 'Wreck hull'); ride.scale.setScalar(1.15); const { flag } = createShipModel(THREE, kit, ride, { band: 0xd8452e, cross: true });
    const rocks = own(object); for (const [x, z, s] of [[-3.6, 1, 1.4], [2.8, 1.4, 1.1], [.4, -1.6, 1.7], [4.4, -.6, .8]]) rocks.ball(0x46506a, x, -.3, z, s, s * .7, s);
    return (k, t, phase) => { ride.rotation.set(.34 * state.tilt + .06 * k * Math.sin(phase * .4), 0, .14 * state.tilt + .01 * Math.sin(t)); ride.position.y = -.35 * state.tilt; flag.rotation.y = .3 * Math.sin(t * 2.4); };
  }, { duration: 2.6 });

  // Three canoes that go out to the ship and come back.
  set.prop('canoes', 'Canoes', P.canoes, 0, { y: .8, radius: 3 }, 'paddle', object => {
    let row = 0;
    const boats = [[-5.5, 0], [0, 2.1], [5.5, 4.2]].map(([x, phase]) => {
      const boat = addGroup(THREE, object, 'Canoe', x, -.1, 0), b = own(boat); b.ball(WOOD, 0, .12, 0, .5, .3, 1.8); b.ball(DARK, 0, .32, 0, .34, .08, 1.45); b.box(0xc89a5c, 0, .55, -.5, .5, .4, .45);
      const paddlers = [-.05, .8].map(z => { const one = addGroup(THREE, boat, 'Paddler', 0, .36, z), p = own(one); p.pipe(SKIN, 0, .3, 0, .14, .18, .55, 8); p.ball(SKIN, 0, .76, 0, .19); p.ball(INK, 0, .85, -.04, .2, .14, .2); p.pipe(0xf4ead2, 0, .06, 0, .19, .2, .16, 8); const oar = addGroup(THREE, one, 'Paddle', .3, .35, 0), o = own(oar); o.box(DARK, 0, 0, 0, .05, 1, .05); o.ball(DARK, 0, -.55, 0, .04, .2, .12); return oar; });
      return { boat, paddlers, x, phase };
    });
    return (k, t, phase, dt) => { row += dt * (.3 + .35 * Math.max(k, state.hurry)); boats.forEach(({ boat, paddlers, x, phase: own_ }) => { const go = .5 - .5 * Math.cos(row + own_); boat.position.set(x + lerp(0, -3, go), -.1 + waveAt(x, P.canoes[1], t) - ISLAND.sea - .15, lerp(3, -4.5, go)); paddlers.forEach((oar, i) => { oar.rotation.x = .5 * Math.sin(t * 3 + i + own_); }); }); };
  });

  // The cargo, saved one piece after another.
  set.prop('cargo', 'Saved cargo', P.cargo, -.3, { y: .9, radius: 1.7 }, 'barrels', object => {
    const pieces = [[-.8, .35, 0, 'barrel'], [.1, .35, .3, 'crate'], [1, .35, -.1, 'barrel'], [-.35, 1.05, .1, 'crate'], [.6, 1.05, .1, 'sack'], [.1, 1.65, 0, 'sack']].map(([x, y, z, kind]) => {
      const one = addGroup(THREE, object, 'Cargo piece', x, y, z), o = own(one);
      if (kind === 'barrel') { o.pipe(WOOD, 0, 0, 0, .36, .36, .7, 12); for (const at of [-.24, .24]) o.pipe(0x5a5a66, 0, at, 0, .38, .38, .07, 12); } else if (kind === 'crate') { o.box(0xb98250, 0, 0, 0, .8, .66, .7); o.box(DARK, 0, 0, 0, .83, .1, .73); } else { o.ball(0xd8c096, 0, 0, 0, .42, .34, .36); o.ball(0xb89a6a, 0, .36, 0, .1); }
      return { one, y };
    });
    return (k, t, phase) => pieces.forEach(({ one, y }, i) => { const here = Math.max(.001, Math.min(1, state.saved * pieces.length - i)); one.visible = here > .002; one.scale.setScalar(here); one.position.y = y + .25 * k * Math.sin(phase * .4 + i) ** 2; });
  });

  set.prop('chest', 'Sea chest', P.chest, .5, { y: .5, radius: .85 }, 'clink', object => {
    const { box } = own(object); box(WOOD, 0, .28, 0, 1.1, .56, .7); for (const x of [-.4, .4]) box(0x4a4048, x, .28, 0, .09, .58, .72);
    const lid = addGroup(THREE, object, 'Chest lid', 0, .58, -.35), l = own(lid); l.box(DARK, 0, .06, .35, 1.14, .12, .74); l.box(0xf0c860, 0, .02, .73, .16, .16, .04);
    const charts = addGroup(THREE, object, 'Charts', 0, .4, 0), c = own(charts); for (let i = 0; i < 4; i++) c.pipe(0xf6e2b4, -.3 + .2 * i, chance(i) * .1, 0, .07, .07, .55, 8).rotation.x = Math.PI / 2;
    return (k, t, phase) => { lid.rotation.x = -1.3 * k; charts.position.y = .4 + .45 * k + .06 * k * Math.sin(phase * .5); };
  });

  set.prop('torch', 'Torch', P.torch, 0, { y: 1.5, radius: .8 }, 'warm', object => {
    const { pipe, ball } = own(object); pipe(DARK, 0, .75, 0, .07, .1, 1.5, 7); pipe(0xc89a5c, 0, 1.52, 0, .2, .1, .22, 8); for (let i = 0; i < 5; i++) ball(0x8a8078, Math.sin(i / 5 * TAU) * .3, .1, Math.cos(i / 5 * TAU) * .3, .14, .12, .14);
    const flame = addGroup(THREE, object, 'Flame', 0, 1.62, 0); for (const [x, color, h] of [[-.07, 0xff8a2a, .42], [.08, 0xffb52e, .52], [0, 0xffe06a, .34]]) mesh(new THREE.ConeGeometry(.12, h, 6), flat(color), x, h / 2, 0, 1, 1, 1, flame);
    return (k, t) => { flame.scale.set(1 + .2 * k, 1 + .14 * Math.sin(t * 11) + .5 * k, 1 + .2 * k); };
  });

  set.prop('crab', 'Crab', P.crab, .4, { y: .25, radius: .7 }, 'clink', object => {
    const crab = addGroup(THREE, object, 'Crab body'), c = own(crab); c.ball(0xe8603a, 0, .2, 0, .3, .15, .22); for (const s of [-1, 1]) { c.ball(0xe8603a, s * .36, .28, .16, .11); c.ball(INK, s * .1, .36, .17, .04); for (let i = 0; i < 3; i++) c.box(0xc4402a, s * .34, .08, -.14 + i * .11, .2, .04, .04); }
    return (k, t, phase) => { crab.position.set(.4 * k * Math.sin(phase * .4), .3 * k * Math.sin(phase * .5) ** 2, 0); crab.rotation.y = .15 * Math.sin(t * .9); };
  });

  set.prop('moon', 'Moon', P.moon, 0, { y: 0, radius: 6 }, 'stars', object => {
    object.position.y = 24; object.lookAt(0, 1, 0); const disc = (name, tint, r, x, y, z, from = 0, sweep = TAU) => { const one = mesh(new THREE.CircleGeometry(r, 30, from, sweep), flat(tint), x, y, z, 1, 1, 1, object); one.name = name; };
    disc('Moon disc', 0xfff2c0, 3.8, 0, 0, 0); for (const s of [-1, 1]) { disc('Moon eye', 0x6a5a3a, .4, s * 1.2, .5, .2); disc('Moon cheek', 0xffc8a0, .5, s * 2.1, -.5, .2); } disc('Moon smile', 0x6a5a3a, .9, 0, -.5, .2, Math.PI, Math.PI);
    return (k, t, phase) => { object.scale.setScalar(1 + .1 * k * Math.sin(phase * .4) ** 2 + .015 * Math.sin(t)); };
  });

  return { state, targets: set.targets, update(dt) { set.update(dt); }, reset() { Object.assign(state, { tilt: 1, saved: 1, hurry: 0 }); set.reset(); } };
}
