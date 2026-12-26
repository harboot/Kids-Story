import { addGroup } from '../../core/geometry.js';
import { hash2 } from '../../core/terrain.js';
import { bedHeight } from './lagoon.js';
import { TAU, createInstances, lambert } from './props.js';

// What makes the Raja Ampat sea bed a place to explore (user, 2026-12-27): tall coral mounds,
// a stone arch, the wreck of a wooden pinisi, kelp, reef sharks, seahorses, an octopus, a
// carpet of small coral close by and nets of sunlight playing on the sand. Everything tall
// stands at least 12 from the middle, out of the camera's way.
/** [x, z, radius, height] of the coral mounds. */
export const MOUNDS = Object.freeze([[13, -13, 1.8, 3.4], [12, 3, 1.5, 2.4], [6, -23, 2.4, 4.6], [-2, -26, 1.8, 3], [16, -20, 2, 3.8], [-6, 10, 1.6, 2.2], [7, 11, 1.4, 2], [18, -2, 2.2, 3.6]].map(one => Object.freeze(one)));

export function createReef(THREE, scene, kit) {
  const { mesh, box, round, matte } = kit, root = addGroup(THREE, scene, 'Reef', 0, 0, 0), drum = (a, b, h, n = 9) => new THREE.CylinderGeometry(a, b, h, n);
  const tints = [0xf0507a, 0xf8a028, 0xa860e0, 0xf8e048, 0x30c8a8, 0xf87040, 0x4898f0], tint = new THREE.Color();
  const lump = new THREE.IcosahedronGeometry(1, 1), stone = new THREE.DodecahedronGeometry(1, 0), stalk = new THREE.ConeGeometry(.5, 1, 6).translate(0, .5, 0);
  const many = (label, geometry, count, material = lambert(THREE, 0xffffff)) => createInstances(THREE, root, label, geometry, material, count);
  const paint = (set, i, hex) => set.mesh.setColorAt(i, tint.setHex(hex));
  // Coral mounds: stacked rock crowned and ringed with coral, fans and tube sponges.
  const rocks = [matte(0x6a7a6a), matte(0x7a6a72), matte(0x5a7280)];
  const twigs = many('Mound branches', stalk, MOUNDS.length * 40), knobs = many('Mound brains', lump, MOUNDS.length * 14);
  const pipes = many('Mound tubes', new THREE.CylinderGeometry(.6, .4, 1, 8, 1, true).translate(0, .5, 0), MOUNDS.length * 10, lambert(THREE, 0xffffff, { side: THREE.DoubleSide }));
  const fronds = many('Mound fans', new THREE.CircleGeometry(1, 12, 0, Math.PI), MOUNDS.length * 6, lambert(THREE, 0xffffff, { side: THREE.DoubleSide }));
  MOUNDS.forEach(([x, z, r, h], m) => {
    const base = bedHeight(x, z);
    for (let k = 0; k < 4; k++) mesh(stone, rocks[(m + k) % 3], x + .3 * Math.sin(k * 2.4 + m), base + h * k / 4.4, z + .3 * Math.cos(k * 2.4 + m), r * (1 - k * .18), h / 4.4, r * (1 - k * .18), root).rotation.y = k + m;
    /** A point on the mound's side, `u` 0 at the foot to 1 on top. */
    const on = (i, u) => { const a = i * 2.4 + m, out = r * (.98 - .62 * u); return [x + Math.sin(a) * out, base + h * u * .82, z + Math.cos(a) * out, a]; };
    for (let i = 0; i < 40; i++) { const [px, py, pz, a] = on(i, hash2(i, m + 2)), n = m * 40 + i; paint(twigs, n, tints[(Math.floor(i / 8) + m) % 7]); twigs.put(n, [px, py, pz], [.2, .45 + .7 * hash2(i, m + 3), .2], [.7 * Math.cos(a), 0, -.7 * Math.sin(a)]); }
    for (let i = 0; i < 14; i++) { const [px, py, pz] = on(i + 40, (i + .5) / 14), k = .25 + .35 * hash2(i, m + 5), n = m * 14 + i; paint(knobs, n, tints[(i + m + 2) % 7]); knobs.put(n, [px, py, pz], [k, k * .7, k]); }
    for (let i = 0; i < 10; i++) { const a = Math.floor(i / 5) * 2.8 + m + i * .2, n = m * 10 + i; paint(pipes, n, tints[(m + 3 + Math.floor(i / 5)) % 7]); pipes.put(n, [x + Math.sin(a) * r * .7, base + h * .45, z + Math.cos(a) * r * .7], [.22, .6 + hash2(i, m + 7), .22], [.35 * Math.cos(a), 0, -.35 * Math.sin(a)]); }
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + m, k = .6 + .5 * hash2(i, m + 9), n = m * 6 + i; paint(fronds, n, tints[(i + m + 4) % 7]); fronds.put(n, [x + Math.sin(a) * r * .8, base + h * (.25 + .5 * hash2(i, m + 11)), z + Math.cos(a) * r * .8], [k, k * 1.2, k], [0, a, 0]); }
  });
  // A stone arch to swim through, grown over with coral.
  const arch = many('Arch stones', stone, 26), growth = many('Arch coral', lump, 60);
  for (let i = 0; i < 26; i++) { const a = Math.PI * i / 25, k = 1.25 - .35 * Math.sin(a); paint(arch, i, [0x6a7a70, 0x746a78, 0x5c7480][i % 3]); arch.put(i, [-4 - 4.6 * Math.cos(a), 5 * Math.sin(a), -21], [k, k, k], [i, i * 2, 0]); }
  for (let i = 0; i < 60; i++) { const a = Math.PI * hash2(i, 201), out = .8 + .3 * hash2(i, 202), k = .18 + .3 * hash2(i, 203); paint(growth, i, tints[i % 7]); growth.put(i, [-4 - 4.6 * out * Math.cos(a) * 1.05, 5 * out * Math.sin(a) * 1.12, -21 + (hash2(i, 204) - .5) * 2], [k, k * .8, k]); }
  // The wreck of a wooden pinisi, lying on its side up the back of the reef.
  const wreck = addGroup(THREE, root, 'Wreck', 8.5, .8, -16.5, -.5); wreck.rotation.z = .28;
  const plank = matte(0x7a5232), old = matte(0x5c3c26), moss = matte(0x3f8a62), brass = matte(0xe8b838);
  for (let i = -6; i <= 6; i++) { const half = 1.5 * (1 - (i / 7) ** 2), px = i * .6; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) if ((i * 3 + k * 5 + s) % 11) mesh(box, k % 2 ? plank : old, px, -.5 + k * .42, s * half * (.6 + k * .2), .56, .36, .14, wreck); mesh(box, old, px, -.78, 0, .6, .12, half * 1.3, wreck); if (i % 2 === 0) mesh(box, moss, px, -.62, half * .5, .4, .1, .3, wreck); }
  for (const [px, tall, lean] of [[-1.6, 3.4, .2], [1.6, 2.2, -.45]]) { const mast = addGroup(THREE, wreck, 'Wreck mast', px, 0, 0); mast.rotation.z = lean; mesh(drum(.1, .15, tall), old, 0, tall / 2, 0, 1, 1, 1, mast); mesh(box, old, 0, tall * .75, 0, 1.6, .1, .1, mast); mesh(box, matte(0xd8d0b0), .25, tall * .75 - .4, 0, .9, .7, .03, mast); }
  const chest = addGroup(THREE, root, 'Treasure chest', 5, .05, -13.5, .5); mesh(box, plank, 0, .24, 0, .8, .46, .52, chest); mesh(drum(.26, .26, .8, 12).rotateZ(Math.PI / 2), old, 0, .62, -.2, 1, 1, 1, chest).rotation.x = -.7; for (const px of [-.28, .28]) mesh(box, brass, px, .25, 0, .08, .49, .55, chest); for (let i = 0; i < 18; i++) mesh(round, brass, -.3 + (i % 6) * .12, .5 + .03 * (i % 3), -.12 + (i % 3) * .11, .07, .025, .07, chest);
  // A carpet of small coral and anemone tufts close round the swimmers, and kelp further out.
  const tufts = many('Small coral', stalk, 700), buds = many('Coral buds', lump, 260);
  for (let i = 0; i < 700; i++) { const c = Math.floor(i / 7), a = hash2(c, 211) * TAU, d = 2.5 + 10 * Math.sqrt(hash2(c, 212)), x = Math.sin(a) * d + .2 * Math.sin(i * 2.4), z = -6 + Math.cos(a) * d + .2 * Math.cos(i * 2.4); paint(tufts, i, tints[c % 7]); tufts.put(i, [x, bedHeight(x, z), z], [.1, .18 + .3 * hash2(i, 213), .1], [.5 * Math.cos(i * 2.4), 0, -.5 * Math.sin(i * 2.4)]); }
  for (let i = 0; i < 260; i++) { const a = hash2(i, 221) * TAU, d = 2 + 12 * Math.sqrt(hash2(i, 222)), x = Math.sin(a) * d, z = -6 + Math.cos(a) * d, k = .08 + .18 * hash2(i, 223); paint(buds, i, tints[(i + 3) % 7]); buds.put(i, [x, bedHeight(x, z) + k * .4, z], [k, k * .7, k]); }
  const kelp = many('Kelp', new THREE.SphereGeometry(1, 6, 5), 480, lambert(THREE, 0x2f8a48));
  // Seahorses hold on to weeds, and an octopus watches from its rock.
  const horses = [[-3.4, 1.3, -1.6, 0xf8a028], [3.6, 1.6, -9.5, 0xf8e048], [2.8, 1.1, -1.5, 0xf0507a]].map(([x, y, z, color]) => {
    const horse = addGroup(THREE, root, 'Seahorse', x, y, z, x < 0 ? .9 : -.9), skin = matte(color);
    mesh(round, skin, 0, 0, 0, .1, .17, .09, horse); mesh(round, skin, 0, .22, .04, .08, .09, .09, horse); mesh(drum(.022, .032, .17, 8).rotateX(Math.PI / 2), skin, 0, .2, .18, 1, 1, 1, horse); mesh(round, matte(0x1c1c24), .07, .24, .07, .018, .018, .018, horse);
    for (let i = 0; i < 9; i++) { const a = i * .55, k = .06 - i * .005; mesh(round, skin, 0, -.17 - .09 * Math.sin(a * .8), -.02 + .08 * (1 - Math.cos(a)) * (i > 3 ? 1 : .3), k, k, k, horse); }
    mesh(new THREE.ConeGeometry(.07, .05, 8), skin, 0, .33, .02, 1, 1, 1, horse);
    return { horse, y };
  });
  const octopus = addGroup(THREE, root, 'Octopus', -4.6, 0, -2.4, 1.1), purple = matte(0xc05a90);
  mesh(stone, rocks[0], 0, .25, 0, .8, .4, .7, octopus); mesh(new THREE.IcosahedronGeometry(1, 2), purple, 0, .95, -.05, .34, .42, .34, octopus); for (const s of [-1, 1]) { mesh(round, matte(0xfaf8ee), s * .14, .92, .27, .09, .1, .07, octopus); mesh(round, matte(0x1c1c24), s * .14, .92, .33, .04, .055, .025, octopus); }
  const arms = Array.from({ length: 8 }, (_, i) => { let joint = addGroup(THREE, octopus, 'Octopus arm', 0, .66, 0, i * TAU / 8); const chain = []; for (let k = 0; k < 6; k++) { joint = addGroup(THREE, joint, 'Octopus arm part', 0, k ? -.03 : 0, k ? .17 : .2); mesh(round, purple, 0, 0, .08, .1 - k * .014, .085 - k * .012, .13, joint); chain.push(joint); } return chain; });
  // Two black-tipped reef sharks on slow rounds further out.
  const sharks = [[11, 4.2, .11, 0], [14, 6, -.08, 2.6]].map(([r, y, speed, from]) => {
    const shark = addGroup(THREE, root, 'Reef shark', 0, y, 0), back = matte(0x6a7a8a), belly = matte(0xe8eef0), black = matte(0x1c2430);
    mesh(new THREE.IcosahedronGeometry(1, 2), back, 0, .03, 0, .3, .28, 1.1, shark); mesh(round, belly, 0, -.09, .05, .25, .2, .95, shark);
    const fin = (px, py, pz, tall, lean, parent = shark) => { const one = mesh(new THREE.ConeGeometry(.2, tall, 4), back, px, py, pz, .25, 1, 1, parent); one.rotation.set(lean, 0, 0); mesh(new THREE.ConeGeometry(.07, tall * .3, 4), black, 0, tall * .38, 0, 1, 1, 1, one); return one; };
    fin(0, .4, -.05, .55, -.5); for (const s of [-1, 1]) { fin(s * .38, -.14, .3, .6, -.4).rotation.z = -s * 1.9; mesh(round, black, s * .2, .06, .85, .03, .03, .04, shark); }
    const tail = addGroup(THREE, shark, 'Shark tail', 0, 0, -1.05); mesh(new THREE.ConeGeometry(.14, .6, 8).rotateX(-Math.PI / 2), back, 0, 0, -.2, 1, 1, 1, tail); fin(0, .28, -.56, .6, -.7, tail); fin(0, -.18, -.52, .36, -2.4, tail);
    return { shark, tail, r, y, speed, from };
  });
  // Sunlight broken by the waves into a moving net on the sand.
  const nets = many('Caustics', new THREE.TorusGeometry(1, .06, 3, 7).rotateX(Math.PI / 2), 150, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .16, depthWrite: false, blending: THREE.AdditiveBlending }));
  let time = 0;
  function draw() {
    for (let i = 0; i < 480; i++) { const stem = Math.floor(i / 12), k = i % 12, a = hash2(stem, 231) * TAU, d = 12.5 + 9 * hash2(stem, 232), x = Math.sin(a) * d, z = -6 + Math.cos(a) * d, sway = Math.sin(time * 1.2 + stem + k * .3) * k * .035; kelp.put(i, [x + sway + (k % 2 ? .12 : -.12), bedHeight(x, z) + .2 + k * .32, z], [.09, .24, .03], [0, stem, (k % 2 ? -.6 : .6) + sway]); }
    for (let i = 0; i < 150; i++) { const x = -12 + 24 * hash2(i, 241) + .35 * Math.sin(time * .7 + i), z = -18 + 24 * hash2(i, 242) + .35 * Math.cos(time * .6 + i * 1.3), k = .3 + .35 * hash2(i, 243); nets.put(i, [x, bedHeight(x, z) + .05, z], [k * (1 + .25 * Math.sin(time * 1.4 + i)), 1, k * (1 + .25 * Math.cos(time * 1.1 + i))], [0, i, 0]); }
    horses.forEach(({ horse, y }, i) => { horse.position.y = y + .08 * Math.sin(time * 1.5 + i * 2); horse.rotation.x = .12 * Math.sin(time * 1.1 + i); });
    arms.forEach((chain, i) => chain.forEach((joint, k) => { joint.rotation.x = (k < 2 ? .45 : -.22) + .12 * Math.sin(time * 1.4 + i + k * .7); }));
    for (const { shark, tail, r, y, speed, from } of sharks) { const a = from + time * speed, way = Math.sign(speed); shark.position.set(Math.sin(a) * r, y + .3 * Math.sin(time * .5 + from), -6 + Math.cos(a) * r); shark.rotation.y = a + way * Math.PI / 2; tail.rotation.y = .35 * Math.sin(time * 3 + from); }
  }
  draw();
  return { update(dt) { time += Math.max(0, dt); draw(); }, reset() { time = 0; draw(); } };
}
