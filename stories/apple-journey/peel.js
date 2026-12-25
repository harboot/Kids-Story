import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';

// The apple's peel with a face: the fibre, which parts from golden Pipo in scene 5 and goes
// on to the large intestine, where it is the one the camera follows (scene 9).
/** Models the peel in `object` and returns { body, arm }. */
export function buildPeel(THREE, kit, object) {
  const { mesh, round, box, matte } = kit, body = addGroup(THREE, object, 'Peel body');
  const ball = (tint, x, y, z, a, b = a, c = a, parent = body) => mesh(round, matte(tint), x, y, z, a, b, c, parent);
  const pipe = (tint, x, y, z, top, bottom, height, parent = body) => mesh(new THREE.CylinderGeometry(top, bottom, height, 8), matte(tint), x, y, z, 1, 1, 1, parent);
  for (const [x, y, w, h, turn] of [[0, .85, .85, .8, 0], [-.65, .45, .45, .45, .5], [.65, .45, .45, .45, -.5], [0, 1.55, .45, .35, 0]]) ball(0xe5322d, x, y, -.05, w, h, .28).rotation.z = turn;
  for (const s of [-1, 1]) { ball(0x3a2430, s * .3, 1.05, .25, .13, .17, .065); ball(0xffffff, s * .3 - .04, 1.11, .3, .046, .046, .026); ball(0xffa8a0, s * .52, .82, .21, .14, .09, .04); }
  mesh(new THREE.TorusGeometry(.19, .032, 6, 14, Math.PI).rotateZ(Math.PI), matte(0x3a2430), 0, .7, .28, 1, 1, 1, body);
  pipe(0x7a4e2c, 0, 2, -.05, .05, .07, .35);
  const arm = addGroup(THREE, body, 'Peel arm', .8, .9, .1); pipe(0xc9302c, .25, .3, 0, .08, .08, .65, arm).rotation.z = -.7; ball(0xc9302c, .5, .55, 0, .14, .14, .14, arm);
  return { body, arm };
}

/** What the peel does as the hero of scene 9; a scene sets these channels every frame. */
const REST = Object.freeze({ x: 0, y: 0, z: 0, yaw: 0, roll: 0, size: 1, squash: 0, wave: 0, sway: 0 });
export function createPeel(THREE, scene, kit, { sound = () => {} } = {}) {
  const object = addGroup(THREE, scene, 'Pipo'), turner = addGroup(THREE, object, 'Peel turner', 0, 1.1, 0), held = addGroup(THREE, turner, 'Peel held', 0, -1.1, 0);
  const { body, arm } = buildPeel(THREE, kit, held);
  const foot = [-1, 1].map(s => { const one = addGroup(THREE, held, 'Peel foot', s * .35, .08, .15); kit.mesh(kit.round, kit.matte(0xc9302c), 0, 0, 0, .22, .1, .3, one); return { one, s }; });
  const hit = createHitBox(THREE, object, { y: 1.1, radius: 1.2, name: 'Pipo hit area' });
  const pose = { ...REST };
  let time = 0;
  return {
    object, hit,
    onTap: () => sound('hello'),
    set(channels) { Object.assign(pose, REST, channels); },
    update(dt) {
      time += dt;
      const p = pose;
      object.visible = p.size > .001; object.position.set(p.x, p.y, p.z); object.rotation.y = p.yaw; object.scale.setScalar(p.size > .001 ? p.size : 1);
      turner.rotation.z = p.roll + .02 * Math.sin(time * 1.3);
      body.scale.set(1 + p.squash * .5, 1 - p.squash, 1 + p.squash * .5);
      body.rotation.z = .06 * Math.sin(time * 1.6) + .16 * p.sway;
      arm.rotation.z = .2 * Math.sin(time * 2.1) * (1 - p.wave) + p.wave * (.45 + .4 * Math.sin(time * 7));
      for (const { one, s } of foot) one.position.y = .08 + .12 * Math.abs(p.sway) * (Math.sign(p.sway) === s ? 1 : 0);
    },
    reset() { time = 0; Object.assign(pose, REST); },
  };
}
