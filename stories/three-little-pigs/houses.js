import { addGroup } from '../../core/geometry.js';

// House shells for "The Three Little Pigs", built from separate wall and roof
// panels registered with the fading walls (fading-walls.js), so the camera can
// always see inside. A box house (Mother Pig's cottage, the brick house) and a
// round house (the straw house) share this; each house adds its own details.
const TAU = Math.PI * 2;

/**
 * A box house: four wall panels, two sloped roof panels (a gable roof) and an
 * optional chimney on the back roof panel. Returns { root, walls, roofs, chimney }.
 * The front (+Z) wall has a door gap.
 */
export function createBoxHouse({ THREE, kit, walls: fading }, parent, { x = 0, z = 0, yaw = 0, width = 3.2, depth = 2.6, height = 1.9,
  wall = 0xf2e2c4, trim = 0x9a6a44, roof = 0xb5523b, chimney = true, name = 'House' } = {}) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, parent, name, x, 0, z, yaw);
  const t = .14, wallMaterial = matte(wall), trimMaterial = matte(trim), roofMaterial = matte(roof);
  const panel = (px, pz, w, d, normal) => {
    const group = addGroup(THREE, root, 'Wall panel', px, 0, pz);
    mesh(kit.box, wallMaterial, 0, height / 2, 0, w, height, d, group);
    mesh(kit.box, trimMaterial, 0, height - .06, 0, w + .02, .12, d + .02, group);
    fading?.addPanel(group, { normal, kind: 'wall' });
    return group;
  };
  const back = panel(0, -depth / 2, width, t, [0, 0, -1]);
  const left = panel(-width / 2, 0, t, depth, [-1, 0, 0]);
  const right = panel(width / 2, 0, t, depth, [1, 0, 0]);
  // The front wall, with a door gap in the middle (two pieces and a lintel in one panel).
  const front = addGroup(THREE, root, 'Wall panel front', 0, 0, depth / 2);
  const door = .8, side = (width - door) / 2;
  for (const s of [-1, 1]) mesh(kit.box, wallMaterial, s * (door / 2 + side / 2), height / 2, 0, side, height, t, front);
  mesh(kit.box, wallMaterial, 0, height - .3, 0, door, .6, t, front);
  mesh(kit.box, trimMaterial, 0, height - .06, 0, width + .02, .12, t + .02, front);
  fading?.addPanel(front, { normal: [0, 0, 1], kind: 'wall' });
  // Gable roof: two sloped panels meeting at the ridge, overhanging the walls.
  const rise = width * .32, half = width / 2 + .2, slope = Math.hypot(half, rise), angle = Math.atan2(rise, half);
  const roofs = [-1, 1].map(s => {
    const group = addGroup(THREE, root, 'Roof panel', s * half / 2, height + rise / 2, 0);
    mesh(kit.box, roofMaterial, 0, 0, 0, slope + .1, .12, depth + .4, group).rotation.z = -s * angle;
    fading?.addPanel(group, { normal: [s * Math.sin(angle), Math.cos(angle), 0], kind: 'roof' });
    return group;
  });
  // The gable ends (triangles under the roof) belong to the front and back walls, so they fade with them.
  const triangle = new THREE.Shape([new THREE.Vector2(-half + .2, 0), new THREE.Vector2(half - .2, 0), new THREE.Vector2(0, rise - .05)]);
  const gable = new THREE.ExtrudeGeometry(triangle, { depth: t, bevelEnabled: false }).translate(0, 0, -t / 2);
  for (const group of [front, back]) mesh(gable, wallMaterial, 0, height, 0, 1, 1, 1, group);
  let stack = null;
  if (chimney) {
    stack = addGroup(THREE, roofs[1], 'Chimney', half * .15, .2, -depth * .2);
    mesh(kit.box, matte(0x9a4a3a), 0, .45, 0, .4, 1, .4, stack);
  }
  return { root, walls: [front, back, left, right], roofs, chimney: stack, height, rise };
}

/**
 * A round house: `segments` wall panels round a circle (each fades on its own)
 * and as many cone roof panels. Returns { root, walls, roofs }. The segment facing
 * +Z has a door gap.
 */
export function createRoundHouse({ THREE, kit, walls: fading }, parent, { x = 0, z = 0, yaw = 0, radius = 1.5, height = 1.6, roofHeight = 1.6,
  segments = 8, wall = 0xe8c96a, roof = 0xd9b04f, name = 'Round house' } = {}) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, parent, name, x, 0, z, yaw);
  const both = color => new THREE.MeshLambertMaterial({ color, flatShading: true, side: THREE.DoubleSide });
  const wallMaterial = both(wall), roofMaterial = both(roof), step = TAU / segments;
  const walls = [], roofs = [];
  for (let k = 0; k < segments; k++) {
    const a = k * step; // the segment centred on angle a (0 = +Z)
    const door = k === 0;
    const group = addGroup(THREE, root, 'Wall panel', 0, 0, 0);
    const arc = new THREE.CylinderGeometry(radius, radius, door ? height * .35 : height, 4, 1, true, a - step / 2, step);
    mesh(arc, wallMaterial, 0, door ? height * .825 : height / 2, 0, 1, 1, 1, group);
    fading?.addPanel(group, { normal: [Math.sin(a), 0, Math.cos(a)], kind: 'wall' });
    walls.push(group);
    const cone = new THREE.ConeGeometry(radius + .3, roofHeight, 4, 1, true, a - step / 2, step);
    const roofGroup = addGroup(THREE, root, 'Roof panel', 0, height + roofHeight / 2, 0);
    mesh(cone, roofMaterial, 0, 0, 0, 1, 1, 1, roofGroup);
    const tilt = Math.atan2(radius + .3, roofHeight);
    fading?.addPanel(roofGroup, { normal: [Math.sin(a) * Math.cos(tilt), Math.sin(tilt), Math.cos(a) * Math.cos(tilt)], kind: 'roof' });
    roofs.push(roofGroup);
  }
  return { root, walls, roofs };
}
