import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, createPropSet, lambert, lerp, shapesOf } from './props.js';

// Everybody who lives on the sea of scene 1, and what stands in it. The camera turns
// round Plip at 5.4 (7.9 in portrait): only low things may lie on that ring.
export const PLACES = Object.freeze({
  turtle: Object.freeze([3.9, 2.2]), fish: Object.freeze([-3.7, -3.2]), dolphins: Object.freeze([5.6, -9.8]), octopus: Object.freeze([-6.6, -8.6]), crab: Object.freeze([10.6, 1.4]),
  buoy: Object.freeze([-10.2, 1.6]), sailboat: Object.freeze([6, -24]), whale: Object.freeze([-20, -16]), palms: Object.freeze([19, 16]), lighthouse: Object.freeze([-20, 14]),
});
/** What the camera must clear: [place, radius, height]. */
const BULK = [['turtle', 1.1, .8], ['fish', 1.4, .6], ['dolphins', 3, 1.4], ['octopus', 1.5, 2.2], ['crab', 1.7, 2.6], ['buoy', 1.1, 3.4], ['sailboat', 3, 7], ['whale', 5, 3.4], ['palms', 5.5, 7.5], ['lighthouse', 3, 11]];
export const lifeGround = (x, z) => BULK.reduce((top, [name, r, height]) => (Math.hypot(x - PLACES[name][0], z - PLACES[name][1]) < r ? Math.max(top, height) : top), .45);

export function createSeaLife(THREE, scene, kit, sea, { sound = () => {}, places: P = PLACES } = {}) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), all = createPropSet(THREE, scene, sound), set = { ...all, prop: (id, ...rest) => { if (P[id]) all.prop(id, ...rest); } }; // a later scene takes some of them, at its own places
  const WHITE = 0xffffff, INK = 0x1c2333, RED = 0xe8503c, SUN = 0xffc93c, SAND = 0xf4dca4, WOOD = 0xb87a44;
  /** Two round eyes looking to +z. */
  const eyes = (ball, x, y, z, r) => { for (const s of [-1, 1]) { ball(WHITE, s * x, y, z, r); ball(INK, s * x * 1.02, y, z + r * .62, r * .58); ball(WHITE, s * x * 1.02 - r * .2, y + r * .25, z + r * 1.12, r * .16); } };
  /** A prop whose group `body` floats on the water, `sink` below it. */
  const floating = (id, name, yaw, hit, cue, sink, build, options) => set.prop(id, name, P[id], yaw, hit, cue, object => {
    const body = addGroup(THREE, object, `${name} body`), draw = build(body, object), [x, z] = P[id];
    return (k, t, phase, dt) => { body.position.y = sea.wave(x, z) - sink; const [lean, roll] = sea.slope(x, z); body.rotation.set(lean * .5, 0, roll * .5); draw(k, t, phase, dt); };
  }, options);

  // A green turtle paddles beside the drops; it claps its flippers and stretches its neck.
  floating('turtle', 'Turtle', -2.2, { y: .4, radius: 1.2 }, 'turtle', .02, body => {
    const { ball } = own(body); ball(0x3f8f5a, 0, .22, 0, .78, .42, .9); ball(0xe8dc9a, 0, .08, 0, .82, .2, .95);
    for (const [x, z, r] of [[0, 0, .3], [0, .5, .2], [0, -.5, .2], [.42, .24, .2], [-.42, .24, .2], [.42, -.26, .2], [-.42, -.26, .2]]) ball(0x5cb573, x, .63 - .42 * (x * x + z * z), z, r, .07, r);
    const head = addGroup(THREE, body, 'Turtle head', 0, .24, .86), h = own(head); h.ball(0x86cc7a, 0, .12, .24, .27, .25, .3); eyes(h.ball, .16, .2, .42, .08); h.ball(0xf4a0a8, .2, .08, .4, .05, .04, .03); h.ball(0xf4a0a8, -.2, .08, .4, .05, .04, .03);
    const fins = [[-1, .42, 1], [1, .42, 1], [-1, -.6, .6], [1, -.6, .6]].map(([s, z, size]) => { const fin = addGroup(THREE, body, 'Turtle flipper', s * .66, .1, z); own(fin).ball(0x6cbc6a, s * .42 * size, 0, -.12 * size, .5 * size, .07, .22 * size); return { fin, s }; });
    return (k, t, phase) => { head.position.y = .24 + .22 * k; head.rotation.set(-.1 - .35 * k, .3 * Math.sin(t * .8), .16 * k * Math.sin(phase * .7)); fins.forEach(({ fin, s }, i) => { fin.rotation.z = s * (.18 * Math.sin(t * 1.6 + i) + .75 * k * Math.sin(phase * .8) ** 2); fin.rotation.y = s * .3 * Math.sin(t * 1.6 + i + 1); }); };
  });

  // Little flying fish take turns to leap in a ring.
  set.prop('fish', 'Flying fish', P.fish, .4, { y: .6, radius: 1.5 }, 'fish', object => {
    const many = 7, bodies = createInstances(THREE, object, 'Fish bodies', new THREE.IcosahedronGeometry(.2, 1).scale(.6, .85, 1.7), lambert(THREE, WHITE), many), tails = createInstances(THREE, object, 'Fish tails', new THREE.ConeGeometry(.2, .3, 4).scale(.35, 1, 1).rotateX(Math.PI / 2).translate(0, 0, -.42), lambert(THREE, WHITE), many), wings = createInstances(THREE, object, 'Fish wings', new THREE.ConeGeometry(.12, .5, 4).scale(1, 1, .25).rotateZ(Math.PI / 2), lambert(THREE, 0xd8f4ff), many * 2), looks = createInstances(THREE, object, 'Fish eyes', new THREE.IcosahedronGeometry(.045, 1), lambert(THREE, INK), many * 2);
    for (let i = 0; i < many; i++) { const tint = [0xffa63d, 0x5ac8f0, 0xff7f9a][i % 3]; bodies.color(i, tint); tails.color(i, tint); }
    let swim = 0;
    return (k, t, phase, dt) => {
      swim = dt ? swim + dt * (.55 + 1.5 * k) : 0;
      for (let i = 0; i < many; i++) {
        const u = swim * .5 + i / many, a = u * TAU, hop = (u * 3) % 1, r = 1, x = Math.sin(a) * r, z = Math.cos(a) * r, y = sea.wave(P.fish[0] + x, P.fish[1] + z) - .3 + (.75 + .7 * k) * 4 * hop * (1 - hop), tilt = -.9 * (1 - 2 * hop), yaw = a + Math.PI / 2;
        bodies.put(i, [x, y, z], 1, [tilt, yaw, 0]); tails.put(i, [x, y, z], 1, [tilt, yaw, 0]);
        for (const s of [-1, 1]) { const c = Math.cos(yaw), n = Math.sin(yaw), n2 = (s + 1) / 2 + i * 2; wings.put(n2, [x + c * s * .26, y + .05, z - n * s * .26], 1, [tilt, s < 0 ? yaw : yaw + Math.PI, .3]); looks.put(n2, [x + c * s * .1 + n * .24, y + .05 - Math.sin(tilt) * .24, z - n * s * .1 + c * .24]); }
      }
    };
  });

  // Two dolphins: fins above the water, a leap every few seconds, many on a tap.
  set.prop('dolphins', 'Dolphins', P.dolphins, 0, { y: 1, radius: 2.6 }, 'dolphin', object => {
    const pod = [0x5a9ad0, 0x74b4e0].map((blue, i) => {
      const one = addGroup(THREE, object, 'Dolphin'), { ball } = own(one), size = i ? .85 : 1; one.rotation.order = 'YXZ'; one.scale.setScalar(size);
      ball(blue, 0, 0, 0, .38, .38, 1); ball(0xeef6fa, 0, -.13, .08, .3, .28, .84); ball(blue, 0, .05, .76, .28, .28, .34); ball(blue, 0, -.04, 1.14, .11, .08, .26); ball(blue, 0, .02, -1, .14, .15, .42);
      for (const s of [-1, 1]) { ball(INK, s * .23, .1, .9, .04, .05, .04); ball(blue, s * .4, -.17, .24, .3, .05, .15).rotation.z = -s * .5; ball(blue, s * .24, .02, -1.4, .28, .04, .14).rotation.y = -s * .5; }
      mesh(new THREE.ConeGeometry(.18, .5, 4).rotateX(-.5), matte(blue), 0, .45, -.08, .4, 1, 1, one); return one;
    });
    let swim = 0;
    return (k, t, phase, dt) => { swim = dt ? swim + dt * (.24 + .2 * k) : 0; pod.forEach((one, i) => { // each leap goes the other way, turning under water
      const u = swim + i * .42, lap = Math.floor(u), part = u - lap, way = lap % 2 ? -1 : 1, air = Math.min(1, part / .62), y = -1.7 + 4 * 3.4 * air * (1 - air), turn = Math.max(0, part - .62) / .38, back = way * (1 - 2 * turn), pitch = -Math.atan2(3.4 * 4 * (1 - 2 * air), 6);
      one.position.set(way * lerp(-2.8, 2.8, air), y, i * 1.3 - .6); one.rotation.set(pitch * (1 - 2 * turn), Math.PI / 2 * back, 0); }); };
  });

  // An octopus juggles three shells.
  floating('octopus', 'Octopus', .62, { y: 1.2, radius: 1.5 }, 'octopus', .1, body => {
    const { ball } = own(body), skin = 0xc06ad8, dots = 0xe2a4f0; ball(skin, 0, 1.15, 0, .82, .92, .78); ball(skin, 0, .4, 0, .66, .5, .62); eyes(ball, .3, 1, .66, .17); for (const s of [-1, 1]) ball(0xff9ac0, s * .5, .72, .52, .12, .08, .06);
    for (const [x, y, z, r] of [[-.4, 1.75, .3, .13], [.35, 1.8, .2, .1], [.05, 1.98, .1, .12], [.62, 1.4, .1, .1]]) ball(dots, x, y, z, r); mesh(new THREE.TorusGeometry(.14, .03, 6, 14, Math.PI).rotateZ(Math.PI), matte(INK), 0, .72, .69, 1, 1, 1, body);
    const arms = Array.from({ length: 6 }, (_, i) => { const a = (i - 2.5) * .62, root = addGroup(THREE, body, 'Octopus arm', Math.sin(a) * .5, .3, Math.cos(a) * .45, a); let parent = root; const joints = [0, 1, 2].map(n => { const joint = addGroup(THREE, parent, 'Octopus joint', 0, 0, n ? .42 : 0); own(joint).ball(n % 2 ? dots : skin, 0, 0, .22, .17 - n * .035, .17 - n * .035, .3); parent = joint; return joint; }); return joints; });
    const shells = [0xffd24a, 0xff8f7a, 0x7ae0d0].map(tint => { const one = addGroup(THREE, body, 'Juggled shell'), s = own(one); s.ball(tint, 0, 0, 0, .2, .16, .1); s.ball(WHITE, 0, -.1, .04, .08, .06, .08); return one; });
    return (k, t, phase) => { arms.forEach((joints, i) => joints.forEach((joint, n) => { joint.rotation.x = (n ? -.35 : -.25) + .16 * Math.sin(t * 1.5 + i * 1.3 + n * .8) - k * (i === 1 || i === 4 ? .5 : .22) - .1 * k * Math.sin(phase + i); }));
      shells.forEach((one, i) => { const u = (t * .4 + i / 3) % 1, a = u * TAU; one.position.set(Math.sin(a) * 1.1, 1.5 + (1 + .45 * k) * (.5 + .5 * Math.cos(a)) * 1.25, 1.1); one.rotation.z = t * 1.5; }); };
  });

  // A crab on a rock snips and dances sideways.
  set.prop('crab', 'Crab', P.crab, -1.7, { y: 1.5, radius: 1.5 }, 'crab', object => {
    const { ball } = own(object); ball(0x8a8298, 0, .1, 0, 1.6, .85, 1.45); ball(0x9c94a8, -.6, .35, .5, .8, .55, .7); ball(0x77708a, .8, -.1, .6, .8, .6, .7); ball(0x6cc48a, -.9, .5, .3, .4, .12, .3); ball(0xffa23f, .85, .52, .72, .2, .07, .2);
    const crab = addGroup(THREE, object, 'Crab body', 0, .95, 0), c = own(crab), red = 0xf0583c; c.ball(red, 0, .42, 0, .62, .38, .45); c.ball(0xffc09a, 0, .32, .12, .48, .24, .38); for (const s of [-1, 1]) { c.pipe(red, s * .22, .85, .2, .05, .06, .3); c.ball(WHITE, s * .22, 1.03, .22, .14); c.ball(INK, s * .22, 1.04, .33, .075); } mesh(new THREE.TorusGeometry(.12, .028, 6, 12, Math.PI).rotateZ(Math.PI), matte(INK), 0, .42, .5, 1, 1, 1, crab);
    const legs = []; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const leg = addGroup(THREE, crab, 'Crab leg', s * .5, .34, .22 - i * .22), l = own(leg).ball(0xd8452e, s * .26, -.12, 0, .3, .07, .07); l.rotation.z = -s * .55; legs.push({ leg, i, s }); }
    const claws = [-1, 1].map(s => { const claw = addGroup(THREE, crab, 'Crab claw', s * .6, .5, .3), q = own(claw); q.ball(red, s * .16, .14, .08, .1, .22, .1); q.ball(red, s * .24, .46, .12, .2, .24, .13); const pinch = addGroup(THREE, claw, 'Crab pincer', s * .24, .6, .12); own(pinch).ball(0xff7a5c, -s * .06, .12, 0, .08, .17, .08); return { claw, pinch, s }; });
    return (k, t, phase) => { crab.position.set(.38 * k * Math.sin(phase * .55), .95 + .06 * k * Math.abs(Math.sin(phase * .55)), 0); for (const { leg, i, s } of legs) leg.rotation.z = s * (.06 * Math.sin(t * 2 + i) + .3 * k * Math.sin(phase * .9 + i * 2)); for (const { claw, pinch, s } of claws) { claw.rotation.z = -s * (.1 + .12 * Math.sin(t * 1.1 + s) - .35 * k); pinch.rotation.z = s * (.25 + .25 * Math.sin(t * 1.4) + .35 * k * Math.sin(phase)); } };
  });

  // A red buoy with a gull on top, which flaps up and sits down again.
  floating('buoy', 'Buoy', 1.5, { y: 1.6, radius: 1.4 }, 'gull', .15, body => {
    const { ball, pipe } = own(body); pipe(RED, 0, .3, 0, .85, .95, .6, 16); pipe(WHITE, 0, .64, 0, .7, .85, .14, 16); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .8, bar = pipe(RED, Math.sin(a) * .36, 1.3, Math.cos(a) * .36, .05, .05, 1.4, 6); bar.rotation.set(-Math.cos(a) * .22, 0, Math.sin(a) * .22); } pipe(SUN, 0, 2, 0, .3, .3, .12, 14); ball(SUN, 0, 1.4, 0, .2);
    const gull = addGroup(THREE, body, 'Gull', 0, 2.06, 0), g = own(gull); g.ball(WHITE, 0, .34, 0, .27, .26, .46); g.ball(WHITE, 0, .72, .3, .2); eyes(g.ball, .11, .77, .42, .06); g.cone(0xffa52e, 0, .7, .62, .07, .28, 6).rotation.x = Math.PI / 2; g.ball(0x8a94a4, 0, .36, -.5, .12, .05, .2); for (const s of [-1, 1]) g.pipe(0xffa52e, s * .1, .06, 0, .025, .025, .16, 5);
    const wings = [-1, 1].map(s => { const wing = addGroup(THREE, gull, 'Gull wing', s * .22, .46, 0); own(wing).ball(0xb4bcc8, s * .34, 0, -.06, .42, .05, .22); own(wing).ball(0x4a5260, s * .74, 0, -.1, .16, .04, .13); return { wing, s }; });
    return (k, t, phase) => { gull.position.y = 2.06 + 1.1 * k; gull.rotation.y = .5 * Math.sin(t * .5); for (const { wing, s } of wings) wing.rotation.z = lerp(-s * 1.25, s * .55 * Math.sin(phase * 1.5), k); };
  });

  // A small sailing boat with a bear at the helm.
  floating('sailboat', 'Sailing boat', -.5, { y: 2.6, radius: 3 }, 'shipbell', .1, body => {
    const { ball, box, pipe } = own(body), hull = new THREE.CylinderGeometry(1, .62, 1.1, 14).scale(2.3, 1, 1.05); mesh(hull, matte(0xf0604a), 0, .45, 0, 1, 1, 1, body); pipe(WHITE, 0, 1.04, 0, 1, 1, .14, 14).scale.set(2.36, 1, 1.1); pipe(WOOD, 0, 1.1, 0, .9, .9, .08, 14).scale.set(2.3, 1, 1); pipe(WOOD, .1, 3.6, 0, .07, .1, 5.2, 8);
    const sails = addGroup(THREE, body, 'Sails', .1, 0, 0), sheet = (tint, points) => { const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))); mesh(new THREE.ShapeGeometry(shape), lambert(THREE, tint, { side: THREE.DoubleSide, emissive: 0x303030 }), 0, 0, 0, 1, 1, 1, sails); }; sheet(0xfffaf0, [[.15, 1.6], [2.2, 1.7], [.15, 6]]); sheet(0xffd24a, [[-.15, 1.7], [-1.8, 1.7], [-.15, 5.2]]); box(RED, .4, 6.35, 0, .6, .34, .04);
    const bear = addGroup(THREE, body, 'Bear sailor', 1.3, 1.1, .3, .4), b = own(bear), fur = 0xa8703c; b.ball(0x3f78c8, 0, .4, 0, .34, .42, .3); b.ball(fur, 0, 1, 0, .34, .32, .3); b.ball(0xe8c494, 0, .92, .26, .16, .12, .1); b.ball(INK, 0, .97, .36, .05); for (const s of [-1, 1]) { b.ball(fur, s * .25, 1.27, 0, .12); b.ball(INK, s * .12, 1.07, .27, .035); } b.pipe(WHITE, 0, 1.33, 0, .24, .22, .14, 12);
    const arm = addGroup(THREE, bear, 'Bear arm', .3, .62, 0); own(arm).ball(0x3f78c8, .1, .2, 0, .1, .26, .1); own(arm).ball(fur, .16, .46, 0, .11);
    return (k, t, phase) => { sails.rotation.y = .12 * Math.sin(t * .6) + .35 * k * Math.sin(phase * .4); arm.rotation.z = -.4 - .15 * Math.sin(t) + .55 * k * Math.sin(phase * .8); bear.position.y = 1.1 + .18 * k * Math.abs(Math.sin(phase * .6)); };
  });

  // The big whale breathes out a fountain.
  floating('whale', 'Whale', .9, { y: 1.4, radius: 4 }, 'whale', .5, body => {
    const { ball } = own(body), blue = 0x3f74b8; ball(blue, 0, 1, 0, 2.3, 1.7, 3.4); ball(0xdcecf6, 0, .45, .35, 2.1, 1.3, 3.15); eyes(ball, 1.75, 1.15, 2, .26); ball(0x355f9c, 0, 2.62, .9, .4, .12, .4);
    const tail = addGroup(THREE, body, 'Whale tail', 0, 1, -3); own(tail).ball(blue, 0, .2, -.7, .6, .5, 1.3); for (const s of [-1, 1]) own(tail).ball(blue, s * .8, .75, -1.9, 1, .16, .55).rotation.y = s * .4;
    const spray = createInstances(THREE, body, 'Whale spray', new THREE.IcosahedronGeometry(.16, 0), lambert(THREE, 0xe4f8ff, { emissive: 0x506874 }), 46);
    return (k, t) => { tail.rotation.x = .18 * Math.sin(t * .9) + .5 * k; const puff = Math.max(k, .35 * Math.max(0, Math.sin(t * .7)) ** 4); for (let i = 0; i < 46; i++) { const u = (t * .55 + i / 46) % 1, a = i * 2.39996, r = (.3 + 1.9 * chance(i)) * u; spray.put(i, [Math.sin(a) * r, 2.6 + (3.6 + chance(i + 7)) * 4 * .75 * u * (1 - u * .95) * Math.max(.25, puff), .9 + Math.cos(a) * r], Math.max(.0001, puff * Math.sin(Math.PI * u) * (1 + chance(i + 3)))); } };
  });

  // A little island with palms and a hammock; the palms bow and a coconut drops.
  set.prop('palms', 'Palm island', P.palms, -2.3, { y: 3, radius: 4.6 }, 'palms', object => {
    const { ball, box, cone, pipe } = own(object); ball(SAND, 0, -.6, 0, 5.4, 1.4, 4.6); ball(0x8ccc62, -.4, .12, -.6, 3.4, .9, 2.8); for (let i = 0; i < 7; i++) ball([0xb0a8a0, 0x98909a][i % 2], Math.sin(i * 2.3) * 4.4, .1, Math.cos(i * 2.3) * 3.7, .4 + .3 * chance(i), .35, .4); cone(0xff7f6a, 2.9, .72, 2, .18, .5, 6); box(0xffd24a, 2.1, .62, 2.6, .5, .3, .4);
    const palms = [[-1.6, -.6, 5.2, .16], [.9, -1.2, 6.2, -.1], [1.8, .6, 4.4, -.24]].map(([x, z, h, lean], n) => {
      const palm = addGroup(THREE, object, 'Palm', x, .7, z), top = addGroup(THREE, palm, 'Palm top', -Math.sin(lean) * h, Math.cos(lean) * h, 0), p = own(palm), q = own(top);
      for (let i = 0; i < 7; i++) { const u = (i + .5) / 7, ring = p.pipe(i % 2 ? 0xa87848 : 0x946638, -Math.sin(lean) * h * u, Math.cos(lean) * h * u, 0, .17, .22, h / 7 + .04, 8); ring.rotation.z = lean; }
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + n, near = q.ball(i % 2 ? 0x4fae4a : 0x66c054, Math.sin(a) * .8, .12, Math.cos(a) * .8, .26, .07, .85); near.rotation.set(.12, a, 0, 'YXZ'); const far = q.ball(i % 2 ? 0x46a044 : 0x5ab44c, Math.sin(a) * 1.85, -.3, Math.cos(a) * 1.85, .2, .06, .7); far.rotation.set(.62, a, 0, 'YXZ'); }
      for (let i = 0; i < 3; i++) q.ball(0x7a4c2a, Math.sin(i * 2.1) * .26, -.16, Math.cos(i * 2.1) * .26, .2); return { palm, n };
    });
    const nut = addGroup(THREE, object, 'Coconut', 2.3, .9, 1.7); own(nut).ball(0x7a4c2a, 0, 0, 0, .24);
    return (k, t, phase) => { for (const { palm, n } of palms) palm.rotation.z = .03 * Math.sin(t * .8 + n) + .13 * k * Math.sin(phase * .5 + n); nut.position.y = .9 + 1.3 * k * Math.abs(Math.sin(phase * .5)); };
  });

  // A lighthouse on its rock; the lamp turns faster and the keeper's flag jumps.
  set.prop('lighthouse', 'Lighthouse', P.lighthouse, 2, { y: 5, radius: 3 }, 'lighthouse', object => {
    const { ball, box, cone, pipe } = own(object); for (let i = 0; i < 8; i++) ball([0x8a8298, 0x9c94a8, 0x77708a][i % 3], Math.sin(i * .8) * 1.9, 0, Math.cos(i * .8) * 1.9, 1.2, .8, 1.1);
    for (let i = 0; i < 5; i++) pipe(i % 2 ? RED : 0xfffaf0, 0, 1.2 + i * 1.5, 0, 1.3 - (i + 1) * .11, 1.3 - i * .11, 1.5, 18); pipe(0x35404e, 0, 8.55, 0, 1.05, 1.05, .2, 18); pipe(0xfff0a0, 0, 9.15, 0, .52, .52, 1.05, 12); cone(RED, 0, 10.1, 0, .85, .9, 16); ball(SUN, 0, 10.65, 0, .16); box(WOOD, 0, 1.15, 1.28, .7, 1.2, .16); box(0x7ad0f0, 0, 4.2, 1.02, .4, .55, .14);
    const lamp = addGroup(THREE, object, 'Lighthouse lamp', 0, 9.15, 0), light = new THREE.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: .22, depthWrite: false, side: THREE.DoubleSide, fog: false }); for (const s of [-1, 1]) mesh(new THREE.ConeGeometry(1.4, 9, 12, 1, true).rotateX(-Math.PI / 2 * s).translate(0, 0, s * 4.9), light, 0, 0, 0, 1, 1, 1, lamp).name = 'Lamp light';
    let turn = 0; return (k, t, phase, dt) => { turn = dt ? turn + dt * (.35 + 1.9 * k) : 0; lamp.rotation.y = turn; lamp.scale.set(1 + .6 * k, 1 + .6 * k, 1 + .2 * k); };
  });

  // Gulls that sail through the sky all day.
  const flock = [0, 1, 2, 3].map(i => { const gull = addGroup(THREE, scene, 'Flying gull'), g = own(gull); g.ball(WHITE, 0, 0, 0, .13, .12, .4); g.cone(0xffa52e, 0, 0, .46, .05, .16, 5).rotation.x = Math.PI / 2; const wings = [-1, 1].map(s => { const wing = addGroup(THREE, gull, 'Flying wing', s * .08, .04, 0); own(wing).ball(0xe4eaf0, s * .45, 0, -.04, .48, .04, .17); own(wing).ball(0x5a6270, s * .92, 0, -.08, .14, .035, .1); return { wing, s }; }); return { gull, wings, i }; });
  let time = 0;
  const fly = () => { for (const { gull, wings, i } of flock) { const a = time * (.12 + .02 * i) + i * 1.7, r = 13 + i * 2.6; gull.position.set(Math.sin(a) * r, 6.2 + i * .8 + .5 * Math.sin(time * .5 + i), Math.cos(a) * r); gull.rotation.set(0, a + Math.PI / 2, -.18); const beat = .16 + .5 * Math.sin(time * 5 + i) * (.5 + .5 * Math.sin(time * .6 + i * 2)); for (const { wing, s } of wings) wing.rotation.z = s * beat; } };
  return { targets: set.targets, update(dt) { time += dt; set.update(dt); fly(); }, reset() { time = 0; set.reset(); fly(); } };
}
