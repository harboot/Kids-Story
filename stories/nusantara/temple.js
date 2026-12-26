import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';
import { createSky } from './sky.js';

// A stone terrace of a temple on the cliffs of Bali at sunset: the split gate (candi bentar),
// tiered meru roofs, curved penjor poles, frangipani, the lamp in the middle of the Kecak ring,
// monkeys, offerings, and the sea far below with the sun going down into it.
export const TERRACE = Object.freeze({ edge: -13, lamp: Object.freeze([0, -3.2]), gate: Object.freeze([0, -10.6]), meru: Object.freeze([9.6, -9]), monkey: Object.freeze([7.2, 1.6]), offering: Object.freeze([-4.6, 2.6]), trees: Object.freeze([Object.freeze([-10.5, -6.5]), Object.freeze([11.5, 2])]) });
export function terraceGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (Math.abs(x) < 5 && near([x, TERRACE.gate[1]], 1.2)) return 7;
  if (near(TERRACE.meru, 2.2)) return 8;
  if (near(TERRACE.lamp, .8)) return 2.6;
  if (near(TERRACE.monkey, .9) || near(TERRACE.offering, .8)) return 1.6;
  if (TERRACE.trees.some(spot => near(spot, 2.4))) return 5;
  return 0;
}

export function createTemple(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const drum = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
  const stone = matte(0x9a8a80), dark = matte(0x6a5a56), moss = matte(0x6a8a50), cream = matte(0xfff2dc), gold = matte(0xf2c03a), red = matte(0xd8402e), black = matte(0x2a262e), bamboo = matte(0xc8a850), leafy = matte(0x3f9a50);
  const sky = createSky(THREE, scene, kit, { low: 0xffb060, high: 0x6a4a9a, sun: [10, -200, -70], glow: 0xffe890, rise: .42, cloud: 0xffb8a0, shade: 0x8a4a6a, height: 22, banks: 9 });
  const dome = scene.getObjectByName('Sky');
  scene.add(createPatternGround(THREE, { size: 130, segments: 108, jitter: .2, name: 'Terrace and sea', height: (x, z) => (z < TERRACE.edge || Math.abs(x) > 24 ? -6 : 0),
    tint(x, z, h) {
      if (z < TERRACE.edge || Math.abs(x) > 24) return pickTone([0x3a6a9a, 0x4a78a8, 0xd87a5a, 0x34608a], Math.abs(x - 10) < 3 + 2 * h ? .6 : waves(x * .5, z * 1.6, 1.1) * .5 + h * .2);
      if (Math.hypot(x, z - TERRACE.lamp[1]) < 4.2) return pickTone([0xb0988a, 0xbca294, 0xa89082], h);
      if (z > -9 && Math.abs(x) < 9) return pickTone([0x9a8c84, 0x8c7e78, 0xa89a90], waves(x, z, 2.2) * .5 + h * .5);
      return pickTone([0x5a9a50, 0x6aa858, 0x4c8c48], h);
    } }));
  // Cliff face, parapet and the far headland.
  for (let i = 0; i < 34; i++) { const x = -24 + i * 1.45; mesh(new THREE.DodecahedronGeometry(1.3, 0), matte(i % 2 ? 0x8a6a5a : 0x7a5a50), x, -2.2 - hash2(i, 3), TERRACE.edge - .4, 1, 2.4, .8); }
  for (let i = 0; i < 46; i++) { const x = -22.5 + i; mesh(box, stone, x, .34, TERRACE.edge + .37, .72, .68, .46); mesh(box, dark, x, .74, TERRACE.edge + .37, .86, .14, .57); }
  for (let i = 0; i < 6; i++) mesh(new THREE.ConeGeometry(9, 7 + i % 3, 7), matte(0x6a5a7a), -46 + i * 4.5, -2, -40 - i * 2.4);
  // The split gate: two mirror halves of a carved tower.
  const [, gz] = TERRACE.gate;
  for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) { const w = 2.3 - i * .28; mesh(box, i % 2 ? dark : stone, s * (1.35 + w / 2), .45 + i * .82, gz, w, .72, 1.2 - i * .1); mesh(box, gold, s * (1.35 + w / 2), .83 + i * .82, gz, w + .2, .09, 1.35 - i * .1); mesh(new THREE.ConeGeometry(.16, .5, 4), stone, s * (1.35 + w), 1.05 + i * .82, gz); } mesh(new THREE.ConeGeometry(.3, .9, 6), gold, s * 1.55, 6.55, gz); mesh(box, moss, s * 4.6, .75, gz, 2.2, 1.5, .6); mesh(box, dark, s * 4.6, 1.6, gz, 2.4, .2, .72); }
  // Penjor: tall bamboo poles that bow over with their hanging palm leaf.
  const penjor = [[-8.2, -8], [-6.4, -10], [6.4, -10], [8.6, -5.2]].map(([x, z], i) => {
    const pole = addGroup(THREE, scene, 'Penjor', x, 0, z, x > 0 ? Math.PI : 0); const curve = new THREE.CatmullRomCurve3([[0, 0, 0], [0, 3, 0], [.3, 5.2, 0], [1.2, 6.2, 0], [2.2, 5.6, 0]].map(p => new THREE.Vector3(...p))); mesh(new THREE.TubeGeometry(curve, 24, .07, 6), bamboo, 0, 0, 0, 1, 1, 1, pole);
    for (let j = 0; j < 6; j++) mesh(round, j % 2 ? gold : cream, 0, 1 + j * .7, 0, .18, .07, .18, pole); const tassel = addGroup(THREE, pole, 'Penjor tassel', 2.2, 5.55, 0); mesh(drum(.015, .015, 1, 4), bamboo, 0, -.5, 0, 1, 1, 1, tassel); mesh(new THREE.ConeGeometry(.24, .7, 6), [cream, gold][i % 2], 0, -1.2, 0, 1, 1, 1, tassel); return { pole, tassel };
  });
  prop('meru', 'Meru shrine', TERRACE.meru, -.6, { y: 3.4, radius: 2 }, 'canang', object => {
    mesh(box, stone, 0, .5, 0, 2.6, 1, 2.6, object); mesh(box, red, 0, 1.45, 0, 1.3, .9, 1.3, object); const roofs = Array.from({ length: 5 }, (_, i) => { const roof = addGroup(THREE, object, 'Meru roof', 0, 2.1 + i * .9, 0); mesh(new THREE.ConeGeometry(1.8 - i * .24, .65, 4).rotateY(Math.PI / 4), black, 0, 0, 0, 1, 1, 1, roof); mesh(box, gold, 0, -.35, 0, .5, .2, .5, roof); return roof; });
    return (amount, time, phase) => roofs.forEach((roof, i) => { roof.rotation.y = .5 * amount * Math.sin(phase * .5 + i); });
  });
  TERRACE.trees.forEach((spot, i) => prop(`frangipani-${i + 1}`, `Frangipani ${i + 1}`, spot, 0, { y: 2.6, radius: 1.8 }, 'leaves', object => {
    const crown = addGroup(THREE, object, 'Frangipani crown', 0, 2, 0); mesh(drum(.18, .32, 2.2, 7), matte(0x9a8270), 0, 1, 0, 1, 1, 1, object); for (const [x, y, z, r] of [[0, .9, 0, 1.3], [-1, .3, .4, .9], [1, .5, -.2, 1]]) mesh(round, leafy, x, y, z, r, r * .7, r, crown);
    for (let j = 0; j < 22; j++) { const a = j * 2.4, r = .4 + 1.1 * hash2(j, i + 2); mesh(round, j % 3 ? cream : gold, Math.sin(a) * r, .5 + 1.2 * hash2(j, i + 5), Math.cos(a) * r + .3, .14, .08, .14, crown); }
    return (amount, time, phase) => { crown.rotation.z = .02 * Math.sin(time * 1.3 + i) + .07 * amount * Math.sin(phase); };
  }));
  prop('monkey', 'Temple monkey', TERRACE.monkey, -.8, { y: .7, radius: .8 }, 'monkey', object => {
    const fur = matte(0x9a8a78), pale = matte(0xe0ccb4); mesh(box, stone, 0, .2, 0, .9, .4, .9, object); const bod = addGroup(THREE, object, 'Monkey body', 0, .4, 0); mesh(round, fur, 0, .3, 0, .24, .32, .22, bod); mesh(round, pale, 0, .26, .14, .15, .2, .1, bod); const head = addGroup(THREE, bod, 'Monkey head', 0, .72, .05); mesh(round, fur, 0, 0, 0, .2, .2, .19, head); mesh(round, pale, 0, -.03, .13, .13, .12, .08, head); for (const s of [-1, 1]) { mesh(round, black, s * .06, .03, .2, .025, .03, .018, head); mesh(round, pale, s * .2, .05, 0, .06, .07, .03, head); mesh(drum(.05, .04, .42), fur, s * .2, .24, .1, 1, 1, 1, bod).rotation.x = .8; mesh(drum(.07, .05, .36), fur, s * .13, .05, .2, 1, 1, 1, bod).rotation.x = 1.3; }
    const banana = addGroup(THREE, bod, 'Banana', 0, .28, .34); mesh(new THREE.TorusGeometry(.11, .035, 5, 10, Math.PI), gold, 0, 0, 0, 1, 1, 1, banana); const tail = addGroup(THREE, bod, 'Monkey tail', 0, .1, -.18); mesh(drum(.035, .045, .8, 5), fur, 0, -.3, -.15, 1, 1, 1, tail).rotation.x = .5;
    return (amount, time, phase) => { head.rotation.y = .5 * Math.sin(time * .9); bod.position.y = .4 + .4 * amount * Math.abs(Math.sin(phase * .7)); banana.position.y = .28 + .3 * amount; tail.rotation.z = .3 * Math.sin(time * 1.6); };
  });
  prop('offering', 'Offerings', TERRACE.offering, .4, { y: .5, radius: .9 }, 'leaves', object => {
    mesh(drum(.55, .4, .3, 12), stone, 0, .15, 0, 1, 1, 1, object); const smoke = Array.from({ length: 5 }, () => { const puff = addGroup(THREE, object, 'Incense'); mesh(round, cream, 0, 0, 0, 1, 1, 1, puff); return puff; });
    for (const [x, z] of [[-.2, .1], [.2, .15], [0, -.2]]) { mesh(box, matte(0x8ac060), x, .36, z, .26, .1, .26, object); for (let j = 0; j < 4; j++) mesh(round, [red, gold, cream, matte(0xf080b0)][j], x + (j % 2 - .5) * .13, .45, z + (j > 1 ? .065 : -.065), .06, .045, .06, object); }
    return (amount, time) => smoke.forEach((puff, i) => { const u = (time * .25 + i / 5) % 1; puff.position.set(.1 * Math.sin(time + i * 2), .55 + u * (1.1 + amount), 0); puff.scale.setScalar(Math.max(.004, Math.sin(Math.PI * u) * (.06 + .1 * amount))); });
  });
  // The lamp in the middle of the ring, tiers of little flames.
  const [lx, lz] = TERRACE.lamp, lamp = addGroup(THREE, scene, 'Kecak lamp', lx, 0, lz), flames = [];
  mesh(drum(.34, .42, .2, 10), stone, 0, .1, 0, 1, 1, 1, lamp); mesh(drum(.07, .1, 1.7, 8), bamboo, 0, 1, 0, 1, 1, 1, lamp);
  [[.5, .8, 8], [.36, 1.25, 6], [.22, 1.7, 4]].forEach(([r, y, n]) => { mesh(new THREE.TorusGeometry(r, .035, 5, 18).rotateX(Math.PI / 2), gold, 0, y, 0, 1, 1, 1, lamp); for (let i = 0; i < n; i++) { const flame = addGroup(THREE, lamp, 'Flame', Math.sin(i / n * TAU) * r, y + .14, Math.cos(i / n * TAU) * r); mesh(new THREE.ConeGeometry(.055, .2, 6), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffd040 : 0xff8a2a }), 0, 0, 0, 1, 1, 1, flame); flames.push(flame); } });
  const sun = addGroup(THREE, scene, 'Sun', 10, 8, -62); mesh(new THREE.IcosahedronGeometry(4.2, 2), new THREE.MeshBasicMaterial({ color: 0xffc850, fog: false }), 0, 0, 0, 1, 1, 1, sun);
  const stars = createInstances(THREE, scene, 'Stars', new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff8d8, fog: false }), 70), birds = createInstances(THREE, scene, 'Sea birds', new THREE.CircleGeometry(.4, 3).scale(1, .35, 1).rotateX(-Math.PI / 2).translate(.3, 0, 0), new THREE.MeshLambertMaterial({ color: 0x3a2a44, side: THREE.DoubleSide }), 12), petals = createInstances(THREE, scene, 'Petals', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xfff4e8), 36);
  const dusk = new THREE.Color(0x3a3a7a), day = new THREE.Color(0xffffff), tint = new THREE.Color();
  let time = 0;
  const temple = {
    targets: props.targets, sink: 0, night: 0,
    update(dt) { time += Math.max(0, dt); props.update(dt); draw(); },
    reset() { time = 0; temple.sink = temple.night = 0; props.reset(); draw(); },
  };
  function draw() {
    const { sink, night } = temple;
    sky.draw(time); dome.material.color.copy(tint.copy(day).lerp(dusk, night));
    sun.position.y = 14 - 13 * sink - 9 * night;
    flames.forEach((flame, i) => flame.scale.set(1 + .15 * Math.sin(time * 9 + i), .8 + .4 * Math.abs(Math.sin(time * 7 + i * 1.7)) + .9 * night, 1));
    penjor.forEach(({ pole, tassel }, i) => { pole.rotation.z = .015 * Math.sin(time * .9 + i); tassel.rotation.z = .18 * Math.sin(time * 1.6 + i); });
    for (let i = 0; i < 70; i++) { const a = hash2(i, 51) * TAU, k = night * (.2 + .16 * hash2(i, 53)) * (1 + .4 * Math.sin(time * 3 + i)); stars.put(i, [Math.sin(a) * 66, 16 + 36 * hash2(i, 52), Math.cos(a) * 66], Math.max(.001, k)); }
    for (let i = 0; i < 6; i++) { const x = -30 + ((time * (1.2 + .2 * i) + i * 11) % 60), y = 6 + i * .7 + .4 * Math.sin(time + i), beat = .5 * Math.sin(time * 5 + i); birds.put(i * 2, [x, y, -24 - i], 1, [0, 0, beat]); birds.put(i * 2 + 1, [x, y, -24 - i], [-1, 1, 1], [0, 0, -beat]); }
    for (let i = 0; i < 36; i++) { const u = (time * .06 + hash2(i, 61)) % 1; petals.put(i, [16 * hash2(i, 62) - 8 + Math.sin(time + i), 5 * (1 - u), 12 * hash2(i, 63) - 9], [.07, .02, .07], [time + i, i, 0]); }
  }
  draw();
  return temple;
}
