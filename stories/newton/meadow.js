import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, createReaction, lambert } from './props.js';

// The meadow outside Grantham at night: stars and a moon, sleeping cottages with lit windows,
// haystacks, a well, fences, sleeping sheep, fireflies and flowers.
export const MEADOW = Object.freeze({ well: Object.freeze([-4.4, 2]), hay: Object.freeze([4.6, -2.6]), stall: Object.freeze([3.9, 2.4]), owl: Object.freeze([-2.7, .9]), star: Object.freeze([-3.6, 4.8, -5]), moon: Object.freeze([4.8, 5.4, -7]) });
const R = MEADOW;

/** What the camera must clear at (x, z). */
export function meadowGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (near(R.well, 1.2)) return 2.4;
  if (near(R.hay, 1.5)) return 2;
  if (near(R.owl, 1)) return 2.4;
  return near(R.stall, 1.1) ? 1.4 : 0;
}

export function createMeadow(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const drum = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), glowing = color => new THREE.MeshBasicMaterial({ color, fog: false });
  const wood = matte(0x8a5a34), dark = matte(0x5e3c28), stone = [matte(0xb8ac98), matte(0xa49884), matte(0xc6baa4)], straw = matte(0xd9b360), leaf = [matte(0x3f7a5a), matte(0x356a50), matte(0x4c8660)], wall = matte(0xd8c4a0), roof = matte(0x8a4434), lit = glowing(0xffd978);

  scene.add(createPatternGround(THREE, { size: 90, segments: 110, jitter: .32, name: 'Meadow ground',
    tint: (x, z, h) => (Math.hypot(x, z - .5) < 2.2 + .4 * h ? pickTone([0x7fae62, 0x76a45a, 0x8ab86a], h) : pickTone([0x4f8a55, 0x5a9660, 0x467a4e, 0x66a068], waves(x * .6, z * .6) * .6 + h * .4)) }));
  // The night sky.
  const radius = 90, geometry = new THREE.SphereGeometry(radius, 24, 18), at = geometry.attributes.position, colors = [];
  const low = new THREE.Color(0x4a62a8), high = new THREE.Color(0x101a3e), c = new THREE.Color();
  for (let i = 0; i < at.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, at.getY(i) / radius / .55))); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Night sky'; dome.renderOrder = -2; scene.add(dome);
  const stars = createInstances(THREE, scene, 'Stars', new THREE.OctahedronGeometry(1, 0), glowing(0xfff6cc), 150);
  for (let i = 0; i < 150; i++) { const a = hash2(i, 1) * TAU, h = .05 + 1.1 * hash2(i, 2); stars.put(i, [Math.sin(a) * 82 * Math.cos(h), 82 * Math.sin(h), Math.cos(a) * 82 * Math.cos(h)], .16 + .3 * hash2(i, 3)); }

  // Cottages with lit windows round the meadow, the church, trees and far hills.
  const gable = new THREE.CylinderGeometry(1, 1, 1, 3).rotateZ(Math.PI / 2);
  for (const [x, z, yaw] of [[-13, -10, .9], [-5, -16, .2], [9, -14, -.6], [15, -3, -1.4], [-16, 3, 1.5], [12, 11, -2.3], [-9, 14, 2.6]]) {
    const house = addGroup(THREE, scene, 'Cottage', x, 0, z, yaw);
    mesh(box, wall, 0, 1.2, 0, 3.4, 2.4, 2.6, house); mesh(gable, roof, 0, 3.05, 0, 3.7, 1.6, 1.75, house).rotation.x = -Math.PI / 2; mesh(box, stone[1], 1.1, 3.6, 0, .5, 1.2, .5, house);
    for (const wx of [-1, 1]) { mesh(box, lit, wx, 1.4, 1.32, .55, .6, .04, house); mesh(box, dark, wx, 1.4, 1.35, .06, .6, .02, house); } mesh(box, dark, 0, .75, 1.32, .7, 1.5, .05, house);
  }
  mesh(box, stone[0], 4, 3, -24, 2.6, 6, 2.6); mesh(new THREE.ConeGeometry(1.4, 7, 8), stone[1], 4, 9.5, -24); mesh(box, lit, 4, 4.2, -22.67, .5, .9, .04);
  for (let i = 0; i < 44; i++) { const a = i / 44 * TAU + .07, r = 19 + 8 * hash2(i, 6), s = 1.2 + 1.1 * hash2(i, 7); mesh(drum(.16, .24, 1.2, 6), dark, Math.sin(a) * r, .6, Math.cos(a) * r); for (const [dx, dy, k] of [[0, 0, 1], [.6, -.4, .7], [-.55, -.3, .7]]) mesh(round, leaf[i % 3], Math.sin(a) * r + dx * s, 1.1 + s + dy * s, Math.cos(a) * r, s * k, s * k, s * k); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; mesh(round, matte(i % 2 ? 0x34604e : 0x2e544a), Math.sin(a) * 46, -1, Math.cos(a) * 46, 15, 5 + 2 * hash2(i, 8), 9); }

  // Fences, flowers, grass tufts, toadstools and two sleeping sheep.
  for (let i = 0; i < 22; i++) { const a = 1.9 + i / 22 * 2.6, x = Math.sin(a) * 9.5, z = Math.cos(a) * 9.5; mesh(box, wood, x, .45, z, .16, .9, .16); for (const y of [.4, .72]) mesh(box, wood, x, y, z, 1.15, .09, .06).rotation.y = a; }
  const petals = [0xf6f0ff, 0xf2c14e, 0xe88aa0, 0x9ab8f0].map(tint => lambert(THREE, tint, { emissive: 0x2a2a3a }));
  for (let i = 0; i < 90; i++) { const a = hash2(i, 11) * TAU, r = 2.6 + 9 * hash2(i, 12), x = Math.sin(a) * r, z = Math.cos(a) * r; if (meadowGround(x, z)) continue; mesh(drum(.012, .016, .22, 4), leaf[2], x, .11, z); mesh(round, petals[i % 4], x, .24, z, .07, .045, .07); }
  for (let i = 0; i < 110; i++) { const a = hash2(i, 13) * TAU, r = 2.4 + 12 * hash2(i, 14); for (const lean of [-.35, 0, .35]) mesh(new THREE.ConeGeometry(.035, .32, 3), leaf[i % 3], Math.sin(a) * r + lean * .2, .15, Math.cos(a) * r).rotation.z = lean; }
  for (const [x, z] of [[-3.4, 3.4], [-3, 3.7], [2.6, 3.8], [-5.6, -1.6], [-5.2, -1.9], [5.4, .9]]) { mesh(drum(.05, .07, .22, 6), matte(0xf6ecd8), x, .11, z); mesh(round, matte(0xd8604a), x, .25, z, .16, .09, .16); for (let i = 0; i < 3; i++) mesh(round, matte(0xfaf0dc), x + .08 * Math.cos(i * 2), .32, z + .08 * Math.sin(i * 2), .025, .015, .025); }
  for (const [x, z, yaw] of [[-6.2, -4.6, .6], [6.6, 4.4, -2.1]]) { const sheep = addGroup(THREE, scene, 'Sleeping sheep', x, 0, z, yaw), wool = matte(0xe8e6ee); for (const [dx, y, dz, s] of [[0, .42, 0, .5], [-.4, .4, 0, .38], [.3, .45, .1, .38]]) mesh(round, wool, dx, y, dz, s, s * .8, s, sheep); mesh(round, matte(0x4a4048), .68, .4, .2, .2, .2, .2, sheep); for (const s of [-1, 1]) mesh(round, matte(0x4a4048), .68 + .14 * s, .55, .18, .11, .05, .06, sheep); }

  // A well, a haystack with a fork, and a little stall with a spare lantern and twine.
  prop('well', 'Well', R.well, .5, { y: 1.2, radius: 1 }, 'well', object => {
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; for (let row = 0; row < 2; row++) mesh(box, stone[(i + row) % 3], Math.sin(a) * .7, .18 + row * .34, Math.cos(a) * .7, .38, .32, .24, object).rotation.y = a; }
    mesh(drum(.6, .6, .04, 18), matte(0x24405e), 0, .55, 0, 1, 1, 1, object); for (const s of [-1, 1]) mesh(box, dark, s * .7, 1.2, 0, .14, 1.6, .14, object); mesh(gable, roof, 0, 2.15, 0, 1.8, .5, .75, object).rotation.x = -Math.PI / 2;
    const bucket = addGroup(THREE, object, 'Well bucket', 0, 1.35, 0); mesh(box, straw, 0, .26, 0, .02, .5, .02, bucket); mesh(drum(.18, .14, .26), wood, 0, -.1, 0, 1, 1, 1, bucket);
    return (amount, time, phase) => { bucket.position.y = 1.35 - .5 * amount * (.5 - .5 * Math.cos(phase * .5)); bucket.rotation.z = .12 * Math.sin(time * 1.3) * (1 + amount); };
  });
  prop('hay', 'Haystack', R.hay, -.4, { y: .9, radius: 1.2 }, 'hay', object => {
    const stack = addGroup(THREE, object, 'Hay', 0, 0, 0); mesh(drum(.85, 1.15, .9, 14), straw, 0, .45, 0, 1, 1, 1, stack); mesh(new THREE.ConeGeometry(.95, 1, 14), straw, 0, 1.38, 0, 1, 1, 1, stack);
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; mesh(box, matte(0xc89c48), Math.sin(a) * 1.05, .35 + .3 * (i % 3), Math.cos(a) * 1.05, .04, .4, .04, stack).rotation.z = Math.sin(a) * .6; }
    mesh(drum(.03, .03, 1.7, 6), wood, 1.1, .9, .3, 1, 1, 1, object).rotation.z = .35;
    return (amount, time, phase) => { stack.scale.set(1 + .08 * amount * Math.sin(phase), 1 - .08 * amount * Math.sin(phase), 1 + .08 * amount * Math.sin(phase)); };
  });
  prop('stall', 'Lantern table', R.stall, -.5, { y: 1, radius: .9 }, 'light', object => {
    mesh(box, wood, 0, .7, 0, 1.4, .1, .8, object); for (const x of [-.6, .6]) for (const z of [-.3, .3]) mesh(box, dark, x, .33, z, .1, .66, .1, object);
    const lamp = addGroup(THREE, object, 'Spare lantern', -.25, .75, 0); for (const x of [-.16, .16]) for (const z of [-.16, .16]) mesh(box, dark, x, .22, z, .035, .44, .035, lamp); mesh(box, dark, 0, .02, 0, .42, .05, .42, lamp); mesh(new THREE.ConeGeometry(.32, .2, 4).rotateY(Math.PI / 4), dark, 0, .54, 0, 1, 1, 1, lamp); mesh(box, lambert(THREE, 0xffd978, { emissive: 0xc08018 }), 0, .22, 0, .26, .36, .26, lamp);
    mesh(round, straw, .35, .86, .05, .14, .12, .14, object); mesh(new THREE.TorusGeometry(.17, .025, 5, 14).rotateX(Math.PI / 2), straw, .35, .78, .05, 1, 1, 1, object);
    return (amount, time, phase) => { lamp.position.y = .75 + .3 * amount * Math.sin(phase * .6) ** 2; lamp.rotation.y = .9 * amount * Math.sin(phase * .3); };
  });

  // The moon, and one bright star that shoots across when tapped.
  prop('moon', 'Moon', [R.moon[0], R.moon[2]], -.3, { y: R.moon[1], radius: 1.1 }, 'star', object => {
    const moon = addGroup(THREE, object, 'Moon face', 0, R.moon[1], 0); mesh(new THREE.SphereGeometry(.85, 20, 16), glowing(0xfff2c0), 0, 0, 0, 1, 1, 1, moon);
    for (const [x, y, s] of [[-.3, .2, .16], [.25, -.25, .12], [.3, .3, .08]]) mesh(round, glowing(0xe8d498), x, y, .76, s, s, .1, moon);
    return (amount, time) => { moon.scale.setScalar(1 + .2 * amount + .02 * Math.sin(time * 1.4)); };
  });
  prop('star', 'Bright star', [R.star[0], R.star[2]], 0, { y: R.star[1], radius: .9 }, 'star', object => {
    const star = addGroup(THREE, object, 'Star', 0, R.star[1], 0); for (const a of [0, Math.PI / 4, Math.PI / 2, -Math.PI / 4]) mesh(new THREE.OctahedronGeometry(1, 0), glowing(0xfff6b0), 0, 0, 0, .07, a % (Math.PI / 2) ? .3 : .55, .07, star).rotation.z = a;
    return (amount, time, phase) => { star.scale.setScalar(1 + .1 * Math.sin(time * 3) + .5 * amount); star.position.set(1.6 * amount * Math.sin(phase * .35), R.star[1] - .5 * amount * Math.sin(phase * .7) ** 2, 0); star.rotation.z = 1.4 * amount * Math.sin(phase * .25); };
  });

  const flies = createInstances(THREE, scene, 'Fireflies', new THREE.OctahedronGeometry(1, 0), glowing(0xeaff8a), 34);
  let time = 0;
  const drift = () => { for (let i = 0; i < 34; i++) { const a = hash2(i, 21) * TAU + time * .06 * (i % 2 ? 1 : -1), r = 3 + 6 * hash2(i, 22); flies.put(i, [Math.sin(a) * r, .4 + 1.3 * hash2(i, 23) + .25 * Math.sin(time * 1.3 + i), Math.cos(a) * r], .03 + .02 * Math.sin(time * 2.4 + i) ** 2); } };
  drift();
  return { targets: props.targets, update(dt) { time += dt; props.update(dt); drift(); }, reset() { time = 0; props.reset(); drift(); } };
}

/** An owl on a stump: it blinks, turns its head, and spreads its wings on a tap. */
export function createOwl(THREE, scene, kit, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const { mesh, round, matte } = kit, perch = addGroup(THREE, scene, 'Stump', x, 0, z, yaw), object = addGroup(THREE, scene, 'Owl', x, .7, z, yaw);
  const brown = matte(0x9a7050), cream = matte(0xeedcb8), dark = matte(0x6a4a34), gold = lambert(THREE, 0xffc840, { emissive: 0x6a4000 }), black = matte(0x241a18);
  mesh(new THREE.CylinderGeometry(.36, .46, .7, 10), matte(0x6e4a30), 0, .35, 0, 1, 1, 1, perch); mesh(new THREE.CylinderGeometry(.32, .32, .03, 10), matte(0xc89a68), 0, .71, 0, 1, 1, 1, perch);
  mesh(round, brown, 0, .62, 0, .48, .6, .42, object); mesh(round, cream, 0, .52, .18, .34, .42, .28, object);
  const head = addGroup(THREE, object, 'Owl head', 0, 1.14, .04);
  mesh(round, brown, 0, 0, 0, .46, .37, .38, head);
  const eyes = [-1, 1].map(s => { mesh(round, cream, s * .18, 0, .27, .19, .19, .12, head); mesh(new THREE.ConeGeometry(.1, .26, 5), dark, s * .28, .34, 0, 1, 1, 1, head).rotation.z = -s * .4; const eye = addGroup(THREE, head, 'Owl eye', s * .17, .01, .38); mesh(round, gold, 0, 0, 0, .11, .11, .045, eye); mesh(round, black, 0, 0, .04, .06, .065, .03, eye); return eye; });
  mesh(new THREE.ConeGeometry(.07, .18, 5).rotateX(Math.PI), matte(0xe8963c), 0, -.1, .4, 1, 1, 1, head);
  const wings = [-1, 1].map(s => { const wing = addGroup(THREE, object, 'Owl wing', s * .4, .9, 0); mesh(round, dark, s * .07, -.34, 0, .13, .46, .28, wing); return { wing, s }; });
  for (const s of [-1, 1]) mesh(round, matte(0xe8963c), s * .15, .05, .24, .11, .06, .14, object);
  const hit = createHitBox(THREE, object, { y: .75, radius: .85, name: 'Owl hit area' });
  const react = createReaction(() => sound('hoot'));
  let time = 0, beat = 0;
  const owl = {
    id: 'owl', object, hit, onTap: react.onTap,
    update(dt) {
      const step = dt > 0 ? dt : 0, tapped = react.step(step);
      time += step; beat += step * 6;
      head.rotation.y = .6 * Math.sin(time * .5) * (1 - tapped); head.rotation.z = .2 * tapped * Math.sin(beat * .5);
      const blink = Math.sin(time * 1.1) > .97 ? .15 : 1;
      for (const eye of eyes) eye.scale.y = tapped > .1 ? 1 + .25 * tapped : blink;
      for (const { wing, s } of wings) wing.rotation.z = s * tapped * (1 + .35 * Math.sin(beat * 1.3));
      object.position.y = .7 + .15 * tapped * Math.sin(beat * .5) ** 2;
    },
    reset() { react.reset(); time = beat = 0; owl.update(0); },
  };
  owl.update(0);
  return owl;
}
