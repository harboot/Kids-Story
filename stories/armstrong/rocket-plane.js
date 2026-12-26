import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { TAU, lambert, shapesOf } from './props.js';
import { createPassenger } from './tin-goose.js';

// The slate-blue rocket plane and the big plane that carries it up (our own simple designs, without
// numbers or marks). Noses point along +z; left is +x. The rocket plane stands on its skids at y = 0.
export const ROCKET = Object.freeze({ nose: 3.9, tail: -3.3, span: 1.7, height: 2.6, mount: Object.freeze([-3.3, -1.9, .4]) });
const along = (pipe, tint, x, y, z, front, back, length, sides = 16) => { const one = pipe(tint, x, y, z, front, back, length, sides); one.rotation.x = Math.PI / 2; return one; };
/** A thin tapered wing from one end to the other: each end is [x, y, front z, back z, thickness]. */
function wing(mesh, THREE, parent, material, a, b) {
  const [left, right] = a[0] < b[0] ? [a, b] : [b, a], shape = new THREE.BoxGeometry(1, 1, 1), at = shape.attributes.position;
  for (let i = 0; i < at.count; i++) { const [x, y, front, back, thick] = at.getX(i) > 0 ? right : left; at.setXYZ(i, x, y + at.getY(i) * thick, at.getZ(i) > 0 ? front : back); }
  shape.computeVertexNormals(); return mesh(shape, material, 0, 0, 0, 1, 1, 1, parent);
}
/** An upright swept fin from its lower edge to its upper edge: each is [y, front z, back z, width]. */
function fin(mesh, THREE, parent, material, low, high) {
  const shape = new THREE.BoxGeometry(1, 1, 1), at = shape.attributes.position;
  for (let i = 0; i < at.count; i++) { const [y, front, back, width] = at.getY(i) > 0 ? high : low; at.setXYZ(i, at.getX(i) * width, y, at.getZ(i) > 0 ? front : back); }
  shape.computeVertexNormals(); return mesh(shape, material, 0, 0, 0, 1, 1, 1, parent);
}
/** A round body along z, drawn through [radius, z] points from the tail to the nose. */
const hull = (mesh, THREE, parent, material, points, y = 0, sides = 20) => mesh(new THREE.LatheGeometry(points.map(([r, z]) => new THREE.Vector2(r, z)), sides).rotateX(Math.PI / 2), material, 0, y, 0, 1, 1, 1, parent);

export function createRocketPlane(THREE, scene, kit) {
  const { mesh, matte } = kit, object = addGroup(THREE, scene, 'Rocket plane'), body = addGroup(THREE, object, 'Rocket plane body');
  object.rotation.order = 'YXZ';
  const { ball, box, pipe } = shapesOf(THREE, kit)(body), Y = 1.25;
  // Slate blue with a white nose band and red edges: dark enough to be the rocket plane, never black.
  const BLUE = 0x56708f, DEEP = 0x43597a, WHITE = 0xf2f4f8, TRIM = 0xe2553c, TIN = 0xb4c0cc, DARK = 0x3a4458;
  const blue = lambert(THREE, BLUE, { emissive: 0x141c28 }), deep = lambert(THREE, DEEP, { emissive: 0x101822 }), white = lambert(THREE, WHITE, { emissive: 0x2a2c30 }), trim = lambert(THREE, TRIM, { emissive: 0x2a0c06 });
  hull(mesh, THREE, body, blue, [[.38, -2.9], [.47, -2.3], [.52, -.8], [.52, 1], [.46, 2], [.34, 2.8]], Y);
  hull(mesh, THREE, body, white, [[.34, 2.8], [.27, 3.15]], Y); hull(mesh, THREE, body, deep, [[.27, 3.15], [.14, 3.55], [.02, 3.9]], Y); ball(TIN, 0, Y, 3.9, .035);
  for (const s of [-1, 1]) {
    // The long flat fairing along each side, with its red line.
    hull(mesh, THREE, body, deep, [[.02, -2.9], [.18, -2.4], [.19, .9], [.02, 2.1]], Y - .14, 10).position.x = s * .44;
    box(TRIM, s * .63, Y - .08, -.6, .02, .07, 3.3);
    // Short swept wings and the tail planes, with red tips.
    wing(mesh, THREE, body, blue, [s * .5, Y - .14, -.1, -1.9, .11], [s * 1.65, Y - .14, -1.05, -1.7, .05]);
    box(TRIM, s * 1.69, Y - .14, -1.38, .08, .09, .66);
    wing(mesh, THREE, body, blue, [s * .45, Y, -2.05, -3.15, .09], [s * 1.2, Y, -2.75, -3.25, .05]);
    box(TRIM, s * 1.23, Y, -3, .07, .08, .5);
  }
  fin(mesh, THREE, body, blue, [Y + .4, -1.35, -3.1, .2], [Y + 1.6, -2.45, -3.15, .1]); box(TRIM, 0, Y + 1.64, -2.8, .14, .1, .68);
  fin(mesh, THREE, body, blue, [Y - .9, -2.55, -3.05, .08], [Y - .4, -1.9, -3.05, .16]);
  hull(mesh, THREE, body, lambert(THREE, TIN), [[.3, -3.25], [.42, -2.88]], Y); hull(mesh, THREE, body, lambert(THREE, DARK), [[.02, -3.05], [.29, -3.22]], Y);
  // The open cockpit with its rounded headrest and a small windscreen, so that Neil is seen from both sides.
  box(DARK, 0, Y + .47, 1.1, .6, .08, 1.2); for (const s of [-1, 1]) pipe(WHITE, s * .32, Y + .53, 1.1, .045, .045, 1.25, 8).rotation.x = Math.PI / 2;
  hull(mesh, THREE, body, blue, [[.02, -.7], [.22, -.1], [.3, .45], [.02, .5]], Y + .56, 12);
  box(0xbfe8f8, 0, Y + .66, 1.78, .5, .26, .04).rotation.x = -.75; box(WHITE, 0, Y + .76, 1.72, .54, .05, .05);
  const pilot = createPassenger(THREE, kit, body, 'Rocket Neil', [0, Y + .93, 1.1], -1, { skin: 0xf6cfae, hair: 0xc89a48, top: 0xd8dee8, helmet: true });
  // A nose wheel and two skids at the back, folded away while it flies.
  const gear = addGroup(THREE, body, 'Rocket gear'), legs = shapesOf(THREE, kit)(gear);
  legs.box(TIN, 0, .45, 2.3, .07, .7, .07); for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.16, .16, .07, 14).rotateZ(Math.PI / 2), matte(DARK), s * .09, .16, 2.3, 1, 1, 1, gear);
  for (const s of [-1, 1]) { legs.box(TIN, s * .55, .48, -2.2, .06, .9, .06).rotation.z = s * .22; legs.box(TIN, s * .68, .04, -2.2, .16, .07, .95); }
  // The fire of the rocket motor.
  const fire = addGroup(THREE, body, 'Rocket fire', 0, Y, -3.2), flames = [[0xffffff, .2, .9], [0xffd23a, .3, 1.7], [0xff7a2e, .38, 2.6]].map(([tint, r, len]) => { const one = mesh(new THREE.ConeGeometry(r, len, 12, 1, true).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: .8, side: THREE.DoubleSide, depthWrite: false, fog: false }), 0, 0, -len / 2, 1, 1, 1, fire); one.name = 'Flame'; return one; });
  let time = 0;
  const rocket = {
    object, body, hit: createHitBox(THREE, object, { y: Y, radius: 2.4, name: 'Rocket plane hit area' }),
    /** 0..1: how strong the fire is; `aboard`: Neil sits inside; `gear`: the wheels are out. */
    fire: 0, aboard: false, gear: true,
    update(dt) {
      time += dt; fire.visible = rocket.fire > .03; fire.scale.set(rocket.fire, rocket.fire, rocket.fire * (1 + .14 * Math.sin(time * 31)));
      flames.forEach((one, i) => { one.scale.z = 1 + .2 * Math.sin(time * (23 + i * 7) + i); });
      gear.visible = rocket.gear; pilot.seat.visible = rocket.aboard; pilot.arms.forEach(({ arm }) => { arm.visible = false; }); // hands on the stick
    },
    reset() { time = 0; rocket.fire = 0; rocket.aboard = false; rocket.gear = true; rocket.update(0); },
  };
  rocket.reset();
  return rocket;
}

/** The mother plane: long swept wings on top, four engines far out on them and a tall tail. */
export function createCarrier(THREE, scene, kit) {
  const { mesh } = kit, object = addGroup(THREE, scene, 'Carrier plane'), body = addGroup(THREE, object, 'Carrier plane body');
  object.rotation.order = 'YXZ';
  const { box } = shapesOf(THREE, kit)(body), ORANGE = 0xf08a24, GLASS = 0x5a7a9a;
  // A soft glow of their own keeps the undersides light, not brown from the desert below.
  const tin = lambert(THREE, 0xe4eaf0, { emissive: 0x3a4048 }), shade = lambert(THREE, 0xc4d0dc, { emissive: 0x2a3038 }), orange = lambert(THREE, ORANGE, { emissive: 0x3a1c04 }), dark = lambert(THREE, 0x56607a), glass = lambert(THREE, GLASS, { emissive: 0x182430 });
  hull(mesh, THREE, body, tin, [[.02, -6.7], [.2, -6.3], [.55, -4.6], [.78, -2.6], [.8, 2.4], [.7, 3.6], [.48, 4.35], [.02, 4.8]]);
  mesh(new THREE.IcosahedronGeometry(1, 1), glass, 0, .36, 3.85, .5, .28, .55, body);
  for (const s of [-1, 1]) {
    box(GLASS, s * .8, .2, .5, .03, .14, 4.4);
    wing(mesh, THREE, body, tin, [s * .5, .66, 1.5, -1.2, .2], [s * 7.6, .6, -1.5, -2.3, .09]);
    box(ORANGE, s * 7.66, .6, -1.9, .14, .12, .82);
    for (const [x, z] of [[5, .15], [6.4, -.45]]) {
      box(0xc4d0dc, s * x, .4, z - .2, .07, .34, .6);
      hull(mesh, THREE, body, shade, [[.16, z - .6], [.26, z - .2], [.27, z + .7]], .14, 14).position.x = s * x;
      hull(mesh, THREE, body, orange, [[.27, z + .7], [.24, z + .86]], .14, 14).position.x = s * x;
      hull(mesh, THREE, body, dark, [[.24, z + .86], [.02, z + .8]], .14, 14).position.x = s * x;
    }
    wing(mesh, THREE, body, tin, [s * .2, .35, -4.6, -6, .12], [s * 2.7, .4, -5.9, -6.5, .06]);
  }
  fin(mesh, THREE, body, tin, [.5, -4.2, -6.3, .18], [3.4, -6, -6.8, .09]); fin(mesh, THREE, body, orange, [2.7, -5.57, -6.75, .14], [3.42, -6.02, -6.82, .11]);
  box(0xc4d0dc, ROCKET.mount[0], .35, ROCKET.mount[2], .14, .5, 1.6); // the rack that holds the rocket plane
  return { object, hit: createHitBox(THREE, object, { y: 0, radius: 3.6, name: 'Carrier plane hit area' }) };
}
