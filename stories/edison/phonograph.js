import { addGroup } from '../../core/geometry.js';
import { createInstances, createReaction, lambert } from './props.js';

// Thomas's tinfoil phonograph on its little table, and the small lamb of the rhyme.
export const TABLE_TOP = .9;

/** `crank` 0..1 turns the handle and the foil cylinder; `talk` 0..1 sends notes out of the horn. */
export function createPhonograph(THREE, scene, kit, { x, z, yaw = 0, sound = () => {}, table = true }) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Phonograph', x, 0, z, yaw);
  const wood = matte(0x96612f), dark = matte(0x5e3a24), iron = matte(0x3c3a44), brass = lambert(THREE, 0xe6b440, { emissive: 0x2a1a00 }), foil = lambert(THREE, 0xdfe6ee, { emissive: 0x303840 });
  const drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);
  if (table) mesh(box, wood, 0, TABLE_TOP - .06, 0, 1.5, .12, .9, object); if (table) for (const sx of [-.64, .64]) for (const sz of [-.34, .34]) mesh(box, dark, sx, (TABLE_TOP - .1) / 2, sz, .1, TABLE_TOP - .1, .1, object);
  mesh(box, dark, 0, TABLE_TOP + .05, 0, 1.15, .1, .5, object); for (const s of [-1, 1]) mesh(box, iron, s * .46, TABLE_TOP + .24, 0, .08, .34, .22, object);
  const roll = addGroup(THREE, object, 'Foil cylinder', 0, TABLE_TOP + .34, 0); mesh(drum(.21, .21, .66, 20).rotateZ(Math.PI / 2), foil, 0, 0, 0, 1, 1, 1, roll); for (let i = 0; i < 9; i++) mesh(new THREE.TorusGeometry(.212, .006, 4, 22).rotateY(Math.PI / 2), iron, -.28 + i * .07, 0, 0, 1, 1, 1, roll); mesh(box, brass, 0, .212, 0, .64, .008, .02, roll);
  mesh(drum(.03, .03, 1.2, 8).rotateZ(Math.PI / 2), iron, 0, TABLE_TOP + .34, 0, 1, 1, 1, object);
  const crank = addGroup(THREE, object, 'Phonograph crank', -.64, TABLE_TOP + .34, 0); mesh(box, brass, 0, -.12, 0, .05, .3, .05, crank); mesh(drum(.045, .045, .2, 8).rotateZ(Math.PI / 2), wood, -.09, -.25, 0, 1, 1, 1, crank); mesh(drum(.14, .14, .07, 14).rotateZ(Math.PI / 2), iron, .06, 0, 0, 1, 1, 1, crank);
  const horn = addGroup(THREE, object, 'Phonograph horn', .06, TABLE_TOP + .5, .24); horn.rotation.x = -.25;
  mesh(new THREE.CylinderGeometry(.34, .06, .66, 16, 1, true).rotateX(Math.PI / 2), lambert(THREE, 0xe6b440, { emissive: 0x2a1a00, side: THREE.DoubleSide }), 0, .1, .36, 1, 1, 1, horn).rotation.x = -.1; mesh(new THREE.TorusGeometry(.34, .025, 6, 20), brass, 0, .134, .69, 1, 1, 1, horn).rotation.x = -.1; mesh(round, iron, 0, .02, .02, .09, .09, .09, horn);
  const notes = createInstances(THREE, object, 'Sound notes', round, new THREE.MeshBasicMaterial({ color: 0xffe07a }), 10);
  const stems = createInstances(THREE, object, 'Note stems', box, new THREE.MeshBasicMaterial({ color: 0xffe07a }), 10);
  const hit = new THREE.Mesh(new THREE.SphereGeometry(.75, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  hit.name = 'Phonograph hit area'; hit.position.set(0, TABLE_TOP + .4, .1); object.add(hit);
  let time = 0, spin = 0, wanted = 0, extra = 0;
  const machine = {
    id: 'phonograph', object, hit, crank: 0, talk: 0,
    onTap() { wanted = 2.2; sound('playback'); },
    update(dt) {
      time += dt; wanted = Math.max(0, wanted - dt); extra += Math.max(-dt * 1.6, Math.min(dt * 1.6, Math.min(1, wanted) - extra));
      const talk = Math.max(machine.talk, extra); spin += dt * 5 * Math.max(machine.crank, extra);
      crank.rotation.x = roll.rotation.x = spin; horn.scale.setScalar(1 + .06 * talk * Math.abs(Math.sin(time * 9)));
      for (let i = 0; i < 10; i++) {
        const n = (time * .45 + i / 10) % 1, size = talk < .01 ? .0001 : talk * (.4 + .6 * Math.min(1, n * 4)) * (1 - .5 * n);
        const nx = .06 + 1.1 * n * Math.sin(i * 2.4), ny = TABLE_TOP + .65 + 1.5 * n + .08 * Math.sin(time * 3 + i), nz = 1 + .6 * n;
        notes.put(i, [nx, ny, nz], [.085 * size, .065 * size, .05 * size]); stems.put(i, [nx + .075 * size, ny + .12 * size, nz], [.022 * size, .26 * size, .022 * size]);
      }
    },
    reset() { time = spin = wanted = extra = 0; machine.crank = machine.talk = 0; machine.update(0); },
  };
  machine.update(0);
  return machine;
}

/** A small woolly lamb; `hop` 0..1 makes it skip. The scene moves its `object`. */
export function createLamb(THREE, scene, kit, { x, z, yaw, sound = () => {} }) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, scene, 'Little lamb', x, 0, z, yaw), body = addGroup(THREE, object, 'Lamb body');
  const wool = matte(0xfbf7ee), face = matte(0x3c343c), pink = matte(0xf0a8a0), white = matte(0xffffff);
  for (const [dx, dy, dz, r] of [[0, .48, 0, .3], [.15, .56, .12, .2], [-.15, .56, .1, .2], [0, .62, -.14, .22], [.12, .46, -.24, .18], [-.12, .46, -.24, .18]]) mesh(round, wool, dx, dy, dz, r, r * .9, r, body);
  for (const sx of [-.14, .14]) for (const sz of [-.18, .16]) mesh(new THREE.CylinderGeometry(.04, .04, .32, 7), face, sx, .16, sz, 1, 1, 1, body);
  const head = addGroup(THREE, body, 'Lamb head', 0, .72, .32); mesh(round, face, 0, 0, .06, .15, .16, .16, head); mesh(round, wool, 0, .14, .02, .13, .09, .11, head);
  for (const s of [-1, 1]) { mesh(round, face, s * .18, .04, 0, .12, .05, .06, head).rotation.z = -s * .35; mesh(round, white, s * .065, .04, .205, .035, .042, .02, head); mesh(round, face, s * .065, .035, .224, .018, .022, .01, head); }
  mesh(round, pink, 0, -.06, .215, .03, .022, .015, head); mesh(round, wool, 0, .56, -.4, .09, .09, .09, body);
  const react = createReaction(() => sound('baa'));
  const hit = new THREE.Mesh(new THREE.SphereGeometry(.55, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  hit.name = 'Lamb hit area'; hit.position.set(0, .55, 0); object.add(hit);
  let phase = 0, time = 0;
  const lamb = {
    id: 'lamb', object, hit, onTap: react.onTap, hop: 0,
    update(dt) {
      const amount = react.step(dt); phase += dt * 6; time += dt;
      body.position.y = .3 * Math.max(amount, lamb.hop) * Math.abs(Math.sin(phase * .9));
      head.rotation.z = .12 * Math.sin(time * 1.5); head.rotation.x = -.35 * amount;
    },
    reset() { react.reset(); phase = time = 0; lamb.hop = 0; lamb.update(0); },
  };
  lamb.update(0);
  return lamb;
}
