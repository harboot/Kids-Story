import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { createFarPalace } from './palace.js';
import { TAU, createInstances, createPropSet, lambert, lerp } from './props.js';

// The palace garden on the wedding afternoon: a rose arch at the back, an aisle of petals to
// the middle, and tables, bells and a maypole round the lawn. Tall things stand more than 7.4
// from the middle.
export const BOWER = Object.freeze({ arch: Object.freeze([0, -8.4]), company: Object.freeze([[-3, -5.7], [3, -5.7], [-3.1, -7], [3.1, -7], [-3.4, -8.4], [3.4, -8.5], [-4.4, -6.4], [4.3, -7.7], [-4.8, -7.8], [7.6, -3], [8.2, -1.6], [-8.3, -3.5], [-8.4, -2], [8.2, 4.3], [-8.3, 3.8], [3.2, 8.3], [-3.3, 8.6], [4.5, 8]]), cake: Object.freeze([7.8, 1.6]), dovecote: Object.freeze([-9, 1.2]), bells: Object.freeze([6.2, -6.6]), gifts: Object.freeze([-6.2, 6.4]), maypole: Object.freeze([-7.6, -6.6]), peacock: Object.freeze([6, 6.6]), roses: Object.freeze([-.4, 9.2]) });
const W = BOWER;

/** What the camera must clear at (x, z). */
export function bowerGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (W.company.some(spot => near(spot, .6))) return 2; if (near(W.arch, 2.4)) return 4.2; if (near(W.dovecote, 1.1)) return 4.4; if (near(W.maypole, 2)) return 4.6; if (near(W.bells, 1.7)) return 3.8;
  return near(W.cake, 1.6) ? 2.6 : near(W.gifts, 1.4) || near(W.peacock, 1.5) ? 1.7 : near(W.roses, 1.7) ? .9 : 0;
}

export function createBower(THREE, scene, kit, { sound = () => {} } = {}) {
  const { box, round, matte } = kit, mesh = (geometry, material, x, y, z, sx = 1, sy = 1, sz = 1, parent = scene) => kit.mesh(geometry, material, x, y, z, sx, sy, sz, parent), props = createPropSet(THREE, scene, sound), { prop } = props;
  const cream = matte(0xfdf6ea), gold = lambert(THREE, 0xf0c050, { emissive: 0x3a2604 }), leaf = [matte(0x7cbc68), matte(0x62a45a), matte(0x98cc7c)], rose = [matte(0xf49ab4), matte(0xfbe4ec), matte(0xe0607c), matte(0xf8cc7c)], wood = matte(0xa87850), black = matte(0x2a2638), stone = matte(0xd8ccc0), white = matte(0xffffff);
  const drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), ring = (r, tube, n = 22) => new THREE.TorusGeometry(r, tube, 6, n);
  scene.add(createPatternGround(THREE, { size: 120, segments: 150, jitter: .28, name: 'Wedding lawn', tint(x, z, h) {
    const r = Math.hypot(x, z - .3); if (Math.abs(x) < 1.25 && z < -2 && z > -11) return Math.abs(x) > 1.05 ? pickTone([0xd8a84c, 0xcc9c44], h) : pickTone([0xc45870, 0xb84c64, 0xd06880], h);
    if (r < 4.2) return r > 3.85 ? pickTone([0xd8a84c, 0xcc9c44], h) : pickTone([0xc8b09a, 0xbca48e, 0xd4bca6, 0xb09884], hash2(Math.floor(r / .8), Math.floor((Math.atan2(x, z - .3) / TAU + 1) * 14)) * .8 + h * .2);
    if (r > 10.6 && r < 11.8) return pickTone([0xbca48e, 0xb09884, 0xa48c78], h); return waves(x * 2.5 + 4, z * 2.5) + (h - .5) * .16 > .8 ? pickTone([0x7c6444, 0x886e4c], h) : pickTone([0x457f3c, 0x4e8a42, 0x589449, 0x639e50], waves(x * 1.3, z * 1.3) + (h - .5) * .4);
  } }));
  createFarPalace(THREE, scene, kit, { x: 4, z: -50, yaw: -.05 });
  // A ring of trees and hedges, flowers in the grass, and petals on the aisle.
  const trunks = createInstances(THREE, scene, 'Garden trunks', drum(.2, .32, 1, 7), wood, 30), crowns = createInstances(THREE, scene, 'Garden crowns', new THREE.IcosahedronGeometry(1, 1), leaf[1], 90), blossom = createInstances(THREE, scene, 'Tree blossom', new THREE.IcosahedronGeometry(.2, 0), rose[1], 150), hedge = createInstances(THREE, scene, 'Garden hedge', new THREE.IcosahedronGeometry(1, 1), leaf[0], 60), flowers = createInstances(THREE, scene, 'Lawn flowers', new THREE.OctahedronGeometry(.11, 0), rose[3], 70), aisle = createInstances(THREE, scene, 'Aisle petals', new THREE.IcosahedronGeometry(.07, 0).scale(1, .25, 1.4), rose[1], 60);
  for (let i = 0; i < 30; i++) { const a = i / 30 * TAU + .15 * hash2(i, 2), r = 18 + 8 * hash2(i, 6), x = Math.sin(a) * r, z = Math.cos(a) * r, h = 2.6 + 1.2 * hash2(i, 1), s = Math.abs(x - 1) < 8 && z < 0 ? .001 : 1; trunks.put(i, [x, h / 2, z], [s, h * s, s]); [[0, .8, 0, 1.8], [1, .1, .2, 1.3], [-1, .2, -.2, 1.35]].forEach(([dx, dy, dz, q], j) => crowns.put(i * 3 + j, [x + dx, h + dy, z + dz], q * s)); for (let j = 0; j < 5; j++) { const b = j * 2.4 + i; blossom.put(i * 5 + j, [x + Math.sin(b) * 1.6, h + .7 + .8 * Math.cos(j * 1.7), z + Math.cos(b) * 1.6], s); } }
  for (let i = 0; i < 60; i++) { const a = (i + .5) / 60 * TAU, x = Math.sin(a) * 13.6, z = Math.cos(a) * 13.6; hedge.put(i, [x, .55, z], Math.abs(x) < 1.7 ? .001 : [.85, .7 + .1 * hash2(i, 5), .85], [0, i, 0]); }
  for (let i = 0; i < 70; i++) { const a = i * 2.39996, r = 5 + 8 * hash2(i, 5), x = Math.sin(a) * r, z = Math.cos(a) * r; flowers.put(i, [x, .13, z], Math.abs(x) < 1.6 && z < 0 || r > 10.3 && r < 12 ? .001 : .7 + .6 * hash2(i, 3)); }
  for (let i = 0; i < 60; i++) aisle.put(i, [(hash2(i, 1) - .5) * 2, .04, -2.4 - 6 * hash2(i, 2)], 1, [0, i, 0]);
  const garland = (points, n, sag) => { for (let j = 0; j < points.length - 1; j++) for (let i = 0; i < n; i++) { const u = i / n, [a, b] = [points[j], points[j + 1]]; mesh(round, i % 3 ? leaf[i % 2] : rose[(i + j) % 3], lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), lerp(a[2], b[2], u), .11, .1, .11); } };
  for (const s of [-1, 1]) { for (const z of [-3.9, -5.4, -6.9]) { mesh(drum(.06, .1, 1.15, 8), gold, s * 1.75, .57, z); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; mesh(round, rose[i % 3], s * 1.75 + Math.sin(a) * .14, 1.22 + .06 * (i % 2), z + Math.cos(a) * .14, .12, .11, .12); } } garland([[s * 1.75, 1.1, -3.9], [s * 1.75, 1.1, -5.4], [s * 1.75, 1.1, -6.9]], 7, .32); }

  const arch = { bloom: 0 };
  prop('arch', 'Rose arch of the wedding', W.arch, 0, { y: 2.4, radius: 1.8 }, 'petals', object => {
    for (const s of [-1, 1]) for (const z of [-.4, .4]) mesh(drum(.08, .1, 2.7, 8), cream, s * 1.75, 1.35, z, 1, 1, 1, object); for (const z of [-.4, .4]) mesh(new THREE.TorusGeometry(1.75, .08, 6, 22, Math.PI), cream, 0, 2.7, z, 1, .8, 1, object); for (let i = 0; i < 44; i++) { const a = i / 43 * Math.PI; mesh(round, i % 2 ? leaf[i % 3] : rose[(i >> 1) % 3], Math.cos(a) * 1.78, i < 5 || i > 38 ? .4 + (i % 5) * .5 : 2.7 + Math.sin(a) * 1.42, .42 * Math.sin(i * 2.4), .2, .18, .19, object); }
    const heart = addGroup(THREE, object, 'Rose heart', 0, 3.55, 0); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, x = Math.sin(a) ** 3, y = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16; mesh(round, rose[2], x * .5, y * .5, .48, .1, .1, .1, heart); }
    return (amount, time, phase) => { const k = Math.max(arch.bloom, amount); heart.scale.setScalar(1 + .22 * k * Math.sin(phase * .8) ** 2); };
  });
  prop('cake', 'Wedding cake', W.cake, -1.35, { y: 1.7, radius: 1.3 }, 'cake', object => {
    mesh(drum(1.2, 1.3, .95, 26), cream, 0, .47, 0, 1, 1, 1, object); mesh(ring(1.2, .06, 30).rotateX(Math.PI / 2), gold, 0, .95, 0, 1, 1, 1, object); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; mesh(round, rose[i % 3], Math.sin(a) * 1.25, .84, Math.cos(a) * 1.25, .11, .1, .11, object); } const tiers = [[.8, .42, cream], [.62, .4, rose[0]], [.44, .36, cream], [.27, .32, rose[0]]]; let y = .98; const floors = tiers.map(([r, h, tint], j) => { const one = addGroup(THREE, object, 'Cake tier', 0, y, 0); mesh(drum(r, r, h, 24), tint, 0, h / 2, 0, 1, 1, 1, one); for (let i = 0; i < 12 - j * 2; i++) { const a = i / (12 - j * 2) * TAU; mesh(round, i % 2 ? gold : rose[1], Math.sin(a) * r, h, Math.cos(a) * r, .07, .06, .07, one); } y += h; return one; });
    const top = addGroup(THREE, object, 'Cake couple', 0, y, 0); for (const [x, tint, tall] of [[-.08, cream, .26], [.08, matte(0xa83a54), .28]]) { mesh(new THREE.ConeGeometry(.08, tall, 8), tint, x, tall / 2, 0, 1, 1, 1, top); mesh(round, matte(0xe8bc98), x, tall + .03, 0, .05, .055, .05, top); }
    return (amount, time, phase) => { floors.forEach((one, i) => { one.rotation.y = .5 * amount * Math.sin(phase * .5 + i * .8) * (i % 2 ? 1 : -1); one.position.x = .05 * i * amount * Math.sin(phase * .9); }); top.rotation.y = amount * Math.sin(phase * .5) * 1.5; top.position.x = .2 * amount * Math.sin(phase * .9); };
  });
  prop('dovecote', 'Wedding dovecote', W.dovecote, Math.PI / 2, { y: 3, radius: 1.1 }, 'doves', object => {
    mesh(drum(.12, .17, 2.4, 8), cream, 0, 1.2, 0, 1, 1, 1, object); mesh(drum(.75, .7, 1.3, 8), cream, 0, 3, 0, 1, 1, 1, object); mesh(new THREE.ConeGeometry(1.1, .95, 8), matte(0x7a8fc8), 0, 4.1, 0, 1, 1, 1, object); mesh(round, gold, 0, 4.65, 0, .1, .14, .1, object); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .39; mesh(round, black, Math.sin(a) * .69, 3.15, Math.cos(a) * .69, .15, .2, .15, object); } mesh(drum(.98, .98, .08, 8), wood, 0, 2.4, 0, 1, 1, 1, object); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; mesh(round, i % 2 ? rose[0] : leaf[1], Math.sin(a) * .2, .5 + i * .17, Math.cos(a) * .2, .11, .1, .11, object); }
    const birds = [-.4, .35, 1.3].map((a, i) => { const bird = addGroup(THREE, object, 'Garden dove', Math.sin(a) * .88, 2.58, Math.cos(a) * .88, a); mesh(round, white, 0, 0, 0, .1, .1, .17, bird); mesh(round, white, 0, .13, .1, .07, .07, .075, bird); mesh(new THREE.ConeGeometry(.02, .06, 5).rotateX(Math.PI / 2), rose[3], 0, .12, .19, 1, 1, 1, bird); mesh(box, white, 0, -.01, -.2, .1, .02, .14, bird); return { bird, i }; }); return (amount, time, phase) => birds.forEach(({ bird, i }) => { bird.position.y = 2.58 + .3 * amount * Math.sin(phase * .8 - i) ** 2; bird.rotation.z = .2 * amount * Math.sin(phase + i); bird.rotation.x = .08 * Math.sin(time * 1.6 + i); });
  });
  const bells = { ring: 0 };
  prop('bells', 'Wedding bells', W.bells, -.7, { y: 2, radius: 1.4 }, 'wedding', object => {
    for (const s of [-1, 1]) { mesh(drum(.09, .12, 3.1, 8), cream, s * 1.35, 1.55, 0, 1, 1, 1, object); for (let i = 0; i < 6; i++) mesh(round, i % 2 ? rose[2] : leaf[0], s * 1.35 + .1 * Math.sin(i * 2), .4 + i * .45, .1 * Math.cos(i * 2), .13, .12, .13, object); mesh(round, gold, s * 1.35, 3.2, 0, .14, .14, .14, object); } mesh(drum(.07, .07, 2.8, 8).rotateZ(Math.PI / 2), cream, 0, 2.95, 0, 1, 1, 1, object);
    const three = [[-.8, .75], [0, 1], [.8, .85]].map(([x, s]) => { const bell = addGroup(THREE, object, 'Wedding bell', x, 2.9, 0); mesh(drum(.12 * s, .34 * s, .5 * s, 14), gold, 0, -.42 * s, 0, 1, 1, 1, bell); mesh(ring(.34 * s, .04).rotateX(Math.PI / 2), gold, 0, -.67 * s, 0, 1, 1, 1, bell); mesh(round, wood, 0, -.72 * s, 0, .08 * s, .08 * s, .08 * s, bell); mesh(round, rose[2], 0, -.05, .06, .13, .08, .08, bell); return bell; }); return (amount, time, phase) => three.forEach((bell, i) => { bell.rotation.z = .6 * Math.max(bells.ring, amount) * Math.sin(phase * .9 + i * 1.1); });
  });
  prop('gifts', 'Wedding gifts', W.gifts, 2.4, { y: .8, radius: 1.2 }, 'gifts', object => {
    const boxes = [[-.6, 0, .9, .8, matte(0x7ab8e0), rose[2]], [.45, .15, .75, .65, rose[3], cream], [-.05, -.5, .7, 1.2, matte(0xb49ae0), gold], [.1, .65, .5, .45, rose[0], gold]].map(([x, z, w, h, tint, band], i) => { const one = addGroup(THREE, object, 'Gift', x, 0, z, i * .5 - .6); mesh(box, tint, 0, h / 2, 0, w, h, w, one); mesh(box, band, 0, h / 2, 0, w * .2, h + .01, w + .02, one); mesh(box, band, 0, h / 2, 0, w + .02, h + .01, w * .2, one); const lid = addGroup(THREE, one, 'Gift lid', 0, h, 0); mesh(box, tint, 0, .05, 0, w + .08, .12, w + .08, lid); for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(.12, .035, 5, 12), band, s * .11, .2, 0, 1, .8, 1, lid).rotation.z = s * .5; return { one, lid, h, i }; });
    return (amount, time, phase) => boxes.forEach(({ one, lid, h, i }) => { one.position.y = .16 * amount * Math.sin(phase * .9 - i) ** 2; lid.position.y = h + .35 * amount * Math.sin(phase * .7 - i * .6) ** 2; lid.rotation.z = .2 * amount * Math.sin(phase * .7 - i); });
  });
  const maypole = { spin: 0 };
  prop('maypole', 'Maypole', W.maypole, 0, { y: 2.4, radius: 1.6 }, 'maypole', object => {
    mesh(drum(.09, .13, 4.6, 9), cream, 0, 2.3, 0, 1, 1, 1, object); mesh(drum(.5, .6, .2, 14), stone, 0, .1, 0, 1, 1, 1, object); const crown = addGroup(THREE, object, 'Maypole crown', 0, 4.4, 0); mesh(ring(.55, .1).rotateX(Math.PI / 2), leaf[1], 0, 0, 0, 1, 1, 1, crown); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; mesh(round, rose[i % 4], Math.sin(a) * .56, .05, Math.cos(a) * .56, .13, .12, .13, crown); } mesh(round, gold, 0, .35, 0, .16, .2, .16, crown);
    const tints = [rose[2], rose[3], matte(0x7ab8e0), cream, matte(0xb49ae0), leaf[2]]; for (let i = 0; i < 6; i++) { const hang = addGroup(THREE, crown, 'Ribbon turn', 0, 0, 0, i / 6 * TAU), lean = mesh(box, tints[i], 0, -1.75, 1.15, .13, 3.75, .025, hang); lean.rotation.x = -.34; }
    let turn = 0, before = 0; return (amount, time) => { turn += Math.max(0, time - before) * (.2 + 2.2 * Math.max(maypole.spin, amount)); before = time; crown.rotation.y = turn; };
  });
  prop('peacock', 'Peacock', W.peacock, -2.4, { y: 1, radius: 1.35 }, 'peacock', object => {
    const blue = matte(0x3f7ac8), teal = matte(0x3fa89a), eye = matte(0x3a4ab0); mesh(round, blue, 0, .72, 0, .28, .28, .42, object); for (const s of [-1, 1]) { mesh(drum(.025, .025, .5, 5), wood, s * .1, .25, .02, 1, 1, 1, object); mesh(round, wood, s * .1, .03, .08, .06, .03, .12, object); } const neck = addGroup(THREE, object, 'Live peacock neck', 0, .85, .3); mesh(drum(.07, .15, .6, 8), blue, 0, .27, .03, 1, 1, 1, neck); mesh(round, blue, 0, .62, .07, .12, .12, .13, neck); mesh(new THREE.ConeGeometry(.035, .14, 5).rotateX(Math.PI / 2), gold, 0, .6, .24, 1, 1, 1, neck); for (const s of [-1, 1]) { mesh(round, white, s * .09, .65, .13, .035, .04, .03, neck); mesh(round, black, s * .1, .65, .15, .02, .025, .02, neck); } for (let i = 0; i < 3; i++) { mesh(drum(.008, .008, .16, 4), teal, (i - 1) * .05, .8, .05, 1, 1, 1, neck).rotation.z = -(i - 1) * .3; mesh(round, teal, (i - 1) * .075, .89, .05, .025, .03, .02, neck); }
    const fan = Array.from({ length: 11 }, (_, i) => { const plume = addGroup(THREE, object, 'Live plume', 0, .7, -.3), u = (i - 5) / 5; mesh(drum(.03, .02, 1.1, 5), teal, 0, .55, 0, 1, 1, .5, plume); mesh(round, teal, 0, 1.1, 0, .17, .26, .04, plume); mesh(round, gold, 0, 1.13, .03, .1, .13, .03, plume); mesh(round, eye, 0, 1.13, .05, .055, .07, .03, plume); return { plume, u }; }); return (amount, time, phase) => { for (const { plume, u } of fan) { plume.rotation.z = -u * (.55 + .85 * amount) + .03 * amount * Math.sin(phase * 1.5 + u * 5); plume.rotation.x = -.85 + .75 * amount; } neck.rotation.y = .3 * Math.sin(time * .7); neck.rotation.x = .12 * amount * Math.sin(phase); };
  });
  prop('roses', 'Garden roses', W.roses, Math.PI, { y: .6, radius: 1.4 }, 'bloom', object => {
    const bushes = Array.from({ length: 5 }, (_, i) => { const bush = addGroup(THREE, object, 'Garden rose bush', (i - 2) * .68, 0, .25 * Math.sin(i * 2)), blooms = []; mesh(round, leaf[i % 3], 0, .34, 0, .42, .38, .38, bush); for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + i, one = addGroup(THREE, bush, 'Garden rose', Math.sin(a) * .3, .44 + .1 * (j % 3), Math.cos(a) * .3); mesh(round, rose[(i + j) % 4], 0, 0, 0, .11, .1, .11, one); mesh(round, rose[1], 0, .05, .02, .05, .05, .05, one); blooms.push(one); } return blooms; }).flat();
    return (amount, time, phase) => bushes.forEach((one, i) => one.scale.setScalar(1 + .7 * amount * (.6 + .4 * Math.sin(phase * .7 - i * .5))));
  });
  for (const { object } of props.targets) mergeColoredParts(THREE, object); // many colours, few draw calls
  return { arch, bells, maypole, targets: props.targets, update(dt) { props.update(dt); }, reset() { arch.bloom = bells.ring = maypole.spin = 0; props.reset(); } };
}

const FLOCK = 36;
/** White doves: `show(come, leave, time)` brings them out of the dovecote into a heart in the sky, then home. */
export function createFlock(THREE, scene, center) {
  const skin = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x5a5058, flatShading: true }), bodies = createInstances(THREE, scene, 'Dove bodies', new THREE.OctahedronGeometry(1, 1), skin, FLOCK), wings = createInstances(THREE, scene, 'Dove wings', new THREE.BoxGeometry(1, 1, 1), skin, FLOCK * 2), [hx, hz] = W.dovecote, ease = k => { const u = Math.max(0, Math.min(1, k)); return u * u * (3 - 2 * u); };
  return { show(come, leave, time) {
    bodies.mesh.visible = wings.mesh.visible = come > 0 && leave < 1; if (!bodies.mesh.visible) return;
    for (let i = 0; i < FLOCK; i++) {
      const u = i / FLOCK, k = ease(come * 1.5 - u * .5) * (1 - ease(leave * 1.5 - u * .5)), a = u * TAU + time * .35, sx = 1.95 * Math.sin(a) ** 3, sy = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * .122, whirl = u * 9 + time * 1.6, loose = 1.7 * Math.sin(Math.PI * k), x = lerp(hx, center[0] + sx, k) + loose * Math.sin(whirl), y = lerp(3, center[1] + sy, k) + .5 * loose, z = lerp(hz, center[2], k) + loose * Math.cos(whirl), size = Math.min(1, k * 6) + .001, flap = .75 * Math.sin(time * 9 + i * 1.7);
      bodies.put(i, [x, y, z], [.07 * size, .07 * size, .15 * size], [0, .4 * Math.sin(whirl), 0]); for (const s of [0, 1]) { const q = s ? 1 : -1; wings.put(i * 2 + s, [x + q * .13 * Math.cos(flap) * size, y + .13 * Math.sin(flap) * size, z], [.24 * size, .015 * size, .13 * size], [0, 0, q * flap]); }
    }
  } };
}
