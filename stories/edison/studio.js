import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone } from '../../core/terrain.js';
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
  scene.add(createPatternGround(THREE, { size: 46, segments: 92, jitter: .25, name: 'Yard', tint: (x, z, h) => pickTone([0x7ab04e, 0x8abc5a, 0x6ea044, 0x94c264], hash2(Math.floor(x), Math.floor(z + 30)) * .4 + h * .6) }));
  const wood = matte(0xb58a58), iron = matte(0x6a6a74), white = matte(0xf8f4ea), black = matte(0x2c2a32), trim = matte(0x45424e), sun = new THREE.MeshBasicMaterial({ color: 0xffe060 });
  // The stage in front, the turning track, clouds, the sun and a few flowers.
  mesh(box, wood, 0, .03, 3.9, 5.6, .06, 2.4); for (let i = 0; i < 7; i++) mesh(box, matte(0x8a6a44), -2.4 + i * .8, .065, 3.9, .03, .01, 2.4);
  mesh(new THREE.TorusGeometry(3.3, .09, 6, 48).rotateX(Math.PI / 2), iron, STUDIO.x, .1, STUDIO.z);
  mesh(new THREE.CircleGeometry(1.2, 24), new THREE.MeshBasicMaterial({ color: 0xffe060, fog: false }), 11, 13, -22);
  for (const [x, y, z, s] of [[-9, 8, -16, 1.4], [2, 9.5, -18, 1.1], [-16, 11, -10, 1.3], [15, 7, -12, 1]]) for (const [dx, dy, r] of [[0, 0, 1], [1, -.15, .75], [-1, -.2, .7], [.35, .4, .65]]) mesh(round, white, x + dx * s, y + dy * s, z, r * s, r * s * .7, r * s * .6);
  for (let i = 0; i < 46; i++) { const side = i % 2 ? 1 : -1, x = side * (4.6 + 5 * hash2(i, 1)), z = -5 + 10 * hash2(i, 2); mesh(new THREE.CylinderGeometry(.012, .012, .24, 5), matte(0x4a7a34), x, .12, z); mesh(round, matte([0xf06a6a, 0xf8d048, 0xf4f0ff, 0xf09ac0][i % 4]), x, .27, z, .08, .05, .08); }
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
