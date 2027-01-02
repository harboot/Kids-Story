// The garden around the bed (still scenery) and the friends in it: bunny, butterflies,
// watering cans and the rain cloud.
import { addSkyDome } from '../../core/sky-dome.js';
import { createGreenery } from '../../core/greenery.js';
import { createPatternGround, waves } from '../../core/terrain.js';
import { spot } from './films.js';
import { SOIL } from './flowers.js';

const TAU = Math.PI * 2;
const inBed = (x, z, more = 0) => Math.abs(x) < 5.4 + more && Math.abs(z) < 5.1 + more;
const onPath = (x, z) => z > 4 && Math.abs(x - 1.2 * Math.sin(z * .22)) < 1.3;
const HOUSE = { x: 9.5, z: -19 };

export function buildGarden(THREE, make, scene, parent) {
  const { box, tube, ball, ring, lathe, add } = make;
  addSkyDome(THREE, scene, { top: 0x3fa9ee, horizon: 0xc4eafc, below: 0xa9cf7a, radius: 110 });
  const ground = createPatternGround(THREE, { size: 170, segments: 58, tint: (x, z, h) => onPath(x, z) ? (h < .5 ? 0xe6cf9c : 0xdcc28c) : waves(x, z) > .55 ? (h < .5 ? 0x9ccb5f : 0x94c458) : (h < .5 ? 0x8abd54 : 0x83b64f) });
  ground.receiveShadow = true; scene.add(ground);
  // Nothing tall may stand between the camera (in front of the bed) and the flowers.
  const free = (x, z) => !(z > -4 && Math.abs(x) < 15 + Math.max(0, z) * .5) && Math.hypot(x - HOUSE.x, z - HOUSE.z) > 8;
  createGreenery(THREE, scene, { season: 'day', from: 17, count: 170, reach: 20, tufts: 1300, trees: free,
    open: (x, z) => !inBed(x, z, .3) && !onPath(x, z) && !(Math.abs(x + 7.3) < 1.3 && Math.abs(z - .4) < 1.2) && !(Math.abs(x + 2.7) < 1.2 && Math.abs(z + 7.2) < 1) });

  // The raised bed: boards, corner posts, soil and a mound under each flower.
  const wood = [0xc98d55, 0xbb7f49];
  box(10.4, .4, 9.9, 0, .2, 0, 0x7b5238, parent);
  for (const s of [-1, 1]) {
    for (let k = 0; k < 2; k++) { box(10.9, .27, .26, 0, .15 + k * .29, s * 5, wood[k], parent); box(.26, .27, 9.9, s * 5.32, .15 + k * .29, 0, wood[1 - k], parent); }
    for (const t of [-1, 1]) { box(.46, .84, .46, s * 5.3, .42, t * 5, 0xa96f3e, parent); ball(.2, .16, .2, s * 5.3, .9, t * 5, 0xe0a668, parent); }
  }
  for (let i = 0; i < 9; i++) {
    const { x, z } = spot(i);
    ball(.95, .2, .85, x, SOIL - .12, z, 0x6a4430, parent);
    for (let k = 0; k < 5; k++) { const a = k * 1.9 + i; ball(.09, .06, .08, x + 1.15 * Math.cos(a), .42, z + 1.05 * Math.sin(a), k % 2 ? 0x94694a : 0x5f3c2a, parent); }
  }

  // Picket fence behind, open where the house stands.
  for (let x = -19; x <= 19; x += .95) { box(.5, 1.7, .14, x, .95, -11, 0xfffaf0, parent); add(new THREE.ConeGeometry(.35, .4, 4), 0xfffaf0, x, 1.98, -11, parent).scale.z = .25; }
  for (const y of [.6, 1.3]) box(38.6, .2, .12, 0, y, -11.12, 0xf0e6d4, parent);

  // A cottage with a chimney, a round door and flower boxes.
  const house = new THREE.Group(); house.position.set(HOUSE.x, 0, HOUSE.z); house.rotation.y = -.3; parent.add(house);
  box(8, 4.6, 6, 0, 2.3, 0, 0xfff0d2, house); box(8.3, .5, 6.3, 0, .25, 0, 0xc9a78a, house);
  const roof = new THREE.Shape(); roof.moveTo(-5, 0); roof.lineTo(0, 3.7); roof.lineTo(5, 0); roof.closePath();
  add(new THREE.ExtrudeGeometry(roof, { depth: 7, bevelEnabled: false }), 0xe5674f, 0, 4.5, -3.5, house);
  box(1, 2.4, 1, 2.5, 7.3, -1, 0xd49a7c, house); box(1.25, .3, 1.25, 2.5, 8.5, -1, 0xb97c60, house);
  box(1.7, 2.5, .2, 0, 1.5, 3.05, 0x5f9ea8, house);
  const arch = add(new THREE.CylinderGeometry(.85, .85, .2, 20), 0x5f9ea8, 0, 2.75, 3.05, house); arch.rotation.x = Math.PI / 2;
  ball(.1, .1, .1, .5, 1.6, 3.2, 0xffd24a, house);
  for (const s of [-1, 1]) {
    box(1.8, 1.7, .16, s * 2.6, 2.7, 3.03, 0xffffff, house); box(1.5, 1.4, .1, s * 2.6, 2.7, 3.1, 0x9bdcf2, house);
    box(.12, 1.4, .1, s * 2.6, 2.7, 3.15, 0xffffff, house); box(2, .4, .5, s * 2.6, 1.65, 3.25, 0xc98d55, house);
    for (let k = 0; k < 5; k++) ball(.2, .2, .2, s * 2.6 - .75 + k * .37, 1.98, 3.3, [0xff8fb0, 0xffd24a, 0xffffff][k % 3], house);
  }
  const loft = add(new THREE.CylinderGeometry(.7, .7, .12, 20), 0x9bdcf2, 0, 5.9, 3.55, house); loft.rotation.x = Math.PI / 2;
  const sill = ring(.72, .1, 0, 5.9, 3.6, 0xffffff, house); sill.scale.z = .8;

  // Beside the bed: a wheelbarrow of seedlings, pots, a crate of carrots and a bird house.
  const barrow = new THREE.Group(); barrow.position.set(8.3, 0, -.6); barrow.rotation.y = -.5; parent.add(barrow);
  const tray = add(new THREE.CylinderGeometry(1.35, .9, .8, 4), 0x4aa3a0, 0, 1.05, 0, barrow); tray.rotation.y = Math.PI / 4; tray.scale.z = .8;
  const earth = add(new THREE.CylinderGeometry(1.18, 1.18, .1, 4), 0x6a4430, 0, 1.44, 0, barrow); earth.rotation.y = Math.PI / 4; earth.scale.z = .8;
  const wheel = ring(.38, .13, -1.25, .5, 0, 0x4a4f58, barrow); wheel.scale.z = 1; ball(.14, .14, .16, -1.25, .5, 0, 0xffd24a, barrow);
  for (const s of [-1, 1]) { const grip = tube(.07, 2, 1.25, 1.15, s * .5, 0xc98d55, barrow); grip.rotation.z = Math.PI / 2 - .2; tube(.07, .8, .7, .4, s * .5, 0x8a6a4a, barrow); }
  for (let k = 0; k < 6; k++) { const x = -.55 + (k % 3) * .55, z = k < 3 ? -.3 : .32; tube(.045, .5, x, 1.7, z, 0x4fa552, barrow); ball(.2, .2, .2, x, 2.02, z, [0xff8fb0, 0xffd24a, 0xffffff, 0xb58cf0, 0xff7a59, 0xffd24a][k], barrow); }
  for (const [x, z, s] of [[7.1, 3.1, 1], [8.2, 3.6, .8], [8, 2.5, .65]]) {
    lathe([[0, 0], [.42 * s, 0], [.6 * s, .85 * s], [.68 * s, .85 * s], [.68 * s, 1.05 * s], [.52 * s, 1.05 * s], [0, .95 * s]], x, 0, z, 0xe08a5a, parent);
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, leaf = ball(.13 * s, .42 * s, .07 * s, x + .25 * s * Math.cos(a), 1.3 * s, z + .25 * s * Math.sin(a), k % 2 ? 0x5bb061 : 0x79c46d, parent); leaf.rotation.set(.5 * Math.sin(a), 0, -.5 * Math.cos(a)); }
  }
  box(2, .8, 1.3, -7.7, .4, -4.3, 0xc98d55, parent); box(1.8, .1, 1.1, -7.7, .82, -4.3, 0x7b5238, parent);
  for (let k = 0; k < 6; k++) { const x = -8.3 + (k % 3) * .6, z = k < 3 ? -4.6 : -4; add(new THREE.ConeGeometry(.17, .5, 8), 0xff8b3d, x, 1, z, parent).rotation.x = Math.PI; for (const s of [-1, 0, 1]) ball(.045, .24, .045, x + s * .08, 1.42, z, 0x5bb061, parent).rotation.z = -s * .35; }
  tube(.12, 4.4, 7.6, 2.2, -7.6, 0xa96f3e, parent); box(1.3, 1.2, 1.1, 7.6, 4.9, -7.6, 0x78b9e6, parent);
  for (const s of [-1, 1]) { const slab = box(1.15, .14, 1.5, 7.6 + s * .42, 5.75, -7.6, 0xe5674f, parent); slab.rotation.z = -s * .72; }
  ball(.24, .24, .08, 7.6, 4.95, -7.04, 0x3c5470, parent); tube(.05, .35, 7.6, 4.55, -6.95, 0xffd24a, parent).rotation.x = Math.PI / 2;
  // Stepping stones on the path.
  for (let z = 6.6; z < 24; z += 1.9) { const stone = tube(.62, .1, 1.2 * Math.sin(z * .22) + .25 * Math.sin(z * 3), .03, z, 0xf2e6cc, parent); stone.scale.z = .5; }
  // White clouds far away.
  const clouds = new THREE.Group(); clouds.name = 'Clouds'; scene.add(clouds);
  const white = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
  for (const [x, y, z, s] of [[-34, 25, -62, 1.3], [4, 31, -68, 1], [36, 23, -58, 1.5], [-60, 28, -28, 1.2], [62, 30, -20, 1.1]])
    for (const [dx, dy, r] of [[-3.4, 0, 2], [-1, .9, 2.7], [1.9, .5, 2.4], [4.2, -.2, 1.6]]) { const puff = add(make.sphere, white, x + dx * s, y + dy * s, z, clouds, false); puff.scale.set(r * s * 1.2, r * s * .75, r * s * .8); puff.receiveShadow = false; }
}

/** A white bunny in blue dungarees and a straw hat. */
export function createBunny(THREE, make, scene) {
  const { ball, tube, box, lathe } = make, fur = 0xfff6ea, pink = 0xffb3b8, blue = 0x4f8fd0, ink = 0x3a2c34;
  const root = new THREE.Group(); root.name = 'Bunny'; scene.add(root);
  const part = (name, x, y, z, parent = root) => { const g = new THREE.Group(); g.name = name; g.position.set(x, y, z); parent.add(g); return g; };
  ball(.62, .78, .55, 0, 1.02, 0, fur, root); ball(.65, .55, .58, 0, .78, 0, blue, root); box(.62, .52, .12, 0, 1.22, .48, blue, root).rotation.x = -.16;
  ball(.07, .07, .05, -.22, 1.38, .54, 0xffd24a, root); ball(.07, .07, .05, .22, 1.38, .54, 0xffd24a, root);
  ball(.24, .24, .24, 0, .75, -.58, 0xffffff, root);
  for (const s of [-1, 1]) ball(.27, .17, .44, s * .32, .16, .2, fur, root);
  const head = part('Bunny head', 0, 1.72, .05);
  ball(.62, .56, .54, 0, .38, 0, fur, head); ball(.25, .17, .14, 0, .24, .48, 0xffffff, head); ball(.08, .06, .06, 0, .34, .61, 0xff8f98, head);
  for (const s of [-1, 1]) { ball(.075, .105, .05, s * .24, .47, .48, ink, head); ball(.026, .035, .025, s * .24 + .022, .51, .525, 0xffffff, head); ball(.11, .07, .04, s * .38, .27, .41, pink, head); }
  lathe([[0, .14], [.56, .1], [.95, 0], [.97, .05], [.58, .16], [.5, .52], [.3, .6], [0, .6]], 0, .74, -.03, 0xf4cf78, head);
  tube(.575, .13, 0, .92, -.03, 0xe5674f, head);
  const ears = [-1, 1].map(s => { const ear = part('Ear', s * .3, .95, -.06, head); ball(.16, .6, .1, 0, .5, 0, fur, ear); ball(.09, .42, .05, 0, .5, .075, pink, ear); return ear; });
  const arms = [-1, 1].map(s => { const arm = part('Arm', s * .55, 1.35, .05); ball(.16, .42, .16, 0, -.32, 0, fur, arm); return arm; });
  /** hop 0 to 1, cheer (arms up) 0 to 1, sad 0 to 1, t a running clock. */
  function pose({ hop = 0, cheer = 0, sad = 0, turn = 0, t = 0 }) {
    root.position.y = hop * .75; root.rotation.y = root.userData.yaw + turn;
    head.rotation.set(.38 * sad - .1 * cheer, 0, .06 * Math.sin(t * 1.3) * (1 - sad));
    ears.forEach((ear, i) => { const s = i ? 1 : -1; ear.rotation.set(-.15 - .9 * sad, 0, -s * (.12 + .95 * sad + .1 * Math.sin(t * 1.7 + i) + .25 * hop)); });
    arms.forEach((arm, i) => { const s = i ? 1 : -1; arm.rotation.set(-.35 - .5 * sad, 0, s * (.45 + 2.1 * cheer + .25 * cheer * Math.sin(t * 7 + i))); });
  }
  root.userData.yaw = 0;
  return { root, head, ears, arms, pose };
}

/** Two cans, so that quick taps on two flowers both show one. */
export function createCans(THREE, make, scene) {
  const { ball, tube, ring, lathe } = make;
  const cans = [0, 1].map(() => {
    const root = new THREE.Group(), body = new THREE.Group(); root.name = 'Watering can'; body.name = 'Can body'; root.add(body); scene.add(root); root.visible = false;
    lathe([[0, 0], [.52, 0], [.56, .08], [.47, .8], [.4, .86], [.34, .8], [0, .74]], 0, -.4, 0, 0xff7f6a, body);
    tube(.575, .09, 0, -.22, 0, 0xffd24a, body);
    const spout = tube(.1, 1.05, -.82, .1, 0, 0xff7f6a, body); spout.rotation.z = .85;
    const rose = tube(.24, .12, -1.24, .46, 0, 0xffd24a, body); rose.rotation.z = .85;
    const grip = ring(.4, .07, .48, .05, 0, 0xffd24a, body, Math.PI); grip.rotation.z = -Math.PI / 2; grip.scale.y = .85;
    const top = ring(.36, .06, 0, .4, 0, 0xffd24a, body, Math.PI); top.scale.y = .9;
    ball(.09, .09, .05, .1, -.02, .5, 0xffffff, body);
    root.traverse(m => { m.castShadow = false; });
    return { root, body, age: 9, flower: -1, side: 1, spray: 0 };
  });
  return cans;
}

export function createButterflies(THREE, make, scene) {
  const wing = new THREE.CircleGeometry(1, 12).translate(.9, 0, 0).scale(.27, .33, 1);
  return [0xff9a3d, 0x66b8ff, 0xf58fd0].map((color, i) => {
    const root = new THREE.Group(); root.name = 'Butterfly'; scene.add(root);
    make.ball(.05, .05, .24, 0, 0, 0, 0x4a3a44, root);
    const look = new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, emissive: new THREE.Color(color).multiplyScalar(.25) });
    const wings = [-1, 1].map(s => { const hinge = new THREE.Group(); hinge.name = 'Wing'; const m = new THREE.Mesh(wing, look); m.name = 'Wing plate'; m.rotation.x = -Math.PI / 2; if (s < 0) m.rotation.z = Math.PI; hinge.add(m); root.add(hinge); return hinge; });
    return { root, wings, phase: i * 2.1 };
  });
}

/** The cloud of the lost film. */
export function createCloud(THREE, make, scene) {
  const cloud = new THREE.Group(); cloud.name = 'Rain cloud'; cloud.visible = false; scene.add(cloud);
  for (const [x, y, z, r] of [[-2.7, 0, 0, 1.25], [-1.1, .7, -.2, 1.6], [.9, .9, 0, 1.75], [2.6, .1, 0, 1.3], [0, -.1, .7, 1.5]]) make.ball(r, r * .78, r * .8, x, y, z, 0xe4eef8, cloud);
  const ink = 0x4a5a78;
  for (const s of [-1, 1]) { make.ball(.13, .18, .08, s * .5, .25, 1.86, ink, cloud); make.ball(.2, .12, .06, s * .95, -.08, 1.72, 0xffb3b8, cloud); }
  make.ring(.2, .045, 0, .08, 1.9, ink, cloud, Math.PI).rotation.z = Math.PI;
  cloud.traverse(m => { m.castShadow = false; });
  return cloud;
}
