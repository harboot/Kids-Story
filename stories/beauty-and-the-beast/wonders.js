import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth } from '../../core/story-timeline.js';

// The castle's friendly magic (scene 5): a ship that sails through the air, a brass flower, and a tea
// table whose pot pours by itself. Our own inventions, not a film's talking household.
const TAU = Math.PI * 2, GOLD = 0xe3b35e, OAK = 0x7c4b38;

function plinth(THREE, paint, tones = [0xf0e4d0, GOLD]) { const disk = new THREE.CylinderGeometry(1, 1, 1, 16); for (const [y, r, h, c] of [[.08, .56, .16, 0], [.21, .46, .1, 1], [.5, .3, .5, 0], [.79, .44, .1, 1], [.88, .54, .1, 0]]) paint.add(disk, tones[c], { at: [0, y, 0], scale: [r, h, r] }); }

/** The sky ship on its stand at [x, z]. `sail` 0..1 lifts it off, `way` is where it flies [x, y, z, yaw], `bow` dips it. */
export function createSkyShip(THREE, scene, [x, z], sound) {
  const stand = addGroup(THREE, scene, 'Sky harbour', x, 0, z), base = createPainter(THREE), ship = addGroup(THREE, scene, 'Cloud ship', x, 1.5, z), paint = createPainter(THREE), ball = new THREE.SphereGeometry(1, 12, 8), cube = new THREE.BoxGeometry(1, 1, 1), pipe = new THREE.CylinderGeometry(1, 1, 1, 7);
  plinth(THREE, base); base.add(new THREE.TorusGeometry(.3, .035, 6, 16, Math.PI), GOLD, { at: [0, 1.2, 0], turn: [0, 0, Math.PI] }); base.mesh('Harbour stand', stand, { flatShading: true });
  const hull = new THREE.SphereGeometry(1, 14, 8, 0, TAU, Math.PI / 2, Math.PI / 2);
  paint.add(hull, (px, y) => (y > -.3 ? 0xc98a54 : y > -.6 ? OAK : 0x5f3a30), { at: [0, .08, 0], scale: [.27, .34, .78] }); paint.add(ball, 0xd9a66c, { at: [0, .08, 0], scale: [.25, .03, .74] }); paint.add(cube, OAK, { at: [0, .22, -.58], scale: [.32, .24, .26] }); paint.add(cube, GOLD, { at: [0, .35, -.58], scale: [.36, .03, .3] });
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) paint.add(ball, 0xffe6a0, { at: [s * .255, .0, -.36 + i * .22], scale: [.02, .04, .04] }); paint.add(ball, GOLD, { at: [s * .02, .14, 0], scale: [.27, .025, .8] }); }
  paint.add(pipe, OAK, { at: [0, .66, .06], scale: [.025, 1.1, .025] }); paint.add(pipe, OAK, { at: [0, .5, -.42], scale: [.02, .76, .02] }); paint.add(pipe, GOLD, { at: [0, .2, .88], turn: [1.25, 0, 0], scale: [.018, .4, .018] }); paint.add(cube, 0xc2486a, { at: [0, 1.24, -.1], scale: [.015, .11, .28] });
  const sail = new THREE.SphereGeometry(1, 10, 6, 0, TAU, 0, Math.PI / 2); for (const [y, w, h, zz] of [[.52, .42, .3, .08], [.92, .3, .2, .08]]) paint.add(sail, (px, py) => (Math.abs(px) < .2 ? 0xf0a9a0 : 0xfff6e2), { at: [0, y, zz], turn: [Math.PI / 2, 0, 0], scale: [w, .22, h] }); paint.add(sail, 0xfff6e2, { at: [0, .6, -.4], turn: [Math.PI / 2, 0, 0], scale: [.24, .16, .2] });
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) paint.add(ball, [0xffffff, 0xe4f1fa][i % 2], { at: [s * (.2 + .06 * i), -.27 + .03 * i, -.35 + i * .33], scale: [.2, .12, .22] });
  const wood = paint.mesh('Ship timbers', ship, { flatShading: true }); wood.material.side = THREE.DoubleSide;
  let time = 0, age = 9; const home = [x, 1.5, z, .5];
  return { object: ship, sail: 0, bow: 0, way: [...home], target: { id: 'sky-ship', object: ship, hit: createHitBox(THREE, ship, { radius: .9, y: .4 }), onTap() { age = 0; sound('breeze'); } },
    update(dt) {
      time += dt; age += dt; const k = smooth(this.sail), tap = hold(age, [0, 2.6], 1), [wx, wy, wz, yaw] = this.way;
      ship.position.set(home[0] + (wx - home[0]) * k, home[1] + (wy - home[1]) * k + .9 * tap * (1 - k) + (.03 + .06 * k) * Math.sin(time * 1.5), home[2] + (wz - home[2]) * k);
      ship.rotation.set(.5 * this.bow + .05 * Math.sin(time * 1.3) * (k + tap), home[3] + Math.atan2(Math.sin(yaw - home[3]), Math.cos(yaw - home[3])) * k, .07 * Math.sin(time * 1.7) * (.4 + k + tap), 'YXZ');
    },
    reset() { time = 0; age = 9; this.sail = this.bow = 0; this.way = [...home]; } };
}

/** The brass flower: `open` 0..1 unfolds ten petals one after the other; its heart glows. */
export function createBrassFlower(THREE, scene, [x, z], sound) {
  const object = addGroup(THREE, scene, 'Brass garden', x, 0, z), base = createPainter(THREE), ball = new THREE.IcosahedronGeometry(1, 1); plinth(THREE, base); base.add(new THREE.CylinderGeometry(.045, .065, .85, 8), 0x8c9a5c, { at: [0, 1.32, 0] }); for (const s of [-1, 1]) base.add(ball, 0xa8b46a, { at: [s * .2, 1.22 + s * .08, 0], turn: [0, 0, s * .6], scale: [.22, .04, .1] }); base.mesh('Brass stand', object, { flatShading: true });
  const head = addGroup(THREE, object, 'Brass blossom', 0, 1.76, 0), heart = new THREE.Mesh(ball, new THREE.MeshLambertMaterial({ color: 0xffd671, emissive: 0xffa030, emissiveIntensity: .3, flatShading: true })); heart.name = 'Brass heart'; heart.scale.setScalar(.17); heart.position.y = .1; head.add(heart);
  const petal = createPainter(THREE); petal.add(ball, (px, y) => (y > .5 ? 0xffe9b4 : y > -.2 ? 0xf0c272 : 0xc98f45), { at: [0, .38, .02], scale: [.155, .42, .045] }); petal.add(ball, 0xd9a14e, { at: [0, .36, .045], scale: [.02, .36, .03] }); const shape = petal.geometry(), brass = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const petals = Array.from({ length: 10 }, (_, i) => { const way = addGroup(THREE, head, `Petal azimuth ${i}`, 0, i % 2 ? .05 : 0, 0, i / 10 * TAU), hinge = addGroup(THREE, way, `Brass petal ${i}`, 0, 0, i % 2 ? .1 : .14), mesh = new THREE.Mesh(shape, brass); mesh.name = 'Brass leaf'; mesh.scale.setScalar(i % 2 ? .86 : 1); hinge.add(mesh); return hinge; });
  let time = 0, age = 9;
  return { object, open: 0, petals, target: { id: 'brass-flower', object, hit: createHitBox(THREE, object, { radius: .95, y: 1.7 }), onTap() { age = 0; sound('dream'); } },
    update(dt) { time += dt; age += dt; const k = Math.max(this.open, hold(age, [0, 2.6], 1.2)); petals.forEach((hinge, i) => { const one = smooth(k * 1.8 - .8 * i / 10); hinge.rotation.x = -.16 + (i % 2 ? 1.02 : 1.36) * one + .03 * Math.sin(time * 1.4 + i) * one; }); head.rotation.y = .12 * Math.sin(time * .6); heart.material.emissiveIntensity = .25 + .75 * k + .1 * Math.sin(time * 2); },
    reset() { time = 0; age = 9; this.open = 0; } };
}

/** A round tea table: `lift` raises the pot, `pour` tips it over the cup. A tap makes the cups dance. */
export function createTeaTable(THREE, scene, [x, z], sound) {
  const table = addGroup(THREE, scene, 'Tea table', x, 0, z), paint = createPainter(THREE), disk = new THREE.CylinderGeometry(1, 1, 1, 24), ball = new THREE.IcosahedronGeometry(1, 1), cream = 0xfff6e6;
  paint.add(new THREE.CylinderGeometry(.07, .11, .9, 10), OAK, { at: [0, .48, 0] }); paint.add(disk, OAK, { at: [0, .05, 0], scale: [.36, .1, .36] }); paint.add(disk, 0xfaf0e0, { at: [0, .95, 0], scale: [.86, .06, .86] }); paint.add(new THREE.CylinderGeometry(.87, .95, .3, 24, 1, true), (px, y, pz) => (Math.round(Math.atan2(px, pz) * 7) % 2 ? 0xfaf0e0 : 0xf0dfcc), { at: [0, .82, 0] }); paint.add(new THREE.TorusGeometry(.94, .02, 5, 30), 0xd98a98, { at: [0, .68, 0], turn: [Math.PI / 2, 0, 0] });
  paint.add(disk, 0xe9c77e, { at: [.0, 1, -.36], scale: [.24, .03, .24] }); for (let i = 0; i < 3; i++) paint.add(disk, [0xf0a9a8, cream, 0xf0a9a8][i], { at: [0, 1.07 + i * .075, -.36], scale: [.19 - i * .03, .075, .19 - i * .03] }); for (let i = 0; i < 6; i++) paint.add(ball, 0xc8324a, { at: [Math.sin(i * TAU / 6) * .1, 1.29, -.36 + Math.cos(i * TAU / 6) * .1], scale: [.028, .028, .028] });
  paint.mesh('Table and cake', table, { flatShading: true });
  const cup = createPainter(THREE); cup.add(disk, cream, { at: [0, .01, 0], scale: [.13, .015, .13] }); cup.add(new THREE.CylinderGeometry(.085, .05, .1, 12), (px, y) => (y > .02 ? 0xd98a98 : cream), { at: [0, .07, 0] }); cup.add(disk, 0xa8683c, { at: [0, .118, 0], scale: [.072, .006, .072] }); cup.add(new THREE.TorusGeometry(.035, .01, 5, 10), cream, { at: [.095, .07, 0] }); const cupShape = cup.geometry(), china = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const cups = [[-.42, .28], [.42, .28]].map(([cx, cz], i) => { const one = new THREE.Mesh(cupShape, china); one.name = `Tea cup ${i + 1}`; one.scale.setScalar(1.25); one.position.set(cx, .99, cz); table.add(one); return one; });
  const pot = addGroup(THREE, table, 'Teapot', 0, 1, .12), body = createPainter(THREE), spout = new THREE.CylinderGeometry(.025, .045, .24, 8); body.add(ball, (px, y) => (Math.abs(y) < .22 ? 0xd98a98 : cream), { at: [0, .16, 0], scale: [.19, .16, .19] }); body.add(spout, cream, { at: [-.22, .2, 0], turn: [0, 0, .85] }); body.add(new THREE.TorusGeometry(.085, .018, 6, 14), cream, { at: [.2, .17, 0] }); body.add(ball, cream, { at: [0, .29, 0], scale: [.11, .045, .11] }); body.add(ball, GOLD, { at: [0, .35, 0], scale: [.03, .035, .03] }); body.add(disk, GOLD, { at: [0, .02, 0], scale: [.11, .03, .11] }); body.mesh('Teapot china', pot, { flatShading: true }); pot.scale.setScalar(1.2);
  const tea = new THREE.Mesh(new THREE.CylinderGeometry(.012, .018, 1, 6).translate(0, -.5, 0), new THREE.MeshBasicMaterial({ color: 0xb9743f })); tea.name = 'Poured tea'; table.add(tea);
  let time = 0, age = 9;
  return { object: table, lift: 0, pour: 0, target: { id: 'tea-table', object: table, hit: createHitBox(THREE, table, { radius: .95, y: .95 }), onTap() { age = 0; sound('cups'); } },
    update(dt) {
      time += dt; age += dt; const k = hold(age, [0, 2.2], .8), up = smooth(this.lift), tip = smooth(this.pour);
      pot.position.set(-.05 * up - .04 * tip, 1 + .5 * up + .12 * k * Math.abs(Math.sin(age * 5)) + .02 * up * Math.sin(time * 3), .12 + .16 * up); pot.rotation.z = .62 * tip + .1 * k * Math.sin(age * 9);
      cups.forEach((one, i) => { one.position.y = .99 + .13 * k * Math.abs(Math.sin(age * 5 + i * 1.6)); one.rotation.y = 4 * smooth(age / 2.4) * (age < 2.4 ? 1 : 0); });
      tea.visible = tip > .55; tea.position.set(-.42, 1.5, .28); tea.scale.set(1, .4, 1);
    },
    reset() { time = 0; age = 9; this.lift = this.pour = 0; } };
}
