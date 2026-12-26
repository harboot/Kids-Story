import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone } from '../../core/terrain.js';
import { createWestOrange } from './country.js';
import { TAU, createInstances, createReaction, lambert } from './props.js';

// The "Black Maria", the little black film studio at West Orange (1894): a roof that opens,
// a turning track, the big film camera and the peep box that shows the moving picture.
export const STUDIO = Object.freeze({ x: 0, z: -4.6 });

const target = (THREE, object, name, y, radius) => {
  const hit = new THREE.Mesh(new THREE.SphereGeometry(radius, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  hit.name = `${name} hit area`; hit.position.y = y; object.add(hit); return hit;
};

/** The sunny yard and the studio. `open` 0..1 lifts the roof; `turn` is the studio's angle. */
export function createStudio(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Black Maria', STUDIO.x, 0, STUDIO.z);
  const radius = 80, geometry = new THREE.SphereGeometry(radius, 20, 14), at = geometry.attributes.position, colors = [], low = new THREE.Color(0xdff0fa), high = new THREE.Color(0x5aa8e0), c = new THREE.Color();
  for (let i = 0; i < at.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, at.getY(i) / radius / .5))); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Sunny sky'; dome.renderOrder = -2; scene.add(dome);
  scene.add(createPatternGround(THREE, { size: 70, segments: 120, jitter: .25, name: 'Yard', tint: (x, z, h) => pickTone([0x7ab04e, 0x8abc5a, 0x6ea044, 0x94c264], hash2(Math.floor(x), Math.floor(z + 30)) * .4 + h * .6) }));
  const wood = matte(0xb58a58), iron = matte(0x6a6a74), white = matte(0xf8f4ea), black = matte(0x2c2a32), trim = matte(0x45424e), sun = new THREE.MeshBasicMaterial({ color: 0xffe060 });
  // The stage in front, the turning track, clouds, the sun and a few flowers.
  mesh(box, wood, 0, .03, 3.9, 5.6, .06, 2.4); for (let i = 0; i < 7; i++) mesh(box, matte(0x8a6a44), -2.4 + i * .8, .065, 3.9, .03, .01, 2.4);
  mesh(new THREE.TorusGeometry(3.3, .09, 6, 48).rotateX(Math.PI / 2), iron, STUDIO.x, .1, STUDIO.z);
  mesh(new THREE.CircleGeometry(1.2, 24), new THREE.MeshBasicMaterial({ color: 0xffe060, fog: false }), 11, 13, -22);
  for (const [x, y, z, s] of [[-9, 8, -16, 1.4], [2, 9.5, -18, 1.1], [-16, 11, -10, 1.3], [15, 7, -12, 1]]) for (const [dx, dy, r] of [[0, 0, 1], [1, -.15, .75], [-1, -.2, .7], [.35, .4, .65]]) mesh(round, white, x + dx * s, y + dy * s, z, r * s, r * s * .7, r * s * .6);
  for (let i = 0; i < 46; i++) { const side = i % 2 ? 1 : -1, x = side * (4.6 + 5 * hash2(i, 1)), z = -5 + 10 * hash2(i, 2); mesh(new THREE.CylinderGeometry(.012, .012, .24, 5), matte(0x4a7a34), x, .12, z); mesh(round, matte([0xf06a6a, 0xf8d048, 0xf4f0ff, 0xf09ac0][i % 4]), x, .27, z, .08, .05, .08); }
  countryside(THREE, scene, kit); createWestOrange(THREE, scene, kit);
  const house = addGroup(THREE, object, 'Studio house');
  mesh(box, black, 0, 2, -1.1, 4.6, 4, .2, house); for (const s of [-1, 1]) mesh(box, black, s * 2.2, 1.7, 0, .2, 3.4, 2.2, house);
  for (const s of [-1, 1]) { mesh(box, black, s * 3.1, 1.3, -.4, 1.6, 2.6, 1.4, house); mesh(box, trim, s * 3.1, 2.7, -.4, 1.8, .2, 1.6, house); mesh(box, white, s * 3.1, 1.5, .32, .7, .8, .04, house); mesh(box, trim, s * 3.1, 1.5, .35, .05, .8, .02, house); }
  for (let i = 0; i < 6; i++) mesh(box, trim, -1.9 + i * .76, 2, -.98, .05, 3.9, .04, house);
  for (const s of [-1, 1]) mesh(box, trim, s * 2.2, 1.7, 1.12, .28, 3.4, .06, house);
  // The roof flap, hinged along the back wall.
  const lid = addGroup(THREE, house, 'Studio roof', 0, 4.05, -1.1); mesh(box, trim, 0, 0, 1.15, 4.9, .16, 2.4, lid); mesh(box, black, 0, -.09, 1.15, 4.6, .04, 2.2, lid); for (const s of [-1, 0, 1]) mesh(box, iron, s * 1.9, .1, 1.15, .1, .08, 2.4, lid);
  const flags = createInstances(THREE, house, 'Pennants', new THREE.ConeGeometry(1, 1, 3), sun, 9);
  const react = createReaction(() => sound('crank'));
  const hit = target(THREE, object, 'Black Maria', 3.2, 1.6); hit.position.z = .2;
  let time = 0, phase = 0;
  const studio = {
    id: 'studio', object, hit, onTap: react.onTap, open: 0, turn: 0,
    update(dt) {
      const amount = react.step(dt); time += dt; phase += dt * 3;
      house.rotation.y = studio.turn + .22 * amount * Math.sin(phase);
      lid.rotation.x = -.95 * studio.open + .3 * amount;
      for (let i = 0; i < 9; i++) flags.put(i, [-2 + i * .5, 3.72 - .05 * Math.sin(Math.PI * i / 8), 1.13], [.11, .24, .03], [Math.PI, 0, .12 * Math.sin(time * 3 + i)]);
    },
    reset() { react.reset(); time = phase = 0; studio.open = studio.turn = 0; studio.update(0); },
  };
  studio.update(0);
  return studio;
}

/** Trees round the yard, a picket fence, the town of West Orange beyond and green hills. */
function countryside(THREE, scene, kit) {
  const { mesh, box, round, matte } = kit, white = matte(0xf8f4ea), trunk = matte(0x7a5236), pane = matte(0x5a6a88), iron = matte(0x6a6a74);
  const leaves = [0x3f8a3c, 0x5aa246, 0x2f7a42, 0x86b848].map(tint => matte(tint)), bush = new THREE.IcosahedronGeometry(1, 1), cone = new THREE.ConeGeometry(1, 1, 8), roof = new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4);
  const tree = (x, z, size, i) => {
    mesh(box, trunk, x, .7 * size, z, .26 * size, 1.4 * size, .26 * size);
    if (i % 3) for (const [dx, dy, r] of [[0, 2.1, 1], [-.6, 1.6, .7], [.6, 1.7, .72]]) mesh(bush, leaves[(i + (dx ? 1 : 0)) % 4], x + dx * size, dy * size, z, r * size, r * size * .9, r * size);
    else for (const [y, r] of [[1.6, 1], [2.4, .75], [3.1, .5]]) mesh(cone, leaves[2], x, y * size, z, r * size, 1.2 * size, r * size);
  };
  // Trees down both sides of the yard and in a row behind the studio.
  for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1; tree(s * (8.4 + 4.5 * hash2(i, 11)), -8 + 16 * hash2(i, 12), .8 + .6 * hash2(i, 13), i); }
  for (let i = 0; i < 16; i++) tree(-19 + i * 2.5 + hash2(i, 14), -9.6 - 1.8 * hash2(i, 15), .9 + .5 * hash2(i, 16), i);
  // A white picket fence behind the studio.
  for (let i = 0; i < 34; i++) { const x = -9.9 + i * .6; if (Math.abs(x) > 3.6) mesh(box, white, x, .45, -7.6, .14, .9, .08); }
  for (const s of [-1, 1]) mesh(box, white, s * 6.8, .6, -7.66, 6.4, .1, .05);
  // The town in the distance: houses, a church and the chimneys of a works.
  const walls = [0xc86a52, 0xe8d8a8, 0x8aa0b8, 0xb89070, 0xd0d8c0].map(tint => matte(tint)), tops = [0x8a4438, 0x5a4a58, 0x6a5a48].map(tint => matte(tint));
  for (let i = 0; i < 22; i++) {
    const x = -32 + i * 3 + hash2(i, 21), z = -15 - 5 * hash2(i, 22), tall = 2.6 + 3.8 * hash2(i, 23), wide = 2 + hash2(i, 24);
    mesh(box, walls[i % 5], x, tall / 2, z, wide, tall, 1.8); mesh(roof, tops[i % 3], x, tall + .7, z, wide * .78, 1.4, 1.5);
    for (let y = 1.1; y < tall - .4; y += 1.3) for (const dx of [-.5, .5]) mesh(box, pane, x + dx, y, z + .93, .42, .6, .04);
  }
  mesh(box, white, -9, 4, -16, 2.2, 8, 2); mesh(roof, tops[1], -9, 9.6, -16, 1.8, 3.2, 1.8); mesh(box, matte(0xf2c14e), -9, 11.6, -16, .1, .8, .1); mesh(box, matte(0xf2c14e), -9, 11.7, -16, .45, .1, .1);
  for (const x of [8, 10.2, 12.4]) { mesh(new THREE.CylinderGeometry(.34, .46, 8, 10), matte(0x9a5448), x, 4, -18); for (let i = 0; i < 3; i++) mesh(round, white, x + .4 + i * .7, 8.6 + i * .7, -18, .5 + i * .2, .4 + i * .14, .4); }
  // Green hills behind it all.
  for (const [x, z, wide, tall] of [[-26, -30, 17, 7], [-6, -34, 20, 9], [17, -31, 18, 8], [34, -26, 13, 6], [-36, -18, 11, 5]]) mesh(round, matte(z < -32 ? 0x6a9a78 : 0x5a9460), x, 0, z, wide, tall, 7);
  // A water tower by the fence.
  for (const [dx, dz] of [[-.6, -.6], [.6, -.6], [-.6, .6], [.6, .6]]) mesh(box, iron, 7 + dx, 2, -8.6 + dz, .12, 4, .12);
  mesh(new THREE.CylinderGeometry(1, 1, 1.5, 16), matte(0xa87a52), 7, 4.7, -8.6); mesh(cone, tops[0], 7, 5.95, -8.6, 1.2, 1, 1.2);
}

/** The big film camera on its stand: `roll` 0..1 spins the reels. */
export function createFilmCamera(THREE, scene, kit, { x, z, yaw, sound = () => {} }) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Film camera', x, 0, z, yaw);
  const wood = matte(0x7a4a2a), dark = matte(0x4a2e1e), iron = matte(0x3c3a44), brass = lambert(THREE, 0xe6b440, { emissive: 0x2a1a00 });
  for (const [lx, lz] of [[-.35, .3], [.35, .3], [0, -.38]]) { const leg = mesh(box, dark, lx * .7, .52, lz * .7, .08, 1.1, .08, object); leg.rotation.set(-lz * .5, 0, lx * .5); }
  mesh(box, wood, 0, 1.36, 0, .7, .62, .9, object); mesh(new THREE.CylinderGeometry(.14, .18, .3, 12).rotateX(Math.PI / 2), brass, 0, 1.36, .6, 1, 1, 1, object); mesh(round, iron, 0, 1.36, .75, .1, .1, .04, object);
  const reels = [-.24, .24].map(rz => { const reel = addGroup(THREE, object, 'Film reel', 0, 1.92, rz); mesh(new THREE.CylinderGeometry(.23, .23, .14, 18).rotateZ(Math.PI / 2), iron, 0, 0, 0, 1, 1, 1, reel); for (let i = 0; i < 3; i++) mesh(box, brass, 0, 0, 0, .16, .4, .04, reel).rotation.x = i * Math.PI / 3; return reel; });
  const react = createReaction(() => sound('reel'));
  const hit = target(THREE, object, 'Film camera', 1.5, .7);
  let spin = 0;
  const film = {
    id: 'kinetograph', object, hit, onTap: react.onTap, roll: 0,
    update(dt) { spin += dt * 7 * Math.max(react.step(dt), film.roll); reels.forEach(reel => { reel.rotation.x = spin; }); },
    reset() { react.reset(); spin = 0; film.roll = 0; film.update(0); },
  };
  film.update(0);
  return film;
}

/** The peep box, with the picture it shows floating above: a little Fred who goes "achoo". */
export function createPeepBox(THREE, scene, kit, { x, z, yaw, sound = () => {} }) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Peep box', x, 0, z, yaw);
  const wood = matte(0x8a5a36), dark = matte(0x5e3a24), brass = lambert(THREE, 0xe6b440, { emissive: 0x2a1a00 }), paper = new THREE.MeshBasicMaterial({ color: 0xfaf2dc }), ink = new THREE.MeshBasicMaterial({ color: 0x3a3038 });
  mesh(box, wood, 0, .7, 0, .7, 1.4, .6, object); mesh(box, dark, 0, 1.44, 0, .78, .1, .68, object); mesh(new THREE.CylinderGeometry(.1, .13, .16, 10), brass, 0, 1.55, 0, 1, 1, 1, object); mesh(box, dark, 0, .75, .31, .5, .9, .03, object);
  const picture = addGroup(THREE, object, 'Moving picture', 0, 2.35, 0);
  mesh(box, ink, 0, 0, -.03, 1.12, 1.12, .04, picture); mesh(box, paper, 0, 0, 0, 1, 1, .04, picture);
  const man = (name, tilt, puff) => { const frame = addGroup(THREE, picture, name, 0, 0, .04); mesh(box, ink, 0, -.24, 0, .24, .36, .02, frame); const head = addGroup(THREE, frame, `${name} head`, 0, -.04, 0); head.rotation.z = tilt; mesh(round, ink, 0, .18, 0, .15, .15, .02, head); mesh(box, paper, -.03, .13, .025, .12, .025, .01, head); if (puff) for (const [px, py] of [[-.3, .14], [-.38, .04], [-.34, .25]]) mesh(round, ink, px, py, 0, .035, .035, .01, frame); return frame; };
  const frames = [man('Frame still', 0, false), man('Frame back', -.35, false), man('Frame achoo', .55, true)];
  const react = createReaction(() => sound('reel'));
  const hit = target(THREE, object, 'Peep box', 1.2, .75);
  let time = 0;
  const peep = {
    id: 'peepbox', object, hit, onTap: react.onTap, show: 0,
    update(dt) {
      const busy = Math.max(react.step(dt), peep.show); time += dt;
      const frame = Math.floor(time * 4) % 3;
      frames.forEach((one, i) => { one.visible = i === frame; });
      picture.visible = busy > .01; picture.scale.setScalar(.2 + .8 * busy); picture.position.y = 1.6 + .75 * busy;
    },
    reset() { react.reset(); time = 0; peep.show = 0; peep.update(0); },
  };
  peep.update(0);
  return peep;
}
