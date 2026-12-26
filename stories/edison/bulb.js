import { addGroup } from '../../core/geometry.js';
import { createInstances, createReaction, lambert } from './props.js';

// The lamp bench of October 1879: the glass bulb, the air pump and the things that were tried.
export const BENCH_TOP = .9;

/** `level` 0..1 is how brightly the thread glows, `smoke` 0..1 the puff after it burns out. */
export function createBulb(THREE, scene, kit, { x, z, sound = () => {}, bench = true }) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Light bulb', x, 0, z);
  const wood = matte(0x96612f), dark = matte(0x5e3a24), iron = matte(0x3c3a44), brass = lambert(THREE, 0xe6b440, { emissive: 0x2a1a00 });
  const drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);
  if (bench) mesh(box, wood, 0, BENCH_TOP - .06, 0, 1.7, .12, .95, object); if (bench) for (const sx of [-.74, .74]) for (const sz of [-.36, .36]) mesh(box, dark, sx, (BENCH_TOP - .1) / 2, sz, .11, BENCH_TOP - .1, .11, object);
  mesh(drum(.24, .28, .12), dark, 0, BENCH_TOP + .06, 0, 1, 1, 1, object); mesh(drum(.13, .15, .2), brass, 0, BENCH_TOP + .2, 0, 1, 1, 1, object);
  for (const s of [-1, 1]) mesh(drum(.012, .012, .42, 6), iron, s * .075, BENCH_TOP + .5, 0, 1, 1, 1, object);
  const thread = (name, material) => { const part = addGroup(THREE, object, name, 0, BENCH_TOP + .7, 0); mesh(new THREE.TorusGeometry(.075, .02, 6, 18, Math.PI), material, 0, 0, 0, 1, 1.8, 1, part); return part; };
  const cold = thread('Cold thread', matte(0x2a2228)), hot = thread('Glowing thread', new THREE.MeshBasicMaterial({ color: 0xfff0a0 }));
  mesh(new THREE.SphereGeometry(.34, 20, 14), new THREE.MeshLambertMaterial({ color: 0xeaf4ff, transparent: true, opacity: .28, depthWrite: false }), 0, BENCH_TOP + .66, 0, 1, 1.12, 1, object);
  mesh(new THREE.ConeGeometry(.05, .12, 8), lambert(THREE, 0xdfeefa, {}), 0, BENCH_TOP + 1.08, 0, 1, 1, 1, object);
  const halo = addGroup(THREE, object, 'Bulb halo', 0, BENCH_TOP + .7, 0); mesh(new THREE.SphereGeometry(.62, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffd860, transparent: true, opacity: .24, depthWrite: false }), 0, 0, 0, 1, 1, 1, halo);
  const rays = addGroup(THREE, object, 'Bulb rays', 0, BENCH_TOP + .7, 0); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; mesh(box, new THREE.MeshBasicMaterial({ color: 0xffe68a }), .82 * Math.sin(a), .82 * Math.cos(a), 0, .035, .2, .02, rays).rotation.z = -a; }
  const light = new THREE.PointLight(0xffd070, 0, 12, 1.3); light.name = 'Bulb light'; light.position.set(0, BENCH_TOP + .75, .15); object.add(light);
  const smoke = createInstances(THREE, object, 'Bulb smoke', round, new THREE.MeshBasicMaterial({ color: 0x8a8690, transparent: true, opacity: .7, depthWrite: false }), 9);
  const hit = new THREE.Mesh(new THREE.SphereGeometry(.6, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  hit.name = 'Light bulb hit area'; hit.position.set(0, BENCH_TOP + .6, .05); object.add(hit);
  let time = 0, wanted = 0, extra = 0;
  const bulb = {
    id: 'bulb', object, hit, level: 0, smoke: 0,
    onTap() { wanted = 1.8; sound('glow'); },
    update(dt) {
      time += dt; wanted = Math.max(0, wanted - dt); extra += Math.max(-dt * 2, Math.min(dt * 2, Math.min(1, wanted) - extra));
      const glow = Math.min(1.25, bulb.level + .4 * extra), on = glow > .02;
      hot.visible = on; cold.visible = !on; halo.visible = rays.visible = on;
      halo.scale.setScalar(.35 + .65 * glow + .03 * Math.sin(time * 5)); rays.scale.setScalar(.45 + .55 * glow); rays.rotation.z = .12 * Math.sin(time * .9); light.intensity = 20 * glow;
      for (let i = 0; i < 9; i++) { const n = (time * .7 + i / 9) % 1, size = bulb.smoke < .01 ? .0001 : .1 * bulb.smoke * (.4 + n); smoke.put(i, [.16 * Math.sin(i * 2.3 + time), BENCH_TOP + 1.1 + .9 * n, .1 * Math.cos(i * 1.7)], size); }
    },
    reset() { time = wanted = extra = 0; bulb.level = bulb.smoke = 0; bulb.update(0); },
  };
  bulb.update(0);
  return bulb;
}

/** Bamboo, leaves and coils of thread waiting to be tried. Tap and they hop. */
export function createSamples(THREE, scene, kit, { x, z, sound = () => {} }) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Things to try', x, 0, z, .35);
  const wood = matte(0x8a5a36), dark = matte(0x5e3a24), cane = matte(0xc8b450), knot = matte(0x8a7a30), leaf = matte(0x5a9a4a), thread = matte(0x3a3036), cream = matte(0xfaf0dc);
  mesh(box, wood, 0, .7, 0, 1.3, .1, .8, object); for (const sx of [-.56, .56]) mesh(box, dark, sx, .32, 0, .1, .66, .7, object);
  const bits = [];
  for (let i = 0; i < 4; i++) { const one = addGroup(THREE, object, 'Bamboo', -.45 + i * .11, .8, 0); mesh(new THREE.CylinderGeometry(.038, .038, .68, 8).rotateX(Math.PI / 2), cane, 0, 0, 0, 1, 1, 1, one); for (const k of [-.17, .15]) mesh(new THREE.CylinderGeometry(.044, .044, .025, 8).rotateX(Math.PI / 2), knot, 0, 0, k, 1, 1, 1, one); bits.push({ one, y: .8 }); }
  for (let i = 0; i < 3; i++) { const one = addGroup(THREE, object, 'Leaf', .1 + i * .1, .77 + i * .02, -.18 + i * .1); mesh(round, leaf, 0, 0, 0, .2, .018, .09, one).rotation.y = i * .9; bits.push({ one, y: .77 + i * .02 }); }
  for (let i = 0; i < 3; i++) { const one = addGroup(THREE, object, 'Thread spool', .28 + i * .14, .84, .22); mesh(new THREE.CylinderGeometry(.045, .045, .16, 9), thread, 0, 0, 0, 1, 1, 1, one); for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.062, .062, .025, 9), cream, 0, s * .09, 0, 1, 1, 1, one); bits.push({ one, y: .84 }); }
  const react = createReaction(() => sound('straw'));
  const hit = new THREE.Mesh(new THREE.SphereGeometry(.75, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  hit.name = 'Things to try hit area'; hit.position.set(0, .85, 0); object.add(hit);
  let phase = 0;
  return {
    id: 'samples', object, hit, onTap: react.onTap,
    update(dt) { const amount = react.step(dt); phase += dt * 8; bits.forEach(({ one, y }, i) => { one.position.y = y + .2 * amount * Math.abs(Math.sin(phase + i)); }); },
    reset() { react.reset(); phase = 0; this.update(0); },
  };
}

/** The glass pump that sucks the air out of a bulb: `pump` 0..1 sends drops running down it. */
export function createAirPump(THREE, scene, kit, { x, z, sound = () => {} }) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Air pump', x, 0, z, -.25);
  const wood = matte(0x8a5a36), dark = matte(0x5e3a24), silver = lambert(THREE, 0xdfe6ee, { emissive: 0x303840 });
  const glass = new THREE.MeshLambertMaterial({ color: 0xbfe4f4, transparent: true, opacity: .45, depthWrite: false });
  mesh(box, dark, 0, .06, 0, .9, .12, .5, object); mesh(box, wood, 0, 1.15, -.16, .66, 2.2, .08, object);
  for (const s of [-.18, .18]) mesh(new THREE.CylinderGeometry(.05, .05, 1.6, 10), glass, s, 1.2, 0, 1, 1, 1, object);
  mesh(new THREE.TorusGeometry(.18, .05, 8, 16, Math.PI), glass, 0, 2, 0, 1, 1, 1, object); mesh(new THREE.TorusGeometry(.18, .05, 8, 16, Math.PI).rotateZ(Math.PI), glass, 0, .4, 0, 1, 1, 1, object);
  mesh(new THREE.SphereGeometry(.2, 14, 10), glass, -.18, 2.3, 0, 1, 1, 1, object); mesh(round, silver, .18, .42, 0, .1, .08, .1, object);
  const drops = createInstances(THREE, object, 'Pump drops', round, new THREE.MeshBasicMaterial({ color: 0xf4f8ff }), 8);
  const react = createReaction(() => sound('bubble'));
  const hit = new THREE.Mesh(new THREE.SphereGeometry(.65, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  hit.name = 'Air pump hit area'; hit.position.set(0, 1.5, 0); object.add(hit);
  let time = 0;
  const air = {
    id: 'pump', object, hit, onTap: react.onTap, pump: 0,
    update(dt) {
      const busy = Math.max(react.step(dt), air.pump); time += dt;
      for (let i = 0; i < 8; i++) { const n = (time * .8 + i / 8) % 1; drops.put(i, [i % 2 ? .18 : -.18, i % 2 ? 2 - 1.6 * n : .4 + 1.6 * n, .02], busy < .01 ? .0001 : .034 * busy); }
    },
    reset() { react.reset(); time = 0; air.pump = 0; air.update(0); },
  };
  air.update(0);
  return air;
}
