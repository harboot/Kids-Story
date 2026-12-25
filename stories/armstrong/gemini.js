import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { TAU, chance, createInstances, lambert, shapesOf } from './props.js';

// The little two-seat spaceship of 1966, lying sideways with its near side open like a doll's
// house, so both astronauts are seen; and the silver rocket stage it docks with (our own designs,
// without flags, numbers or names). The nose points along +x.
export const CRAFT = Object.freeze({ back: -2.7, nose: 2.6, dock: 3.1, wide: 2.3, narrow: 1.15, floor: -.35 });
/** Half a cone shell from x0 (radius r0) to x1 (radius r1), open toward +z. */
function shell(THREE, kit, parent, tint, x0, r0, x1, r1, side = THREE.DoubleSide) {
  const geometry = new THREE.CylinderGeometry(r1, r0, x1 - x0, 24, 1, true, Math.PI * .5, Math.PI).rotateZ(-Math.PI / 2); // r1 toward +x, the shell on the far side (-z)
  return kit.mesh(geometry, lambert(THREE, tint, { side }), (x0 + x1) / 2, 0, 0, 1, 1, 1, parent);
}

export function createCapsule(THREE, parent, kit) {
  const object = addGroup(THREE, parent, 'Capsule'), { ball, box, pipe } = shapesOf(THREE, kit)(object), y = 1.15, WHITE = 0xf2f4f8, DARK = 0x2a2e38, GOLD = 0xd8a030, TIN = 0x8a96a2;
  const lift = group => { group.position.y = y; return group; };
  const hull = lift(addGroup(THREE, object, 'Capsule hull'));
  shell(THREE, kit, hull, WHITE, CRAFT.back, CRAFT.wide, .9, 1.85); shell(THREE, kit, hull, DARK, .9, 1.86, CRAFT.nose - .5, CRAFT.narrow); shell(THREE, kit, hull, WHITE, CRAFT.nose - .5, CRAFT.narrow, CRAFT.nose, 1.05);
  for (const [x, r] of [[-1.6, 2.16], [.9, 1.86], [1.9, 1.3]]) shell(THREE, kit, hull, TIN, x - .05, r + .02, x + .05, r + .01);
  pipe(GOLD, CRAFT.back - .12, y, 0, CRAFT.wide, CRAFT.wide - .12, .24, 28).rotation.z = Math.PI / 2; pipe(DARK, CRAFT.back - .26, y, 0, 1.9, 1.7, .08, 28).rotation.z = Math.PI / 2;
  pipe(TIN, CRAFT.nose + .18, y, 0, .55, .7, .36, 20).rotation.z = -Math.PI / 2; // the docking nose
  // The floor, two seats, and the little windows at the back.
  box(0x5a6470, -.2, CRAFT.floor + y - .85 + .25, -.45, 4.2, .12, 1.9);
  for (const x of [0, 1.35]) { box(0xc8453a, x, .55, -.32, .75, .14, .7); box(0xc8453a, x, 1.15, -.72, .75, 1.2, .14); box(TIN, x, .28, -.3, .18, .55, .18); }
  for (const x of [-1.6, -.3, 1.15]) { pipe(TIN, x, 2.15, -1.55, .33, .33, .1, 18).rotation.x = Math.PI / 2; pipe(0x14244a, x, 2.15, -1.5, .26, .26, .1, 18).rotation.x = Math.PI / 2; }
  // Panel full of dials; a row of lights low in front.
  box(DARK, -1.55, 1.2, -.7, .7, 1.1, .5); const lights = [];
  for (let i = 0; i < 12; i++) { const x = -1.8 + (i % 4) * .17, yy = 1.55 - Math.floor(i / 4) * .24; box(0x0a0e1a, x, yy, -.44, .13, .13, .02); lights.push(addGroup(THREE, object, 'Panel light', x, yy, -.42)); shapesOf(THREE, kit)(lights[i]).ball([0x5fd06a, 0xffd23a, 0xd8452e, 0x6ac4ff][i % 4], 0, 0, 0, .042); }
  box(TIN, .6, .05, .72, 2.4, .16, .5); for (let i = 0; i < 9; i++) ball([0x5fd06a, 0xffd23a, 0xd8452e][i % 3], -.5 + i * .27, .17, .72, .06);
  // Little thrusters outside, whose puffs show which one is firing.
  const jets = [[-1.6, 1.7], [-1.6, -.9], [1.7, 1.5], [1.7, -.7]].map(([x, dy], i) => {
    pipe(DARK, x, y + dy, -.6, .14, .2, .22, 10).rotation.z = dy > 0 ? 0 : Math.PI;
    const puff = addGroup(THREE, object, 'Thruster puff', x, y + dy + (dy > 0 ? .4 : -.4), -.6);
    for (let k = 0; k < 3; k++) { const one = kit.mesh(new THREE.ConeGeometry(.16 + k * .07, .5 + k * .2, 9, 1, true), new THREE.MeshBasicMaterial({ color: [0xffffff, 0xbfe8ff, 0x8ac4ff][k], transparent: true, opacity: .55, depthWrite: false, side: THREE.DoubleSide }), 0, (dy > 0 ? 1 : -1) * k * .24, 0, 1, 1, 1, puff); one.rotation.z = dy > 0 ? Math.PI : 0; one.name = 'Puff'; }
    puff.visible = false; return puff;
  });
  let time = 0;
  return {
    object, hit: createHitBox(THREE, object, { y, radius: 1.3, name: 'Capsule hit area' }), lights, jets,
    /** 0..1 how strongly the thrusters puff. */
    fire: 0,
    update(dt) {
      time += dt;
      lights.forEach((light, i) => light.scale.setScalar(1 + .55 * Math.max(0, Math.sin(time * (2 + i % 3) + i * 1.7))));
      jets.forEach((puff, i) => { puff.visible = this.fire > .05 && Math.sin(time * 14 + i * 2.1) > -.5; puff.scale.setScalar(.4 + this.fire * (.8 + .3 * Math.sin(time * 23 + i))); });
    },
    reset() { time = 0; this.fire = 0; this.update(0); },
  };
}

/** The unmanned rocket stage: a long silver tank with a docking collar and a tall antenna. */
export function createAgena(THREE, parent, kit) {
  const object = addGroup(THREE, parent, 'Agena'), body = addGroup(THREE, object, 'Agena body', 0, 1.15, 0), { ball, box, pipe, cone } = shapesOf(THREE, kit)(body), TIN = 0xd4dce4, DARK = 0x3a4048;
  const along = (tint, x, top, bottom, length, sides = 18) => { pipe(tint, x, 0, 0, top, bottom, length, sides).rotation.z = -Math.PI / 2; };
  kit.mesh(new THREE.TorusGeometry(.78, .16, 8, 22).rotateY(Math.PI / 2), lambert(THREE, 0x8a96a2), .2, 0, 0, 1, 1, 1, body);
  along(DARK, .55, .72, .72, .6); along(TIN, 2.3, .82, .82, 2.9); for (const x of [1.2, 2.3, 3.4]) along(DARK, x, .84, .84, .1); along(0xd8a030, 4, .66, .82, .55); along(DARK, 4.55, .34, .6, .55);
  for (const s of [-1, 1]) box(0x6a7480, 1.9, s * .98, 0, 1.6, .06, .9);
  pipe(DARK, 2.6, 1.35, 0, .03, .03, 1, 6); ball(0xd8452e, 2.6, 1.9, 0, .09); cone(0xf4f4f8, 3.3, 1.15, 0, .32, .25, 14);
  const lamp = addGroup(THREE, body, 'Agena lamp', .45, .82, .1); const green = shapesOf(THREE, kit)(lamp).ball(0x5fd06a, 0, 0, 0, .13); green.name = 'Dock light';
  return { object, lamp, hit: createHitBox(THREE, object, { y: 1.15, radius: 1.2, name: 'Agena hit area' }) };
}

/** The Earth far below, with seas, lands and clouds, turning slowly under everything. */
export function createEarth(THREE, scene, kit, { radius = 60, at = [0, -68, -24] } = {}) {
  const root = addGroup(THREE, scene, 'Earth', ...at), world = addGroup(THREE, root, 'Earth ball');
  kit.mesh(new THREE.IcosahedronGeometry(radius, 5), lambert(THREE, 0x2f78d0), 0, 0, 0, 1, 1, 1, world);
  const lands = createInstances(THREE, world, 'Lands', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff), 190), clouds = createInstances(THREE, world, 'Clouds below', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff, { transparent: true, opacity: .85 }), 150);
  const dot = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), e = new THREE.Euler();
  const put = (set, i, x, y, z, a, b, lift) => { dot.set(x, y, z).normalize(); q.setFromUnitVectors(up, dot); e.setFromQuaternion(q, 'YXZ'); set.put(i, [dot.x * (radius + lift), dot.y * (radius + lift), dot.z * (radius + lift)], [a, b, a], [e.x, e.y, e.z]); };
  // Continents are clumps of patches: green, sand and snow.
  for (let c = 0; c < 19; c++) {
    const seed = [chance(c) * 2 - 1, c < 11 ? .55 + .45 * chance(c + 20) : chance(c + 20) * 2 - 1, chance(c + 40) * 2 - 1];
    for (let k = 0; k < 10; k++) { const i = c * 10 + k; put(lands, i, seed[0] + .2 * (chance(i + 3) - .5), seed[1] + .2 * (chance(i + 5) - .5), seed[2] + .2 * (chance(i + 7) - .5), 3 + 3.6 * chance(i), .5, -.1); lands.color(i, [0x5fb85a, 0x74ac50, 0xd8c070, 0x4f9a5a, 0xc8a860][(c + k) % 5]); }
  }
  for (let i = 0; i < 150; i++) { const band = Math.floor(i / 5); put(clouds, i, chance(band) * 2 - 1 + .15 * (chance(i) - .5), .2 + .8 * chance(band + 9) + .06 * (chance(i + 1) - .5), chance(band + 4) * 2 - 1 + .15 * (chance(i + 2) - .5), 1.4 + 2 * chance(i + 8), .5, 1.1); clouds.color(i, 0xffffff); }
  const air = new THREE.Mesh(new THREE.IcosahedronGeometry(radius + 3, 5), new THREE.MeshBasicMaterial({ color: 0x8ad0ff, transparent: true, opacity: .2, side: THREE.BackSide, depthWrite: false })); air.name = 'Earth air'; root.add(air);
  return { root, hit: createHitBox(THREE, root, { y: radius - 6, radius: 8, name: 'Earth hit area' }), update(dt) { world.rotation.z = (world.rotation.z + dt * .012) % TAU; }, reset() { world.rotation.z = 0; } };
}

export function createSpaceSky(THREE, scene) {
  const stars = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), 420), dummy = new THREE.Object3D(), tint = new THREE.Color(); stars.name = 'Stars'; stars.frustumCulled = false; scene.add(stars);
  for (let i = 0; i < 420; i++) { const a = chance(i) * TAU, h = chance(i + 31) * 2 - 1, r = Math.sqrt(1 - h * h) * 118; dummy.position.set(Math.sin(a) * r, h * 118, Math.cos(a) * r); dummy.scale.setScalar(.12 + .4 * chance(i + 7) ** 3); dummy.updateMatrix(); stars.setMatrixAt(i, dummy.matrix); stars.setColorAt(i, tint.set([0xffffff, 0xfff0c0, 0xc0dcff, 0xffd8d0][i % 4])); }
}
