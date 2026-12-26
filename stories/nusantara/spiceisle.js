import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';
import { createSky } from './sky.js';

// A spice island of Maluku: a calm blue bay with a smoking volcano island across it, nutmeg and
// clove trees, mats of spices drying, an old stone fort, coconut palms and leaping fish.
export const ISLE = Object.freeze({ shore: -5.6, nutmegTree: Object.freeze([-9, -3.6]), cloveTree: Object.freeze([8.4, -2.8]), mats: Object.freeze([-4.4, -1.6]), fort: Object.freeze([13.5, -5]), palms: Object.freeze([Object.freeze([-9.8, 2.8]), Object.freeze([9.8, 2.4])]) });
export const wet = (x, z) => z < ISLE.shore && x < 11;
export function isleGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (near(ISLE.nutmegTree, 2.4) || near(ISLE.cloveTree, 2.2)) return 5;
  if (near(ISLE.mats, 1.6)) return .8;
  if (near(ISLE.fort, 4)) return 4;
  if (ISLE.palms.some(spot => near(spot, 2))) return 6;
  return wet(x, z) ? -.15 : 0;
}

export function createSpiceIsle(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const drum = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
  const wood = matte(0x8a5a30), dark = matte(0x5a3a24), leafy = matte(0x3f8a48), deep = matte(0x2f6a3a), bright = matte(0x58a850), stone = matte(0x9a9488), moss = matte(0x6a8050), red = matte(0xd8402e), gold = matte(0xf0c850), brown = matte(0x6a4028);
  const sky = createSky(THREE, scene, kit, { low: 0xd8f0f4, high: 0x3a90d8, sun: [-30, 42, -85], glow: 0xfff0b8, rise: .5, height: 24, banks: 11 });
  scene.add(createPatternGround(THREE, { size: 130, segments: 120, jitter: .16, name: 'Beach and bay', height: (x, z) => (wet(x, z) ? -.9 : 0),
    tint(x, z, h) {
      if (wet(x, z)) return pickTone([0x1f90b8, 0x2aa0c0, 0x40b4c8, 0x1a7aa8], waves(x * .6, z, 1.2) * .6 + h * .3);
      if (z < ISLE.shore + 1.1 && x < 12) return pickTone([0xf0dcac, 0xf6e6bc], h);
      if (Math.hypot(x, (z - .2) * 1.3) < 6) return pickTone([0xe8d0a0, 0xdcc290, 0xf0dab0], waves(x, z, 1.6) * .5 + h * .5);
      return pickTone([0x5aa050, 0x68ac54, 0x4c9048, 0x7ab458], waves(x, z, 1.3) * .5 + h * .5);
    } }));
  const water = mesh(new THREE.PlaneGeometry(130, 60).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x38b0d0, transparent: true, opacity: .5, depthWrite: false }), -54, -.14, ISLE.shore - 30); water.name = 'Sea';
  // The volcano across the bay, and two green islets.
  mesh(new THREE.CylinderGeometry(2, 15, 13, 14), matte(0x4a7a48), -13, 5.6, -52); mesh(new THREE.CylinderGeometry(2.05, 5, 3.2, 14), matte(0x7a6a58), -13, 10.6, -52);
  for (const [x, z, r] of [[18, -46, 8], [-42, -38, 7], [34, -60, 10]]) { mesh(new THREE.ConeGeometry(r, r * .55, 10), leafy, x, r * .24, z); mesh(drum(r, r * 1.1, .5, 12), matte(0xf0dcac), x, 0, z); }
  const smoke = createInstances(THREE, scene, 'Volcano smoke', new THREE.IcosahedronGeometry(1, 1), matte(0xe8e4e0), 10);
  const tree = (id, name, spot, fruit, size, cue) => prop(id, name, spot, 0, { y: 2.4, radius: 1.5 }, cue, object => {
    mesh(drum(.16, .28, 1.9), dark, 0, .95, 0, 1, 1, 1, object); const crown = addGroup(THREE, object, `${name} crown`, 0, 2.7, 0);
    for (const [x, y, z, r] of [[0, .2, 0, 1.25], [-.8, -.35, .3, .85], [.85, -.2, -.1, .9], [0, 1, 0, .8]]) mesh(round, id === 'clove' ? deep : leafy, x, y, z, r, r * .85, r, crown);
    for (let j = 0; j < 34; j++) { const a = j * 2.4, up = -.7 + 1.9 * hash2(j, 2), r = 1.15 - .45 * Math.abs(up - .2) + .1; mesh(round, fruit(j), Math.sin(a) * r, up, Math.cos(a) * r, size, size * (id === 'clove' ? 2 : 1.1), size, crown); }
    return (amount, time, phase) => { crown.rotation.z = .018 * Math.sin(time * 1.2) + .06 * amount * Math.sin(phase); };
  });
  tree('nutmeg-tree', 'Nutmeg tree', ISLE.nutmegTree, j => (j % 5 ? gold : red), .13, 'leaves');
  tree('clove', 'Clove tree', ISLE.cloveTree, j => (j % 3 ? red : bright), .06, 'leaves');
  prop('spices', 'Drying spices', ISLE.mats, .25, { y: .35, radius: 1.3 }, 'pat', object => {
    const heaps = [[-.75, brown], [.05, red], [.85, matte(0x8a3a2a)]].map(([px, material], i) => { mesh(box, matte(0xd8b870), px, .04, 0, .72, .05, 1.3, object); const heap = addGroup(THREE, object, 'Spice heap', px, .08, 0); for (let j = 0; j < 30; j++) mesh(round, material, .28 * Math.sin(j * 2.4) * Math.sqrt(j / 30), .03 + .09 * (1 - j / 30), .55 * Math.cos(j * 2.4) * Math.sqrt(j / 30), .075, .04, .06, heap); return heap; });
    const rake = addGroup(THREE, object, 'Rake', .45, .18, .4); mesh(drum(.025, .025, 1.3, 5), wood, 0, 0, .45, 1, 1, 1, rake).rotation.x = Math.PI / 2; mesh(box, wood, 0, -.04, -.2, .5, .07, .07, rake);
    return (amount, time, phase) => { heaps.forEach((heap, i) => { heap.position.y = .08 + .22 * amount * Math.abs(Math.sin(phase * .8 + i)); }); rake.position.x = .45 + .5 * amount * Math.sin(phase * .6); };
  });
  prop('fort', 'Old stone fort', ISLE.fort, -.5, { y: 1.8, radius: 2.6 }, 'canang', object => {
    mesh(box, stone, 0, 1.1, 0, 5, 2.2, 2.6, object); for (let i = 0; i < 8; i++) mesh(box, stone, -2.2 + i * .63, 2.4, 1.2, .36, .42, .25, object); for (const s of [-1, 1]) { mesh(drum(1, 1.15, 3, 8), stone, s * 2.6, 1.5, .5, 1, 1, 1, object); mesh(new THREE.ConeGeometry(1.15, .8, 8), matte(0x8a5a48), s * 2.6, 3.4, .5, 1, 1, 1, object); }
    mesh(box, dark, 0, .6, 1.32, .9, 1.2, .06, object); for (let i = 0; i < 14; i++) mesh(round, moss, -2.3 + i * .35, .25 + 1.6 * hash2(i, 4), 1.32, .16, .12, .04, object);
    const flag = addGroup(THREE, object, 'Fort flag', 0, 2.3, 0); mesh(drum(.035, .035, 1.8, 5), matte(0xfaf4e4), 0, .9, 0, 1, 1, 1, flag); mesh(box, red, .36, 1.66, 0, .7, .22, .03, flag); mesh(box, matte(0xfaf4e4), .36, 1.44, 0, .7, .22, .03, flag);
    return (amount, time) => { flag.rotation.y = .35 * Math.sin(time * 2.4) + .4 * amount * Math.sin(time * 9); };
  });
  ISLE.palms.forEach((spot, i) => prop(`palm-${i + 1}`, `Coconut palm ${i + 1}`, spot, i * 3, { y: 3.4, radius: 1.4 }, 'leaves', object => {
    for (let k = 0; k < 7; k++) mesh(drum(.19 - k * .012, .21 - k * .012, .75), k % 2 ? wood : dark, (k / 7) ** 2 * .9, .37 + k * .7, 0, 1, 1, 1, object);
    const crown = addGroup(THREE, object, 'Palm crown', .9, 5, 0); for (let k = 0; k < 7; k++) { const frond = addGroup(THREE, crown, 'Frond', 0, 0, 0, k / 7 * TAU); mesh(round, k % 2 ? leafy : deep, .9, .05, 0, 1.05, .08, .3, frond).rotation.z = -.18; mesh(round, k % 2 ? leafy : deep, 1.9, -.4, 0, .55, .06, .2, frond).rotation.z = -.65; }
    return (amount, time, phase) => { crown.rotation.z = .04 * Math.sin(time * 1.1 + i) + .1 * amount * Math.sin(phase); };
  }));
  const bushes = createInstances(THREE, scene, 'Bushes', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0x3f8a48), 90), blooms = createInstances(THREE, scene, 'Blooms', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xf080a0), 90);
  for (let i = 0; i < 90; i++) { const side = i % 2 ? 1 : -1, x = side * (7.5 + 10 * hash2(i, 2)), z = -4.6 + 12 * hash2(i, 4), clear = Math.hypot(x - ISLE.fort[0], z - ISLE.fort[1]) < 4; bushes.put(i, [x, .2, z], clear ? .001 : .25 + .35 * hash2(i, 6)); blooms.put(i, [x + .2, .5, z + .2], clear || i % 3 ? .001 : .09); }
  const fish = createInstances(THREE, scene, 'Jumping fish', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xc8e0f0, { emissive: 0x405060 }), 12), tails = createInstances(THREE, scene, 'Fish tails', new THREE.ConeGeometry(.5, .8, 3).rotateZ(-Math.PI / 2), lambert(THREE, 0x6aa0c8), 12);
  const birds = createInstances(THREE, scene, 'Lories', new THREE.CircleGeometry(.32, 3).scale(1, .45, 1).rotateX(-Math.PI / 2).translate(.24, 0, 0), new THREE.MeshLambertMaterial({ color: 0xe8402e, emissive: 0x501008, side: THREE.DoubleSide }), 12);
  let time = 0;
  const isle = {
    targets: props.targets, jump: -1,
    update(dt) { time += Math.max(0, dt); props.update(dt); draw(); },
    reset() { time = 0; isle.jump = -1; props.reset(); draw(); },
  };
  function draw() {
    sky.draw(time);
    for (let i = 0; i < 10; i++) { const u = (time * .05 + i / 10) % 1; smoke.put(i, [-13 + u * 5 + Math.sin(i + time * .3), 12.4 + u * 6, -52], Math.max(.001, Math.sin(Math.PI * u) * 2)); }
    for (let i = 0; i < 12; i++) { const u = isle.jump < 0 ? -1 : ((isle.jump - (i % 6) * .28) % 1.8) / .9, up = u >= 0 && u <= 1, x = -5 + (i % 6) * 2 + (i > 5 ? 1 : 0) + (up ? u - .5 : 0), y = up ? -.3 + 1.6 * Math.sin(Math.PI * u) : -2, z = -7 - (i > 5 ? 3 : 0), tilt = up ? Math.cos(Math.PI * u) * 1.1 : 0; fish.put(i, [x, y, z], [.3, .13, .08], [0, 0, tilt]); tails.put(i, [x - Math.cos(tilt) * .38, y - Math.sin(tilt) * .38, z], [.22, .24, .06], [0, 0, tilt]); }
    for (let i = 0; i < 6; i++) { const a = time * (.3 + .03 * i) + i * 1.1, r = 6 + i, at = [Math.sin(a) * r, 6.5 + i * .4 + .3 * Math.sin(time * 2 + i), -4 + Math.cos(a) * r * .5], beat = .6 * Math.sin(time * 8 + i); birds.put(i * 2, at, 1, [0, a, beat]); birds.put(i * 2 + 1, at, [-1, 1, 1], [0, a, -beat]); }
  }
  draw();
  return isle;
}
