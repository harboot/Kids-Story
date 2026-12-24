import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth, turnToward } from '../../core/story-timeline.js';
import { createPatternGround, distanceToPath, hash2, pickTone, waves } from '../../core/terrain.js';
import { createFarPalace } from './palace.js';
import { TAU, createInstances, createPropSet, createReaction, lambert, lerp } from './props.js';

// The forest road just before sunrise. The road comes from the palace (back right) and goes
// on to the house (front left); the sun rises in a gap between the trees at the back left.
// Tall things stand more than 7.4 from the middle.
export const FOREST = Object.freeze({ coach: Object.freeze({ x: 3.4, z: -4.2, yaw: -.585 }), sun: Object.freeze([-.42, -.9]), owl: Object.freeze([-9.2, .9]), sign: Object.freeze([-6.4, 5.9]), log: Object.freeze([-4.6, -7]), bluebells: Object.freeze([7.2, 6.2]), squirrel: Object.freeze([9.6, .2]), rabbits: Object.freeze([5.6, 4.4]), fawn: Object.freeze([-7.4, -4.6]) });
const F = FOREST, ROAD = [[24, -44], [11.8, -17], [3.4, -4.2], [0, .4], [-4.4, 4.2], [-8, 11], [-13, 34]];

/** What the camera must clear at (x, z). */
export function forestGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (near(F.owl, 2.4) || near(F.squirrel, 2.2)) return 5.5; if (near(F.sign, .9)) return 2.8; if (near(F.fawn, 1.2)) return 1.8; if (near([F.coach.x, F.coach.z], 1) || near(F.log, 1.6)) return 1.2;
  return near(F.bluebells, 1.6) || near(F.rabbits, 1.3) ? .7 : 0;
}

export function createForest(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const bark = matte(0x7a584c), dark = matte(0x5e443e), wood = matte(0xa87a54), leaf = [matte(0x72b47c), matte(0x5a9e72), matte(0x8cc488)], cream = matte(0xf4e8d4), black = matte(0x2a2430), white = matte(0xfaf6f0), glow = lambert(THREE, 0xffe08a, { emissive: 0xc8912a });
  const drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);
  scene.add(createPatternGround(THREE, { size: 120, segments: 150, jitter: .3, name: 'Forest floor', tint(x, z, h) {
    const road = distanceToPath(ROAD, x, z) - 1.9 - .4 * waves(x, z); if (road < 0) return road > -.5 ? pickTone([0x7c6660, 0x86706a], h) : pickTone([0xa88c7c, 0x9c8072, 0xb49888, 0x94786c], waves(x * 1.4, z * 1.4) * .6 + h * .4);
    return waves(x * 2.5 + 2, z * 2.5) + (h - .5) * .16 > .7 ? pickTone([0x64504a, 0x705a50, 0x5a4642], h) : pickTone([0x34584a, 0x3c6450, 0x467056, 0x50785c], waves(x * 1.3, z * 1.3) + (h - .5) * .4);
  } }));
  createFarPalace(THREE, scene, kit, { x: 34, z: -62, yaw: -.5, lit: true });
  // Trees all round, with a gap for the sun and for the road.
  const gap = (x, z) => distanceToPath(ROAD, x, z) < 3.4 || Math.abs(Math.atan2(x, -z) - Math.atan2(F.sun[0], -F.sun[1])) < .2;
  const spots = []; for (let i = 0; i < 90; i++) { const a = i * 2.39996, r = 10.5 + 21 * Math.sqrt(i / 90), x = Math.sin(a) * r, z = Math.cos(a) * r; if (!gap(x, z) && Math.hypot(x - F.owl[0], z - F.owl[1]) > 3 && Math.hypot(x - F.squirrel[0], z - F.squirrel[1]) > 3) spots.push([x, z, i]); }
  const trunks = createInstances(THREE, scene, 'Forest trunks', drum(.26, .42, 1, 8), bark, spots.length), crowns = createInstances(THREE, scene, 'Forest crowns', new THREE.IcosahedronGeometry(1, 1), leaf[1], spots.length * 3), firs = createInstances(THREE, scene, 'Forest firs', new THREE.ConeGeometry(1, 1, 8), matte(0x4a8a6c), spots.length * 3);
  spots.forEach(([x, z, i], n) => { const fir = i % 3 === 0, h = 3.2 + 1.8 * hash2(i, 1); trunks.put(n, [x, h / 2, z], [1, h, 1], [0, i, 0]); for (let j = 0; j < 3; j++) { crowns.put(n * 3 + j, [x + [0, 1.1, -1][j], h + [.9, .2, .3][j], z + [0, .3, -.4][j]], fir ? .001 : [1.9, 1.35, 1.4][j]); firs.put(n * 3 + j, [x, h * .45 + 1 + j * 1.35, z], fir ? [2 - j * .5, 2.3, 2 - j * .5] : .001); } });
  const ferns = createInstances(THREE, scene, 'Ferns', new THREE.ConeGeometry(.09, .8, 4), leaf[2], 210), stones = createInstances(THREE, scene, 'Road stones', new THREE.IcosahedronGeometry(1, 1), matte(0xa89ca4), 44);
  for (let i = 0; i < 210; i++) { const n = Math.floor(i / 7), a = n * 2.39996 + .4, r = 5 + 11 * hash2(n, 4), b = i % 7 / 7 * TAU, x = Math.sin(a) * r, z = Math.cos(a) * r; ferns.put(i, [x + Math.sin(b) * .22, .28, z + Math.cos(b) * .22], distanceToPath(ROAD, x, z) < 2.8 ? .001 : .75 + .4 * hash2(n, 6), [.75, b, 0]); }
  for (let i = 0; i < 44; i++) { const k = i / 43, side = i % 2 ? 1 : -1, x = lerp(9.6, -8, k) + side * 1.75, z = (k < .55 ? lerp(-13.7, .4, k / .55) : lerp(.4, 11, (k - .55) / .45)) + side * 1.3 * hash2(i, 2), s = .1 + .12 * hash2(i, 5); stones.put(i, [x, .04, z], Math.abs(distanceToPath(ROAD, x, z) - 2) < .7 ? [s * 1.3, s * .8, s] : .001, [0, i, 0]); }
  const stars = createInstances(THREE, scene, 'Last stars', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff6e0, fog: false }), 50); for (let i = 0; i < 50; i++) { const a = i * 2.39996, up = .45 + .52 * hash2(i, 4), flat = Math.sqrt(1 - up * up) * 82; stars.put(i, [Math.sin(a) * flat, up * 82, Math.cos(a) * flat], .14 + .2 * hash2(i, 9) ** 3); }

  prop('owl', 'Old oak', F.owl, 1.5, { y: 2.7, radius: 1.5 }, 'owl', object => {
    mesh(drum(.55, .95, 4.4, 10), bark, 0, 2.2, 0, 1, 1, 1, object); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; mesh(round, bark, Math.sin(a) * .85, .15, Math.cos(a) * .85, .35, .25, .35, object); } [[0, 5.6, 0, 2], [1.6, 5, .2, 1.4], [-1.6, 5.1, -.2, 1.5], [.1, 5, -1.5, 1.5]].forEach(([x, y, z, r], i) => mesh(round, leaf[i % 3], x, y, z, r, r * .8, r, object)); mesh(round, black, 0, 2.7, .62, .42, .52, .14, object); mesh(new THREE.TorusGeometry(.46, .09, 6, 18), dark, 0, 2.7, .66, 1, 1.2, 1, object);
    const owl = addGroup(THREE, object, 'Sleepy owl', 0, 2.4, .62), brown = matte(0xb08c70); mesh(round, brown, 0, .24, 0, .29, .32, .2, owl); mesh(round, cream, 0, .2, .09, .2, .22, .14, owl); for (const s of [-1, 1]) { mesh(round, cream, s * .11, .4, .13, .11, .11, .06, owl); mesh(new THREE.ConeGeometry(.06, .16, 4), brown, s * .17, .6, 0, 1, 1, 1, owl); } mesh(new THREE.ConeGeometry(.04, .1, 4).rotateX(Math.PI), glow, 0, .34, .2, 1, 1, 1, owl); const eyes = [-1, 1].map(s => { const eye = addGroup(THREE, owl, 'Owl eye', s * .11, .4, .18); mesh(round, black, 0, 0, 0, .05, .055, .03, eye); return eye; });
    return (amount, time, phase) => { owl.position.set(0, 2.4 + .04 * Math.sin(time), .62 + .22 * amount); owl.rotation.z = .16 * amount * Math.sin(phase * .6); for (const eye of eyes) eye.scale.y = .14 + .95 * amount; };
  });
  prop('sign', 'Signpost', F.sign, .5, { y: 1.5, radius: .95 }, 'signpost', object => {
    mesh(drum(.09, .12, 2.5, 8), bark, 0, 1.25, 0, 1, 1, 1, object); mesh(new THREE.ConeGeometry(.17, .22, 6), dark, 0, 2.6, 0, 1, 1, 1, object); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mesh(round, matte(0xa89ca4), Math.sin(a) * .24, .08, Math.cos(a) * .24, .16, .13, .15, object); }
    const boards = [[2.15, 1], [1.65, -1]].map(([y, s]) => { const board = addGroup(THREE, object, 'Sign board', 0, y, .1); mesh(box, wood, s * .42, 0, 0, 1, .34, .07, board); mesh(box, wood, s * .92, 0, 0, .24, .24, .068, board).rotation.z = Math.PI / 4; return { board, s }; });
    // A palace on the one board, a house on the other.
    const [{ board: up }, { board: down }] = boards; for (const x of [.25, .45, .65]) { mesh(box, cream, x, -.03 + (x === .45 ? .03 : 0), .045, .12, x === .45 ? .2 : .14, .02, up); mesh(new THREE.ConeGeometry(.08, .1, 4), matte(0x7a8fc8), x, x === .45 ? .14 : .08, .045, 1, 1, .3, up); } mesh(box, cream, -.45, -.05, .045, .26, .15, .02, down); mesh(new THREE.ConeGeometry(.2, .13, 4), matte(0xb84a4a), -.45, .08, .045, 1, 1, .15, down);
    return (amount, time, phase) => boards.forEach(({ board, s }, i) => { board.rotation.y = s * (.1 + .5 * amount * Math.sin(phase * .5 + i)); board.rotation.z = .03 * Math.sin(time + i) * amount; });
  });
  prop('log', 'Mushroom log', F.log, .25, { y: .6, radius: 1.35 }, 'mushrooms', object => {
    mesh(drum(.45, .5, 2.8, 12).rotateZ(Math.PI / 2), bark, 0, .42, 0, 1, 1, 1, object); for (const s of [-1, 1]) { mesh(drum(.4, .4, .05, 12).rotateZ(Math.PI / 2), wood, s * 1.41, .42, 0, 1, 1, 1, object); mesh(drum(.22, .22, .06, 10).rotateZ(Math.PI / 2), cream, s * 1.415, .42, 0, 1, 1, 1, object); } for (let i = 0; i < 7; i++) mesh(round, leaf[i % 3], -1.1 + i * .36, .78, -.12 + .1 * Math.sin(i * 2), .24, .1, .22, object);
    const caps = [[-.9, .15, 1], [-.35, .3, .75], [.2, .12, 1.15], [.75, .28, .85], [1.1, .05, .65]].map(([x, z, s], i) => { const one = addGroup(THREE, object, 'Log mushroom', x, .8, z); mesh(drum(.06 * s, .08 * s, .3 * s, 8), cream, 0, .13 * s, 0, 1, 1, 1, one); mesh(new THREE.SphereGeometry(.22 * s, 10, 5, 0, TAU, 0, Math.PI / 2), i % 2 ? matte(0xe8a050) : matte(0xd8566a), 0, .25 * s, 0, 1, .85, 1, one); for (let j = 0; j < 4; j++) mesh(round, white, Math.sin(j * 1.57 + .4) * .13 * s, .37 * s, Math.cos(j * 1.57 + .4) * .13 * s, .032 * s, .02 * s, .032 * s, one); return one; });
    return (amount, time, phase) => caps.forEach((one, i) => { one.scale.set(1, 1 + .5 * amount * Math.sin(phase * .8 - i * .8) ** 2, 1); one.rotation.z = .2 * amount * Math.sin(phase * .6 - i); });
  });
  prop('bluebells', 'Bluebells', F.bluebells, -.8, { y: .5, radius: 1.35 }, 'bloom', object => {
    const blue = [matte(0x8c9cf0), matte(0xa88ce8), matte(0xc4b4f8)], stems = Array.from({ length: 13 }, (_, i) => { const a = i * 2.39996, r = 1.3 * Math.sqrt((i + .4) / 13), one = addGroup(THREE, object, 'Bluebell', Math.sin(a) * r, 0, Math.cos(a) * r * .8), h = .6 + .25 * hash2(i, 3); mesh(drum(.018, .026, h, 5), leaf[1], 0, h / 2, 0, 1, 1, 1, one); for (const s of [-1, 1]) mesh(new THREE.ConeGeometry(.05, .5, 4), leaf[i % 3], s * .1, .2, 0, 1, 1, .4, one).rotation.z = -s * .4; for (let j = 0; j < 4; j++) mesh(new THREE.ConeGeometry(.075, .13, 6), blue[(i + j) % 3], (j % 2 ? .08 : -.08), h - .05 - j * .1, .03, 1, 1, 1, one); return one; });
    return (amount, time, phase) => stems.forEach((one, i) => { one.rotation.z = .06 * Math.sin(time * 1.2 + i) + .28 * amount * Math.sin(phase * .9 - i * .5); });
  });
  prop('squirrel', 'Squirrel tree', F.squirrel, -1.5, { y: 2.1, radius: 1.5 }, 'squirrel', object => {
    mesh(drum(.4, .66, 3.8, 9), bark, 0, 1.9, 0, 1, 1, 1, object); mesh(drum(.13, .2, 2, 7).rotateZ(Math.PI / 2 - .12), bark, 1, 2, .25, 1, 1, 1, object); [[0, 4.9, 0, 1.8], [1.4, 4.4, 0, 1.2], [-1.3, 4.5, .1, 1.3]].forEach(([x, y, z, r], i) => mesh(round, leaf[(i + 1) % 3], x, y, z, r, r * .8, r, object)); const red = matte(0xd0723c), squirrel = addGroup(THREE, object, 'Squirrel', 1.35, 2.2, .3); mesh(round, red, 0, .2, 0, .15, .21, .16, squirrel); mesh(round, cream, 0, .18, .08, .1, .15, .1, squirrel); const head = addGroup(THREE, squirrel, 'Squirrel head', 0, .46, .06); mesh(round, red, 0, 0, 0, .14, .13, .14, head); mesh(round, cream, 0, -.03, .1, .07, .055, .06, head); mesh(round, black, 0, -.01, .16, .022, .018, .016, head); for (const s of [-1, 1]) { mesh(round, black, s * .065, .04, .11, .022, .028, .016, head); mesh(new THREE.ConeGeometry(.04, .13, 4), red, s * .08, .15, -.01, 1, 1, .7, head); mesh(round, red, s * .09, .03, .1, .055, .045, .09, squirrel); }
    const nut = addGroup(THREE, squirrel, 'Acorn', 0, .27, .2); mesh(round, wood, 0, 0, 0, .05, .065, .05, nut); mesh(round, dark, 0, .045, 0, .056, .03, .056, nut); const tail = addGroup(THREE, squirrel, 'Squirrel tail', 0, .08, -.14); [[0, .1, -.1, .1], [0, .28, -.17, .13], [0, .47, -.15, .14], [0, .6, -.05, .1]].forEach(([x, y, z, r]) => mesh(round, red, x, y, z, r, r * 1.1, r, tail));
    return (amount, time, phase) => { squirrel.position.y = 2.2 + .2 * amount * Math.sin(phase * .9) ** 2; nut.position.y = .27 + .55 * amount * Math.sin(phase * .9) ** 2; head.rotation.y = .4 * Math.sin(time * .9); tail.rotation.x = .12 * Math.sin(time * 2) - .3 * amount; };
  });
  // Three rabbits; `rabbits.gather` 0..1 brings them into a ring round the middle.
  const rabbits = { gather: 0 };
  prop('rabbits', 'Rabbits', F.rabbits, 0, { y: .4, radius: 1.1 }, 'rabbits', object => {
    const crew = [[0, 0, 0xc8a88c], [-.7, .55, 0xe8dccc], [.75, .45, 0xa89890]].map(([x, z, tint], i) => { const one = addGroup(THREE, object, 'Rabbit', x, 0, z, -2), fur = matte(tint), pink = matte(0xf0b4ac); mesh(round, fur, 0, .24, -.06, .2, .22, .26, one); mesh(round, white, 0, .24, -.32, .09, .09, .08, one); for (const s of [-1, 1]) { mesh(round, fur, s * .13, .09, .02, .07, .07, .17, one); mesh(round, fur, s * .07, .06, .19, .045, .05, .08, one); } const head = addGroup(THREE, one, 'Rabbit head', 0, .46, .14); mesh(round, fur, 0, 0, 0, .15, .14, .15, head); mesh(round, white, 0, -.05, .11, .075, .055, .06, head); mesh(round, pink, 0, -.02, .165, .022, .016, .014, head); const ears = [-1, 1].map(s => { mesh(round, black, s * .085, .03, .105, .022, .03, .018, head); const ear = addGroup(THREE, head, 'Rabbit ear', s * .06, .1, -.03); mesh(round, fur, 0, .17, 0, .045, .18, .03, ear); mesh(round, pink, 0, .17, .02, .025, .14, .018, ear); return { ear, s }; }); return { one, head, ears, x, z, i }; });
    let before = 0; return (amount, time, phase) => { const dt = Math.max(0, time - before); before = time; for (const { one, head, ears, x, z, i } of crew) { const k = smooth(rabbits.gather * 1.3 - i * .15), a = .75 + i * .75, tx = lerp(x, Math.sin(a) * 1.7 - F.rabbits[0], k), tz = lerp(z, .3 + Math.cos(a) * 1.7 - F.rabbits[1], k), moved = Math.hypot(tx - one.position.x, tz - one.position.z), moving = dt > 0 && moved / dt > .2; const face = moving ? Math.atan2(tx - one.position.x, tz - one.position.z) : k > .5 ? a + Math.PI : -2; one.rotation.y = phase === 0 ? -2 : turnToward(one.rotation.y, face, dt, 5); one.position.set(tx, .3 * Math.max(Math.sin(Math.PI * k), amount) * Math.sin(phase * 1.1 - i * .9) ** 2, tz); head.rotation.x = .06 * Math.sin(time * 2.2 + i); for (const { ear, s } of ears) ear.rotation.z = -s * (.12 + .1 * Math.sin(time * 1.1 + i) + .4 * amount * Math.sin(phase * .7) ** 2); } };
  });
  // Mist that glows in the first light.
  const motes = createInstances(THREE, scene, 'Morning motes', new THREE.IcosahedronGeometry(.04, 0), new THREE.MeshBasicMaterial({ color: 0xffe8b8 }), 40); let time = 0;
  return { rabbits, targets: props.targets,
    update(dt) { time += dt; props.update(dt); for (let i = 0; i < 40; i++) { const a = i * 2.39996, r = 2.6 + 8 * hash2(i, 3); motes.put(i, [Math.sin(a) * r + .6 * Math.sin(time * .3 + i), .4 + (2.6 * hash2(i, 8) + time * .12) % 2.8, Math.cos(a) * r + .6 * Math.cos(time * .27 + i)], .4 + .6 * Math.max(0, Math.sin(time * .9 + i * 2.1))); } },
    reset() { time = 0; rabbits.gather = 0; props.reset(); } };
}

/** A fawn. The scene sets `fawn.place` ({ x, z, yaw, walk 0..1, bow 0..1 }). */
export function createFawn(THREE, scene, kit, { x, z, yaw = 0, sound = () => {} }) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, scene, 'Fawn', x, 0, z, yaw), body = addGroup(THREE, object, 'Fawn body', 0, .78, 0), coat = matte(0xc88a58), pale = matte(0xf6e4c8), dark = matte(0x4a342c), pink = matte(0xf0b4a0), drum = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
  mesh(round, coat, 0, 0, 0, .23, .25, .42, body); mesh(round, coat, 0, .05, .26, .2, .23, .22, body); mesh(round, pale, 0, -.12, .04, .16, .14, .34, body); mesh(round, pale, 0, .08, -.42, .08, .13, .07, body); for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, u = Math.floor(i / 2) / 5; mesh(round, pale, s * (.14 + .06 * (i % 3) / 2), .2 - .07 * (i % 3), -.28 + u * .5, .028, .02, .03, body); }
  const neck = addGroup(THREE, body, 'Fawn neck', 0, .14, .36); mesh(drum(.095, .15, .5), coat, 0, .2, .03, 1, 1, 1, neck); mesh(round, pale, 0, .1, .11, .08, .16, .06, neck); const head = addGroup(THREE, neck, 'Fawn head', 0, .48, .06); mesh(round, coat, 0, 0, .02, .145, .14, .17, head); mesh(drum(.065, .1, .2, 10).rotateX(Math.PI / 2), coat, 0, -.04, .2, 1, 1, 1, head); mesh(round, pale, 0, -.07, .22, .065, .045, .09, head); mesh(round, dark, 0, -.02, .31, .035, .028, .025, head);
  const ears = [-1, 1].map(s => { mesh(round, dark, s * .115, .03, .11, .032, .042, .026, head); mesh(round, pale, s * .125, .045, .13, .01, .01, .008, head); const ear = addGroup(THREE, head, 'Fawn ear', s * .11, .1, -.04); mesh(round, coat, s * .1, .05, 0, .13, .06, .035, ear); mesh(round, pink, s * .1, .05, .02, .09, .038, .022, ear); return { ear, s }; });
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([s, f]) => { const leg = addGroup(THREE, body, 'Fawn leg', s * .12, -.12, f * .24); mesh(drum(.06, .035, .58), coat, 0, -.28, 0, 1, 1, 1, leg); mesh(drum(.036, .046, .1), dark, 0, -.61, 0, 1, 1, 1, leg); return { leg, offset: s * f > 0 ? 0 : Math.PI }; });
  const react = createReaction(() => sound('fawn')), place = { x, z, yaw, walk: 0, bow: 0 }; let time = 0, phase = 0, stride = 0;
  const fawn = {
    id: 'fawn', object, place, hit: createHitBox(THREE, object, { y: .9, radius: .85, name: 'Fawn hit area' }), onTap: react.onTap,
    update(dt) {
      const amount = react.step(dt); time += dt; phase += dt * 6; stride += dt * 9 * place.walk; object.position.set(place.x, .22 * amount * Math.sin(phase * .9) ** 2, place.z); object.rotation.y = place.yaw; body.position.y = .78 + .03 * place.walk * Math.abs(Math.sin(stride));
      for (const { leg, offset } of legs) leg.rotation.x = .5 * place.walk * Math.sin(stride + offset); neck.rotation.x = .1 + .75 * place.bow + .04 * Math.sin(time * 1.2); head.rotation.x = .1 - .4 * place.bow; head.rotation.y = .3 * Math.sin(time * .7) * (1 - place.walk) * (1 - place.bow); head.rotation.z = .25 * amount * Math.sin(phase * .5);
      for (const { ear, s } of ears) ear.rotation.z = s * (.12 * Math.sin(time * 1.7 + s) + .3 * amount * Math.sin(phase));
    },
    reset() { react.reset(); time = phase = stride = 0; Object.assign(place, { x, z, yaw, walk: 0, bow: 0 }); fawn.update(0); },
  };
  return fawn;
}
