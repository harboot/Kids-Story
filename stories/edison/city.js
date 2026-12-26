import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone } from '../../core/terrain.js';
import { createNewYork } from './country.js';
import { TAU, createInstances, createReaction, lambert } from './props.js';

// Pearl Street, New York, September 1882: the houses, the lamp posts, the wires under the
// street, the switch, the big "Jumbo" dynamo and a horse cart.
export const STREET = Object.freeze({ front: -3.6, houses: Object.freeze([-6.6, -2.2, 2.2, 6.6]), lamps: Object.freeze([-4.4, 0, 4.4]) });

const target = (THREE, object, name, y, radius) => {
  const hit = new THREE.Mesh(new THREE.SphereGeometry(radius, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  hit.name = `${name} hit area`; hit.position.y = y; object.add(hit); return hit;
};

/** The street and its houses. `lit` 0..1 lights the windows and lamps one after another. */
export function createStreet(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'City windows', 0, 0, STREET.front);
  const radius = 80, geometry = new THREE.SphereGeometry(radius, 20, 14), at = geometry.attributes.position, colors = [], low = new THREE.Color(0xf0a878), high = new THREE.Color(0x34407a), c = new THREE.Color();
  for (let i = 0; i < at.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, at.getY(i) / radius / .45))); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Evening sky'; dome.renderOrder = -2; scene.add(dome);
  scene.add(createPatternGround(THREE, { size: 64, segments: 128, jitter: .2, name: 'Street',
    tint(x, z, h) {
      if ((z > STREET.front + 1 && z < 3.4) || (Math.abs(x) > 7.8 && Math.abs(x) < 10 && z > 0)) return pickTone([0x8a8288, 0x7e767e, 0x968c90, 0x746c74], hash2(Math.floor(x / .45), Math.floor((z + 9) / .45)) * .85 + h * .15);
      return pickTone([0xb89c84, 0xa88c78, 0xc4a890], hash2(Math.floor(x / .9), Math.floor((z + 9) / .9)));
    } }));
  const white = matte(0xf6ead8), pane = matte(0x3a4668), door = matte(0x4a2e22), roof = matte(0x4a3a44), iron = matte(0x2e2c38);
  const windows = [];
  STREET.houses.forEach((x, n) => {
    const tall = [5.6, 6.8, 6.2, 5.4][n], wall = matte([0xb0604a, 0xc89060, 0x8a6a7a, 0x9a5448][n]);
    mesh(box, wall, x, tall / 2, -1, 4.1, tall, 2, object); mesh(box, roof, x, tall + .12, -.9, 4.3, .24, 2.3, object); mesh(box, white, x, tall - .18, .03, 4.14, .14, .1, object);
    for (const s of [-1, 1]) mesh(box, roof, x + s * 1.2, tall + .55, -1.2, .4, .7, .4, object);
    mesh(box, door, x, .75, .04, .8, 1.5, .08, object); mesh(box, white, x, 1.56, .08, 1, .12, .16, object); mesh(box, matte(n % 2 ? 0x3f7a6a : 0xb8483a), x, 1.82, .3, 3.6, .12, .6, object).rotation.x = .25;
    for (let row = 0; row < 3; row++) for (let col = -1; col <= 1; col++) {
      const spot = [x + col * 1.15, 2.6 + row * 1.15, .05]; if (spot[1] > tall - .6) continue;
      mesh(box, white, spot[0], spot[1], .02, .74, .88, .06, object); mesh(box, pane, ...spot, .58, .72, .05, object); windows.push(spot);
    }
    for (const s of [-1.35, 1.35]) { mesh(box, white, x + s, .95, .02, .84, 1, .06, object); mesh(box, pane, x + s, .95, .05, .68, .84, .05, object); windows.push([x + s, .95, .05]); }
  });
  downtown(THREE, scene, kit, object, windows); createNewYork(THREE, scene, kit);
  windows.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const glow = createInstances(THREE, object, 'Lit windows', box, new THREE.MeshBasicMaterial({ color: 0xffdc70 }), windows.length);
  const bars = createInstances(THREE, object, 'Window bars', box, white, windows.length * 2);
  windows.forEach(([x, y, z, side], i) => { const at = side ? [x - side * .03, y, z] : [x, y, z + .08], turn = side ? [0, Math.PI / 2, 0] : [0, 0, 0]; bars.put(i * 2, at, [.05, .72, .02], turn); bars.put(i * 2 + 1, at, [.58, .05, .02], turn); });
  const globes = createInstances(THREE, scene, 'Lamp globes', round, new THREE.MeshBasicMaterial({ color: 0xfff0a8 }), STREET.lamps.length);
  const dim = createInstances(THREE, scene, 'Lamp glass', round, matte(0x8a96b0), STREET.lamps.length);
  for (const x of STREET.lamps) { mesh(new THREE.CylinderGeometry(.06, .09, 2.5, 8), iron, x, 1.25, STREET.front + .9); mesh(box, iron, x, 2.78, STREET.front + .9, .42, .07, .42); }
  const react = createReaction(() => sound('chime'));
  const hit = target(THREE, object, 'City windows', 3.2, 1.6);
  let time = 0, phase = 0;
  const street = {
    id: 'windows', object, hit, onTap: react.onTap, lit: 0, count: windows.length,
    update(dt) {
      const amount = react.step(dt); time += dt; phase += dt * 6;
      let on = 0;
      windows.forEach(([x, y, z, side], i) => { const k = Math.max(0, Math.min(1, street.lit * (windows.length + 3) - i)); if (k > .5) on++; const pop = k * (1 + .12 * amount * Math.abs(Math.sin(phase + i))); glow.put(i, side ? [x, y, z] : [x, y, z + .05], k < .01 ? .0001 : [.58 * pop, .72 * pop, .02], side ? [0, Math.PI / 2, 0] : [0, 0, 0]); });
      STREET.lamps.forEach((x, i) => { const on1 = street.lit > (i + 1) / 4; globes.put(i, [x, 2.66, STREET.front + .9], on1 ? .17 + .03 * amount : .0001); dim.put(i, [x, 2.66, STREET.front + .9], on1 ? .0001 : .14); });
      street.on = on;
    },
    reset() { react.reset(); time = phase = 0; street.lit = 0; street.update(0); },
  };
  street.update(0);
  return street;
}

/**
 * The town centre round the street: a taller row behind, shops down both sides, a clock tower
 * and the roofs far away. Their windows light with the rest.
 */
function downtown(THREE, scene, kit, object, windows) {
  const { mesh, box, round, matte } = kit, F = STREET.front;
  const white = matte(0xf6ead8), pane = matte(0x3a4668), door = matte(0x4a2e22), roof = matte(0x4a3a44), iron = matte(0x2e2c38);
  const walls = [0x8a6a7a, 0xb0604a, 0x6a7890, 0xc89060, 0x9a5448, 0x7a8a70].map(tint => matte(tint));
  // The second row, behind the houses of the street.
  for (let i = 0; i < 7; i++) {
    const x = -13.2 + i * 4.4, tall = 8 + 3.4 * hash2(i, 51);
    mesh(box, walls[(i + 2) % 6], x, tall / 2, -4.4, 3.8, tall, 1.8, object); mesh(box, roof, x, tall + .12, -4.4, 4, .24, 2, object);
    for (let y = 7.4; y < tall - .5; y += 1.2) for (const dx of [-1, 0, 1]) { mesh(box, pane, x + dx, y, -3.48, .5, .66, .05, object); windows.push([x + dx, y, -3.48]); }
  }
  // A clock tower in the middle of town.
  mesh(box, walls[3], 0, 7, -7.4, 2.6, 14, 2.4, object); mesh(new THREE.ConeGeometry(2.1, 2.8, 4).rotateY(Math.PI / 4), roof, 0, 15.4, -7.4, 1, 1, 1, object);
  mesh(new THREE.CircleGeometry(.85, 24), white, 0, 12.4, -6.17, 1, 1, 1, object); mesh(box, iron, 0, 12.65, -6.14, .08, .56, .02, object); mesh(box, iron, .2, 12.4, -6.14, .46, .08, .02, object);
  // Shops down both sides of the square, facing the middle.
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const z = .5 + i * 3.1, x = s * 11.4, tall = 4.2 + 2.6 * hash2(i, s + 60), face = x - s * 1.12;
    mesh(box, walls[(i + (s > 0 ? 3 : 0)) % 6], x, tall / 2, z - F, 2.2, tall, 2.8, object); mesh(box, roof, x, tall + .12, z - F, 2.4, .24, 3, object);
    mesh(box, door, face, .75, z - F - .7, .06, 1.5, .7, object); mesh(box, matte(i % 2 ? 0x3f7a6a : 0xb8483a), face - s * .25, 1.9, z - F, .5, .1, 2.4, object);
    for (let y = 2.8; y < tall - .5; y += 1.2) for (const dz of [-.7, .7]) { mesh(box, white, face, y, z - F + dz, .05, .86, .7, object); mesh(box, pane, face - s * .03, y, z - F + dz, .05, .7, .54, object); windows.push([face - s * .06, y, z - F + dz, s]); }
  }
  // Roofs far away, and lamp posts along the side streets.
  for (let i = 0; i < 16; i++) { const x = -34 + i * 4.5 + hash2(i, 70), tall = 5 + 7 * hash2(i, 71); mesh(box, matte([0x4a4a72, 0x56527a, 0x3e466a][i % 3]), x, tall / 2, -15 - 3 * hash2(i, 72), 3.6, tall, 2, scene); }
  for (const s of [-1, 1]) for (const z of [1, 4.6, 8.2]) { mesh(new THREE.CylinderGeometry(.06, .09, 2.5, 8), iron, s * 8.6, 1.25, z, 1, 1, 1, scene); mesh(round, matte(0xfff0a8, { emissive: 0xa08830 }), s * 8.6, 2.62, z, .16, .18, .16, scene); mesh(box, iron, s * 8.6, 2.82, z, .42, .07, .42, scene); }
}

/** The wires in an open trench: `flow` 0..1 sends bright beads running from the switch to the houses. */
export function createWires(THREE, scene, kit, { from, sound = () => {} }) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Wires', from.x, 0, from.z);
  const dirt = matte(0x6a4a34), stone = matte(0xb0a8a8), copper = lambert(THREE, 0xd8843a, { emissive: 0x401800 });
  const end = STREET.front + .2 - from.z, long = Math.abs(end);
  mesh(box, dirt, 0, .025, end / 2, .8, .05, long, object); for (const s of [-1, 1]) { mesh(box, stone, s * .46, .08, end / 2, .12, .16, long, object); mesh(box, copper, s * .14, .09, end / 2, .07, .07, long, object); }
  mesh(box, dirt, -.1, .025, end, 12, .05, .34, object); for (const s of [-1, 1]) mesh(box, copper, -.1, .08, end + s * .08, 11.8, .05, .05, object);
  const beads = createInstances(THREE, object, 'Spark beads', round, new THREE.MeshBasicMaterial({ color: 0xfff27a }), 20);
  const react = createReaction(() => sound('glow'));
  const hit = target(THREE, object, 'Wires', .3, .55); hit.position.z = end * .4;
  let time = 0;
  const wires = {
    id: 'wires', object, hit, onTap: react.onTap, flow: 0,
    update(dt) {
      const busy = Math.max(react.step(dt), wires.flow); time += dt;
      for (let i = 0; i < 20; i++) { const n = (time * .7 + i / 20) % 1, side = i < 10 ? -1 : 1; beads.put(i, [side * .14, .17, end * n], busy < .01 ? .0001 : .07 * busy); }
    },
    reset() { react.reset(); time = 0; wires.flow = 0; wires.update(0); },
  };
  wires.update(0);
  return wires;
}

/** The big switch on its post: `on` 0..1 swings the handle down. */
export function createSwitch(THREE, scene, kit, { x, z, sound = () => {} }) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Big switch', x, 0, z);
  const wood = matte(0x8a5a36), iron = matte(0x3c3a44), brass = lambert(THREE, 0xe6b440, { emissive: 0x2a1a00 }), red = matte(0xc2463a);
  mesh(box, wood, 0, .6, 0, .28, 1.2, .24, object); mesh(box, iron, 0, 1.5, 0, .84, .76, .2, object); for (const s of [-.24, .24]) { mesh(box, brass, s, 1.7, .12, .1, .14, .08, object); mesh(box, brass, s, 1.3, .12, .1, .14, .08, object); }
  const handle = addGroup(THREE, object, 'Switch handle', 0, 1.3, .16); for (const s of [-.24, .24]) mesh(box, brass, s, .26, 0, .07, .52, .05, handle); mesh(new THREE.CylinderGeometry(.07, .07, .72, 10).rotateZ(Math.PI / 2), red, 0, .52, 0, 1, 1, 1, handle);
  const react = createReaction(() => sound('clunk'));
  const hit = target(THREE, object, 'Big switch', 1.5, .65);
  const lever = {
    id: 'switch', object, hit, onTap: react.onTap, on: 0,
    update(dt) { const amount = react.step(dt); handle.rotation.x = 1.15 * (1 - lever.on) - .4 * amount; },
    reset() { react.reset(); lever.on = 0; lever.update(0); },
  };
  lever.update(0);
  return lever;
}

/** "Jumbo", the big dynamo that makes the electricity: `spin` 0..1 turns it. */
export function createDynamo(THREE, scene, kit, { x, z, yaw, sound = () => {} }) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Jumbo dynamo', x, 0, z, yaw);
  const green = matte(0x3f6a5a), dark = matte(0x2e3440), copper = lambert(THREE, 0xd8843a, { emissive: 0x301400 }), brass = lambert(THREE, 0xe6b440, { emissive: 0x2a1a00 }), brick = matte(0x9a5448);
  const drum = (r, h) => new THREE.CylinderGeometry(r, r, h, 20).rotateZ(Math.PI / 2);
  mesh(box, brick, 0, .12, 0, 3.2, .24, 1.6, object); mesh(box, dark, 0, .36, 0, 2.6, .24, 1.1, object);
  for (const s of [-.62, -.22, .18]) mesh(box, green, s, 1.75, -.34, .3, 2.2, .34, object); mesh(box, green, -.22, 2.9, -.34, 1.3, .28, .46, object);
  mesh(drum(.52, 1.3), green, -.2, .98, .06, 1, 1, 1, object);
  const rotor = addGroup(THREE, object, 'Dynamo wheel', 1, .98, .06); mesh(drum(.42, .36), copper, 0, 0, 0, 1, 1, 1, rotor); for (let i = 0; i < 6; i++) mesh(box, dark, .2, 0, 0, .06, .8, .07, rotor).rotation.x = i * Math.PI / 6; mesh(drum(.1, .46), brass, 0, 0, 0, 1, 1, 1, rotor);
  const puffs = createInstances(THREE, object, 'Dynamo sparks', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xbfe8ff }), 8);
  const react = createReaction(() => sound('hum'));
  const hit = target(THREE, object, 'Jumbo dynamo', 1.4, 1.2);
  let time = 0, turn = 0;
  const dynamo = {
    id: 'jumbo', object, hit, onTap: react.onTap, spin: 0,
    update(dt) {
      const busy = Math.max(react.step(dt), dynamo.spin); time += dt; turn += dt * 7 * busy; rotor.rotation.x = turn;
      for (let i = 0; i < 8; i++) { const n = (time * 1.3 + i / 8) % 1; puffs.put(i, [1.2 + .25 * n, .98 + .75 * Math.sin(i * 2.4) * (.5 + n * .5), .1 + .75 * Math.cos(i * 2.4) * (.5 + n * .5)], busy < .01 ? .0001 : .06 * busy * (1 - n)); }
    },
    reset() { react.reset(); time = turn = 0; dynamo.spin = 0; dynamo.update(0); },
  };
  dynamo.update(0);
  return dynamo;
}

/** A horse and a little delivery cart. The scene moves its `object`; `trot` 0..1 lifts its legs. */
export function createCart(THREE, scene, kit, { x, z, sound = () => {} }) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Horse cart', x, 0, z), body = addGroup(THREE, object, 'Horse');
  const coat = matte(0x8a5a36), mane = matte(0x3a2820), red = matte(0xb8483a), wood = matte(0xc89a5a), iron = matte(0x3c3a44), white = matte(0xf6f0e4), black = matte(0x2a2228);
  mesh(round, coat, -.9, 1, 0, .55, .36, .32, body); mesh(box, coat, -1.34, 1.36, 0, .24, .6, .24, body).rotation.z = .5; mesh(round, coat, -1.56, 1.66, 0, .3, .2, .18, body); mesh(box, mane, -1.24, 1.46, 0, .1, .56, .1, body).rotation.z = .5; mesh(round, mane, -.34, .95, 0, .14, .3, .08, body);
  for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(.06, .18, 6), coat, -1.48, 1.9, s * .09, 1, 1, 1, body); mesh(round, black, -1.66, 1.72, s * .15, .035, .045, .025, body); }
  const legs = [[-1.2, .17], [-1.2, -.17], [-.62, .17], [-.62, -.17]].map(([lx, lz]) => { const leg = addGroup(THREE, body, 'Horse leg', lx, .82, lz); mesh(box, coat, 0, -.36, 0, .14, .72, .13, leg); mesh(box, black, 0, -.75, 0, .17, .12, .16, leg); return leg; });
  mesh(box, red, .65, .9, 0, 1.3, .55, .8, object); mesh(box, white, .65, 1.2, 0, 1.4, .08, .86, object); for (const s of [-1, 1]) mesh(box, wood, -.3, .86, s * .34, 1, .06, .06, object);
  for (let i = 0; i < 3; i++) mesh(box, wood, .3 + i * .35, 1.42, .05 * (i - 1), .3, .34, .4, object);
  const wheels = [-1, 1].map(s => { const wheel = addGroup(THREE, object, 'Cart wheel', .85, .46, s * .48); mesh(new THREE.TorusGeometry(.4, .06, 6, 20), iron, 0, 0, 0, 1, 1, 1, wheel); for (let i = 0; i < 4; i++) mesh(box, wood, 0, 0, 0, .05, .76, .04, wheel).rotation.z = i * TAU / 8; return wheel; });
  const react = createReaction(() => sound('clop'));
  const hit = target(THREE, object, 'Horse cart', 1.1, .9); hit.position.x = -.3;
  let time = 0;
  const cart = {
    id: 'cart', object, hit, onTap: react.onTap, trot: 0,
    update(dt) {
      const amount = react.step(dt), busy = Math.max(amount, cart.trot); time += dt;
      legs.forEach((leg, i) => { leg.rotation.z = .4 * busy * Math.sin(time * 8 + (i % 3 ? Math.PI : 0)); });
      body.position.y = .08 * busy * Math.abs(Math.sin(time * 8));
      for (const wheel of wheels) wheel.rotation.z = -object.position.x / .46;
    },
    reset() { react.reset(); time = 0; cart.trot = 0; cart.update(0); },
  };
  cart.update(0);
  return cart;
}
