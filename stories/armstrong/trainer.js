import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { TAU, lambert, shapesOf } from './props.js';
import { createPassenger } from './tin-goose.js';

// The "flying bedstead": an open frame on four legs with a jet engine in the middle, small thrusters
// and a seat in front (our own simple design). Its feet stand on y = 0; the pilot faces +z.
export const TRAINER = Object.freeze({ span: 2.9, height: 4.4, seat: Object.freeze([0, 2.35, 1.35]) });

export function createTrainer(THREE, parent, kit) {
  const { mesh, matte } = kit, object = addGroup(THREE, parent, 'Trainer'), body = addGroup(THREE, object, 'Trainer body');
  object.rotation.order = 'ZYX';
  const { ball, box, pipe } = shapesOf(THREE, kit)(body), TIN = 0xd4dce4, DARK = 0x3a4048, RED = 0xd8452e, GOLD = 0xffc42e;
  const bar = (tint, a, b, r = .06) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(...d), one = pipe(tint, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, r, r, len, 6); one.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...d).normalize()); };
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const foot = [sx * 2.5, .2, sz * 2.1], knee = [sx * 1.3, 2.1, sz * 1.1];
    bar(TIN, foot, knee, .09); bar(TIN, knee, [sx * .7, 3.2, sz * .6]); bar(TIN, foot, [sx * .5, 1.6, sz * .4], .04); pipe(DARK, foot[0], .08, foot[2], .34, .38, .16, 14); ball(RED, ...knee, .16);
    pipe(DARK, sx * 1.6, 2.3, sz * .9, .1, .15, .3, 10);
  }
  for (const y of [2.1, 3.2]) { const x = y === 2.1 ? 1.3 : .7, z = y === 2.1 ? 1.1 : .6; for (const s of [-1, 1]) { bar(TIN, [-x, y, s * z], [x, y, s * z]); bar(TIN, [s * x, y, -z], [s * x, y, z]); bar(TIN, [-x, y, s * z], [x, 3.2 === y ? 2.1 : 3.2, s * z], .035); } }
  pipe(0x8a96a2, 0, 2.5, 0, .55, .65, 1.6, 18); pipe(DARK, 0, 1.55, 0, .65, .44, .4, 18); pipe(TIN, 0, 3.5, 0, .36, .55, .45, 18);
  for (const s of [-1, 1]) { ball(0xf4f6fa, s * .95, 2.9, -.3, .42, .42, .42); box(GOLD, s * .95, 2.9, .14, .3, .09, .04); ball(RED, s * 1.3, 3.3, -.6, .12); }
  // The pilot's platform in front, with the seat and a rail.
  box(DARK, 0, 1.75, 1.45, 1.1, .1, 1); box(RED, 0, 2.3, 1, .7, .9, .12); box(RED, 0, 1.95, 1.35, .7, .12, .6); for (const s of [-1, 1]) { bar(GOLD, [s * .55, 1.8, 1.9], [s * .55, 2.45, 1.9], .04); bar(GOLD, [s * .55, 2.45, 1.9], [s * .55, 2.45, 1.1], .04); }
  box(DARK, 0, 2.15, 1.82, .6, .28, .12); for (let i = 0; i < 3; i++) ball([0x5fd06a, GOLD, RED][i], -.18 + i * .18, 2.16, 1.9, .045);
  const pilot = createPassenger(THREE, kit, body, 'Trainer Neil', [TRAINER.seat[0], TRAINER.seat[1] + .35, TRAINER.seat[2]], -1, { skin: 0xf6cfae, hair: 0xc89a48, top: 0xe8842e, helmet: true });
  pilot.seat.rotation.y = 0;
  const fire = addGroup(THREE, body, 'Trainer flames', 0, 1.35, 0), flames = [[0xffffff, .2, .8], [0xffd23a, .32, 1.3], [0xff7a2e, .42, 1.8]].map(([tint, r, len]) => { const one = mesh(new THREE.ConeGeometry(r, len, 12, 1, true).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: .7, side: THREE.DoubleSide, depthWrite: false }), 0, -len / 2, 0, 1, 1, 1, fire); one.name = 'Trainer flame'; return one; });
  let time = 0;
  const trainer = {
    object, body, hit: createHitBox(THREE, object, { y: 2.3, radius: 2.3, name: 'Trainer hit area' }), fire: 0, aboard: false,
    update(dt) {
      time += dt; fire.visible = trainer.fire > .03; fire.scale.set(trainer.fire, Math.min(1, trainer.fire) * (1 + .15 * Math.sin(time * 27)), trainer.fire);
      flames.forEach((one, i) => { one.scale.y = 1 + .18 * Math.sin(time * (21 + 7 * i) + i); });
      pilot.seat.visible = trainer.aboard; pilot.arms.forEach(({ arm }) => { arm.visible = false; });
    },
    reset() { time = 0; trainer.fire = 0; trainer.aboard = false; trainer.update(0); },
  };
  trainer.reset();
  return trainer;
}

/** A round parachute of red and white gores, `size` across; its cords meet at its own origin. */
export function createChute(THREE, parent, kit) {
  const { mesh } = kit, object = addGroup(THREE, parent, 'Parachute'), canopy = addGroup(THREE, object, 'Parachute canopy', 0, 3.2, 0);
  for (let i = 0; i < 10; i++) mesh(new THREE.SphereGeometry(2.2, 3, 6, i * TAU / 10, TAU / 10, 0, Math.PI / 2), lambert(THREE, i % 2 ? 0xffffff : 0xf0662e, { side: THREE.DoubleSide }), 0, 0, 0, 1, .7, 1, canopy);
  const line = shapesOf(THREE, kit)(object);
  for (let i = 0; i < 10; i++) { const a = (i + .5) / 10 * TAU, to = [Math.sin(a) * 2.15, 3.2, Math.cos(a) * 2.15], one = line.pipe(0xe8e0d0, to[0] / 2, to[1] / 2, to[2] / 2, .012, .012, Math.hypot(...to), 4); one.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...to).normalize()); }
  return { object, canopy, hit: createHitBox(THREE, object, { y: 3.6, radius: 2.2, name: 'Parachute hit area' }) };
}
