import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, createPropSet, lambert, shapesOf } from './props.js';

// What flies high above the sea in scene 2. Heights are measured from Plip, who floats
// `altitude` above the water. The camera turns at 5.4 (7.9 in portrait): keep that ring free.
export const SKY_PLACES = Object.freeze({ balloon: Object.freeze([8.6, -.6, -11.6]), kite: Object.freeze([-8.4, 2.6, -8.6]), cloud: Object.freeze([11, .8, 4.4]) });
/** Circles: radius, height, radians a second. */
export const FLIGHTS = Object.freeze({ gulls: Object.freeze({ radius: 12.5, height: 1.4, speed: -.17 }), plane: Object.freeze({ radius: 19, height: 4.6, speed: .24 }) });

export function createSkyLife(THREE, world, kit, altitude, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), set = createPropSet(THREE, world, sound), WHITE = 0xffffff, INK = 0x1c2333, RED = 0xe8503c, SUN = 0xffc93c;
  const smile = (parent, x, y, z, r) => mesh(new THREE.TorusGeometry(r, r * .2, 6, 14, Math.PI).rotateZ(Math.PI), matte(INK), x, y, z, 1, 1, 1, parent);

  // A striped balloon with a rabbit in its basket.
  set.prop('balloon', 'Hot-air balloon', [SKY_PLACES.balloon[0], SKY_PLACES.balloon[2]], -.6, { y: 2.8, radius: 2.8 }, 'burner', object => {
    object.position.y = altitude + SKY_PLACES.balloon[1]; const ship = addGroup(THREE, object, 'Balloon ship'), { ball, box, pipe } = own(ship), stripes = [RED, SUN, 0x4ab4e8, WHITE];
    for (let i = 0; i < 16; i++) mesh(new THREE.SphereGeometry(2.1, 3, 14, i / 16 * TAU, TAU / 16).scale(1, 1.14, 1), lambert(THREE, stripes[i % 4], { side: THREE.DoubleSide }), 0, 4.2, 0, 1, 1, 1, ship); pipe(0xb84030, 0, 2, 0, .8, .46, .5, 16);
    for (const x of [-.42, .42]) for (const z of [-.42, .42]) box(0x8a6a44, x, 1.2, z, .035, 1.4, .035); box(0xc08a4c, 0, .3, 0, 1.15, .8, 1.15); for (const y of [.12, .42]) box(0xa87238, 0, y, 0, 1.19, .08, 1.19); box(0x8a5a30, 0, .72, 0, 1.26, .1, 1.26); for (const s of [-1, 1]) ball(0xe8c890, s * .72, .3, .1, .15, .22, .15);
    const flame = addGroup(THREE, ship, 'Balloon flame', 0, 1.62, 0), hot = new THREE.MeshBasicMaterial({ color: 0xff9a2e }); mesh(new THREE.ConeGeometry(.17, .6, 8).translate(0, .3, 0), hot, 0, 0, 0, 1, 1, 1, flame).name = 'Flame';
    const rabbit = addGroup(THREE, ship, 'Rabbit', 0, .78, .2), r = own(rabbit); r.ball(0x5cb86a, 0, .05, 0, .26, .3, .22); r.ball(0xf6ece0, 0, .46, 0, .26, .25, .24); r.ball(0xffa0b4, 0, .44, .24, .04); for (const s of [-1, 1]) { r.ball(INK, s * .1, .52, .21, .035); r.ball(0xf6ece0, s * .11, .86, -.02, .07, .24, .06); r.ball(0xffb8c8, s * .11, .86, .03, .035, .17, .03); } smile(rabbit, 0, .38, .23, .05);
    const arm = addGroup(THREE, rabbit, 'Rabbit arm', .22, .16, .06); own(arm).ball(0xf6ece0, .06, .2, 0, .07, .22, .07);
    return (k, t, phase) => { ship.position.y = .3 * Math.sin(t * .5) + 1.5 * k; ship.rotation.z = .03 * Math.sin(t * .7); flame.scale.set(1, .25 + .15 * Math.sin(t * 5) + 1.6 * k, 1); arm.rotation.z = -.5 - .2 * Math.sin(t * 1.4) + .55 * k * Math.sin(phase * .9); };
  }, { duration: 3 });

  // A bright kite with a long tail; its string leads down to the island.
  set.prop('kite', 'Kite', [SKY_PLACES.kite[0], SKY_PLACES.kite[2]], .6, { y: 0, radius: 1.8 }, 'kite', object => {
    object.position.y = altitude + SKY_PLACES.kite[1]; const kite = addGroup(THREE, object, 'Kite body'), { ball, box } = own(kite), sheet = (tint, points) => { const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))); mesh(new THREE.ShapeGeometry(shape), lambert(THREE, tint, { side: THREE.DoubleSide, emissive: 0x2c2c2c }), 0, 0, 0, 1, 1, 1, kite); };
    sheet(0xff6f8a, [[0, 1.4], [-1, .3], [0, .3]]); sheet(SUN, [[0, 1.4], [0, .3], [1, .3]]); sheet(0x58c8a8, [[-1, .3], [0, -1.5], [0, .3]]); sheet(0x5aa8f0, [[0, .3], [0, -1.5], [1, .3]]); box(0xa87848, 0, -.05, -.04, .06, 2.9, .05); box(0xa87848, 0, .3, -.04, 2, .06, .05); for (const s of [-1, 1]) { ball(WHITE, s * .28, .45, .05, .15, .17, .06); ball(INK, s * .26, .43, .1, .08, .1, .05); } smile(kite, 0, .12, .06, .17);
    const tail = createInstances(THREE, object, 'Kite tail', new THREE.OctahedronGeometry(.2, 0).scale(1, .6, .4), lambert(THREE, WHITE), 12); for (let i = 0; i < 12; i++) tail.color(i, [0xff6f8a, SUN, 0x58c8a8, 0x5aa8f0][i % 4]);
    const string = mesh(new THREE.CylinderGeometry(.018, .018, altitude, 4).translate(0, -altitude / 2, 0), matte(0xf4f0e4), 0, .2, -.1, 1, 1, 1, object); string.name = 'Kite string'; string.rotation.set(.5, 0, -.3);
    return (k, t, phase) => { const x = .5 * Math.sin(t * .7) + 1.1 * k * Math.sin(phase * .55), y = .35 * Math.sin(t * .9) + 1 * k * Math.sin(phase * .55 + 1.2); kite.position.set(x, y, 0); kite.rotation.z = -.25 * Math.sin(t * .7) - .5 * k * Math.sin(phase * .55); string.position.set(x, y + .2, -.1); for (let i = 0; i < 12; i++) { const u = (i + 1) / 12; tail.put(i, [x + (.2 + .6 * u) * Math.sin(t * 2 - i * .55) * u - x * .3 * u, y - 1.5 - 3 * u, .2 * Math.cos(t * 1.6 - i * .5) * u], 1 - .4 * u, [0, t + i, 0]); } };
  });

  // A sleepy little cloud: tapped, it swells up and lets a few drops fall.
  set.prop('cloud', 'Little cloud', [SKY_PLACES.cloud[0], SKY_PLACES.cloud[2]], -1.95, { y: 0, radius: 1.9 }, 'cloudy', object => {
    object.position.y = altitude + SKY_PLACES.cloud[1]; const cloud = addGroup(THREE, object, 'Cloud body'), white = lambert(THREE, WHITE, { emissive: 0x707880 }); for (const [x, y, z, r] of [[0, .1, 0, 1], [-1, -.1, 0, .72], [1.05, -.08, 0, .76], [-.45, .6, -.1, .72], [.5, .65, -.1, .78], [-1.6, -.25, 0, .42], [1.7, -.22, 0, .44]]) mesh(kit.round, white, x, y, z, r, r * .86, r * .9, cloud);
    const q = own(cloud), lids = [-1, 1].map(s => { const eye = addGroup(THREE, cloud, 'Cloud eye', s * .34, .22, .86); own(eye).ball(INK, 0, 0, 0, .09, .13, .05); return eye; }); smile(cloud, 0, 0, .9, .12); for (const s of [-1, 1]) q.ball(0xffb4c4, s * .58, .02, .8, .13, .08, .05);
    const drops = createInstances(THREE, object, 'Cloud drops', new THREE.IcosahedronGeometry(.09, 0).scale(.7, 1.3, .7), lambert(THREE, 0x6cc4f4, { emissive: 0x103040 }), 14);
    return (k, t, phase) => { cloud.position.y = .18 * Math.sin(t * .6); cloud.scale.set(1 + .16 * k + .02 * Math.sin(t), 1 + .22 * k + .02 * Math.sin(t + 1), 1 + .16 * k); cloud.rotation.z = .1 * k * Math.sin(phase * .6); for (const eye of lids) eye.scale.y = .2 + .8 * k; for (let i = 0; i < 14; i++) { const u = (t * .9 + chance(i)) % 1; drops.put(i, [-1.2 + 2.4 * chance(i + 5), -.8 - 3 * u * u, .5 * (chance(i + 9) - .5)], Math.max(.0001, k * Math.sin(Math.PI * u))); } };
  });

  /** A flyer on a circle; `turn` is where on it. */
  const circling = (id, name, hit, cue, start, build, options) => set.prop(id, name, [0, 0], 0, hit, cue, object => {
    const { radius, height, speed } = FLIGHTS[id], draw = build(object); let turn = start;
    return (k, t, phase, dt) => { turn = dt ? turn + dt * speed : start; object.position.set(Math.sin(turn) * radius, altitude + height + .4 * Math.sin(t * .5), Math.cos(turn) * radius); object.rotation.y = turn + Math.sign(speed) * Math.PI / 2; draw(k, t, phase, dt); };
  }, options);

  // Three gulls in a row; tapped, they flap and roll.
  circling('gulls', 'Gulls', { y: 0, radius: 2 }, 'gull', 3.7, object => {
    const flock = [[0, 0, .9], [-1.15, .3, -.5], [1.15, .2, -.5]].map(([x, y, z], i) => { const gull = addGroup(THREE, object, 'High gull', x, y, z), g = own(gull); gull.scale.setScalar(1.3); g.ball(WHITE, 0, 0, 0, .2, .18, .46); g.ball(WHITE, 0, .14, .42, .17); g.cone(0xffa52e, 0, .12, .66, .06, .22, 6).rotation.x = Math.PI / 2; for (const s of [-1, 1]) g.ball(INK, s * .1, .18, .54, .03); g.ball(0x8a94a4, 0, .02, -.5, .12, .04, .18); const wings = [-1, 1].map(s => { const wing = addGroup(THREE, gull, 'High wing', s * .14, .06, 0), w = own(wing); w.ball(0xdce4ec, s * .4, 0, -.04, .44, .04, .2); w.ball(0x4a5260, s * .82, 0, -.1, .15, .035, .11); return { wing, s }; }); return { gull, wings, i, y }; });
    return (k, t, phase) => { for (const { gull, wings, i, y } of flock) { gull.position.y = y + .12 * Math.sin(t * 1.1 + i) + .8 * k * Math.sin(phase * .5 + i) ** 2; gull.rotation.z = .5 * k * Math.sin(phase * .5 + i); const beat = .15 + .22 * Math.sin(t * 3 + i) + .45 * k * Math.sin(phase * 1.1 + i); for (const { wing, s } of wings) wing.rotation.z = s * beat; } };
  });

  // A small red plane; tapped, it rocks its wings and leaves a trail of coloured puffs.
  circling('plane', 'Little plane', { y: 0, radius: 2.2 }, 'propeller', 2.2, object => {
    const plane = addGroup(THREE, object, 'Plane body'), { ball, box, cone } = own(plane); ball(RED, 0, 0, 0, .52, .52, 1.5); ball(WHITE, 0, -.1, .1, .48, .44, 1.3); ball(SUN, 0, 0, 1.35, .34, .34, .3); box(RED, 0, .52, .35, 4, .1, .8); box(RED, 0, -.3, .35, 3.4, .1, .7); for (const s of [-1, 1]) { box(WHITE, s * 1.3, .1, .35, .07, .8, .07); ball(INK, s * .42, -.68, .6, .1, .2, .2); } box(RED, 0, .1, -1.4, 1.4, .08, .45); box(SUN, 0, .42, -1.45, .08, .7, .45);
    ball(0xf0b890, 0, .82, -.35, .25); ball(0x8a5a34, 0, .92, -.38, .26, .22, .25); for (const s of [-1, 1]) ball(0x9adcf8, s * .1, .84, -.12, .08, .08, .04); ball(WHITE, .1, .62, -.62, .1, .08, .3); cone(SUN, 0, 0, 1.72, .12, .2).rotation.x = Math.PI / 2;
    const blades = addGroup(THREE, plane, 'Propeller', 0, 0, 1.68), disc = new THREE.MeshBasicMaterial({ color: 0xdcecf4, transparent: true, opacity: .5, depthWrite: false, side: THREE.DoubleSide }); mesh(new THREE.CircleGeometry(.8, 20), disc, 0, 0, 0, 1, 1, 1, blades).name = 'Propeller disc'; own(blades).box(0x8a5a34, 0, 0, .02, 1.5, .1, .04);
    const trail = createInstances(THREE, object, 'Plane trail', new THREE.IcosahedronGeometry(.3, 1), lambert(THREE, WHITE, { emissive: 0x505050 }), 18); for (let i = 0; i < 18; i++) trail.color(i, [0xff9ab0, 0xffe08a, 0xa8e8c0, 0xa8d4ff][i % 4]);
    return (k, t, phase) => { plane.rotation.z = -.2 + .06 * Math.sin(t * .9) + .5 * k * Math.sin(phase * .55); plane.position.y = .5 * k * Math.sin(phase * .4); blades.rotation.z = t * 5; for (let i = 0; i < 18; i++) { const u = (t * .7 + i / 18) % 1; trail.put(i, [.35 * Math.sin(i * 2.1) * u, .3 * Math.cos(i * 1.7) * u, -1.8 - 6.5 * u], Math.max(.0001, Math.max(k, .12) * Math.sin(Math.PI * Math.min(1, u * 1.1)) * (.6 + u))); } };
  });

  // Small clouds between the sea and Plip: they pass by on the way up and lie below in play.
  const puffs = [], cloud = lambert(THREE, WHITE, { emissive: 0x747c86 });
  for (let i = 0; i < 15; i++) { const a = i * 2.39996 + .5, r = 13 + 24 * chance(i), y = altitude * (.3 + .52 * chance(i + 20)), s = .8 + 1.1 * chance(i + 40); for (const [x, up, size] of [[-1.5, 0, .8], [-.4, .35, 1.2], [.9, .15, 1], [1.9, -.1, .6]]) puffs.push([[Math.sin(a) * r + x * s, y + up * s, Math.cos(a) * r + .3 * x * s], [size * s, size * s * .6, size * s * .85]]); }
  const drift = addGroup(THREE, world, 'Small clouds'), all = createInstances(THREE, drift, 'Small cloud puffs', new THREE.IcosahedronGeometry(1, 1), cloud, puffs.length); puffs.forEach(([at, size], i) => all.put(i, at, size));
  return { targets: set.targets, update(dt) { set.update(dt); drift.rotation.y += dt * .012; }, reset() { set.reset(); drift.rotation.y = 0; } };
}
