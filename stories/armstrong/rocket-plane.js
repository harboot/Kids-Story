import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { TAU, lambert, shapesOf } from './props.js';
import { createPassenger } from './tin-goose.js';

// The black rocket plane and the big plane that carries it up (our own simple designs, without
// numbers or marks). Noses point along +z; left is +x. The rocket plane stands on its skids at y = 0.
export const ROCKET = Object.freeze({ nose: 3.9, tail: -3.3, span: 1.7, height: 2.6, mount: Object.freeze([-3.3, -1.9, .4]) });
const along = (pipe, tint, x, y, z, front, back, length, sides = 16) => { const one = pipe(tint, x, y, z, front, back, length, sides); one.rotation.x = Math.PI / 2; return one; };
/** A flat triangle-like fin or wing: a box that narrows from z0 to z1. */
function blade({ mesh, matte }, THREE, parent, tint, [w0, h0, x0, y0, z0], [w1, h1, x1, y1, z1]) {
  const shape = new THREE.BoxGeometry(1, 1, 1), at = shape.attributes.position;
  for (let i = 0; i < at.count; i++) { const f = at.getZ(i) > 0, [w, h, x, y, z] = f ? [w1, h1, x1, y1, z1] : [w0, h0, x0, y0, z0]; at.setXYZ(i, x + at.getX(i) * w, y + at.getY(i) * h, z); }
  shape.computeVertexNormals(); return mesh(shape, matte(tint), 0, 0, 0, 1, 1, 1, parent);
}

export function createRocketPlane(THREE, scene, kit) {
  const { mesh, matte } = kit, object = addGroup(THREE, scene, 'Rocket plane'), body = addGroup(THREE, object, 'Rocket plane body');
  object.rotation.order = 'YXZ';
  const { ball, box, pipe } = shapesOf(THREE, kit)(body), BLACK = 0x2a2e38, DARK = 0x1c2028, TRIM = 0xd8452e, TIN = 0x8a96a2, Y = 1.25;
  along(pipe, BLACK, 0, Y, -.3, .52, .52, 4.4, 18); along(pipe, BLACK, 0, Y, 2.55, .28, .52, 1.3, 18); along(pipe, BLACK, 0, Y, 3.55, .03, .28, .7, 14); ball(TIN, 0, Y, 3.92, .05);
  for (const s of [-1, 1]) { along(pipe, DARK, s * .48, Y - .12, -.8, .2, .2, 4, 10); along(pipe, TRIM, s * .5, Y - .12, 1.25, .04, .2, .3, 10); box(TRIM, s * .53, Y + .12, -.6, .02, .07, 3.6); }
  // Short thin wings, the tail planes, a tall wedge fin above and a small one below.
  for (const s of [-1, 1]) { blade(kit, THREE, body, BLACK, [1.3, .08, s * 1.05, Y - .1, -1.7], [.4, .05, s * .75, Y - .1, -.2]); box(TRIM, s * 1.66, Y - .1, -1.55, .1, .1, .35); blade(kit, THREE, body, BLACK, [.9, .07, s * .85, Y, -3.1], [.3, .05, s * .6, Y, -2.3]); }
  blade(kit, THREE, body, BLACK, [.24, 1.4, 0, Y + 1.05, -2.85], [.08, .2, 0, Y + .55, -1.4]); blade(kit, THREE, body, BLACK, [.2, .55, 0, Y - .65, -2.9], [.08, .1, 0, Y - .48, -2]); box(TRIM, 0, Y + 1.55, -2.8, .27, .14, .4);
  along(pipe, TIN, 0, Y, -2.75, .46, .4, .5, 18); along(pipe, DARK, 0, Y, -3.1, .3, .4, .25, 16);
  // The open cockpit with its frame, so that Neil is seen from both sides; glass only in front.
  box(DARK, 0, Y + .46, 1.1, .7, .1, 1.3); for (const s of [-1, 1]) { box(BLACK, s * .3, Y + .56, 1.1, .08, .16, 1.35); box(TIN, s * .29, Y + 1.06, .5, .05, .05, .2); }
  box(BLACK, 0, Y + .72, .38, .6, .5, .2); box(0xbfe8f8, 0, Y + .76, 1.74, .46, .36, .04).rotation.x = -.6;
  const pilot = createPassenger(THREE, kit, body, 'Rocket Neil', [0, Y + .84, 1.08], -1, { skin: 0xf6cfae, hair: 0xc89a48, top: 0xd8dee8, helmet: true });
  // A nose wheel and two skids at the back: a rocket plane lands on the flat lake.
  box(TIN, 0, .45, 2.3, .07, .7, .07); for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.16, .16, .07, 14).rotateZ(Math.PI / 2), matte(DARK), s * .09, .16, 2.3, 1, 1, 1, body);
  for (const s of [-1, 1]) { box(TIN, s * .55, .48, -2.2, .06, .9, .06).rotation.z = s * .22; box(TIN, s * .68, .04, -2.2, .16, .07, .95); }
  // The fire of the rocket motor.
  const fire = addGroup(THREE, body, 'Rocket fire', 0, Y, -3.2), flames = [[0xffffff, .2, .9], [0xffd23a, .3, 1.7], [0xff7a2e, .38, 2.6]].map(([tint, r, len]) => { const one = mesh(new THREE.ConeGeometry(r, len, 12, 1, true).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: .8, side: THREE.DoubleSide, depthWrite: false, fog: false }), 0, 0, -len / 2, 1, 1, 1, fire); one.name = 'Flame'; return one; });
  let time = 0;
  const rocket = {
    object, body, hit: createHitBox(THREE, object, { y: Y, radius: 2.4, name: 'Rocket plane hit area' }),
    /** 0..1: how strong the fire is; `aboard`: Neil sits inside. */
    fire: 0, aboard: false,
    update(dt) {
      time += dt; fire.visible = rocket.fire > .03; fire.scale.set(rocket.fire, rocket.fire, rocket.fire * (1 + .14 * Math.sin(time * 31)));
      flames.forEach((one, i) => { one.scale.z = 1 + .2 * Math.sin(time * (23 + i * 7) + i); });
      pilot.seat.visible = rocket.aboard; pilot.arms.forEach(({ arm }) => { arm.visible = false; }); // hands on the stick
    },
    reset() { time = 0; rocket.fire = 0; rocket.aboard = false; rocket.update(0); },
  };
  rocket.reset();
  return rocket;
}

/** The mother plane: long wings on top with four engine pods, and a tall tail. */
export function createCarrier(THREE, scene, kit) {
  const { mesh, matte } = kit, object = addGroup(THREE, scene, 'Carrier plane'), body = addGroup(THREE, object, 'Carrier plane body');
  object.rotation.order = 'YXZ';
  const { ball, box, pipe } = shapesOf(THREE, kit)(body), TIN = 0xd4dce4, SHADE = 0xb4c0cc, DARK = 0x3a4048, ORANGE = 0xf08a24;
  along(pipe, TIN, 0, 0, 0, .8, .8, 8, 18); ball(TIN, 0, 0, 4, .8, .8, 1.3); along(pipe, TIN, 0, .1, -5.2, .8, .22, 2.6, 16); ball(0x5a6a80, 0, .3, 4.65, .55, .3, .5);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) box(0x5a6a80, s * .79, .22, 2.9 - i * .6, .03, .18, .22); box(ORANGE, 0, .1, -4.5, 1.2, .5, .8);
  for (const s of [-1, 1]) {
    blade(kit, THREE, body, TIN, [2.9, .18, s * 1.9, .7, -.9], [.9, .2, s * .7, .72, 1.6]); blade(kit, THREE, body, TIN, [1.3, .1, s * 5.6, .62, -2.1], [3.8, .15, s * 3.9, .68, -.3]); box(ORANGE, s * 6.1, .62, -1.9, .35, .14, .9);
    for (const [x, z] of [[2.1, 1.1], [4.6, -.2]]) { box(SHADE, s * x, .5, z, .08, .4, .7); along(pipe, SHADE, s * x, .32, z + .35, .3, .27, 1.5, 14); along(pipe, DARK, s * x, .32, z + 1.15, .26, .3, .14, 14); }
    blade(kit, THREE, body, TIN, [1, .09, s * 2, .35, -6.2], [.4, .1, s * .5, .35, -4.9]);
  }
  blade(kit, THREE, body, TIN, [.14, 2.8, 0, 2, -6.3], [.1, .3, 0, .9, -4.3]); box(ORANGE, 0, 3.2, -6.3, .17, .5, .9);
  box(SHADE, ROCKET.mount[0], -.15 + .5, ROCKET.mount[2], .16, .5, 1.6); // the rack that holds the rocket plane
  return { object, hit: createHitBox(THREE, object, { y: 0, radius: 3.6, name: 'Carrier plane hit area' }) };
}
