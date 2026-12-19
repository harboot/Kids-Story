import { addGroup } from '../../core/geometry.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { around, place } from './layout.js';
import { createRandom } from './moon-base.js';

// Scene 7, the pirate sea: the friends' big pirate ship in the middle of a friendly,
// silly battle (user, 2026-12-19: "Scene 7 di tengah laut, perang bajak laut. kamera di
// salah 1 kapal yg besar"). The child stands on the main deck and turns all round: the
// deck, its crew, and many ships on the sea, two of them the "enemy" with a cartoon
// octopus flag. Nobody gets hurt: the cannons shoot foam and paint balls that burst into
// colour and confetti. Our deck stays still (no rocking, user agreed), only the sea and
// the other ships move.
//
// The ship lies along z: the bow at 0° (towards -z), the stern at 180°. Deck level is
// y = 0, the raised stern deck (poop) is 1.6 higher, the sea is below.
export const SEA_Y = -2.6;
export const HULL = Object.freeze({ bow: -13, tip: -17, stern: 11.5, half: 4.1, poop: 6, poopHeight: 1.6, rail: 1 });
export const MASTS = Object.freeze({ fore: { z: -7, top: 13 }, main: { z: 3, top: 15 }, mizzen: { z: 9, top: 11 } });
export const PIRATE_SPOTS = Object.freeze({
  gunner: { x: 1.85, y: 0, z: -3.3 },
  cannon: { x: 2.95, y: 0, z: -3.3 },
  chest: around(175, 2.3),
  duel: around(330, 7.4),
  swinger: { x: 3.75, y: HULL.rail, z: 2.55 },
  nest: { x: 0, y: 8, z: MASTS.fore.z },
  helm: { x: -1.4, y: HULL.poopHeight, z: 7.4 },
  alien: { ...around(240, 4), y: .55 },
  enemy1: around(50, 26),
  enemy2: around(250, 30),
  ally1: around(120, 42),
  ally2: around(320, 46),
  dolphins: around(140, 16),
  gulls: around(300, 14, 7),
});
const smoothstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Half the deck's width at `z` (0 outside the hull): straight sides, a pointed bow. */
export function hullHalf(z) {
  if (z > HULL.stern || z < HULL.tip) return 0;
  if (z >= HULL.bow) return HULL.half * (z > HULL.stern - 1.5 ? 1 - .1 * (z - HULL.stern + 1.5) / 1.5 : 1);
  return HULL.half * Math.sqrt((z - HULL.tip) / (HULL.bow - HULL.tip));
}
/** What the camera must stay above: the deck, the raised poop, or the sea. */
export function pirateGround(x, z) {
  if (Math.abs(x) > hullHalf(z)) return SEA_Y;
  return z > HULL.poop ? HULL.poopHeight : 0;
}
/** The sea's height at a point and time: gentle rolling swells. */
export const waveHeight = (x, z, time) => .16 * Math.sin(x * .21 + time * .9) + .12 * Math.sin(z * .17 - time * 1.1) + .06 * Math.sin((x + z) * .43 + time * 1.7);

function createSky(THREE, scene) {
  const geometry = new THREE.SphereGeometry(100, 24, 12);
  const colors = [], c = new THREE.Color(), top = new THREE.Color(0x4aa8f0), horizon = new THREE.Color(0xd8f0ff), below = new THREE.Color(0x2a78b8);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i) / 100;
    if (y < 0) c.copy(horizon).lerp(below, Math.min(1, -y * 6));
    else c.copy(horizon).lerp(top, Math.pow(y, .55));
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const sky = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  sky.name = 'Sea sky';
  sky.renderOrder = -1;
  scene.add(sky);
}

/** A rope or a pole from one point to another (world or parent frame). */
export function addLine(THREE, kit, parent, from, to, radius, material, sides = 4) {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
  const length = a.distanceTo(b);
  const piece = kit.mesh(new THREE.CylinderGeometry(radius, radius, length, sides), material, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, 1, 1, 1, parent);
  piece.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize());
  return piece;
}

/** A wooden barrel with two iron hoops, standing on (x, y, z). */
export function addBarrel(THREE, kit, parent, x, y, z, size = 1, open = false) {
  const { mesh, matte } = kit;
  const barrel = addGroup(THREE, parent, 'Barrel', x, y, z);
  barrel.scale.setScalar(size);
  mesh(new THREE.CylinderGeometry(.42, .42, .9, 12, 1, open), matte(0x9a6234), 0, .45, 0, 1, 1, 1, barrel);
  mesh(new THREE.CylinderGeometry(.48, .48, .5, 12, 1, open), matte(0xa86c3a), 0, .45, 0, 1, 1, 1, barrel);
  for (const y of [.12, .78]) mesh(new THREE.CylinderGeometry(.45, .45, .06, 12, 1, true), matte(0x4a4a52), 0, y, 0, 1, 1, 1, barrel);
  if (open) mesh(new THREE.CylinderGeometry(.4, .4, .04, 12), matte(0x3a2414), 0, .25, 0, 1, 1, 1, barrel);
  return barrel;
}

/** A cannon on a wooden carriage, its muzzle along local +z. */
export function addCannon(THREE, kit, parent, x, y, z, yaw, name = 'Cannon') {
  const { mesh, matte, box } = kit;
  const cannon = addGroup(THREE, parent, name, x, y, z);
  cannon.rotation.y = yaw;
  const wood = matte(0x7a4a26), iron = matte(0x2c3038);
  mesh(box, wood, 0, .28, -.1, .7, .3, 1.1, cannon);
  for (const side of [-1, 1]) for (const wz of [-.45, .3]) mesh(new THREE.CylinderGeometry(.16, .16, .08, 10), iron, side * .38, .16, wz, 1, 1, 1, cannon).rotation.z = Math.PI / 2;
  const barrel = addGroup(THREE, cannon, `${name} barrel`, 0, .58, 0);
  mesh(new THREE.CylinderGeometry(.15, .22, 1.5, 10), iron, 0, 0, .1, 1, 1, 1, barrel).rotation.x = Math.PI / 2;
  mesh(new THREE.TorusGeometry(.17, .05, 4, 10), iron, 0, 0, .85, 1, 1, 1, barrel);
  mesh(new THREE.SphereGeometry(.22, 10, 6), iron, 0, 0, -.65, 1, 1, 1, barrel);
  return { cannon, barrel, muzzle: new THREE.Vector3(0, .58, 1.1) };
}

/** A pile of foam cannon balls in bright colours. */
function addFoamBalls(THREE, kit, parent, x, z, colors) {
  const balls = addGroup(THREE, parent, 'Foam balls', x, 0, z);
  const spots = [[-.25, .22, 0], [.25, .22, 0], [0, .22, .4], [0, .58, .14]];
  spots.forEach(([bx, by, bz], i) => kit.mesh(kit.round, kit.matte(colors[i % colors.length]), bx, by, bz, .22, .22, .22, balls));
  return balls;
}

/** The sail colours and flag of a ship. */
const TEAMS = Object.freeze({
  friend: { hull: 0x8a5230, band: 0x2a68c8, sail: 0xfaf4e4, stripe: 0x3a8ee8 },
  enemy: { hull: 0x4a3a5a, band: 0x8a3ac8, sail: 0x6a5a88, stripe: 0xd8b0ff },
  ally: { hull: 0x9a6238, band: 0x2ea86a, sail: 0xfffaf0, stripe: 0x2ec46a },
});

/** A cartoon octopus on a flag (the enemy's mark: friendly, never a skull). */
function addOctopusFlag(THREE, kit, parent, width) {
  const { mesh, matte, round, box } = kit;
  const flag = addGroup(THREE, parent, 'Octopus flag');
  mesh(box, matte(0x2a2238), width / 2, 0, 0, width, width * .65, .04, flag);
  const purple = matte(0xd08af8);
  mesh(round, purple, width / 2, width * .07, .04, width * .18, width * .16, .02, flag);
  for (let k = 0; k < 4; k++) mesh(box, purple, width * (.36 + k * .093), -width * .13, .04, width * .05, width * .14, .02, flag);
  for (const side of [-1, 1]) mesh(round, matte(0xffffff), width / 2 + side * width * .06, width * .1, .06, width * .035, width * .035, .01, flag);
  return flag;
}

/** A smiling sun on a blue flag: the friends' own ship. */
function addSunFlag(THREE, kit, parent, width) {
  const { mesh, matte, round, box } = kit;
  const flag = addGroup(THREE, parent, 'Sun flag');
  mesh(box, matte(0x2a68c8), width / 2, 0, 0, width, width * .65, .04, flag);
  mesh(round, matte(0xffd23a), width / 2, 0, .04, width * .17, width * .17, .02, flag);
  for (let k = 0; k < 8; k++) {
    const a = k / 8 * Math.PI * 2;
    mesh(box, matte(0xffd23a), width / 2 + Math.cos(a) * width * .24, Math.sin(a) * width * .24, .04, width * .05, width * .05, .02, flag).rotation.z = a;
  }
  return flag;
}

/**
 * Another ship on the sea, broadside to the camera (its length along local x, its side
 * facing local +z). Square sails on three masts, a row of gun ports, a raised stern and
 * the team's flag. `crew` little sailors stand on its deck.
 */
export function addShip(THREE, kit, parent, { team = 'enemy', name = 'Ship', length = 20, crew = 3 } = {}) {
  const { mesh, matte, box, round } = kit;
  const colors = TEAMS[team];
  const ship = addGroup(THREE, parent, name);
  const hull = addGroup(THREE, ship, `${name} hull`);
  const width = length * .3, wood = matte(colors.hull);
  mesh(box, wood, 0, -1.2, 0, length, 3.2, width, hull);
  const bow = mesh(new THREE.CylinderGeometry(width / 2, width / 2, 3.2, 3, 1, false, 0, Math.PI), wood, length / 2, -1.2, 0, 1.8, 1, 1, hull);
  bow.rotation.y = Math.PI / 2;
  mesh(box, wood, -length * .38, 1.1, 0, length * .24, 1.4, width * .95, hull);
  mesh(box, matte(colors.band), 0, -.3, width / 2 + .02, length, .35, .04, hull);
  mesh(box, matte(colors.band), 0, -.3, -width / 2 - .02, length, .35, .04, hull);
  for (let k = 0; k < 6; k++) mesh(box, matte(0x1a1418), -length * .3 + k * length * .13, -1.05, width / 2 + .03, .5, .45, .04, hull);
  mesh(box, matte(0xc89a6a), 0, .42, 0, length * .98, .1, width * .9, hull);
  addLine(THREE, kit, hull, [length / 2 + 1.5, .6, 0], [length / 2 + 5, 2.6, 0], .14, wood);
  const sails = [];
  [[length * .28, 12], [0, 14.5], [-length * .3, 10.5]].forEach(([x, top], i) => {
    mesh(new THREE.CylinderGeometry(.18, .25, top, 6), matte(0x5a3a22), x, top / 2, 0, 1, 1, 1, hull);
    const rig = addGroup(THREE, ship, `${name} sails ${i + 1}`, x, 0, 0);
    for (const [y, w, h] of [[top * .42, width * 1.5, top * .34], [top * .76, width * 1.15, top * .26]]) {
      mesh(box, matte(colors.sail), 0, y, .3, .12, h, w, rig).rotation.z = 0;
      mesh(box, matte(colors.stripe), 0, y - h * .1, .38, .13, h * .12, w * 1.01, rig);
      mesh(new THREE.CylinderGeometry(.08, .08, w + .4, 5), matte(0x5a3a22), 0, y + h / 2, .3, 1, 1, 1, rig).rotation.x = Math.PI / 2;
    }
    rig.rotation.y = Math.PI / 2 - .25;
    sails.push(rig);
  });
  // The sails turn their faces towards local +z (the camera) a little so they read as sails.
  const pole = addGroup(THREE, ship, `${name} flag pole`, 0, 14.5, 0);
  const flag = team === 'enemy' ? addOctopusFlag(THREE, kit, pole, 3) : addSunFlag(THREE, kit, pole, 3);
  flag.position.y = .2;
  if (team === 'ally') flag.children[0].material = matte(0x2ea86a);
  // Little crew on deck, waving at times.
  const sailors = [];
  for (let k = 0; k < crew; k++) {
    const sailor = addGroup(THREE, ship, `${name} sailor ${k + 1}`, length * (.28 - k * .2), .45, width * .3);
    mesh(new THREE.CylinderGeometry(.35, .4, 1, 8), matte([0xffffff, 0xe84a4a, 0x3a8ee8][k % 3]), 0, .5, 0, 1, 1, 1, sailor);
    mesh(round, matte(0xd8a07a), 0, 1.25, 0, .3, .3, .3, sailor);
    mesh(round, matte(team === 'enemy' ? 0x8a3ac8 : 0xe84a4a), 0, 1.42, 0, .3, .14, .3, sailor);
    const arm = addGroup(THREE, sailor, `${name} sailor arm ${k + 1}`, .38, .85, 0);
    mesh(box, matte(0xd8a07a), 0, .3, 0, .14, .6, .14, arm);
    sailors.push(arm);
  }
  return { ship, hull, sails, flag, sailors, width, length };
}

/** The friends' ship: the deck under the camera, its masts, sails, rails and gear. */
function createDeck(THREE, scene, kit) {
  const { mesh, matte, box, round } = kit;
  const deck = addGroup(THREE, scene, 'Pirate ship');
  const wood = matte(0x8a5230), dark = matte(0x5a3420), plank = matte(0xc8945e), seam = matte(0x8a6038), rope = matte(0xd8b47a);
  // The outline of the deck, port side first, then the hull dropping to the sea.
  const outline = [];
  for (let k = 0; k <= 16; k++) { const z = HULL.tip + (HULL.stern - HULL.tip) * k / 16; outline.push([-hullHalf(z), z]); }
  for (let k = 16; k >= 0; k--) { const z = HULL.tip + (HULL.stern - HULL.tip) * k / 16; outline.push([hullHalf(z), z]); }
  const shape = new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, -z)));
  const hull = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: -SEA_Y + .6, bevelEnabled: false, curveSegments: 4 }).rotateX(-Math.PI / 2), wood);
  hull.position.y = SEA_Y - .6;
  deck.add(hull);
  const top = new THREE.Mesh(new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2), plank);
  top.position.y = .01;
  deck.add(top);
  for (let x = -3.6; x <= 3.6; x += .6) mesh(box, seam, x, .02, (HULL.bow + HULL.stern) / 2, .03, .01, HULL.stern - HULL.bow, deck);
  // A blue band along the hull and a gold line under the rail.
  for (const side of [-1, 1]) {
    mesh(box, matte(0x2a68c8), side * (HULL.half + .02), -1, (HULL.bow + HULL.stern) / 2 - .5, .06, .5, HULL.stern - HULL.bow - 1, deck);
    mesh(box, matte(0xe8b83a), side * (HULL.half + .03), .55, (HULL.bow + HULL.stern) / 2 - .5, .04, .08, HULL.stern - HULL.bow - 1, deck);
  }
  // Bulwarks with a rail along the outline (higher round the poop).
  const rails = addGroup(THREE, deck, 'Ship rails');
  const side = outline.slice(0, 17);
  for (const sign of [-1, 1]) for (let k = 0; k < side.length - 1; k++) {
    const [x1, z1] = side[k], [x2, z2] = side[k + 1];
    const a = [sign * -x1, z1], b = [sign * -x2, z2];
    const mz = (a[1] + b[1]) / 2, base = mz > HULL.poop ? HULL.poopHeight : 0;
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]), yaw = Math.atan2(b[0] - a[0], b[1] - a[1]);
    mesh(box, wood, (a[0] + b[0]) / 2, base + HULL.rail / 2, mz, .2, HULL.rail, length + .05, rails).rotation.y = yaw;
    mesh(box, dark, (a[0] + b[0]) / 2, base + HULL.rail + .05, mz, .32, .1, length + .1, rails).rotation.y = yaw;
  }
  // The stern rail across the back of the poop.
  mesh(box, wood, 0, HULL.poopHeight + HULL.rail / 2, HULL.stern, hullHalf(HULL.stern) * 2, HULL.rail, .2, rails);
  // The poop: a raised stern deck with a cabin front, a door, windows and stairs.
  const poop = addGroup(THREE, deck, 'Poop deck');
  const length = HULL.stern - HULL.poop;
  mesh(box, plank, 0, HULL.poopHeight - .05, HULL.poop + length / 2, HULL.half * 2 - .25, .1, length, poop);
  mesh(box, wood, 0, HULL.poopHeight / 2, HULL.poop + .1, HULL.half * 2 - .25, HULL.poopHeight, .2, poop);
  mesh(box, dark, 0, .75, HULL.poop - .01, .9, 1.4, .06, poop);
  mesh(round, matte(0xe8b83a), .3, .75, HULL.poop - .06, .06, .06, .04, poop);
  const glass = new THREE.MeshLambertMaterial({ color: 0xffe8a0, emissive: 0x5a4010, flatShading: true });
  for (const x of [-2.4, 2.4]) mesh(new THREE.CylinderGeometry(.3, .3, .06, 10), glass, x, .9, HULL.poop - .02, 1, 1, 1, poop).rotation.x = Math.PI / 2;
  mesh(box, dark, 0, HULL.poopHeight + .45, HULL.poop + .1, HULL.half * 2 - .25, .1, .16, poop);
  for (let k = 0; k < 4; k++) mesh(box, plank, 3.2, .2 + k * .4, HULL.poop - .3 - k * .3, .9, .1, .4, poop);
  // The ship's wheel stands on the poop (the helmsman turns it; see pirate-life.js).
  // Masts with yards, sails and rigging.
  const mastWood = matte(0x6a4226), sail = matte(0xfaf4e4), stripe = matte(0x3a8ee8);
  const sails = [];
  for (const [key, { z, top }] of Object.entries(MASTS)) {
    const base = z > HULL.poop ? HULL.poopHeight : 0;
    mesh(new THREE.CylinderGeometry(.2, .3, top - base, 8), mastWood, 0, (top + base) / 2, z, 1, 1, 1, deck);
    const rig = addGroup(THREE, deck, `Sails ${key}`, 0, 0, z);
    const yards = key === 'mizzen' ? [[6, 7.4, 2.4]] : [[top * .36, 9, 3.4], [top * .64, 7, 2.6]];
    for (const [y, w, h] of yards) {
      mesh(new THREE.CylinderGeometry(.1, .1, w + .6, 6), mastWood, 0, y + h / 2 + .05, .25, 1, 1, 1, rig).rotation.z = Math.PI / 2;
      mesh(box, sail, 0, y, .35, w, h, .1, rig);
      mesh(box, stripe, 0, y, .3, w * 1.005, h * .22, .1, rig);
    }
    sails.push(rig);
    // Shrouds from the rails up to the mast.
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) addLine(THREE, kit, deck, [s * (HULL.half - .1), base + HULL.rail, z - .9 + k * .9], [s * .25, top * .72, z], .025, rope);
  }
  // A crow's nest on the foremast.
  const nest = MASTS.fore;
  mesh(new THREE.CylinderGeometry(.85, .7, .7, 12, 1, true), wood, 0, PIRATE_SPOTS.nest.y + .35, nest.z, 1, 1, 1, deck);
  mesh(new THREE.CylinderGeometry(.7, .7, .1, 12), dark, 0, PIRATE_SPOTS.nest.y, nest.z, 1, 1, 1, deck);
  // The friends' flag on the mainmast top, and stays to the bow.
  const pole = addGroup(THREE, deck, 'Ship flag pole', 0, MASTS.main.top, MASTS.main.z);
  const flag = addSunFlag(THREE, kit, pole, 2.4);
  addLine(THREE, kit, deck, [0, .9, HULL.tip - 4], [0, MASTS.fore.top * .9, MASTS.fore.z], .03, rope);
  addLine(THREE, kit, deck, [0, 1, HULL.tip + .5], [0, 3, HULL.tip - 4.5], .18, mastWood, 6);
  // Gear on deck: barrels, crates, coiled ropes, foam balls, buckets and brooms.
  const gear = addGroup(THREE, deck, 'Deck gear');
  for (const [x, z, s] of [[2.6, -8.6, 1], [3.1, -7.8, .85], [-2.9, 4.6, .95], [-3.2, 5.4, .8], [2.8, 5.2, .9], [-2.6, -10, .9]]) addBarrel(THREE, kit, gear, x, 0, z, s);
  for (const [x, z, s] of [[-3, -8.5, .9], [-1.4, 5.4, .8]]) {
    mesh(box, matte(0xa8743e), x, s / 2, z, s, s, s, gear);
    mesh(box, dark, x, s / 2, z + s / 2 + .01, s * 1.02, .08, .02, gear);
  }
  for (const [x, z] of [[1.4, -6.4], [-1.6, 1.8], [1.2, 4.6]]) for (let k = 0; k < 3; k++) mesh(new THREE.TorusGeometry(.36 - k * .09, .06, 4, 12), rope, x, .07 + k * .07, z, 1, 1, 1, gear).rotation.x = Math.PI / 2;
  addFoamBalls(THREE, kit, gear, 2.9, -1.9, [0xff4a6a, 0xffd23a, 0x5ab8ff, 0x6ae06a]);
  addFoamBalls(THREE, kit, gear, -2.6, -4.6, [0xb07af0, 0xff9a3a, 0x5ae0d0]);
  // A second bucket and a broom leaning on the port rail, near the mop that is the 1.
  mesh(new THREE.CylinderGeometry(.3, .25, .4, 10), matte(0x9a6234), -2.9, .2, -2.6, 1, 1, 1, gear);
  addLine(THREE, kit, gear, [-3.2, 0, -3.4], [-3.85, 1.4, -3.3], .03, matte(0xc89a5a));
  // Cannons at the rails (the gunner's has its own reaction; see pirate-life.js).
  for (const [x, z, yaw] of [[3.55, -9.5, Math.PI / 2], [-3.55, -5.5, -Math.PI / 2], [-3.55, 3.2, -Math.PI / 2]]) addCannon(THREE, kit, gear, x - Math.sign(x) * .6, 0, z, yaw, 'Deck cannon');
  // Lanterns on the poop corners.
  for (const x of [-3.6, 3.6]) {
    mesh(new THREE.CylinderGeometry(.05, .05, 1, 4), dark, x, HULL.poopHeight + 1.5, HULL.stern - .3, 1, 1, 1, gear);
    mesh(new THREE.CylinderGeometry(.2, .16, .35, 6), glass, x, HULL.poopHeight + 2.1, HULL.stern - .3, 1, 1, 1, gear);
  }
  return { deck, sails, flag };
}

function createSea(THREE, scene) {
  const geometry = new THREE.PlaneGeometry(230, 230, 56, 56).rotateX(-Math.PI / 2);
  const position = geometry.attributes.position, colors = [], c = new THREE.Color();
  for (let i = 0; i < position.count; i++) {
    const r = Math.hypot(position.getX(i), position.getZ(i));
    c.set(0x1e86c8).lerp(new THREE.Color(0x48b4e0), smoothstep(60, 110, r));
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const sea = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  sea.name = 'Sea';
  sea.position.y = SEA_Y;
  scene.add(sea);
  const base = Float32Array.from(position.array);
  return {
    sea,
    update(time) {
      for (let i = 0; i < position.count; i++) position.setY(i, waveHeight(base[i * 3], base[i * 3 + 2], time));
      position.needsUpdate = true;
    },
  };
}

export function createPirateSet(THREE, scene, kit) {
  const { mesh, matte, round } = kit;
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0x9ad4f8, fog: [50, 115], fogColor: 0xc8e8fa,
    hemisphere: [0xffffff, 0x3a7aa8, 2.2],
    sun: { color: 0xfff4dc, intensity: 1.9, position: [8, 14, 6] },
  });
  const random = createRandom(71);
  createSky(THREE, scene);
  const sea = createSea(THREE, scene);
  const deck = createDeck(THREE, scene, kit);

  // The other ships: two "enemies" with octopus flags, two friends, and small sails far off.
  const ships = {};
  for (const [key, team, length] of [['enemy1', 'enemy', 21], ['enemy2', 'enemy', 22], ['ally1', 'ally', 20], ['ally2', 'ally', 19]]) {
    const holder = place(addGroup(THREE, scene, `${key} spot`), PIRATE_SPOTS[key]);
    holder.position.y = SEA_Y;
    ships[key] = { holder, ...addShip(THREE, kit, holder, { team, name: team === 'enemy' ? `Enemy ship ${key.at(-1)}` : `Friendly ship ${key.at(-1)}`, length }) };
  }
  const far = [];
  for (const [angle, d, team] of [[85, 68, 'ally'], [170, 64, 'enemy'], [205, 72, 'ally'], [282, 66, 'enemy'], [10, 74, 'ally'], [352, 62, 'enemy']]) {
    const holder = place(addGroup(THREE, scene, 'Far ship spot'), around(angle, d));
    holder.position.y = SEA_Y;
    holder.rotation.y += (random() - .5) * .8;
    far.push({ holder, ...addShip(THREE, kit, holder, { team, name: 'Far ship', length: 14, crew: 0 }) });
  }
  // A small island with palm trees far off at 330°.
  const island = place(addGroup(THREE, scene, 'Palm island'), around(330, 78));
  island.position.y = SEA_Y - .4;
  mesh(new THREE.SphereGeometry(9, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), matte(0xf0d898), 0, 0, 0, 1, .32, .7, island);
  for (const [x, z, h] of [[-2.5, 0, 6], [1.5, -1, 7], [4, 1, 5]]) {
    mesh(new THREE.CylinderGeometry(.25, .35, h, 5), matte(0x8a6038), x, h / 2 + 2, z, 1, 1, 1, island).rotation.z = .12;
    for (let k = 0; k < 5; k++) {
      const leaf = mesh(new THREE.ConeGeometry(.5, 3.2, 3), matte(0x3aa84a), x + .4, h + 2, z, 1, 1, .3, island);
      leaf.rotation.set(0, k / 5 * Math.PI * 2, Math.PI / 2 + .5);
    }
  }
  // Puffy white clouds and the sun.
  const clouds = addGroup(THREE, scene, 'Sea clouds');
  for (let i = 0; i < 8; i++) {
    const spot = around(i / 8 * 360 + 20, 70 + random() * 15, 28 + random() * 12), s = 3 + random() * 2;
    for (const [dx, dy, r] of [[0, 0, 1], [-1.2, -.3, .7], [1.2, -.2, .8], [.4, .5, .7]]) mesh(round, matte(0xffffff), spot.x + dx * s, spot.y + dy * s, spot.z, r * s, r * s * .8, r * s * .8, clouds);
  }
  const sun = mesh(new THREE.IcosahedronGeometry(6, 1), new THREE.MeshBasicMaterial({ color: 0xfff4b0, fog: false }), ...Object.values(around(100, 85, 50)).slice(0, 3), 1, 1, 1, scene);
  sun.name = 'Sea sun';

  return { lights, sea, deck, ships, far,
    update(time) {
      sea.update(time);
      // The other ships ride the swells; our own deck stays still for small children.
      const bob = (entry, i) => {
        const { x, z } = entry.holder.position;
        entry.holder.position.y = SEA_Y + waveHeight(x, z, time) * 1.4;
        entry.hull.rotation.x = .035 * Math.sin(time * .8 + i);
        entry.hull.rotation.z = .025 * Math.sin(time * .6 + i * 2);
        entry.flag.rotation.y = .25 * Math.sin(time * 2.1 + i);
      };
      Object.values(ships).forEach(bob);
      far.forEach((entry, i) => bob(entry, i + 4));
      deck.flag.rotation.y = .25 * Math.sin(time * 2.3);
    },
  };
}
