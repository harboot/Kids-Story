import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { CAN, groundAt } from './garden.js';
import { TAU, chance, createInstances, lambert } from './props.js';

// Otto the snail and the small animals and plants of the garden, each a tappable prop.
const face = (kit, parent, { x = .09, y = 0, z = 0, size = .07, blush = true }) => {
  const { mesh, round, matte } = kit;
  for (const s of [-1, 1]) { mesh(round, matte(0xffffff), s * x, y, z, size, size * 1.2, size * .6, parent); mesh(round, matte(0x241c28), s * x * .95, y, z + size * .42, size * .58, size * .78, size * .34, parent); mesh(round, matte(0xffffff), s * x * .8, y + size * .35, z + size * .72, size * .2, size * .22, size * .12, parent); if (blush) mesh(round, matte(0xff9a90), s * x * 1.5, y - size * 1.15, z - size * .1, size * .45, size * .3, size * .25, parent); }

};

/** Otto: a round amber shell, a soft body and eyes on stalks. `[x, y, z]` is where he sits. */
export function addOtto(THREE, set, kit, at, yaw) {
  return set.prop('otto', 'Otto', at, yaw, { y: .75, radius: 1 }, 'giggle', object => {
    object.scale.setScalar(.84);
    const { mesh, round, matte } = kit, skin = matte(0xf0c898), body = addGroup(THREE, object, 'Otto body'), front = addGroup(THREE, body, 'Otto front', 0, .26, .5), shell = addGroup(THREE, body, 'Otto shell', 0, .74, -.16);
    mesh(round, skin, 0, .13, -.05, .3, .14, .82, body); mesh(round, matte(0xe0b080), 0, .06, -.05, .36, .06, .9, body);
    // The shell: a coil of rounded parts that grows from the middle outward.
    for (let i = 0; i < 26; i++) { const u = i / 25, a = u * TAU * 2.1, r = .1 + .37 * u; for (const s of [-1, 1]) mesh(round, matte([0xe88a3c, 0xf4a850, 0xd87434][Math.floor(i / 2) % 3]), s * (.2 - .1 * u), Math.cos(a) * r, Math.sin(a) * r, .13 + .06 * u, .1 + .09 * u, .1 + .09 * u, shell); }
    mesh(round, matte(0xffd890), 0, 0, 0, .36, .11, .11, shell);
    mesh(round, skin, 0, .12, .08, .24, .32, .24, front); mesh(round, skin, 0, .36, .16, .25, .23, .23, front);
    mesh(new THREE.TorusGeometry(.075, .014, 4, 10, Math.PI).rotateZ(Math.PI), matte(0xa8604a), 0, .32, .385, 1, 1, 1, front);
    for (const s of [-1, 1]) mesh(round, matte(0xff9a80), s * .16, .33, .33, .045, .032, .03, front);
    const stalks = [-1, 1].map(s => { const stalk = addGroup(THREE, front, 'Otto stalk', s * .11, .5, .16); mesh(new THREE.CylinderGeometry(.04, .055, .42, 7).translate(0, .21, 0), skin, 0, 0, 0, 1, 1, 1, stalk); mesh(round, matte(0xffffff), 0, .48, 0, .12, .13, .12, stalk); mesh(round, matte(0x241c28), 0, .485, .075, .07, .085, .06, stalk); mesh(round, matte(0xffffff), -.025, .52, .125, .024, .026, .016, stalk); return { stalk, s }; });
    return (k, time, phase) => {
      const slide = .5 * Math.sin(time * .35);
      body.position.z = slide * .3; body.scale.z = 1 + .035 * Math.sin(time * 1.4); body.position.y = .22 * k * Math.sin(phase * .7) ** 2;
      shell.rotation.x = .05 * Math.sin(time * 1.4) + .22 * k * Math.sin(phase * .7); front.rotation.x = -.08 + .05 * Math.sin(time * .9) - .16 * k; front.rotation.y = .16 * Math.sin(time * .5);
      for (const { stalk, s } of stalks) stalk.rotation.set(.12 * Math.sin(time * .8 + s) - .1, 0, -s * (.24 + .06 * Math.sin(time * 1.1) + .24 * k * (.5 + .5 * Math.sin(phase * .8))));
    };
  });
}

/** Dewdrops on the edge of the egg's leaf: `leaf` is their parent, `spots` where they sit. */
export function addDew(THREE, set, kit, spots, middle) {
  const look = new THREE.MeshLambertMaterial({ color: 0xc8f0ff, emissive: 0x3a7a98 });
  return set.prop('dew', 'Dewdrops', middle, 0, { y: 0, radius: 1 }, 'drip', object => {
    const drops = spots.map(([x, y, z, r], i) => { const drop = addGroup(THREE, object, 'Dewdrop', x - middle[0], y - middle[1], z - middle[2]); kit.mesh(new THREE.IcosahedronGeometry(r, 3), look, 0, r * .7, 0, 1, .86, 1, drop); kit.mesh(kit.round, kit.matte(0xffffff), -r * .4, r * 1.2, r * .5, r * .16, r * .2, r * .12, drop); return { drop, i }; });
    return (k, time, phase) => { for (const { drop, i } of drops) { const wobble = .03 * Math.sin(time * 1.7 + i) + .2 * k * Math.sin(phase * 1.2 - i * .9); drop.scale.set(1 - wobble * .5, 1 + wobble, 1 - wobble * .5); } };
  });
}

/** Everybody else round the plant; `only` picks some of them by id. */
export function addCritters(THREE, all, kit, only) {
  const set = { prop: (id, ...rest) => (!only || only.includes(id) ? all.prop(id, ...rest) : null) };
  const { mesh, round, box, matte } = kit, on = (x, z, up = 0) => [x, groundAt(x, z) + up, z], tube = (points, r, tint, parent) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), 12, r, 6), matte(tint), 0, 0, 0, 1, 1, 1, parent);

  set.prop('bee', 'Bee', [8, 4.4, -5.6], -.9, { y: 0, radius: 1.1 }, 'buzz', object => {
    object.scale.setScalar(.88);
    const bee = addGroup(THREE, object, 'Bee body'), glass = lambert(THREE, 0xe8f8ff, { side: THREE.DoubleSide, emissive: 0x4a5a64 });
    mesh(round, matte(0xffcc3a), 0, 0, .1, .44, .42, .4, bee); mesh(round, matte(0x33262c), 0, 0, -.14, .43, .41, .22, bee); mesh(round, matte(0xffcc3a), 0, 0, -.34, .38, .36, .22, bee); mesh(round, matte(0x33262c), 0, 0, -.54, .27, .26, .2, bee);
    mesh(round, matte(0xffd860), 0, .06, .52, .33, .32, .28, bee); face(kit, bee, { x: .13, y: .1, z: .75, size: .085 });
    for (const s of [-1, 1]) { tube([[s * .1, .32, .6], [s * .16, .5, .72], [s * .24, .56, .86]], .018, 0x33262c, bee); mesh(round, matte(0x33262c), s * .24, .56, .87, .04, .04, .04, bee); }
    const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bee, 'Bee wing', s * .16, .36, 0); mesh(round, glass, s * .34, .03, -.08, .36, .02, .24, wing); return { wing, s }; });
    return (k, time, phase) => {
      bee.position.set(.7 * Math.sin(time * .6), .35 * Math.sin(time * 1.1) + .5 * k * Math.sin(phase * .5) ** 2, .5 * Math.sin(time * .47)); bee.rotation.set(.12 * Math.sin(time), .4 * Math.sin(time * .6 + 1.4), .1 * Math.sin(time * .9) + .4 * k * Math.sin(phase * .6));
      for (const { wing, s } of wings) wing.rotation.z = s * (.45 + .3 * Math.sin(time * 18));
    };
  });

  set.prop('grasshopper', 'Grasshopper', on(4.6, 1.6), -1.9, { y: .6, radius: .95 }, 'chirp', object => {
    object.scale.setScalar(.86);
    const body = addGroup(THREE, object, 'Grasshopper body', 0, .5, 0), green = matte(0x7ed04a), deep = matte(0x4ea23a);
    mesh(round, green, 0, 0, -.1, .2, .2, .6, body); mesh(round, matte(0xb4e87a), 0, -.07, -.1, .16, .15, .54, body); mesh(round, deep, 0, .12, -.25, .17, .1, .56, body); mesh(round, green, 0, .14, .52, .21, .23, .19, body); face(kit, body, { x: .1, y: .2, z: .67, size: .07 });
    for (const s of [-1, 1]) { tube([[s * .06, .34, .56], [s * .14, .58, .74], [s * .2, .64, 1]], .014, 0x4ea23a, body); for (const z of [.25, .02]) tube([[s * .14, -.06, z], [s * .36, .08, z + .06], [s * .42, -.48, z + .12]], .026, 0x4ea23a, body); }
    const legs = [-1, 1].map(s => { const leg = addGroup(THREE, body, 'Grasshopper leg', s * .2, 0, -.2); tube([[0, 0, 0], [s * .1, .42, -.34]], .06, 0x7ed04a, leg); tube([[s * .1, .42, -.34], [s * .12, -.48, -.62]], .028, 0x4ea23a, leg); return { leg, s }; });
    return (k, time, phase) => { const hop = Math.sin(phase * .5) ** 2 * k; body.position.y = .5 + .02 * Math.sin(time * 1.6) + .85 * hop; body.rotation.x = -.35 * hop; for (const { leg, s } of legs) leg.rotation.x = .06 * Math.sin(time * 1.2 + s) + .5 * hop; };
  });

  set.prop('pillbug', 'Pill bug', on(-4.4, 4), 1.2, { y: .5, radius: .95 }, 'roll', object => {
    object.scale.setScalar(.8);
    const roll = addGroup(THREE, object, 'Pill bug roll', 0, .46, 0), parts = [];
    for (let i = 0; i < 7; i++) { const part = addGroup(THREE, roll, 'Pill bug part'), w = [.3, .38, .43, .45, .43, .38, .28][i]; mesh(round, matte(i % 2 ? 0x8a90b4 : 0x767ca4), 0, .02, 0, w, .32, .19, part); if (i < 6) for (const s of [-1, 1]) mesh(box, matte(0x5a5e80), s * w * .62, -.24, 0, .05, .2, .05, part); parts.push({ part, i }); }
    const head = addGroup(THREE, parts[0].part, 'Pill bug head', 0, .02, .16); mesh(round, matte(0x9aa0c4), 0, 0, 0, .25, .22, .17, head); face(kit, head, { x: .1, y: .04, z: .15, size: .065 });
    for (const s of [-1, 1]) tube([[s * .1, .16, .06], [s * .2, .32, .2], [s * .32, .32, .34]], .018, 0x5a5e80, head);
    // Walking it is a long bug; when it is startled it curls into a ball, rolls and opens again.
    return (k, time, phase) => {
      for (const { part, i } of parts) { const u = i / 6 - .5, a = -u * 1.55 * Math.PI * k, flat = 1 - k; part.position.set(0, k * Math.cos(a) * .24 + .015 * flat * Math.sin(time * 5 + i), -u * 1.35 * flat + k * Math.sin(a) * .24); part.rotation.x = a; }
      roll.position.x = .3 * Math.sin(time * .4) * (1 - k); roll.position.z = .9 * k * Math.sin(phase * .32); roll.rotation.x = 1.9 * k * Math.sin(phase * .32);
    };
  }, { duration: 2.6 });

  set.prop('worm', 'Earthworm', on(2.6, -4), .5, { y: .8, radius: 1 }, 'wriggle', object => {
    mesh(new THREE.TorusGeometry(.42, .17, 6, 14).rotateX(Math.PI / 2), matte(0x7a5438), 0, .06, 0, 1, .8, 1, object); mesh(new THREE.CircleGeometry(.36, 14).rotateX(-Math.PI / 2), matte(0x3a261c), 0, .07, 0, 1, 1, 1, object);
    const parts = []; let joint = addGroup(THREE, object, 'Worm part', 0, 0, 0);
    for (let i = 0; i < 7; i++) { mesh(round, matte(i === 3 ? 0xffc0b0 : 0xf49a94), 0, .12, 0, .2 - i * .006, .17, .2 - i * .006, joint); parts.push(joint); if (i < 6) joint = addGroup(THREE, joint, 'Worm part', 0, .2, 0); }
    face(kit, joint, { x: .085, y: .17, z: .17, size: .055 });
    return (k, time, phase) => parts.forEach((part, i) => { if (i) part.rotation.set(.05 + .05 * Math.sin(time * .9 - i * .5), 0, .07 * Math.sin(time * 1.1 - i * .6) + .2 * k * Math.sin(phase * .7 - i * .7)); else part.position.y = .04 + .06 * Math.sin(time * .8) + .28 * k; });
  });

  set.prop('ants', 'Ants', [0, 0, 0], 0, { y: -9, radius: .1 }, 'march', object => {
    const loads = [0xffd84a, 0xff7a8a, 0x9ad85a, 0xffffff], ants = Array.from({ length: 9 }, (_, i) => { const ant = addGroup(THREE, object, 'Ant'), dark = matte(0x6a3428); mesh(round, dark, 0, .16, .2, .1, .1, .11, ant); mesh(round, dark, 0, .15, .03, .075, .07, .1, ant); mesh(round, dark, 0, .18, -.2, .12, .11, .17, ant); for (const s of [-1, 1]) { mesh(round, matte(0xffffff), s * .05, .2, .29, .03, .036, .02, ant); for (const z of [.1, .02, -.06]) mesh(box, dark, s * .13, .07, z, .13, .02, .02, ant); } const load = addGroup(THREE, ant, 'Ant load', 0, .4, 0); mesh(round, matte(loads[i % 4]), 0, 0, 0, .19, .1, .24, load); createTouch(THREE, ant); return { ant, load, i }; });
    // One line, walking round the foot of the plant.
    let walked = 0, before = 0;
    return (k, time, phase) => { walked += Math.max(0, time - before) * (.45 + .5 * k); before = time; if (!time) walked = 0; for (const { ant, load, i } of ants) { const a = walked / 5.6 - i * .16 + 2.4, r = 5.6 + .25 * Math.sin(a * 5), x = Math.sin(a) * r, z = Math.cos(a) * r; ant.position.set(x, groundAt(x, z) + .02 + .16 * k * Math.sin(phase * .7 + i) ** 2, z); ant.rotation.y = a + Math.PI / 2; load.rotation.z = .1 * Math.sin(time * 4 + i); } };
  });

  set.prop('mushrooms', 'Mushrooms', on(-5.4, -3.6), .8, { y: .9, radius: 1.3 }, 'boing', object => {
    const caps = [[0, 0, 1.25, .8], [.85, .35, .8, .5], [-.7, .5, .6, .42]].map(([x, z, h, r], i) => { const one = addGroup(THREE, object, 'Mushroom', x, 0, z); mesh(new THREE.CylinderGeometry(r * .24, r * .32, h, 9), matte(0xfff0d8), 0, h / 2, 0, 1, 1, 1, one); const cap = addGroup(THREE, one, 'Mushroom cap', 0, h, 0); mesh(new THREE.SphereGeometry(r, 14, 6, 0, TAU, 0, Math.PI / 2), matte([0xf0604a, 0xf48a4a, 0xf0604a][i]), 0, -.04, 0, 1, .8, 1, cap); mesh(new THREE.CylinderGeometry(r * .98, r * .7, .1, 14), matte(0xffe4c4), 0, -.09, 0, 1, 1, 1, cap); for (let n = 0; n < 6; n++) { const a = n * 2.4, up = .35 + .1 * n; mesh(round, matte(0xffffff), Math.sin(a) * r * Math.cos(up), Math.sin(up) * r * .8 - .04, Math.cos(a) * r * Math.cos(up), r * .13, r * .08, r * .13, cap); } return { cap, h, i }; });
    return (k, time, phase) => { for (const { cap, h, i } of caps) { const bounce = .02 * Math.sin(time * 1.3 + i) + .22 * k * Math.sin(phase + i); cap.scale.set(1 - bounce * .4, 1 + bounce, 1 - bounce * .4); cap.position.y = h + .12 * k * Math.sin(phase + i) ** 2; } };
  });

  set.prop('dandelion', 'Dandelion', on(9.6, -1.2), 0, { y: 5.2, radius: 1.3 }, 'puff', object => {
    tube([[0, 0, 0], [.12, 2.6, 0], [0, 5.1, 0]], .1, 0x8cc060, object); mesh(round, matte(0xc8a878), 0, 5.2, 0, .2, .2, .2, object); mesh(box, matte(0x8cc060), 0, 5.02, 0, .3, .05, .3, object);
    const count = 70, seeds = createInstances(THREE, object, 'Dandelion seeds', new THREE.IcosahedronGeometry(.1, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x6a6a6a }), count), threads = createInstances(THREE, object, 'Dandelion threads', new THREE.CylinderGeometry(.01, .01, .8, 3).translate(0, .4, 0).rotateX(Math.PI / 2), matte(0xf4f0e0), count);
    return (k, time) => { for (let i = 0; i < count; i++) { const up = 1 - (i + .5) / count * 1.75, a = i * 2.39996, side = Math.sqrt(1 - up * up), away = smooth(k * 1.6 - (i % 7) * .1), r = .86 + .02 * Math.sin(time * 1.3 + i) + away * 1.5, d = [Math.sin(a) * side, up, Math.cos(a) * side]; seeds.put(i, [d[0] * r, 5.2 + d[1] * r + away * .9, d[2] * r]); threads.put(i, [d[0] * (r - .8), 5.2 + d[1] * (r - .8) + away * .9, d[2] * (r - .8)], 1, [-Math.asin(up), a, 0]); } };
  });

  set.prop('bluebells', 'Bluebells', on(-9.2, 2.8), 1.7, { y: 3.4, radius: 1.5 }, 'bells', object => {
    tube([[0, 0, 0], [0, 2.8, .1], [0, 4.6, .7], [0, 4.7, 1.5]], .11, 0x5aa04a, object);
    const shape = new THREE.LatheGeometry([[.02, 0], [.2, -.05], [.27, -.3], [.29, -.55], [.42, -.74]].map(([x, y]) => new THREE.Vector2(x, y)), 12), look = lambert(THREE, 0x7c86f0, { side: THREE.DoubleSide, emissive: 0x1c2050 });
    const bells = [[0, 3.7, .42, 1.1], [0, 4.4, .74, 1.05], [0, 4.62, 1.14, .95], [0, 4.62, 1.55, .85], [-.35, 3.1, .22, 1], [.35, 2.6, .16, .95]].map(([x, y, z, s], i) => { const bell = addGroup(THREE, object, 'Bluebell', x, y, z); mesh(shape, look, 0, 0, 0, s, s, s, bell); mesh(round, matte(0xffe48a), 0, -.62 * s, 0, .07, .1, .07, bell); return { bell, i }; });
    return (k, time, phase) => { for (const { bell, i } of bells) bell.rotation.set(.06 * Math.sin(time * 1.1 + i), 0, .05 * Math.sin(time * .9 + i * 1.3) + .42 * k * Math.sin(phase * .8 - i * .5)); };
  });

  set.prop('watering-can', 'Watering can', [CAN[0], groundAt(...CAN), CAN[1]], .5, { y: 3.4, radius: 4 }, 'pour', object => {
    const can = addGroup(THREE, object, 'Can'), tin = matte(0x4cb8c4), trim = matte(0x3a98a6);
    mesh(new THREE.CylinderGeometry(2, 2.3, 5, 18), tin, 0, 2.5, 0, 1, 1, 1, can); mesh(new THREE.TorusGeometry(2.05, .16, 6, 20).rotateX(Math.PI / 2), trim, 0, 5, 0, 1, 1, 1, can); mesh(new THREE.TorusGeometry(2.28, .14, 6, 20).rotateX(Math.PI / 2), trim, 0, .3, 0, 1, 1, 1, can); mesh(new THREE.CircleGeometry(1.95, 18).rotateX(-Math.PI / 2), matte(0x2a7484), 0, 5.03, 0, 1, 1, 1, can);
    tube([[2, 1.5, 0], [3.2, 2.6, 0], [4.4, 5, 0]], .36, 0x4cb8c4, can); mesh(new THREE.CylinderGeometry(.95, .4, .6, 12), trim, 4.6, 5.3, 0, 1, 1, 1, can).rotation.z = -.5; tube([[-1.9, 4.6, 0], [-3.7, 4.4, 0], [-3.8, 2.4, 0], [-2.2, 1.2, 0]], .2, 0x3a98a6, can);
    for (let i = 0; i < 5; i++) { const a = -.8 + i * .4; mesh(round, matte(0xffffff), Math.sin(a) * 2.18, 2.5, Math.cos(a) * 2.18, .3, .3, .08, can).rotation.y = a; }
    const count = 24, drops = createInstances(THREE, object, 'Can drops', new THREE.IcosahedronGeometry(.16, 0), new THREE.MeshLambertMaterial({ color: 0xa8e4ff, emissive: 0x2a5a7a }), count);
    return (k, time) => { can.rotation.z = -.42 * k; for (let i = 0; i < count; i++) { const u = (time * .9 + i / count) % 1, wet = smooth(k * 3 - 1.6); drops.put(i, [6.6 + 2.4 * u + .4 * chance(i), 3.6 + .6 * u - 4.2 * u * u, (chance(i + 40) - .5) * 1.6], Math.max(.001, wet * (1 - u * .4))); } };
  });
}

/** An invisible, larger touch area that moves with one ant. */
function createTouch(THREE, parent) {
  const touch = new THREE.Mesh(new THREE.SphereGeometry(.5, 6, 5), new THREE.MeshBasicMaterial({ visible: false }));
  touch.name = 'Ant touch area'; touch.position.y = .2; parent.add(touch);
}
