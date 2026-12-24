import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, createPropSet, flyRound, lambert, lerp, shapesOf } from './props.js';

// High above the clouds in scene 3: a white sea of clouds below, towers of cloud far away,
// clouds that look like animals, and whoever else flies this high.
export const HIGH_PLACES = Object.freeze({ sheep: Object.freeze([8.2, -.9, -11]), elephant: Object.freeze([-9.6, -1.4, -13]), castle: Object.freeze([13, -5, -36]), snowflake: Object.freeze([-10.6, 1.3, 3.8]), balloon: Object.freeze([9.8, -.8, 6.6]) });
export const HIGH_FLIGHTS = Object.freeze({ geese: Object.freeze({ radius: 15.5, height: 3, speed: .15 }), jet: Object.freeze({ radius: 32, height: 8, speed: -.13 }) });
const BELOW = -13;

/** The clouds under everything, with blue sea and green land in the gaps. */
export function addCloudSea(THREE, scene) {
  const ground = new THREE.Mesh(new THREE.CircleGeometry(92, 48).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x3f9fdc })); ground.position.y = BELOW - 14; ground.name = 'Sea below'; scene.add(ground);
  const land = createInstances(THREE, scene, 'Land below', new THREE.CylinderGeometry(1, 1.1, .5, 9), lambert(THREE, 0xffffff), 12); for (let i = 0; i < 12; i++) { const a = i * 2.39996, r = 14 + 4.6 * i; land.put(i, [Math.sin(a) * r, BELOW - 13.8, Math.cos(a) * r], [5 + 5 * chance(i), 1, 4 + 4 * chance(i + 5)], [0, i, 0]); land.color(i, [0x7cc474, 0x98d07c, 0xe8d8a0][i % 3]); }
  const drift = addGroup(THREE, scene, 'Cloud sea'), white = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x606a78, flatShading: true }), low = createInstances(THREE, drift, 'Cloud sea puffs', new THREE.IcosahedronGeometry(1, 1), white, 190);
  for (let i = 0; i < 190; i++) { const a = i * 2.39996, r = 4 + 82 * Math.sqrt((i + .5) / 190), s = 2.6 + 3.8 * chance(i) + .02 * r; low.put(i, [Math.sin(a) * r, BELOW + 1.6 * chance(i + 3), Math.cos(a) * r], [s * 1.3, s * .5, s]); low.color(i, [0xffffff, 0xeef6ff, 0xfff4ee, 0xe4eefa][i % 4]); }
  const towers = []; for (const [deg, r, high] of [[62, 46, 13], [100, 40, 9], [138, 54, 15], [178, 44, 10], [214, 52, 14], [256, 42, 11], [300, 56, 12]]) { const a = deg * Math.PI / 180; for (let i = 0; i < 9; i++) { const u = i / 8, wide = 6.4 * (1 - u * .6); towers.push([[Math.sin(a) * r + (chance(i + deg) - .5) * wide * 1.6, BELOW + 2 + (high + 11) * u, Math.cos(a) * r + (chance(i + deg + 7) - .5) * wide * 1.6], wide * (.75 + .35 * chance(i + 2))]); } }
  const tall = createInstances(THREE, scene, 'Cloud towers', new THREE.IcosahedronGeometry(1, 1), white, towers.length); towers.forEach(([at, s], i) => { tall.put(i, at, [s, s * .8, s]); tall.color(i, [0xffffff, 0xf0f6ff, 0xffeee8][i % 3]); });
  return { update(dt) { drift.rotation.y += dt * .008; }, reset() { drift.rotation.y = 0; } };
}

export function createHighLife(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, round, matte } = kit, own = shapesOf(THREE, kit), set = createPropSet(THREE, scene, sound), INK = 0x1c2333, SUN = 0xffc93c, RED = 0xe8503c, cloudy = lambert(THREE, 0xffffff, { emissive: 0x6c7480 }), shade = lambert(THREE, 0xdce8f6, { emissive: 0x505a68 });
  const puff = (parent, x, y, z, a, b = a, c = a, skin = cloudy) => mesh(round, skin, x, y, z, a, b, c, parent), smile = (parent, x, y, z, r) => mesh(new THREE.TorusGeometry(r, r * .2, 6, 14, Math.PI).rotateZ(Math.PI), matte(INK), x, y, z, 1, 1, 1, parent);
  /** A thing at its high place, turned to the middle; `build(body)` returns its draw. */
  const high = (id, name, hit, cue, build, options) => { const [x, y, z] = HIGH_PLACES[id]; set.prop(id, name, [x, z], Math.atan2(-x, -z), hit, cue, object => { object.position.y = y; return build(addGroup(THREE, object, `${name} body`), object); }, options); };

  // A cloud like a sheep: it hops over nothing at all.
  high('sheep', 'Cloud sheep', { y: 1.3, radius: 1.9 }, 'sheep', body => {
    for (const [x, y, z, r] of [[0, 1.2, 0, .95], [-.75, 1.25, .1, .7], [.75, 1.2, .1, .72], [0, 1.75, -.1, .72], [-.45, .95, .55, .6], [.5, .95, .5, .6], [0, 1.2, -.7, .7]]) puff(body, x, y, z, r); for (const x of [-.5, .5]) for (const z of [-.4, .45]) puff(body, x, .35, z, .17, .4, .17, shade);
    const head = addGroup(THREE, body, 'Sheep head', 0, 1.55, .85), h = own(head); puff(head, 0, 0, .15, .42, .46, .4, shade); puff(head, 0, .42, 0, .36, .26, .32); for (const s of [-1, 1]) { h.ball(INK, s * .15, .06, .52, .055, .08, .04); puff(head, s * .5, .1, .05, .24, .1, .14, shade); h.ball(0xffb4c4, s * .26, -.12, .45, .08, .05, .04); } smile(head, 0, -.12, .54, .08);
    return (k, t, phase) => { body.position.y = .12 * Math.sin(t * .8) + 1.1 * k * Math.abs(Math.sin(phase * .5)); body.rotation.x = -.16 * k * Math.sin(phase); head.rotation.set(.08 * Math.sin(t * .9), .25 * Math.sin(t * .5), .15 * k * Math.sin(phase * .5)); };
  });

  // A cloud like an elephant: it blows drops out of its trunk.
  high('elephant', 'Cloud elephant', { y: 2, radius: 2.7 }, 'elephant', (body, object) => {
    puff(body, 0, 2, -.6, 1.6, 1.45, 1.75); puff(body, -.7, 1.6, -1.3, 1, 1, 1); puff(body, .7, 1.6, -1.3, 1, 1, 1); for (const x of [-.85, .85]) for (const z of [-1.4, .3]) puff(body, x, .65, z, .52, .8, .52, shade);
    const head = addGroup(THREE, body, 'Elephant head', 0, 2.7, .9), h = own(head); puff(head, 0, 0, 0, 1.05, 1, .95); for (const s of [-1, 1]) { h.ball(INK, s * .42, .2, .86, .1, .14, .06); h.ball(0xffb4c4, s * .62, -.12, .76, .15, .1, .06); } const ears = [-1, 1].map(s => { const ear = addGroup(THREE, head, 'Elephant ear', s * .85, .15, -.1); puff(ear, s * .6, 0, 0, .8, .95, .22, shade); return { ear, s }; });
    let parent = head; const trunk = [0, 1, 2, 3].map(n => { const joint = addGroup(THREE, parent, 'Elephant trunk', 0, n ? -.5 : -.25, n ? 0 : .9); puff(joint, 0, -.25, 0, .34 - .045 * n, .4, .34 - .045 * n); parent = joint; return joint; });
    const spray = createInstances(THREE, object, 'Elephant spray', new THREE.IcosahedronGeometry(.11, 0), lambert(THREE, 0x7cccf8, { emissive: 0x183848 }), 26);
    return (k, t, phase) => { body.position.y = .15 * Math.sin(t * .6); head.rotation.z = .06 * Math.sin(t * .7); trunk.forEach((joint, n) => { joint.rotation.x = -.12 + .08 * Math.sin(t * 1.1 + n * .6) - .55 * k; }); for (const { ear, s } of ears) ear.rotation.y = s * (.25 + .15 * Math.sin(t * .9) + .45 * k * Math.sin(phase * .7)); for (let i = 0; i < 26; i++) { const u = (t * .7 + i / 26) % 1; spray.put(i, [(chance(i) - .5) * 2.4 * u, 3.4 + 3.4 * u - 5.4 * u * u, 2.6 + (2 + chance(i + 3)) * u], Math.max(.0001, k * Math.sin(Math.PI * u) * (.8 + chance(i + 7)))); } };
  });

  // Far away: a castle of cloud. Its flags fly and its windows light up.
  high('castle', 'Cloud castle', { y: 6, radius: 5.5 }, 'castle', body => {
    const gold = lambert(THREE, 0xffd86a, { emissive: 0x3a2c08 }), roofs = lambert(THREE, 0xa8c8f4, { emissive: 0x28405c }), tower = (x, z, r, h) => { mesh(new THREE.CylinderGeometry(r, r * 1.12, h, 12), cloudy, x, h / 2, z, 1, 1, 1, body); mesh(new THREE.ConeGeometry(r * 1.35, r * 2, 12), roofs, x, h + r, z, 1, 1, 1, body); mesh(kit.box, gold, x, h * .72, z + r * 1.03, r * .5, r * .8, .12, body); return [x, h + r * 2, z]; };
    const tops = [tower(0, -1, 1.7, 8), tower(-3.2, .6, 1.2, 5.6), tower(3.2, .6, 1.2, 6.4)]; for (let i = 0; i < 9; i++) puff(body, -4.4 + i * 1.1, .4 + .5 * chance(i), 1.2 + .5 * Math.sin(i), 1.3, 1, 1.2); mesh(kit.box, cloudy, 0, 2.4, 1, 5.4, 3, 1.2, body); mesh(kit.box, gold, 0, 2.3, 1.64, 1.1, 1.9, .1, body);
    const flags = tops.map(([x, y, z], i) => { own(body).pipe(0xb88a50, x, y + .5, z, .05, .05, 1.4, 6); const flag = addGroup(THREE, body, 'Castle flag', x, y + .9, z); own(flag).box([RED, SUN, 0x58c8a8][i], .6, 0, 0, 1.15, .6, .05); return flag; });
    return (k, t, phase) => { body.position.y = .3 * Math.sin(t * .4) + .5 * k * Math.abs(Math.sin(phase * .4)); flags.forEach((flag, i) => { flag.rotation.y = .4 * Math.sin(t * 1.6 + i) + .8 * k * Math.sin(phase * .6 + i); }); };
  });

  // One big ice crystal: no two are the same. Tapped, it turns and scatters little ones.
  high('snowflake', 'Big snowflake', { y: 0, radius: 1.5 }, 'crystal', (body, object) => {
    const ice = lambert(THREE, 0xc4ecff, { emissive: 0x4a7088 }), pale = lambert(THREE, 0xf4fcff, { emissive: 0x70848c }); mesh(new THREE.CylinderGeometry(.32, .32, .12, 6).rotateX(Math.PI / 2), pale, 0, 0, 0, 1, 1, 1, body);
    for (let i = 0; i < 6; i++) { const arm = addGroup(THREE, body, 'Crystal arm'); arm.rotation.z = i * TAU / 6; mesh(kit.box, ice, 0, .75, 0, .12, 1.2, .1, arm); for (const [y, long] of [[.65, .5], [1.02, .36]]) for (const s of [-1, 1]) { const twig = mesh(kit.box, i % 2 ? ice : pale, s * long * .36, y + long * .3, 0, .08, long, .08, arm); twig.rotation.z = -s * .95; } mesh(kit.facet, pale, 0, 1.42, 0, .13, .17, .1, arm); }
    const bits = createInstances(THREE, object, 'Crystal bits', new THREE.OctahedronGeometry(.13, 0), new THREE.MeshBasicMaterial({ color: 0xf0fbff }), 18); let turn = 0;
    return (k, t, phase, dt) => { turn = dt ? turn + dt * (.25 + 2 * k) : 0; body.rotation.set(0, .35 * Math.sin(t * .6), turn); body.position.y = .2 * Math.sin(t * .7); for (let i = 0; i < 18; i++) { const u = (t * .6 + i / 18) % 1, a = i * 2.39996; bits.put(i, [Math.sin(a) * (1 + 1.8 * u), Math.cos(a) * (1 + 1.8 * u) - .8 * u * u, .2], Math.max(.0001, k * Math.sin(Math.PI * u))); } };
  });

  // A weather balloon measures how cold it is.
  high('balloon', 'Weather balloon', { y: 1.9, radius: 1.9 }, 'beeps', body => {
    const { ball, box, pipe } = own(body); ball(0xff8fa8, 0, 3.1, 0, 1.05, 1.15, 1.05); ball(0xffc4d0, -.35, 3.5, .7, .22, .3, .12); pipe(0xd86a84, 0, 1.92, 0, .1, .18, .16); pipe(0xf4f0e4, 0, 1.3, 0, .02, .02, 1.2, 5); box(0xffffff, 0, .45, 0, .95, .8, .7); box(0x35506a, 0, .5, .36, .7, .5, .04); for (const s of [-1, 1]) ball(0x9af0d0, s * .17, .58, .39, .07, .1, .03); mesh(new THREE.TorusGeometry(.11, .025, 6, 12, Math.PI).rotateZ(Math.PI), matte(0x9af0d0), 0, .44, .39, 1, 1, 1, body); box(RED, .64, .4, 0, .1, .5, .1); ball(RED, .64, .12, 0, .11);
    const cups = addGroup(THREE, body, 'Wind cups', 0, .98, 0); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU, c = own(cups); c.ball(SUN, Math.sin(a) * .42, 0, Math.cos(a) * .42, .13); const rod = c.box(0x8a94a4, Math.sin(a) * .2, 0, Math.cos(a) * .2, .04, .04, .4); rod.rotation.y = a; } const lamp = addGroup(THREE, body, 'Balloon lamp', -.6, .75, 0); own(lamp).ball(0x7af08a, 0, 0, 0, .1); let spin = 0;
    return (k, t, phase, dt) => { spin = dt ? spin + dt * (1.2 + 3.5 * k) : 0; cups.rotation.y = spin; body.position.y = .22 * Math.sin(t * .6) + .9 * k; body.rotation.z = .05 * Math.sin(t * .8) + .1 * k * Math.sin(phase * .5); lamp.scale.setScalar(1 + .25 * Math.sin(t * 2) + .8 * k * Math.max(0, Math.sin(phase * 1.2))); };
  });

  // Wild geese fly in a V.
  flyRound(set, 'geese', 'Wild geese', HIGH_FLIGHTS.geese, { y: 0, radius: 2.8 }, 'geese', 3.5, object => {
    const flock = [[0, 0], [-1.4, -1.2], [1.4, -1.2], [-2.8, -2.4], [2.8, -2.4]].map(([x, z], i) => { const goose = addGroup(THREE, object, 'Goose', x, 0, z), g = own(goose); g.ball(0xb09a84, 0, 0, 0, .28, .26, .6); g.ball(0xf4ece0, 0, -.08, -.1, .25, .2, .5); g.ball(0x3a3438, 0, .16, .72, .09, .09, .36).rotation.x = -.35; g.ball(0x3a3438, 0, .3, 1.02, .13, .13, .17); g.ball(0xffffff, 0, .24, 1, .135, .07, .1); g.cone(0x2a2428, 0, .28, 1.24, .06, .2, 6).rotation.x = Math.PI / 2; const wings = [-1, 1].map(s => { const wing = addGroup(THREE, goose, 'Goose wing', s * .2, .1, 0); own(wing).ball(0x94806c, s * .55, 0, -.05, .6, .05, .28); own(wing).ball(0x4a4044, s * 1.12, 0, -.14, .2, .04, .16); return { wing, s }; }); return { goose, wings, i }; });
    return (k, t, phase) => { for (const { goose, wings, i } of flock) { goose.position.y = .15 * Math.sin(t * 1.2 + i) + .6 * k * Math.sin(phase * .5 - i * .8) ** 2; const beat = .1 + .38 * Math.sin(t * 3.6 - i * .5) + .3 * k * Math.sin(phase - i); for (const { wing, s } of wings) wing.rotation.z = s * beat; } };
  });

  // A big plane far away writes a white line in the sky.
  flyRound(set, 'jet', 'Jet plane', HIGH_FLIGHTS.jet, { y: 0, radius: 4.5 }, 'jet', 3.5, object => {
    const jet = addGroup(THREE, object, 'Jet body'), { ball, box } = own(jet); ball(0xffffff, 0, 0, 0, .75, .75, 4); ball(0x4aa8e8, 0, -.12, 0, .74, .68, 3.7); for (const s of [-1, 1]) { box(0xeef4fa, s * 2.3, -.1, -.2, 3.8, .14, 1.1).rotation.y = s * .38; box(0x4aa8e8, s * .9, .2, -3.4, 1.4, .1, .6).rotation.y = s * .35; ball(0xffa63d, s * 1.9, -.45, .3, .3, .3, .7); for (let i = 0; i < 6; i++) box(0x35506a, s * .72, .2, -1.6 + i * .62, .1, .24, .3); } box(0xffa63d, 0, 1.1, -3.4, .14, 1.5, .9).rotation.x = -.35; ball(0x35506a, 0, .3, 3.2, .42, .24, .5);
    const trail = createInstances(THREE, object, 'Jet trail', new THREE.IcosahedronGeometry(.4, 1), lambert(THREE, 0xffffff, { emissive: 0x808890 }), 44);
    return (k, t, phase) => { jet.rotation.z = .16 + .5 * k * Math.sin(phase * .45); jet.position.y = .8 * k * Math.sin(phase * .4); for (let i = 0; i < 44; i++) { const u = (i + (t * 3) % 1) / 44, along = u * 24, bend = along * along / 64; trail.put(i, [-bend + (i % 2 ? .5 : -.5), 0, -4.4 - along], (1 - u) * lerp(1, 1.6, k) * Math.min(1, u * 8) + .0001); } };
  });
  return { targets: set.targets, update: set.update, reset: set.reset };
}
