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
  // Its stalk, curly tendrils and leaves; fine lines of gold run down between the ribs.
  const curl = (points, r, sides = 5) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), points.length * 4, r, sides), spiral = (n, r, up) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1), a = u * 7; return [Math.cos(a) * r * (1 - .72 * u), up * u + .05 * Math.sin(a), Math.sin(a) * r * (1 - .72 * u)]; });
  mesh(drum(.07, .17, .42, 9), vine, 0, 1.08, 0, 1, 1, 1, body).rotation.z = -.25; mesh(drum(.09, .09, .05, 9), vine, .05, 1.29, 0, 1, 1, 1, body).rotation.z = -.25; for (const [a, r] of [[.4, .2], [2.6, .16], [4.4, .18]]) mesh(curl(spiral(9, r, .3), .022), vine, Math.sin(a) * .34, 1.0, Math.cos(a) * .34, 1, 1, 1, body).rotation.y = a;
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .2, leaf = mesh(round, vine, Math.sin(a) * .44, .95, Math.cos(a) * .44, .2, .035, .3, body); leaf.rotation.set(.28, a, 0, 'YXZ'); }
  // What the magic adds: wheels, windows, a door, vines of gold and a coachman's seat.
  const trim = addGroup(THREE, object, 'Coach trimmings', 0, 0, 0);
  for (const s of [-1, 1]) {
    mesh(drum(.5, .5, .1, 20).rotateZ(Math.PI / 2), glow, s * 1.13, 1.95, 0, 1, 1, .9, trim); mesh(ring(.5, .07).rotateY(Math.PI / 2), gold, s * 1.17, 1.95, 0, 1, 1, .9, trim); mesh(box, gold, s * 1.18, 1.95, 0, .05, .98, .05, trim); mesh(box, gold, s * 1.18, 1.95, 0, .05, .05, .9, trim); mesh(round, cream, s * 1.17, 1.3, 0, .05, .09, .09, trim);
    for (const e of [-1, 1]) { mesh(new THREE.TorusGeometry(.3, .045, 5, 14, 5).rotateY(Math.PI / 2), gold, s * .8, .82, e * 1.05, 1, 1, 1, trim); mesh(box, gold, s * .8, .72, e * .55, .09, .09, 1.1, trim).rotation.x = e * .12; }
    mesh(box, gold, s * .62, 2.05, 1.35, .2, .34, .2, trim); mesh(box, glow, s * .62, 2.05, 1.35, .23, .24, .23, trim); mesh(new THREE.ConeGeometry(.18, .18, 4), gold, s * .62, 2.31, 1.35, 1, 1, 1, trim);
  }
  for (let i = 0; i < 3; i++) mesh(round, matte(0xb8485a), -.34 + i * .34, 1.36, 1.62, .21, .11, .27, trim); mesh(box, matte(0xb8485a), 0, 1.33, 1.62, 1.05, .1, .5, trim); mesh(box, gold, 0, 1.12, 1.65, 1.15, .3, .42, trim); mesh(box, gold, 0, .86, 2.05, 1, .07, .5, trim).rotation.x = -.3; mesh(drum(.045, .045, 3, 8).rotateX(Math.PI / 2), gold, 0, .85, 3.3, 1, 1, 1, trim); mesh(box, gold, 0, .8, 2.45, 1.8, .08, .08, trim);
  for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * TAU, line = mesh(curl([[.5, .96, 0], [.86, .74, 0], [1.1, .25, 0], [1.13, -.2, 0], [.93, -.7, 0], [.55, -.95, 0]], .024), gold, 0, 1.86, 0, 1, 1, 1, trim); line.rotation.y = a; }
  // A crown over the roof, curtains at the windows, scrolls at the corners and roses on the sides.
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; mesh(new THREE.ConeGeometry(.07, .3, 5), gold, Math.sin(a) * .6, 2.9, Math.cos(a) * .6, 1, 1, 1, trim); mesh(round, cream, Math.sin(a) * .6, 3.08, Math.cos(a) * .6, .05, .05, .05, trim); } mesh(ring(.6, .05).rotateX(Math.PI / 2), gold, 0, 2.76, 0, 1, 1, 1, trim);
  const rose = matte(0xf49ab8), blush = matte(0xfbd4de), wine = matte(0xb8485a); for (const s of [-1, 1]) { for (const e of [-1, 1]) { mesh(round, wine, s * 1.16, 2.02, e * .31, .05, .34, .12, trim); mesh(curl(spiral(11, .24, .05).map(([a, c, d]) => [c, a, d]), .035), gold, s * .98, 1.12, e * .98, 1, 1, 1, trim).rotation.x = e > 0 ? 0 : Math.PI; } for (let i = 0; i < 7; i++) { const a = Math.PI * (1.08 + .84 * i / 6); mesh(round, i % 2 ? blush : rose, s * 1.16, 1.95 + Math.sin(a) * .62, Math.cos(a) * .6, .07, .085, .085, trim); } mesh(box, gold, s * 1.12, .72, 0, .34, .05, .5, trim); mesh(box, gold, s * .98, .86, 0, .05, .3, .07, trim); }
  const wheels = [[-1.05, .72], [1.3, .56]].flatMap(([wz, r]) => { mesh(drum(.05, .05, 2.1, 8).rotateZ(Math.PI / 2), gold, 0, r, wz, 1, 1, 1, trim); return [-1, 1].map(s => { const wheel = addGroup(THREE, trim, 'Golden wheel', s * 1.1, r, wz); mesh(ring(r - .07, .07).rotateY(Math.PI / 2), gold, 0, 0, 0, 1, 1, 1, wheel); for (let i = 0; i < 5; i++) mesh(box, cream, 0, 0, 0, .045, (r - .07) * 2, .055, wheel).rotation.x = i / 5 * Math.PI; for (let i = 0; i < 10; i++) { const a = (i + .5) / 10 * TAU; mesh(round, gold, 0, Math.sin(a) * (r - .2), Math.cos(a) * (r - .2), .035, .055, .055, wheel); } mesh(round, gold, s * .05, 0, 0, .08, .13, .13, wheel); return wheel; }); });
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
