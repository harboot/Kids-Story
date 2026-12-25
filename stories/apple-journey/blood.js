import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, lambert } from './props.js';

// A blood vessel: a wide red tunnel with a river in it. Pipo's boat, a red blood cell, stays
// in the middle and the world slides by towards +z. Both ends are whole walls.
export const VESSEL = Object.freeze({ radius: 11, centre: 2.5, back: 19, front: -61 });
const FROM = VESSEL.front + 1, SPAN = VESSEL.back - VESSEL.front - 2, RIBS = 14, TILES = 190, CELLS = 56, wrap = v => ((v % SPAN) + SPAN) % SPAN;

/** The shape of a red blood cell: a disc that is thinner in the middle, 2 wide. */
export function cellGeometry(THREE, sides = 28) {
  return new THREE.LatheGeometry([[.001, -.12], [.35, -.14], [.62, -.27], [.86, -.28], [.99, -.14], [1, .04], [.92, .2], [.74, .28], [.52, .22], [.28, .12], [.001, .1]].map(p => new THREE.Vector2(...p)), sides);
}

export function createVessel(THREE, scene, kit) {
  const { mesh, matte } = kit, object = addGroup(THREE, scene, 'Blood vessel'), color = new THREE.Color();
  const length = VESSEL.back - VESSEL.front;
  const wall = new THREE.CylinderGeometry(VESSEL.radius, VESSEL.radius, length, 40, 36, true).rotateX(Math.PI / 2).translate(0, 0, (VESSEL.back + VESSEL.front) / 2).toNonIndexed(), at = wall.attributes.position, colors = [];
  const tints = [0xc8404e, 0xbc3848, 0xd24a56].map(hex => new THREE.Color(hex));
  for (let i = 0; i < at.count; i += 3) { color.copy(tints[Math.floor(chance(i) * 3)]); for (let k = 0; k < 3; k++) colors.push(color.r, color.g, color.b); }
  wall.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  mesh(wall, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.BackSide }), 0, VESSEL.centre, 0, 1, 1, 1, object).name = 'Vessel wall';
  for (const [z, turn, name] of [[VESSEL.back, Math.PI, 'Near end'], [VESSEL.front, 0, 'Far end']]) { // the far one is a dark way on, far down the tunnel
    mesh(new THREE.CircleGeometry(VESSEL.radius + .1, 48).rotateY(turn), matte(0xa82c40), 0, VESSEL.centre, z, 1, 1, 1, object).name = name;
    mesh(new THREE.CircleGeometry(4.6, 32).rotateY(turn), matte(turn ? 0x6a1830 : 0x300814), 0, VESSEL.centre, z + (turn ? -.05 : .05), 1, 1, 1, object);
    mesh(new THREE.TorusGeometry(4.7, .5, 8, 36), matte(0xe0606a), 0, VESSEL.centre, z, 1, 1, 1, object);
  }
  // Flat cells of the wall, which pass by.
  const tiles = createInstances(THREE, object, 'Wall cells', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff), TILES);
  // Muscle rings round the wall, one after the other: they make it a tunnel.
  const ribs = createInstances(THREE, object, 'Vessel rings', new THREE.TorusGeometry(VESSEL.radius - .3, .42, 8, 56), lambert(THREE, 0xffffff), RIBS);
  for (let i = 0; i < RIBS; i++) ribs.color(i, i % 2 ? 0xe87078 : 0x9a2438);
  for (let i = 0; i < TILES; i++) tiles.color(i, [0xd85a62, 0xe06a6e, 0xb83244][i % 3]);

  // The river: one living mesh.
  const NX = 24, NZ = 88, spots = [], paint = [], red = new THREE.Color(0xe04a4e), deep = new THREE.Color(0xc02e40), light = new THREE.Color(0xf4786a);
  const spot = (i, j) => [(i / NX - .5) * 22.4, VESSEL.front + j / NZ * length];
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) for (const face of [[[i, j], [i, j + 1], [i + 1, j + 1]], [[i, j], [i + 1, j + 1], [i + 1, j]]]) {
    color.copy(red).lerp(chance(i * 41 + j) > .5 ? deep : light, .5 * chance(i * 7 + j * 19));
    for (const [a, b] of face) { spots.push(spot(a, b)); paint.push(color.r, color.g, color.b); }
  }
  const flesh = new THREE.BufferGeometry(), places = new THREE.Float32BufferAttribute(new Float32Array(spots.length * 3), 3);
  flesh.setAttribute('position', places); flesh.setAttribute('color', new THREE.Float32BufferAttribute(paint, 3));
  flesh.setAttribute('normal', new THREE.Float32BufferAttribute(spots.flatMap(() => [0, 1, 0]), 3));
  const river = mesh(flesh, new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, specular: 0x8a5a50, shininess: 60 }), 0, 0, 0, 1, 1, 1, object); river.name = 'River'; river.frustumCulled = false;
  const cellMaterial = new THREE.MeshPhongMaterial({ color: 0xffffff, specular: 0x6a4040, shininess: 40 });
  const cells = createInstances(THREE, object, 'Passing cells', cellGeometry(THREE, 18), cellMaterial, CELLS);
  for (let i = 0; i < CELLS; i++) cells.color(i, [0xd8323c, 0xc4283a, 0xe84a46][i % 3]);
  let time = 0;
  const vessel = {
    /** How far the river has run, and how high its waves are (0 calm, 1 wild). */ run: 0, rough: 0,
    at(x, z) { return (.08 + .3 * vessel.rough) * Math.sin(x * .9 + time * 1.3) * Math.cos((z - vessel.run) * .75); },
    update(dt) {
      time += dt;
      spots.forEach(([x, z], i) => places.setXYZ(i, x, vessel.at(x, z), z)); places.needsUpdate = true;
      for (let i = 0; i < RIBS; i++) {
        // An even number of places, so the two colours keep taking turns where they come round.
        const z = FROM + wrap(i / RIBS * SPAN + vessel.run), fade = Math.max(.001, Math.min(1, (z - FROM) / 3, (FROM + SPAN - z) / 3));
        ribs.put(i, [0, VESSEL.centre, z], [1 + .06 * (1 - fade), 1 + .06 * (1 - fade), fade]);
      }
      for (let i = 0; i < TILES; i++) {
        const a = (chance(i + 3) - .5) * 4.4, z = FROM + wrap(chance(i + 40) * SPAN + vessel.run), r = VESSEL.radius - .15, fade = Math.max(.001, Math.min(1, (z - FROM) / 2, (FROM + SPAN - z) / 2));
        tiles.put(i, [Math.sin(a) * r, VESSEL.centre + Math.cos(a) * r, z], [(.7 + .5 * chance(i)) * fade, .28 * fade, (1.2 + chance(i + 9)) * fade], [0, 0, -a]);
      }
      for (let i = 0; i < CELLS; i++) {
        const x = (i % 2 ? 1 : -1) * (2.6 + 6.6 * chance(i + 70)), z = FROM + wrap(chance(i + 80) * SPAN + vessel.run * (1.1 + .3 * chance(i))), fade = Math.max(.001, Math.min(1, (z - FROM) / 2, (FROM + SPAN - z) / 2));
        cells.put(i, [x, vessel.at(x, z) + .08, z], (.4 + .35 * chance(i + 90)) * fade, [.25 * Math.sin(time + i), i + time * .2, .2 * Math.cos(time * .8 + i)]);
      }
    },
    reset() { time = 0; vessel.run = vessel.rough = 0; },
  };
  vessel.update(0);
  return vessel;
}

/** Pipo's boat: a red blood cell, `place(x, y, z, yaw, tilt)`. */
export function createBoat(THREE, scene) {
  const object = addGroup(THREE, scene, 'Red boat');
  object.rotation.order = 'YXZ';
  const skin = new THREE.MeshPhongMaterial({ color: 0xe8303c, specular: 0x8a5050, shininess: 70 });
  const hull = new THREE.Mesh(cellGeometry(THREE), skin); hull.scale.set(1.7, 1.5, 1.7); hull.name = 'Hull'; object.add(hull);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.42, .09, 8, 40).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xff8a7a })); rim.position.y = .4; object.add(rim);
  return { object, place(x, y, z, yaw = 0, roll = 0) { object.position.set(x, y, z); object.rotation.set(0, yaw, roll); } };
}
