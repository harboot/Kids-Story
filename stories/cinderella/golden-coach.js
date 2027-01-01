import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { createHorse } from './horse.js';
import { TAU, createReaction, lambert, lerp } from './props.js';

/** The horses that were mice: soft grey, in gold. */
const MOUSE_HORSE = Object.freeze({ id: 'horses', name: 'Mouse horse', coat: 0xd8cfd4, shade: 0xc0b4bc, mane: 0xf6ecdc, cloth: 0xd8a02c, saddled: false });
/** Where the two horses stand in the coach's own space (it faces +z). */
export const HARNESS = Object.freeze([Object.freeze([-.66, 3.9]), Object.freeze([.66, 3.9])]);

/**
 * The pumpkin that becomes Cinderella's golden coach. `grow` 0 is a big pumpkin on the
 * ground, 1 the coach; `awake` 0..1 lets the two horses grow out of mice at `HARNESS`,
 * and `roll` turns the pumpkin over (radians).
 */
export function createGoldenCoach(THREE, scene, kit, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Golden coach', x, 0, z, yaw), drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), ring = (r, tube, n = 22) => new THREE.TorusGeometry(r, tube, 6, n);
  const orange = new THREE.Color(0xf0862e), golden = new THREE.Color(0xf4c040), ember = new THREE.Color(0x3a2400), skins = [0xf0862e, 0xe2742a].map(color => lambert(THREE, color, { userData: { recolors: true } })), deep = new THREE.Color(0xe0a02c), rust = new THREE.Color(0xe2742a);
  const gold = lambert(THREE, 0xf6d060, { emissive: 0x4a3204 }), vine = matte(0x7ab858), glow = lambert(THREE, 0xffe9a0, { emissive: 0xc8912a }), cream = matte(0xfff4dc);
  const body = addGroup(THREE, object, 'Pumpkin body', 0, 0, 0); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mesh(round, skins[i % 2], Math.sin(a) * .66, 0, Math.cos(a) * .66, .5, 1.02, .5, body).rotation.y = a; }
  mesh(drum(.07, .15, .4, 8), vine, 0, 1.08, 0, 1, 1, 1, body).rotation.z = -.25; mesh(new THREE.TorusGeometry(.16, .04, 5, 12, 4.6), vine, .18, 1.32, 0, 1, 1, 1, body); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; mesh(round, vine, Math.sin(a) * .4, .96, Math.cos(a) * .4, .26, .05, .2, body).rotation.y = a; }
  // What the magic adds: wheels, windows, a door, vines of gold and a coachman's seat.
  const trim = addGroup(THREE, object, 'Coach trimmings', 0, 0, 0);
  for (const s of [-1, 1]) {
    mesh(drum(.5, .5, .1, 20).rotateZ(Math.PI / 2), glow, s * 1.13, 1.95, 0, 1, 1, .9, trim); mesh(ring(.5, .07).rotateY(Math.PI / 2), gold, s * 1.17, 1.95, 0, 1, 1, .9, trim); mesh(box, gold, s * 1.18, 1.95, 0, .05, .98, .05, trim); mesh(box, gold, s * 1.18, 1.95, 0, .05, .05, .9, trim); mesh(round, cream, s * 1.17, 1.3, 0, .05, .09, .09, trim);
    for (const e of [-1, 1]) { mesh(new THREE.TorusGeometry(.3, .045, 5, 14, 5).rotateY(Math.PI / 2), gold, s * .8, .82, e * 1.05, 1, 1, 1, trim); mesh(box, gold, s * .8, .72, e * .55, .09, .09, 1.1, trim).rotation.x = e * .12; }
    mesh(box, gold, s * .62, 2.05, 1.35, .2, .34, .2, trim); mesh(box, glow, s * .62, 2.05, 1.35, .23, .24, .23, trim); mesh(new THREE.ConeGeometry(.18, .18, 4), gold, s * .62, 2.31, 1.35, 1, 1, 1, trim);
  }
  mesh(box, matte(0xb8485a), 0, 1.35, 1.62, 1.05, .16, .5, trim); mesh(box, gold, 0, 1.12, 1.65, 1.15, .3, .42, trim); mesh(box, gold, 0, .86, 2.05, 1, .07, .5, trim).rotation.x = -.3; mesh(drum(.045, .045, 3, 8).rotateX(Math.PI / 2), gold, 0, .85, 3.3, 1, 1, 1, trim); mesh(box, gold, 0, .8, 2.45, 1.8, .08, .08, trim);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; mesh(round, gold, Math.sin(a) * .62, 2.86, Math.cos(a) * .62, .08, .16, .08, trim); }
  const wheels = [[-1.05, .72], [1.3, .56]].flatMap(([wz, r]) => { mesh(drum(.05, .05, 2.1, 8).rotateZ(Math.PI / 2), gold, 0, r, wz, 1, 1, 1, trim); return [-1, 1].map(s => { const wheel = addGroup(THREE, trim, 'Golden wheel', s * 1.1, r, wz); mesh(ring(r - .07, .07).rotateY(Math.PI / 2), gold, 0, 0, 0, 1, 1, 1, wheel); for (let i = 0; i < 4; i++) mesh(box, cream, 0, 0, 0, .05, (r - .07) * 2, .07, wheel).rotation.x = i / 4 * Math.PI; mesh(round, gold, s * .05, 0, 0, .08, .13, .13, wheel); return wheel; }); });
  const pair = HARNESS.map(([hx, hz]) => createHorse(THREE, object, kit, { ...MOUSE_HORSE, x: hx, z: hz }));
  const react = createReaction(() => sound(coach.grow > .5 ? 'coach' : 'pumpkin')), neigh = createReaction(() => { sound('neigh'); for (const horse of pair) horse.onTap(); });
  let phase = 0, time = 0;
  const horses = { id: 'horses', object: pair[0].object, hit: createHitBox(THREE, object, { y: 1, radius: 1.5, name: 'Mouse horses hit area' }), onTap: neigh.onTap }; horses.hit.position.z = HARNESS[0][1];
  const coach = {
    id: 'coach', object, horses, pair, wheels, grow: 0, awake: 0, roll: 0, hit: createHitBox(THREE, object, { y: 1.6, radius: 1.6, name: 'Golden coach hit area' }), onTap: react.onTap,
    update(dt) {
      const amount = react.step(dt), k = smooth(coach.grow), size = lerp(.42, 1, k), parts = smooth((coach.grow - .45) / .5), up = coach.awake; neigh.step(dt); phase += dt * 6; time += dt;
      const wobble = Math.sin(Math.PI * Math.min(1, coach.grow)) * .08 * Math.sin(time * 9) * (coach.grow < 1 ? 1 : 0);
      body.scale.set(size * (1 + wobble), size * (1 - wobble) * (1 + .05 * amount * Math.sin(phase)), size * (1 + wobble)); body.position.y = lerp(.42, 1.86, k) + .06 * amount * Math.sin(phase * .8) ** 2; body.rotation.z = .035 * amount * Math.sin(phase); body.rotation.x = coach.roll;
      trim.visible = parts > .01; trim.scale.setScalar(Math.max(.01, parts)); trim.position.y = .05 * amount * Math.sin(phase * .8) ** 2;
      skins[0].color.copy(orange).lerp(golden, k); skins[1].color.copy(rust).lerp(deep, k); for (const skin of skins) skin.emissive.copy(ember).multiplyScalar(k + .8 * amount);
      pair.forEach((horse, i) => { const own = smooth(up * 1.25 - i * .25); horse.object.visible = own > .01; horse.object.scale.setScalar(Math.max(.01, own * (1 + .12 * Math.sin(Math.PI * own)))); horse.look = .45 * Math.sin(time * .5 + i * 2.2); horse.update(dt); });
    },
    reset() { react.reset(); neigh.reset(); phase = time = 0; coach.grow = coach.awake = coach.roll = 0; for (const horse of pair) horse.reset(); coach.update(0); },
  };
  coach.update(0);
  return coach;
}
