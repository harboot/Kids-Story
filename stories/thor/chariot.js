import { addGroup } from '../../core/geometry.js';
import { TAU, createReaction, lambert } from './props.js';
import { createHitBox } from '../../core/story-scene.js';

// Thor's chariot, drawn through the sky by his two goats. Its floor is y = 0 and its front is
// local +z, so whoever rides in it stands as on the ground; the wheels hang below.
export const CHARIOT = Object.freeze({ half: .82, front: .86, back: -1.75, wheel: .78, wheelY: -.12, wheelZ: -.5, goats: Object.freeze([[-.5, 2.45], [.5, 2.45]].map(Object.freeze)), goatY: -.32 });
const C = CHARIOT;

/** `spin` (radians a second) turns the wheels; `ropes(hands, collars)` ties the reins (points in `parent`). */
export function createChariot(THREE, parent, kit, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const { mesh, round, box } = kit, object = addGroup(THREE, parent, 'Goat chariot', x, 0, z, yaw);
  const wood = lambert(THREE, 0x9a5f38), dark = lambert(THREE, 0x6a3f28), gold = lambert(THREE, 0xe8b23c, { emissive: 0x2a1a00 }), teal = lambert(THREE, 0x2b7d88), cream = lambert(THREE, 0xf3e4c4), red = lambert(THREE, 0xb8485a), blue = lambert(THREE, 0x58c0d8, { emissive: 0x0a2c38 });
  const length = C.front - C.back, mid = (C.front + C.back) / 2, drum = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n);
  for (let i = 0; i < 6; i++) mesh(box, i % 2 ? wood : dark, -C.half + (i + .5) * C.half / 3, -.07, mid, C.half / 3 - .012, .1, length, object);
  mesh(box, gold, 0, -.1, C.back, C.half * 2 + .1, .14, .08, object); mesh(box, dark, 0, -.2, mid, .22, .16, length, object);
  // The curved front, highest in the middle, with a golden sun; the sides sink toward the back.
  for (let i = 0; i < 9; i++) { const a = (i - 4) / 4 * 1.25, h = .82 - .035 * (i - 4) ** 2 * .5, px = Math.sin(a) * .87, pz = C.front - .42 + Math.cos(a) * .44; const board = mesh(box, i % 2 ? teal : wood, px, h / 2 - .06, pz, .3, h, .07, object); board.rotation.y = a; const rim = mesh(box, gold, px, h - .05, pz, .31, .07, .11, object); rim.rotation.y = a; }
  mesh(drum(.23, .23, .05, 18).rotateX(Math.PI / 2), gold, 0, .4, C.front + .07, 1, 1, 1, object); mesh(round, blue, 0, .4, C.front + .11, .09, .09, .04, object);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; mesh(new THREE.ConeGeometry(.045, .13, 4), gold, Math.sin(a) * .28, .4 + Math.cos(a) * .28, C.front + .06, 1, 1, .5, object).rotation.z = -a; }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) { const pz = .4 - i * .4, h = .56 - i * .045; mesh(box, i % 2 ? wood : teal, s * C.half, h / 2 - .06, pz, .07, h, .4, object); mesh(box, gold, s * C.half, h - .05, pz, .11, .06, .41, object); }
    for (let i = 0; i < 3; i++) { const shield = mesh(drum(.17, .17, .05, 14).rotateZ(Math.PI / 2), [red, cream, red][i], s * (C.half + .06), .2, .2 - i * .85, 1, 1, 1, object); shield.name = 'Chariot shield'; mesh(round, gold, s * (C.half + .1), .2, .2 - i * .85, .03, .06, .06, object); }
    mesh(round, gold, s * C.half, .42, C.back + .05, .09, .09, .09, object);
  }
  const axle = mesh(drum(.07, .07, C.half * 2 + .5, 8).rotateZ(Math.PI / 2), dark, 0, C.wheelY, C.wheelZ, 1, 1, 1, object); axle.name = 'Axle';
  const wheels = [-1, 1].map(s => { const wheel = addGroup(THREE, object, 'Chariot wheel', s * (C.half + .24), C.wheelY, C.wheelZ), torus = (r, t) => new THREE.TorusGeometry(r, t, 6, 26).rotateY(Math.PI / 2); mesh(torus(C.wheel, .075), dark, 0, 0, 0, 1, 1, 1, wheel); mesh(torus(C.wheel - .1, .03), gold, 0, 0, 0, 1, 1, 1, wheel); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; mesh(box, i % 2 ? red : wood, 0, Math.cos(a) * .36, Math.sin(a) * .36, .06, .64, .07, wheel).rotation.x = a; } mesh(round, gold, 0, 0, 0, .13, .15, .15, wheel); return wheel; });
  // The pole and the yoke over the goats' backs.
  const reach = C.goats[0][1]; mesh(drum(.05, .06, reach - .3, 8).rotateX(Math.PI / 2), wood, 0, .42, C.front + (reach - .3) / 2 - .1, 1, 1, 1, object); mesh(drum(.05, .05, 1.5, 8).rotateZ(Math.PI / 2), wood, 0, .86, reach + .1, 1, 1, 1, object); mesh(drum(.04, .04, .5, 8), wood, 0, .63, reach + .08, 1, 1, 1, object); for (const s of [-1, 0, 1]) mesh(round, gold, s * .74, .86, reach + .1, .08, .08, .08, object);
  // A lantern on a bent pole at the back.
  mesh(drum(.035, .045, 1.75, 7), dark, C.half - .06, .85, C.back + .1, 1, 1, 1, object); mesh(box, dark, C.half - .06, 1.72, C.back - .1, .05, .05, .45, object);
  const lamp = addGroup(THREE, object, 'Chariot lantern', C.half - .06, 1.68, C.back - .28), glow = lambert(THREE, 0xffe08a, { emissive: 0xc07820 }); mesh(drum(.02, .02, .14, 5), gold, 0, -.07, 0, 1, 1, 1, lamp); mesh(new THREE.ConeGeometry(.17, .13, 6), gold, 0, -.18, 0, 1, 1, 1, lamp); mesh(drum(.12, .1, .24, 6), glow, 0, -.36, 0, 1, 1, 1, lamp); mesh(drum(.13, .13, .04, 6), gold, 0, -.5, 0, 1, 1, 1, lamp);
  // Reins: one straight strap from either hand to either collar.
  const straps = [0, 1].map(() => { const strap = addGroup(THREE, parent, 'Rein'); mesh(drum(.018, .018, 1, 5), dark, 0, .5, 0, 1, 1, 1, strap); return strap; });
  const react = createReaction(() => sound('goatBell')), up = new THREE.Vector3(0, 1, 0), way = new THREE.Vector3();
  let time = 0, turned = 0;
  const chariot = {
    id: 'chariot', object, wheels, spin: 0, hit: createHitBox(THREE, object, { y: .15, radius: .95, name: 'Chariot hit area' }), onTap: react.onTap,
    ropes(hands, collars) { straps.forEach((strap, i) => { way.copy(collars[i]).sub(hands[i]); const long = way.length(); strap.position.copy(hands[i]); strap.scale.set(1, long, 1); strap.quaternion.setFromUnitVectors(up, way.multiplyScalar(1 / long)); }); },
    update(dt) { const step = dt > 0 ? dt : 0, amount = react.step(step); time += step; turned += step * (chariot.spin + 1.5 * amount); for (const wheel of wheels) wheel.rotation.x = turned; lamp.rotation.x = .16 * Math.sin(time * 2.4) + .3 * amount * Math.sin(time * 5); lamp.rotation.z = .08 * Math.sin(time * 1.9); },
    reset() { react.reset(); time = turned = chariot.spin = 0; chariot.update(0); },
  };
  chariot.hit.position.z = -1.2;
  chariot.update(0);
  return chariot;
}
