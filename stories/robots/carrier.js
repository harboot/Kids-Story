import { createHitBox } from '../../core/story-scene.js';
import { TAU } from './props.js';

// The warehouse's carrying robot and its shelves (original designs). The robot is flat and
// square: it drives under a shelf, raises its round plate and carries the shelf away.
export const CARRIER = Object.freeze({ size: 1.5, height: .6, lift: .32 });
export const POD = Object.freeze({ size: 2, leg: .95, floor: .8, top: 3.3 });
const DARK = 0x333b49, BLACK = 0x1d222b, STEEL = 0xb4c0d0, WHITE = 0xf6f7fa, ORANGE = 0xff8a1f, YELLOW = 0xffd23a, CARD = [0xd9a566, 0xc8904e, 0xe6bb80];

export function createCarrier(THREE, parent, kit, { name = 'Carrier', tint = ORANGE, hitArea = true } = {}) {
  const { shapes, group, mesh, matte } = kit, object = group(parent, name), body = group(object, `${name} body`, .0013, .0017, .0011), s = shapes(body);
  // A shell with rounded corners over a dark frame.
  s.box(tint, 0, .32, 0, 1.5, .28, 1.14); s.box(tint, 0, .32, 0, 1.14, .28, 1.5);
  for (const x of [-.57, .57]) for (const z of [-.57, .57]) { s.pipe(tint, x, .32, z, .18, .18, .28, 16); s.pipe(DARK, x, .15, z, .17, .15, .08, 14); }
  s.box(DARK, 0, .16, 0, 1.36, .1, 1.36); s.box(WHITE, 0, .465, 0, 1.2, .02, 1.2); s.box(DARK, 0, .478, 0, 1.02, .012, 1.02);
  // Its face and bumper in front, a tail light strip behind, side stripes and screws.
  s.box(BLACK, 0, .33, .755, .86, .17, .03);
  const glow = new THREE.MeshBasicMaterial({ color: 0x66f0ff }); glow.userData.recolors = true;
  for (const x of [-.2, .2]) mesh(kit.round, glow, x, .33, .775, .085, .055, .015, body).name = 'Carrier eye';
  s.box(DARK, 0, .19, .77, 1.1, .07, .05); s.box(0xff4a3a, 0, .33, -.756, .6, .06, .02);
  for (const side of [-1, 1]) { for (let i = -2; i <= 2; i++) s.box(i % 2 ? BLACK : YELLOW, side * .756, .34, i * .2, .02, .09, .17); for (const z of [-.56, .56]) s.ball(STEEL, side * .6, .485, z, .045, .02, .045); }
  s.ball(BLACK, .48, .5, .48, .09, .05, .09); // the scanner looking up
  const lamp = new THREE.MeshBasicMaterial({ color: 0x5ce08a }); lamp.userData.recolors = true;
  mesh(kit.round, lamp, -.48, .5, .48, .08, .06, .08, body).name = 'Carrier light';
  // The round lifting plate on its screw.
  const plate = group(body, `${name} plate`, 0, .5, 0), p = shapes(plate);
  p.pipe(STEEL, 0, -.14, 0, .13, .13, .3, 12); p.pipe(DARK, 0, 0, 0, .47, .47, .07, 28); p.pipe(STEEL, 0, .045, 0, .4, .43, .03, 28);
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; p.box(tint, Math.sin(a) * .25, .065, Math.cos(a) * .25, .09, .012, .2).rotation.y = a; }
  // Two driving wheels and two little ones.
  const wheels = [-1, 1].map(side => { const wheel = group(object, `${name} wheel`, side * .66, .14, 0), w = shapes(wheel); w.pipe(BLACK, 0, 0, 0, .14, .14, .14, 16).rotation.z = Math.PI / 2; for (let i = 0; i < 3; i++) w.box(STEEL, side * .076, 0, 0, .012, .2, .03).rotation.x = i / 3 * Math.PI; return wheel; });
  for (const z of [-.55, .55]) shapes(object).ball(DARK, 0, .07, z, .07);
  const hit = hitArea ? createHitBox(THREE, object, { radius: 1, y: .4, name: `${name} hit area` }) : null;
  let time = 0, spin = 0;
  const last = { x: 0, z: 0 };
  return {
    object, hit,
    /** `lift` 0..1 raises the plate; `busy` shows the amber light; `hop` is a little jump of joy. */
    place(x, z, { lift = 0, yaw = 0, busy = 0, hop = 0, turn = 0 } = {}) {
      object.position.set(x, hop, z); object.rotation.y = yaw;
      plate.position.y = .5 + CARRIER.lift * lift; plate.rotation.y = turn - yaw;
      lamp.color.set(busy ? 0xffb020 : 0x5ce08a);
    },
    update(dt) {
      time += dt; const moved = Math.hypot(object.position.x - last.x, object.position.z - last.z); last.x = object.position.x; last.z = object.position.z;
      spin += Math.min(moved, .04); // (a jump back home does not spin them) for (const wheel of wheels) wheel.rotation.x = spin / .14;
      glow.color.set(0x66f0ff).multiplyScalar(.85 + .15 * Math.sin(time * 3));
    },
    reset() { time = spin = 0; last.x = object.position.x; last.z = object.position.z; },
  };
}

/** A square shelf on four legs, full of parcels; its origin is on the floor under its middle. */
export function createPod(THREE, parent, kit, { name = 'Pod', seed = 0, gap = -1 } = {}) {
  const { shapes, group } = kit, object = group(parent, name), s = shapes(group(object, `${name} parts`, .0031, .0019, .0023)), { leg, floor, top } = POD;
  for (const x of [-leg, leg]) for (const z of [-leg, leg]) { s.box(0x3fb0a8, x, top / 2, z, .1, top, .1); s.box(DARK, x, .03, z, .16, .06, .16); }
  [floor + .06, 1.75, 2.62].forEach((y, level) => {
    s.box(0xd4dce8, 0, y, 0, leg * 2, .07, leg * 2); for (const side of [-1, 1]) { s.box(YELLOW, 0, y, side * (leg + .03), leg * 2, .09, .04); s.box(0x3fb0a8, side * leg, y, 0, .06, .08, leg * 2); }
    for (let i = 0; i < 4; i++) {
      if (level === 1 && i === gap) continue;
      const n = seed + level * 5 + i * 3, w = .58 + (n % 3) * .08, h = .4 + (n % 4) * .1, x = (i % 2 ? 1 : -1) * .43, z = (i < 2 ? 1 : -1) * .43;
      s.box(CARD[n % 3], x, y + .035 + h / 2, z, w, h, w * .95); s.box(0xfff0c8, x, y + .037 + h, z, .14, .012, w * .96); s.box(WHITE, x + (n % 2 ? .12 : -.1), y + .035 + h * .55, z + w * .48, .18, .13, .012);
    }
  });
  s.box(0x3fb0a8, 0, top, -leg, leg * 2, .09, .09); s.box(0x3fb0a8, 0, top, leg, leg * 2, .09, .09); s.box(WHITE, 0, top + .02, leg + .06, .5, .26, .02); for (let i = 0; i < 6; i++) s.box(BLACK, -.18 + i * .07, top + .02, leg + .072, .02 + (i % 2) * .015, .18, .006);
  return object;
}

/** A present with a ribbon and a bow; its origin is at its bottom. */
export function createGift(THREE, parent, kit, { name = 'Gift' } = {}) {
  const { shapes, group } = kit, object = group(parent, name), s = shapes(object);
  s.box(0xe8496f, 0, .25, 0, .62, .5, .62); s.box(0xff6a8c, 0, .53, 0, .68, .1, .68);
  s.box(YELLOW, 0, .29, 0, .11, .6, .7); s.box(YELLOW, 0, .29, 0, .7, .6, .11);
  for (const side of [-1, 1]) { s.ring(YELLOW, side * .11, .68, 0, .1, .04, 14).rotation.z = side * .7; s.box(YELLOW, side * .1, .6, .16, .08, .02, .24).rotation.y = side * .5; }
  s.ball(0xffb82e, 0, .64, 0, .08);
  return object;
}
