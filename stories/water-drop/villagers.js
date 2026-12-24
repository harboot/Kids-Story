import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, chance, createInstances, createPropSet, lambert, shapesOf } from './props.js';

// The people and animals of the village in scene 8. All stay more than 10.2 m from Plip, off
// the ring where the camera turns; the front left stays free, where the camera comes from.
export const VILLAGE_PLACES = Object.freeze({ wheel: Object.freeze([-6.4, -9.8]), farmer: Object.freeze([4.6, -10]), kite: Object.freeze([1, -15]), buffalo: Object.freeze([10.9, -4.6]), gardener: Object.freeze([11.2, 4.2]), laundry: Object.freeze([8.4, 9.6]), scarecrow: Object.freeze([-11.2, -4.4]), chickens: Object.freeze([-12, 2.6]) });
const inward = ([x, z]) => Math.atan2(-x, -z), INK = 0x1c2333, WHITE = 0xffffff;

/**
 * A villager like a wooden toy, about 2.7 high. `hat` is 'caping', 'scarf' or null; `skirt` for a sarong.
 * Returns { body, head, arms: [left, right] }; an arm hangs down at rotation.x = 0 and points forward at -1.57.
 */
export function createVillager(THREE, parent, kit, name, { skin = 0xc08858, shirt, legs, hat = null, trim = 0xffd24a, skirt = false, hair = 0x2c2024, size = 1 }) {
  const { mesh } = kit, own = shapesOf(THREE, kit), body = addGroup(THREE, parent, name), b = own(body); body.scale.setScalar(size);
  if (skirt) { b.pipe(legs, 0, .55, 0, .33, .42, 1.05, 12); b.pipe(trim, 0, .16, 0, .415, .43, .1, 12); } else for (const s of [-1, 1]) b.pipe(legs, s * .17, .5, 0, .16, .14, 1, 9);
  for (const s of [-1, 1]) b.ball(skin, s * .17, .06, .08, .13, .08, .2); b.pipe(shirt, 0, 1.38, 0, .3, .37, .8, 12); b.ball(shirt, 0, 1.76, 0, .31, .13, .27); b.pipe(skin, 0, 1.88, 0, .1, .11, .16, 8);
  const head = addGroup(THREE, body, `${name} head`, 0, 2.2, 0), h = own(head); h.ball(skin, 0, 0, 0, .33, .35, .32); h.ball(hair, 0, .1, -.07, .35, .32, .32); h.ball(skin, 0, -.05, .31, .045, .04, .04); for (const s of [-1, 1]) { h.ball(INK, s * .12, .03, .295, .038, .05, .025); h.ball(0xff9a8a, s * .2, -.09, .25, .06, .04, .03); h.ball(skin, s * .33, -.02, 0, .05, .08, .05); } mesh(new THREE.TorusGeometry(.09, .018, 5, 12, Math.PI).rotateZ(Math.PI), kit.matte(0x8c3434), 0, -.1, .3, 1, 1, 1, head);
  if (hat === 'caping') { h.cone(0xf0d088, 0, .4, 0, .66, .42, 14); h.pipe(trim, 0, .2, 0, .64, .67, .05, 14); } else if (hat === 'scarf') { h.ball(trim, 0, .1, -.05, .37, .34, .35); h.ball(trim, 0, -.2, -.3, .13); } else h.ball(hair, 0, .28, -.02, .24, .12, .24);
  const arms = [-1, 1].map(s => { const arm = addGroup(THREE, body, `${name} arm`, s * .36, 1.68, 0), a = own(arm); arm.rotation.order = 'ZXY'; a.pipe(shirt, 0, -.2, 0, .11, .12, .46, 8); a.pipe(skin, 0, -.52, 0, .08, .08, .32, 8); a.ball(skin, 0, -.72, 0, .1); return arm; });
  return { body, head, arms };
}

export function createVillage(THREE, world, kit, { sound = () => {} } = {}) {
  const { mesh, box } = kit, own = shapesOf(THREE, kit), set = createPropSet(THREE, world, sound), state = { wheel: 1, busy: 1 };
  const prop = (id, name, hit, cue, build, options) => set.prop(id, name, VILLAGE_PLACES[id], inward(VILLAGE_PLACES[id]), hit, cue, build, options);
  const drops = (parent, name, count) => createInstances(THREE, parent, name, new THREE.IcosahedronGeometry(.08, 0), lambert(THREE, 0x8cd8fa, { emissive: 0x183848 }), count);

  // The water wheel lifts water into a bamboo pipe.
  prop('wheel', 'Water wheel', { y: 2.2, radius: 2.6 }, 'waterwheel', object => {
    const o = own(object); o.pipe(0x5cb4d8, 0, .02, 0, 2.6, 2.6, .1, 22); for (const z of [-.55, .55]) for (const s of [-1, 1]) o.box(0x8a6040, s * .75, 1.15, z, .18, 2.7, .18).rotation.z = s * .5;
    const wheel = addGroup(THREE, object, 'Turning wheel', 0, 2.3, 0), w = own(wheel), rim = new THREE.TorusGeometry(2, .08, 6, 28); for (const z of [-.32, .32]) mesh(rim, kit.matte(0xb88450), 0, 0, z, 1, 1, 1, wheel); w.pipe(0x6c4a30, 0, 0, 0, .14, .14, 1.5, 9).rotation.x = Math.PI / 2; for (let i = 0; i < 8; i++) { const arm = addGroup(THREE, wheel, 'Wheel spoke'); arm.rotation.z = i * TAU / 8; const a = own(arm); for (const z of [-.32, .32]) a.box(0xa87848, 0, 1, z, .09, 2, .07); a.box(0xd8a868, 0, 2.02, 0, .55, .34, .62); a.box(0x64c0e4, 0, 2.05, 0, .42, .3, .5); }
    const spill = drops(object, 'Wheel water', 22); let turn = 0; return (k, t, phase, dt) => { turn = dt ? turn + dt * (.7 * state.wheel + 1.5 * k) : 0; wheel.rotation.z = -turn; const flow = Math.max(k, state.wheel); for (let i = 0; i < 22; i++) { const u = (t * .8 + i / 22) % 1; spill.put(i, [1 + 1.2 * u + .2 * chance(i), 4 - 3.9 * u * u, .5 * (chance(i + 3) - .5)], Math.max(.0001, flow * Math.min(1, 6 * Math.sin(Math.PI * u)) * (.7 + chance(i + 5)))); } };
  });

  // A farmer plants rice and waves.
  prop('farmer', 'Farmer', { y: 1.5, radius: 1.8 }, 'greet', object => {
    const { body, head, arms: [left, right] } = createVillager(THREE, object, kit, 'Farmer body', { shirt: 0x3c84c8, legs: 0x5c5048, hat: 'caping', trim: 0xe85c48 }), bunch = addGroup(THREE, left, 'Rice bunch', 0, -.78, .05); for (let i = 0; i < 6; i++) { const blade = own(bunch).cone(0x68c040, (i % 3 - 1) * .07, .25, (i % 2) * .08, .05, .75, 4); blade.rotation.z = (i % 3 - 1) * .3; }
    return (k, t, phase) => { const bend = (1 - smooth(k)) * (.35 + .3 * Math.sin(t * .8)); body.rotation.x = bend; head.rotation.x = -.6 * bend; left.rotation.set(-.6 - .8 * bend, 0, -.1); right.rotation.set(-.5 * (1 - k) - .8 * bend, 0, .1 + 2.4 * k + .3 * k * Math.sin(phase * .9)); };
  });

  // A child flies a kite.
  prop('kite', 'Child with a kite', { y: 2.6, radius: 2.6 }, 'kite', object => {
    const { body, arms: [left, right] } = createVillager(THREE, object, kit, 'Kite child', { shirt: 0xffc83c, legs: 0xe86050, size: .78 }), kite = addGroup(THREE, object, 'Kite', 1.2, 5.2, -.6), shape = new THREE.Shape(); shape.moveTo(0, .9); shape.lineTo(.7, .1); shape.lineTo(0, -1); shape.lineTo(-.7, .1); shape.closePath(); mesh(new THREE.ShapeGeometry(shape), lambert(THREE, 0xff5c7c, { side: THREE.DoubleSide, emissive: 0x401018 }), 0, 0, 0, 1, 1, 1, kite); own(kite).box(0xfff0a0, 0, 0, .02, .05, 1.8, .03); own(kite).box(0xfff0a0, 0, .1, .02, 1.35, .05, .03); for (let i = 0; i < 4; i++) own(kite).ball([0x58c0f0, 0xffd24a][i % 2], .05 * (i % 2), -1.25 - i * .32, 0, .15, .08, .04);
    const string = addGroup(THREE, object, 'Kite string', .3, 1.9, .3), line = mesh(new THREE.CylinderGeometry(.012, .012, 1, 4).translate(0, .5, 0), kit.matte(WHITE), 0, 0, 0, 1, 1, 1, string), up = new THREE.Vector3(0, 1, 0), way = new THREE.Vector3(); line.name = 'String';
    return (k, t, phase) => { kite.position.set(1.2 + .5 * Math.sin(t * .7) + .8 * k * Math.sin(phase * .4), 5.2 + .3 * Math.sin(t * 1.1) + .7 * k, -.6); kite.rotation.z = .2 * Math.sin(t * .9) + .4 * k * Math.sin(phase * .4 + 1); way.copy(kite.position).sub(string.position); string.scale.y = way.length(); string.quaternion.setFromUnitVectors(up, way.normalize()); left.rotation.set(-1.9 - .15 * Math.sin(t * 1.4), 0, .2); right.rotation.set(-2.1 - .15 * Math.sin(t * 1.4 + 1), 0, .1); body.position.y = .3 * k * Math.abs(Math.sin(phase * .5)); };
  });

  // A buffalo bathes in the mud with an egret on its back.
  prop('buffalo', 'Water buffalo', { y: 1.2, radius: 2.2 }, 'buffalo', object => {
    const o = own(object); o.pipe(0x8c7050, 0, .0, 0, 2.3, 2.4, .12, 20); const body = addGroup(THREE, object, 'Buffalo body', 0, 0, 0, -.7), b = own(body), hide = 0x6c6878; b.ball(hide, 0, .85, -.2, .85, .85, 1.35); b.ball(hide, 0, 1.15, .6, .65, .62, .6); const head = addGroup(THREE, body, 'Buffalo head', 0, 1.35, 1.25), h = own(head); h.ball(hide, 0, 0, .1, .46, .44, .55); h.ball(0x8c8898, 0, -.17, .55, .36, .27, .25); for (const s of [-1, 1]) { h.ball(INK, s * .13, -.12, .78, .05); h.ball(WHITE, s * .29, .13, .5, .09, .11, .06); h.ball(INK, s * .29, .13, .55, .055, .07, .04); h.ball(hide, s * .58, .1, 0, .24, .12, .08); mesh(new THREE.TorusGeometry(.5, .1, 6, 12, 1.9), kit.matte(0xd8ccb8), s * .32, .55, -.05, s, 1, 1, head).rotation.z = 0; }
    const egret = addGroup(THREE, body, 'Egret', 0, 1.68, -.5), e = own(egret); e.ball(WHITE, 0, .32, 0, .17, .17, .32); e.pipe(WHITE, 0, .58, .22, .05, .07, .45, 6).rotation.x = .3; e.ball(WHITE, 0, .82, .32, .1); e.cone(0xffb03c, 0, .8, .52, .035, .3, 5).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { e.pipe(INK, s * .06, .1, 0, .015, .015, .25, 4); e.ball(INK, s * .08, .85, .37, .022); } const tail = addGroup(THREE, body, 'Buffalo tail', 0, 1.1, -1.45); own(tail).pipe(hide, 0, -.35, -.05, .05, .04, .75, 6); own(tail).ball(INK, 0, -.75, -.05, .1, .15, .1);
    return (k, t, phase) => { head.rotation.set(.08 * Math.sin(t * .7) - .25 * k, .25 * Math.sin(t * .4), .2 * k * Math.sin(phase * .6)); tail.rotation.z = .5 * Math.sin(t * 1.6); body.position.y = .03 * Math.sin(t) + .12 * k * Math.sin(phase * .6) ** 2; egret.position.y = 1.68 + 1.3 * k * Math.sin(Math.min(1, k) * Math.PI / 2); egret.rotation.z = .25 * k * Math.sin(phase); };
  });

  // A gardener waters the vegetables.
  prop('gardener', 'Gardener', { y: 1.4, radius: 2.1 }, 'watering', object => {
    const { ball, box: block, cone } = own(object); block(0x8c6440, .9, .06, .8, 2.2, .24, 1.5); for (let i = 0; i < 6; i++) { const x = .2 + (i % 3) * .7, z = .45 + Math.floor(i / 3) * .7; if (i % 2) { ball(0x6cc454, x, .38, z, .27, .22, .27); ball(0x94dc6c, x, .47, z, .17, .15, .17); } else { ball(0xff8c3c, x, .2, z, .15, .17, .15); for (const s of [-1, 0, 1]) cone(0x58b048, x + s * .07, .55, z, .05, .5, 4).rotation.z = -s * .35; } }
    const { body, head, arms: [left, right] } = createVillager(THREE, object, kit, 'Gardener body', { shirt: 0xe8649c, legs: 0x6c54a8, hat: 'scarf', trim: 0xffd24a, skirt: true }); body.position.set(-.7, 0, -.1); body.rotation.y = .75; const can = addGroup(THREE, right, 'Watering can', 0, -.85, .1), c = own(can); c.pipe(0x48a8e0, 0, -.12, 0, .22, .25, .42, 10); c.pipe(0x48a8e0, 0, .05, .4, .05, .06, .55, 7).rotation.x = 1.1; c.pipe(0x48a8e0, 0, .2, .68, .13, .06, .1, 9).rotation.x = 1.1; const shower = drops(object, 'Shower', 26);
    return (k, t) => { const pour = Math.max(.55 * state.busy, k), tilt = pour * (.8 + .1 * Math.sin(t * 1.4)); right.rotation.set(-1.25 - .2 * pour, 0, -.15); left.rotation.set(-.25 - .5 * k, 0, -.2 - .4 * k); can.rotation.x = 1.25 + .55 * tilt; head.rotation.x = .22; body.rotation.z = .03 * Math.sin(t); for (let i = 0; i < 26; i++) { const u = (t * 1.1 + i / 26) % 1; shower.put(i, [.35 + .7 * u + .5 * u * (chance(i) - .5), 1.45 - 1.15 * u * u, .75 + .3 * u + .6 * u * (chance(i + 4) - .5)], Math.max(.0001, pour * .8 * Math.min(1, 6 * Math.sin(Math.PI * u)))); } };
  });

  // Washing day: a tub full of foam and clothes on the line.
  prop('laundry', 'Washing day', { y: 1.4, radius: 2.4 }, 'laundry', object => {
    const o = own(object); for (const s of [-1, 1]) o.pipe(0x9a6c44, s * 2.1, 1.35, -.9, .07, .08, 2.7, 7); o.box(WHITE, 0, 2.6, -.9, 4.2, .025, .025); const cloths = [[-1.5, 0xff7c8c, .8, 1], [-.5, 0x5cc0f0, .7, .8], [.45, 0xffd850, .8, 1.1], [1.45, 0xb48cf0, .7, .9]].map(([x, tint, w, d], i) => { const cloth = addGroup(THREE, object, 'Cloth', x, 2.6, -.9); mesh(box, lambert(THREE, tint), 0, -d / 2, 0, w, d, .04, cloth); for (const s of [-1, 1]) own(cloth).box(0xf0d8a8, s * w * .35, .02, 0, .05, .16, .08); return { cloth, i }; });
    o.pipe(0xb88450, .75, .35, .5, .72, .6, .7, 14); o.pipe(0xe8d4a8, .75, .5, .5, .74, .72, .1, 14); for (let i = 0; i < 9; i++) o.ball(0xf4fcff, .75 + Math.sin(i * 2.4) * .42, .74, .5 + Math.cos(i * 2.4) * .42, .2 + .06 * (i % 3)); const { body, arms: [left, right] } = createVillager(THREE, object, kit, 'Washing man', { shirt: 0x5cb868, legs: 0x446088, size: .95 }); body.position.set(-.55, 0, .1); body.rotation.y = 1.1; const foam = createInstances(THREE, object, 'Soap bubbles', new THREE.IcosahedronGeometry(.17, 1), new THREE.MeshPhongMaterial({ color: 0xe4f8ff, specular: 0xffffff, shininess: 100, transparent: true, opacity: .6 }), 16);
    return (k, t, phase) => { for (const { cloth, i } of cloths) cloth.rotation.x = .16 * Math.sin(t * 1.5 + i * .8) + .35 * k * Math.sin(phase * .5 + i); const scrub = .16 * Math.sin(t * 2.6) * state.busy; body.rotation.x = .22 * (1 - k); left.rotation.set(-1.15 + scrub - 1.5 * k, 0, -.1); right.rotation.set(-1.15 - scrub - 1.5 * k, 0, .1); for (let i = 0; i < 16; i++) { const u = (t * .22 + chance(i)) % 1; foam.put(i, [.75 + .5 * Math.sin(i * 2.4 + t * .4) * (1 + u), .8 + 3.4 * u, .5 + .5 * Math.cos(i * 2.4) * (1 + u)], Math.max(.0001, (.5 + .8 * k) * Math.min(1, 5 * u) * (u > .94 ? .0001 : 1))); } };
  });

  // A friendly scarecrow with a sparrow.
  prop('scarecrow', 'Scarecrow', { y: 1.7, radius: 1.9 }, 'scarecrow', object => {
    own(object).pipe(0x8a6040, 0, .9, 0, .08, .1, 1.9, 7); const body = addGroup(THREE, object, 'Scarecrow body', 0, 1.5, 0), b = own(body); b.pipe(0xe87848, 0, .25, 0, .3, .42, .95, 10); b.box(0x5c88d0, .12, .1, .37, .22, .22, .04); b.box(0xf0cc70, 0, .5, 0, 2.5, .13, .13); for (const s of [-1, 1]) { b.pipe(0xe87848, s * .65, .5, 0, .17, .17, .8, 8).rotation.z = Math.PI / 2; for (let i = -1; i < 2; i++) b.cone(0xf4d880, s * 1.35, .5 + i * .07, i * .05, .05, .4, 4).rotation.z = -s * Math.PI / 2; } const head = addGroup(THREE, body, 'Scarecrow head', 0, 1.05, 0), h = own(head); h.ball(0xf4dca0, 0, 0, 0, .34); h.cone(0xd8a848, 0, .4, 0, .6, .5, 12); h.cone(0xff7c3c, 0, -.03, .4, .06, .22, 6).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { h.ball(INK, s * .13, .06, .29, .05); h.ball(0xff9a7a, s * .2, -.1, .25, .06); } mesh(new THREE.TorusGeometry(.13, .02, 5, 12, Math.PI).rotateZ(Math.PI), kit.matte(INK), 0, -.1, .3, 1, 1, 1, head);
    const bird = addGroup(THREE, object, 'Sparrow', 1, 2.2, 0), s = own(bird); s.ball(0xa87044, 0, 0, 0, .15, .15, .2); s.ball(0xf0dcc0, 0, -.03, .08, .1); s.ball(0x7c4c2c, 0, .16, .08, .12); s.cone(0xffb03c, 0, .15, .24, .03, .1, 5).rotation.x = Math.PI / 2; for (const e of [-1, 1]) s.ball(INK, e * .06, .19, .17, .02);
    return (k, t, phase) => { body.rotation.set(0, .25 * k * Math.sin(phase * .45), .05 * Math.sin(t * 1.1) + .3 * k * Math.sin(phase * .45)); head.rotation.z = .08 * Math.sin(t * .9) - .3 * k * Math.sin(phase * .45); bird.position.y = 2.2 + .05 * Math.abs(Math.sin(t * 2)) + 1.1 * k * (.8 + .2 * Math.sin(phase * .6)); };
  });

  // A rooster, a hen and their chicks.
  prop('chickens', 'Chickens', { y: .8, radius: 2 }, 'chickens', object => {
    const flock = [[-.7, -.3, 1, 0xd8683c], [.6, -.4, .9, 0xf8f0e0], [-.3, .9, .4, 0xffe060], [.4, 1, .4, 0xffe060], [1.1, .7, .4, 0xffe060]].map(([x, z, s, tint], i) => { const bird = addGroup(THREE, object, 'Chicken', x, 0, z, .5 * (chance(i) - .5)), b = own(bird); bird.scale.setScalar(s); b.ball(tint, 0, .62, 0, .4, .4, .52); for (const e of [-1, 1]) { b.pipe(0xffb03c, e * .14, .14, 0, .03, .03, .3, 5); b.ball(tint, e * .38, .62, -.05, .08, .22, .32); } if (s > .5) for (let n = 0; n < 3; n++) b.ball(i ? 0xe0d4c0 : 0x2c6c58, 0, .85 + n * .16, -.5 - .1 * n, .07, .24, .2); const head = addGroup(THREE, bird, 'Chicken head', 0, .92, .36), h = own(head); h.ball(tint, 0, .16, .02, .22, .28, .21); h.cone(0xffb03c, 0, .2, .3, .06, .18, 5).rotation.x = Math.PI / 2; for (const e of [-1, 1]) h.ball(INK, e * .12, .27, .17, .035); if (s > .5) { for (let n = -1; n < 2; n++) h.ball(0xe83c3c, 0, .46, n * .1, .04, .1, .07); h.ball(0xe83c3c, 0, .04, .22, .05, .09, .04); } return { bird, head, i }; });
    return (k, t, phase) => { for (const { bird, head, i } of flock) { head.rotation.x = (1 - k) * .9 * Math.max(0, Math.sin(t * 1.3 + i * 1.7)) - .3 * k; bird.position.y = .45 * k * Math.abs(Math.sin(phase * .6 + i)); } };
  });
  return { state, targets: set.targets, update: set.update, reset() { state.wheel = state.busy = 1; set.reset(); } };
}

/** What Plip plays with: a bucket on a rope (its floor at [x, y, z], `tilt` in radians) and one big soap bubble. */
export function createWashToys(THREE, scene, kit) {
  const own = shapesOf(THREE, kit), bucket = addGroup(THREE, scene, 'Bucket'), wood = lambert(THREE, 0xc08c54, { side: THREE.DoubleSide }), side = new THREE.Mesh(new THREE.CylinderGeometry(1.12, .95, 1.15, 16, 1, true).translate(0, .57, 0), wood); bucket.add(side); const b = own(bucket); b.pipe(0xa87440, 0, .05, 0, .95, .95, .1, 16); for (const y of [.25, .9]) kit.mesh(new THREE.TorusGeometry(y > .5 ? 1.1 : 1, .05, 6, 20).rotateX(Math.PI / 2), kit.matte(0x8c98a8), 0, y, 0, 1, 1, 1, bucket);
  const handle = addGroup(THREE, scene, 'Bucket handle'); kit.mesh(new THREE.TorusGeometry(1.12, .05, 6, 20, Math.PI), kit.matte(0x8c98a8), 0, 0, 0, 1, 2, 1, handle); own(handle).pipe(0xe8d4a0, 0, 12.2, 0, .05, .05, 20, 6);
  const bubble = new THREE.Mesh(new THREE.SphereGeometry(1.7, 24, 16), new THREE.MeshPhongMaterial({ color: 0xd8f4ff, specular: 0xffffff, shininess: 120, transparent: true, opacity: .32, depthWrite: false })); bubble.name = 'Big bubble'; scene.add(bubble); const small = createInstances(THREE, scene, 'Little bubbles', new THREE.IcosahedronGeometry(.18, 2), new THREE.MeshPhongMaterial({ color: 0xe8f8ff, specular: 0xffffff, shininess: 100, transparent: true, opacity: .6 }), 46); let time = 0;
  const toys = { bucket: 0, x: 2, y: 9, z: 0, tilt: 0, bubble: 0, height: 0, foam: 0,
    update(dt) { time += dt; bucket.visible = handle.visible = toys.bucket > .01; bucket.position.set(toys.x, toys.y, toys.z); bucket.rotation.z = toys.tilt; handle.position.set(toys.x - 1.1 * Math.sin(toys.tilt), toys.y + 1.1 * Math.cos(toys.tilt), toys.z); bubble.visible = toys.bubble > .01; bubble.scale.set(toys.bubble * (1 + .03 * Math.sin(time * 4)), toys.bubble * (1 - .03 * Math.sin(time * 4)), toys.bubble); bubble.position.set(0, toys.height + 1, 0); small.mesh.visible = toys.foam > .01; if (small.mesh.visible) for (let i = 0; i < 46; i++) { const u = (time * .3 + chance(i)) % 1, a = i * 2.39996 + .5 * u, r = .9 + 3.2 * chance(i + 6); small.put(i, [Math.sin(a) * r, .1 + 4.6 * u, Math.cos(a) * r], Math.max(.0001, toys.foam * Math.min(1, 6 * Math.sin(Math.PI * u)) * (.5 + chance(i + 2)))); } },
    reset() { time = 0; toys.rest(); }, rest() { Object.assign(toys, { bucket: 0, x: 2, y: 9, z: 0, tilt: 0, bubble: 0, height: 0, foam: 0 }); } };
  return toys;
}
