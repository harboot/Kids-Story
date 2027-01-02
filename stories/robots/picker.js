import { createHitBox } from '../../core/story-scene.js';
import { TAU, clamp01 } from './props.js';

// The farm robot (original design): a low cart on four fat wheels, a mast with a two-eyed
// camera on top, an arm that slides out to a soft three-fingered hand, a small fan and a
// basket. It reaches toward its own +z. Also the strawberries and their raised bed.
export const PICKER = Object.freeze({ half: .6, back: .5, front: .82, rest: .5, reach: .88, basket: Object.freeze([0, .42, .56]) });
export const BED = Object.freeze({ depth: 1, top: 1.2, berry: .8 });
/** The high rack: the berries hang under it, and the robot is seen below. */
export const RACK = Object.freeze({ top: 2.6, berry: 1.45, post: .3 });
const WHITE = 0xf6f7fa, BODY = 0x4db06a, DARK = 0x333b49, BLACK = 0x1d222b, STEEL = 0xb4c0d0, SOFT = 0xffb6a0, RED = 0xe8383f, LEAF = 0x3f9e4a, WOOD = 0xc08a58;

export function createFarmRobot(THREE, parent, kit, { name = 'Farm robot', hitArea = true } = {}) {
  const { shapes, group, mesh, matte } = kit, object = group(parent, name), body = group(object, `${name} body`, .0013, .0017, .0011), s = shapes(body);
  s.box(BODY, 0, .26, 0, 1.04, .22, .96); s.box(WHITE, 0, .38, 0, .96, .05, .88); s.box(DARK, 0, .15, 0, .9, .08, .9);
  for (const x of [-.47, .47]) for (const z of [-.43, .43]) s.pipe(BODY, x, .26, z, .07, .07, .23, 12);
  for (let i = -2; i <= 2; i++) s.box(i % 2 ? BLACK : 0xffd23a, i * .17, .25, -.487, .15, .08, .012);
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) s.ball(STEEL, side * .526, .3, -.2 + i * .2, .015, .035, .035);
  const wheels = [];
  for (const x of [-.53, .53]) for (const z of [-.3, .3]) {
    const wheel = group(object, `${name} wheel`, x, .17, z), w = shapes(wheel);
    w.pipe(BLACK, 0, 0, 0, .17, .17, .12, 18).rotation.z = Math.PI / 2; for (let i = 0; i < 3; i++) w.box(STEEL, Math.sign(x) * .066, 0, 0, .012, .24, .035).rotation.x = i / 3 * Math.PI;
    wheels.push(wheel);
  }
  // The mast (two rails) and the camera head.
  for (const x of [-.09, .09]) s.box(STEEL, x, 1.02, -.16, .055, 1.28, .07);
  s.box(DARK, 0, 1.68, -.16, .28, .06, .12);
  const head = group(body, `${name} head`, 0, 1.9, -.14), h = shapes(head);
  h.box(WHITE, 0, 0, 0, .56, .3, .3); h.box(BODY, 0, .18, 0, .6, .07, .34); h.box(BLACK, 0, 0, .155, .5, .21, .015);
  const glow = new THREE.MeshBasicMaterial({ color: 0x66f0ff }); glow.userData.recolors = true;
  for (const x of [-.13, .13]) { h.ring(STEEL, x, 0, .17, .075, .018, 18); mesh(kit.round, glow, x, 0, .17, .052, .052, .02, head).name = 'Farm robot eye'; }
  h.pipe(STEEL, .2, .3, 0, .012, .012, .18, 6); h.ball(0xff8a1f, .2, .41, 0, .045);
  // The carriage slides up and down the mast; the arm slides out of it.
  const carriage = group(body, `${name} carriage`, 0, .8, 0), c = shapes(carriage);
  c.box(DARK, 0, 0, -.14, .3, .2, .14); c.box(WHITE, 0, .02, .12, .14, .11, .42);
  const slide = group(carriage, `${name} slide`, 0, 0, .5), a = shapes(slide);
  a.box(STEEL, 0, .02, -.25, .085, .065, .44); a.ball(DARK, 0, .02, -.01, .07);
  const fingers = [0, 1, 2].map(i => {
    const angle = i / 3 * TAU + Math.PI, root = group(slide, `${name} finger`, Math.sin(angle) * .085, .02 + Math.cos(angle) * .085, 0);
    const bend = group(root, `${name} finger bend`); bend.rotation.z = -angle;
    const tip = group(bend, `${name} finger tip`), f = shapes(tip); f.ball(SOFT, 0, .005, .05, .032, .032, .075); f.ball(SOFT, 0, -.015, .125, .03, .03, .045);
    return tip;
  });
  // A small fan beside the hand.
  c.box(DARK, -.2, .08, .1, .26, .045, .06); c.ring(STEEL, -.33, .12, .24, .13, .018, 18);
  const rotor = group(carriage, `${name} fan`, -.33, .12, .23), r = shapes(rotor);
  r.ball(0xff8a1f, 0, 0, 0, .035); for (let i = 0; i < 4; i++) { const t = i / 4 * TAU; r.box(0x6fb0f0, Math.sin(t) * .06, Math.cos(t) * .06, 0, .05, .1, .01).rotation.z = -t; }
  // The basket in front, on a little shelf.
  const [bx, by, bz] = PICKER.basket;
  s.box(STEEL, bx, by - .12, bz - .08, .1, .04, .2);
  s.box(WOOD, bx, by - .09, bz, .66, .035, .34); for (const z of [-.17, .17]) for (const y of [-.04, .03]) s.box(y > 0 ? WOOD : 0xd9a566, bx, by + y, bz + z, .68, .045, .025);
  for (const x of [-.33, .33]) s.box(WOOD, bx + x, by - .01, bz, .025, .15, .36);
  const hit = hitArea ? createHitBox(THREE, object, { radius: 1, y: 1.1, name: `${name} hit area` }) : null;
  let time = 0, spin = 0, turn = 0, blow = 0, looking = 0, shown = 0;
  const last = { x: 0, z: 0 };
  return {
    object, hit,
    /** `h` is the hand's height, `reach` how far it is out, `grip` 0..1 closes the fingers. */
    place(x, z, { yaw = 0, h: height = .8, reach = PICKER.rest, grip = 0, fan = 0, look = 0 } = {}) {
      object.position.set(x, 0, z); object.rotation.y = yaw;
      carriage.position.y = height - .02; slide.position.z = reach; blow = fan; looking = look;
      for (const tip of fingers) tip.rotation.x = -.45 * (1 - clamp01(grip));
    },
    update(dt) {
      time += dt; const moved = Math.hypot(object.position.x - last.x, object.position.z - last.z); last.x = object.position.x; last.z = object.position.z;
      shown += Math.max(-dt * 2.5, Math.min(dt * 2.5, looking - shown)); head.rotation.x = .3 * shown; head.rotation.y = .25 * shown * Math.sin(time * 2); // it bows calmly
      spin += Math.min(moved, .02); for (const wheel of wheels) wheel.rotation.x = spin / .17;
      turn += dt * 6 * blow; rotor.rotation.z = turn;
      glow.color.set(0x66f0ff).multiplyScalar(.85 + .15 * Math.sin(time * 3));
    },
    reset() { time = spin = turn = blow = looking = shown = 0; last.x = object.position.x; last.z = object.position.z; },
  };
}

/** A strawberry; its origin is in its middle. */
export function createBerry(THREE, parent, kit, { name = 'Berry', ripe = true } = {}) {
  const { shapes, group } = kit, object = group(parent, name), s = shapes(group(object, `${name} parts`, .0017, .0013, .0019)), tint = ripe ? RED : 0xb5d86a;
  s.ball(tint, 0, .025, 0, .1, .075, .1); s.cone(tint, 0, -.055, 0, .092, .13, 12).rotation.x = Math.PI;
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, y = i % 2 ? .03 : -.03, r = i % 2 ? .096 : .068; s.ball(0xffe9a0, Math.sin(a) * r, y, Math.cos(a) * r, .009, .012, .009); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; s.cone(LEAF, Math.sin(a) * .055, .095, Math.cos(a) * .055, .028, .09, 4).rotation.set(Math.cos(a) * 1.3, 0, -Math.sin(a) * 1.3); }
  s.pipe(LEAF, 0, .13, 0, .012, .012, .07, 6);
  return object;
}

/** A raised wooden trough full of strawberry plants, `length` along x; its front is +z. */
export function createBed(THREE, parent, kit, { name = 'Bed', length = 8.6, high = false } = {}) {
  const { shapes, group } = kit, object = group(parent, name), s = shapes(group(object, `${name} parts`, .0029, .0021, .0031)), { depth } = BED, top = high ? RACK.top : BED.top;
  s.box(WOOD, 0, top - .12, 0, length, .24, depth); s.box(0x6b4630, 0, top + .02, 0, length - .1, .06, depth - .12);
  for (const z of [-1, 1]) s.box(0xd9a566, 0, top - .02, z * depth / 2, length + .06, .06, .06);
  // A high rack stands on one post at each end, on its front side, so the robot has room below.
  if (high) for (const x of [-1, 1]) { s.box(0x8a5a38, x * (length / 2 - .08), (top - .2) / 2, RACK.post, .14, top - .2, .14); s.box(0x8a5a38, x * (length / 2 - .08), .05, RACK.post, .3, .1, .5); }
  else for (let x = -length / 2 + .2; x <= length / 2; x += (length - .4) / 4) for (const z of [-.3, .3]) s.box(0x8a5a38, x, (top - .2) / 2, z, .12, top - .2, .12);
  const count = Math.round(length / .42);
  for (let i = 0; i < count; i++) {
    const x = -length / 2 + .25 + i * (length - .5) / (count - 1), z = (i % 2 ? .12 : -.14);
    for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + i; s.ball(k % 2 ? LEAF : 0x57b85a, x + Math.sin(a) * .16, top + .14 + (k % 2) * .06, z + Math.cos(a) * .16, .19, .06, .13).rotation.set(.3 * Math.cos(a), a, .35 * Math.sin(a)); }
    if (i % 3 === 0) { s.ball(0xffffff, x + .1, top + .29, z + .12, .06, .025, .06); s.ball(0xffd23a, x + .1, top + .31, z + .12, .025); }
  }
  return object;
}

/** The stalk a berry hangs on, from the rack's floor down to the berry's top. */
export function createStalk(kit, parent, x, z) {
  const s = kit.shapes(kit.group(parent, 'Stalk', x, 0, z)), from = RACK.top - .24, to = RACK.berry + .15;
  s.pipe(LEAF, 0, (from + to) / 2, -.02, .016, .016, from - to, 6);
  for (const side of [-1, 1]) s.ball(side > 0 ? LEAF : 0x57b85a, side * .12, from - .08, -.05, .16, .05, .1).rotation.z = side * -.4;
}
