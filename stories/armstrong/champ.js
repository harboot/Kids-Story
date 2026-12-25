import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { TAU, lambert, shapesOf } from './props.js';
import { createPassenger } from './tin-goose.js';

// The little yellow training plane of 1946: a wing on top, two seats one behind the other (our own
// simple design, without names or marks). The nose points along +z; its wheels stand on y = 0.
export const CHAMP = Object.freeze({ span: 2.75, nose: 2.3, tail: -3.1, height: 2.6 });

export function createChamp(THREE, scene, kit, { x = 0, z = 0, yaw = 0 } = {}) {
  const { mesh, matte } = kit, object = addGroup(THREE, scene, 'Yellow plane', x, 0, z, yaw), body = addGroup(THREE, object, 'Yellow plane body');
  object.rotation.order = 'YXZ';
  const { ball, box, pipe } = shapesOf(THREE, kit)(body), YELLOW = 0xffc42e, ORANGE = 0xf08a24, RED = 0xd8452e, DARK = 0x3a4048, WHITE = 0xfff4dc;
  const block = (tint, front, back, from, to, y0, y1) => { // a box that narrows from one end to the other
    const shape = new THREE.BoxGeometry(1, 1, 1), at = shape.attributes.position; for (let i = 0; i < at.count; i++) { const f = at.getZ(i) > 0, [w, h] = f ? front : back; at.setXYZ(i, at.getX(i) * w, (f ? y1 : y0) + at.getY(i) * h, f ? to : from); } shape.computeVertexNormals(); mesh(shape, matte(tint), 0, 0, 0, 1, 1, 1, body);
  };
  block(YELLOW, [.86, .72], [.96, .8], .7, 1.8, 1.05, 1.1); block(YELLOW, [.96, .7], [.96, .7], -.9, .7, .95, .95); block(YELLOW, [.96, .98], [.2, .3], -3, -.9, 1.35, 1.18);
  box(ORANGE, 0, .96, -.1, 1, .12, 1.6); for (const s of [-1, 1]) { box(RED, s * .47, 1.22, 1.2, .05, .1, 1.1); ball(DARK, s * .34, 1.12, 1.55, .2, .15, .22); }
  // The cabin with open windows, so that everybody sees who is flying.
  for (const s of [-1, 1]) { for (const at of [-.88, -.1, .68]) box(YELLOW, s * .45, 1.66, at, .06, .8, .08); box(0xbfe8f8, s * .44, 1.62, -.5, .02, .56, .66); }
  box(0xbfe8f8, 0, 1.68, .76, .8, .62, .04).rotation.x = -.35; box(DARK, 0, 1.3, -.1, .84, .04, 1.5);
  // The wing with round tips, its struts, and the tail.
  box(YELLOW, 0, 2.12, .1, 4.8, .14, 1.16); for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(.58, .58, .13, 14, 1, false, s > 0 ? 0 : Math.PI, Math.PI), matte(ORANGE), s * 2.4, 2.12, .1, .62, 1, 1, body); box(ORANGE, s * 2.05, 2.125, .1, .3, .15, 1.17); box(RED, s * 1.75, 2.125, .1, .14, .15, 1.17); for (const at of [-.15, .35]) { const strut = pipe(WHITE, s * 1.05, 1.52, at, .035, .035, 1.6, 6); strut.rotation.z = -s * .84; } }
  box(YELLOW, 0, 1.42, -2.75, 1.9, .07, .6); for (const s of [-1, 1]) box(ORANGE, s * .85, 1.42, -2.75, .22, .08, .61); box(YELLOW, 0, 1.75, -2.8, .08, .66, .56); ball(RED, 0, 2.05, -2.85, .05, .24, .32);
  // Nose, wheels and tail wheel.
  pipe(ORANGE, 0, 1.1, 1.85, .34, .38, .16, 14).rotation.x = Math.PI / 2; ball(RED, 0, 1.1, 2.02, .13, .13, .18);
  for (const s of [-1, 1]) { box(YELLOW, s * .58, .62, .75, .08, .7, .14).rotation.z = s * .5; mesh(new THREE.CylinderGeometry(.3, .3, .18, 16).rotateZ(Math.PI / 2), matte(DARK), s * .78, .3, .75, 1, 1, 1, body); mesh(new THREE.CylinderGeometry(.14, .14, .21, 12).rotateZ(Math.PI / 2), matte(WHITE), s * .78, .3, .75, 1, 1, 1, body); }
  box(DARK, 0, .75, -2.75, .06, 1, .06); mesh(new THREE.CylinderGeometry(.14, .14, .1, 12).rotateZ(Math.PI / 2), matte(DARK), 0, .14, -2.75, 1, 1, 1, body);
  const blades = new THREE.Mesh(new THREE.BoxGeometry(.14, 1.6, .05), lambert(THREE, 0x8a5a34)); blades.name = 'Yellow propeller'; blades.position.set(0, 1.1, 1.97); body.add(blades);
  const blur = new THREE.Mesh(new THREE.CircleGeometry(.82, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide })); blur.name = 'Yellow propeller blur'; blur.position.set(0, 1.1, 1.99); body.add(blur);
  // Neil in the front seat; he looks out at us on the right-hand side.
  const pilot = createPassenger(THREE, kit, body, 'Pilot Neil', [-.36, 1.68, .26], -1, { skin: 0xf6cfae, hair: 0xcfa04e, top: 0xd8452e, bare: true });
  let turn = 0, time = 0;
  const champ = {
    object, body, hit: createHitBox(THREE, object, { y: 1.3, radius: 2, name: 'Yellow plane hit area' }),
    /** 0..1: how fast the propeller turns; `aboard`: Neil sits inside. */
    power: 0, aboard: false,
    update(dt) {
      time += dt; turn = (turn + dt * 17 * champ.power) % TAU;
      blades.rotation.z = turn; blur.visible = champ.power > .15; blur.material.opacity = .26 * champ.power;
      body.position.y = .018 * champ.power * Math.sin(time * 9);
      pilot.seat.visible = champ.aboard; pilot.seat.position.y = 1.68 + .02 * Math.sin(time * 3); pilot.arms.forEach(({ arm, s }) => { arm.rotation.z = s < 0 ? .5 + .4 * Math.sin(time * 6) : -.3; }); // one hand waves
    },
    reset() { turn = time = 0; champ.power = 0; champ.aboard = false; champ.update(0); },
  };
  champ.reset();
  return champ;
}
