import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { TAU, lambert, shapesOf } from './props.js';

// The "Tin Goose": a passenger plane of the 1930s with three engines, wings on top and a skin of
// wavy metal (our own simple design, without names or marks). The nose points along +z; left is +x.
// Its wheels stand on y = 0. Neil and Dad look out of the rear windows (`seats`) on both
// sides, behind the wing, so that it never hides them.
export const GOOSE = Object.freeze({ span: 5, nose: 4.3, tail: -5, door: Object.freeze([-1.3, -2.3]), height: 3.7, seats: Object.freeze([-1.35, -.4]) });

/** A head and shoulders in a window, looking along +x of its group. */
export function createPassenger(THREE, kit, parent, name, [x, y, z], side, { skin, hair, top, hat, bare = false, helmet = false }) {
  const seat = addGroup(THREE, parent, `${name} at the window`, x, y, z, side * Math.PI / 2), { ball, box, pipe } = shapesOf(THREE, kit)(seat);
  ball(top, 0, -.27, -.02, .24, .14, .14); ball(skin, 0, .02, 0, .2, .21, .18); ball(hair, 0, .13, -.04, .21, .15, .17);
  for (const s of [-1, 1]) { ball(0xffffff, s * .075, .04, .155, .048, .056, .03); ball(0x2a1f22, s * .075, .035, .18, .026, .034, .015); ball(skin, s * .2, .02, -.01, .04, .05, .04); }
  ball(0xc8543f, 0, -.085, .165, .06, .03, .02); ball(skin, 0, -.02, .19, .028, .026, .028);
  if (helmet) { ball(0xf4f6fa, 0, .09, -.07, .27, .26, .25); ball(0xd8a030, 0, .17, .11, .2, .07, .09); ball(0xd8452e, 0, .34, -.08, .05, .02, .2); } else if (hat) { pipe(hat, 0, .16, -.02, .27, .28, .03, 14); pipe(hat, 0, .24, -.02, .15, .19, .15, 12); } else if (!bare) { ball(0x4a78b8, 0, .15, -.02, .215, .11, .19); box(0x2f5a9a, 0, .15, .19, .2, .02, .1); }
  const arms = [-1, 1].map(s => { const arm = addGroup(THREE, seat, `${name} arm`, s * .22, -.26, .06), a = shapesOf(THREE, kit)(arm); a.pipe(top, 0, .12, 0, .045, .055, .25, 6); a.ball(skin, 0, .28, 0, .062); return { arm, s }; });
  return { seat, arms };
}

export function createTinGoose(THREE, scene, kit, { x = 0, z = 0, yaw = 0 } = {}) {
  const { mesh, matte } = kit, object = addGroup(THREE, scene, 'Tin Goose', x, 0, z, yaw), body = addGroup(THREE, object, 'Tin Goose body');
  object.rotation.order = 'YXZ';
  const { ball, box, pipe } = shapesOf(THREE, kit)(body), TIN = 0xd4dce4, SHADE = 0xb4c0cc, BLUE = 0x2f6ac4, RED = 0xd8452e, DARK = 0x3a4048, GOLD = 0xffd23a;
  const along = (tint, px, y, pz, front, back, length, sides = 14) => { const one = pipe(tint, px, y, pz, front, back, length, sides); one.rotation.x = Math.PI / 2; return one; };
  // The cabin with its wavy skin, the nose and the long tail.
  box(TIN, 0, 1.75, -.2, 1.7, 1.7, 5); box(SHADE, 0, 2.64, -.2, 1.4, .12, 4.9); box(SHADE, 0, .86, -.2, 1.4, .12, 4.9);
  for (let i = 0; i < 17; i++) { const at = -2.55 + i * .3; for (const s of [-1, 1]) box(SHADE, s * .855, 1.2, at, .03, .62, .07); }
  for (const s of [-1, 1]) { box(BLUE, s * .87, 1.5, -.2, .04, .14, 5.02); box(GOLD, s * .87, 1.41, -.2, .04, .04, 5.02); }
  const block = (tint, front, back, from, to, y0, y1) => { // a box that narrows from one end to the other
    const shape = new THREE.BoxGeometry(1, 1, 1), at = shape.attributes.position; for (let i = 0; i < at.count; i++) { const f = at.getZ(i) > 0, [w, h] = f ? front : back; at.setXYZ(i, at.getX(i) * w, (f ? y1 : y0) + at.getY(i) * h, f ? to : from); } shape.computeVertexNormals(); mesh(shape, matte(tint), 0, 0, 0, 1, 1, 1, body);
  };
  block(TIN, [.95, 1], [1.7, 1.7], 2.3, 3.3, 1.75, 1.7); block(TIN, [1.7, 1.7], [.4, .6], -4.9, -2.7, 2.1, 1.75);
  box(0x9adcf4, 0, 2.3, 2.5, 1.35, .46, .5).rotation.x = -.3; for (const px of [-.45, 0, .45]) box(TIN, px, 2.3, 2.52, .06, .5, .52).rotation.x = -.3;
  // Wings on top with round tips, and the tail.
  box(TIN, 0, 2.85, .5, 8.6, .26, 2); box(SHADE, 0, 2.99, .5, 8.4, .03, 1.7); for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(1, 1, .24, 14, 1, false, s > 0 ? 0 : Math.PI, Math.PI), matte(RED), s * 4.3, 2.85, .5, .7, 1, 1, body); box(RED, s * 3.9, 2.86, .5, .4, .28, 2.02); box(BLUE, s * 3.3, 2.86, .5, .24, .28, 2.02); for (let i = 0; i < 6; i++) box(SHADE, s * (1.2 + i * .34), 3, .5, .05, .03, 1.9); }
  box(TIN, 0, 2.28, -4.5, 3.4, .12, 1); for (const s of [-1, 1]) box(RED, s * 1.6, 2.28, -4.5, .3, .14, 1.02); box(RED, 0, 3, -4.55, .14, 1.3, .9); box(BLUE, 0, 2.7, -4.55, .16, .2, .92); mesh(new THREE.CylinderGeometry(.45, .45, .14, 14).rotateZ(Math.PI / 2), matte(RED), 0, 3.6, -4.55, 1, 1, 1, body);
  // Three engines with round cylinders and their propellers.
  const props = [[0, 1.7, 3.3], [-2.3, 1.9, 1.1], [2.3, 1.9, 1.1]].map(([px, y, pz], n) => {
    along(DARK, px, y, pz + .2, .44, .5, .5); along(SHADE, px, y, pz + .05, .56, .56, .3, 16); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; ball(0x6a7480, px + Math.sin(a) * .4, y + Math.cos(a) * .4, pz + .42, .1, .1, .12); }
    if (n) { along(TIN, px, y, pz - .7, .45, .12, 1.3); for (const dz of [-.25, .35]) box(SHADE, px, 2.45, dz + .3, .07, .7, .1); }
    ball(GOLD, px, y, pz + .62, .17, .17, .2);
    const blades = new THREE.Mesh(new THREE.BoxGeometry(.18, 2.1, .05), lambert(THREE, 0x8a5a34)); blades.name = 'Propeller'; blades.position.set(px, y, pz + .56); body.add(blades);
    const blur = new THREE.Mesh(new THREE.CircleGeometry(1.08, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide })); blur.name = 'Propeller blur'; blur.position.set(px, y, pz + .58); body.add(blur);
    return { blades, blur };
  });
  // Big wheels, the little tail wheel, the door with its step.
  for (const s of [-1, 1]) { box(SHADE, s * 1.55, 1.05, 1.1, .1, 1.1, .12).rotation.z = s * .5; box(SHADE, s * 2.1, 1.1, 1.1, .1, 1.2, .1); mesh(new THREE.CylinderGeometry(.48, .48, .26, 16).rotateZ(Math.PI / 2), matte(DARK), s * 2, .48, 1.1, 1, 1, 1, body); mesh(new THREE.CylinderGeometry(.22, .22, .3, 12).rotateZ(Math.PI / 2), matte(GOLD), s * 2, .48, 1.1, 1, 1, 1, body); }
  box(DARK, 0, .85, -4.4, .1, 1.2, .1); mesh(new THREE.CylinderGeometry(.24, .24, .14, 12).rotateZ(Math.PI / 2), matte(DARK), 0, .24, -4.4, 1, 1, 1, body);
  box(RED, -.87, 1.75, -2.3, .05, 1.4, .7); box(GOLD, -.9, 1.7, -2.05, .05, .08, .08); box(0x9adcf4, -.89, 2.1, -2.3, .04, .4, .4); box(0x8a5a34, -1.15, .3, -2.3, .5, .6, .7);
  // The windows, with Neil and Dad behind two of them on either side.
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const at = 1.5 - i * .95; box(0x5a6470, s * .86, 2.06, at, .05, .7, .74); box(0xaee4f8, s * .875, 2.06, at, .05, .58, .62); }
  const neil = [], dad = [];
  for (const s of [-1, 1]) {
    neil.push(createPassenger(THREE, kit, body, 'Neil', [s * .92, 2.06, GOOSE.seats[0]], s, { skin: 0xf6cfae, hair: 0xe2b45c, top: 0xd8452e }));
    dad.push(createPassenger(THREE, kit, body, 'Dad', [s * .92, 2.04, GOOSE.seats[1]], s, { skin: 0xefc09c, hair: 0x8a5a30, top: 0xfff4dc, hat: 0x7a5638 }));
  }
  let turn = 0, time = 0;
  const goose = {
    object, body, hit: createHitBox(THREE, object, { y: 1.9, radius: 3.4, name: 'Tin Goose hit area' }),
    /** 0..1: how fast the propellers turn; `aboard`: Neil and Dad sit inside. */
    power: 0, aboard: false,
    update(dt) {
      time += dt; turn = (turn + dt * 17 * goose.power) % TAU;
      props.forEach(({ blades, blur }, i) => { blades.rotation.z = turn + i; blur.visible = goose.power > .15; blur.material.opacity = .26 * goose.power; });
      body.position.y = .02 * goose.power * Math.sin(time * 9);
      for (const { seat, arms } of neil) { seat.visible = goose.aboard; seat.position.y = 2.06 + .05 * Math.sin(time * 5) ** 2; for (const { arm, s } of arms) arm.rotation.z = -s * (.5 + .4 * Math.sin(time * 6)); } // hooray!
      for (const { seat, arms } of dad) { seat.visible = goose.aboard; for (const { arm, s } of arms) arm.rotation.set(.5, 0, s * .32 + .03 * Math.sin(time * 9)); } // Dad would rather not look
    },
    reset() { turn = time = 0; goose.power = 0; goose.aboard = false; goose.update(0); },
  };
  goose.reset();
  return goose;
}
