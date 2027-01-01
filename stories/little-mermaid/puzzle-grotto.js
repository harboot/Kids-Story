import { addGroup } from '../../core/geometry.js';
import { createGroundMesh } from '../../core/terrain.js';
import { createBubbles } from '../../core/effects/bubbles.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { seededRandom } from '../../core/random.js';
import { createClam } from './seabed-creatures.js';
import { buildFish } from './swimmers.js';

// The Little Mermaid's treasure grotto, the place of the puzzle: one round cave, open
// toward the camera (+Z), with sand on two natural rock steps that curve round the middle
// and daylight falling in from above. Everything for decoration stays beside or behind the
// puzzle places (|x| > 3.9, or z < -3.6).
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };

/** The cave floor: sand in front, a low step behind it, a higher one at the back, rock toward the walls. */
export function grottoHeight(x, z) {
  const depth = z - .05 * Math.min(x * x, 30); // the steps come forward at the sides
  const steps = .5 * smooth((.6 - depth) / .6) + .75 * smooth((-1.3 - depth) / .6);
  const dunes = .05 * Math.sin(x * 1.3 + .5) * Math.cos(z * 1.1) * smooth((z - .5) / 1.5);
  const back = .7 * smooth((-z - 4.4) / 3);
  const side = .9 * smooth((Math.abs(x) - 5) / 4) * smooth((5 - z) / 4);
  return steps + dunes + back + side;
}

export function createGrotto({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }) {
  const { mesh, matte } = kit, random = seededRandom(5), between = (a, b) => a + random() * (b - a);

  // Sand on the flat parts, lilac rock where it is steep, blue in the distance.
  const sand = new THREE.Color(0xf7dfa6), bright = new THREE.Color(0xfff0c4), rock = new THREE.Color(0x8c83bd), far = new THREE.Color(0x3f6f9c);
  scene.add(createGroundMesh(THREE, {
    size: [30, 34], segments: [60, 68], height: grottoHeight, name: 'Grotto floor',
    tint(x, z, color) {
      const slope = Math.hypot(grottoHeight(x + .2, z) - grottoHeight(x - .2, z), grottoHeight(x, z + .2) - grottoHeight(x, z - .2)) / .4;
      color.copy(sand).lerp(bright, Math.max(0, 1 - Math.hypot(x, z - .6) / 3.2)); // a pool of light in the middle
      color.lerp(rock, smooth((slope - .25) / .5));
      return color.lerp(far, .8 * smooth((Math.hypot(x * .9, z) - 4.5) / 6));
    },
  }));

  // The walls: one rough shell seen from inside, so the near side is open to the camera.
  const shell = new THREE.SphereGeometry(1, 30, 20), p = shell.attributes.position, colors = [];
  const low = new THREE.Color(0x35428a), high = new THREE.Color(0x2b86a8), light = new THREE.Color(0xc4f7f4), color = new THREE.Color();
  const opening = new THREE.Vector3(0, .42, -.91), way = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    way.fromBufferAttribute(p, i);
    const rough = 1 + .05 * Math.sin(way.x * 9 + way.y * 4) * Math.cos(way.y * 7 - way.z * 5) + .03 * Math.sin(way.z * 13 + way.x * 6);
    color.copy(low).lerp(high, smooth((way.y + .15) / .8));
    color.lerp(light, .9 * smooth((way.dot(opening) - .8) / .2));
    colors.push(color.r, color.g, color.b);
    p.setXYZ(i, way.x * 11.5 * rough, 2.5 + way.y * 10 * rough, -.5 + way.z * 7.8 * rough);
  }
  shell.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  shell.computeVertexNormals();
  const walls = new THREE.Mesh(shell, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.BackSide, emissive: 0x16324f }));
  walls.name = 'Grotto walls';
  scene.add(walls);

  // Daylight: a few soft shafts from the opening, fading before they reach the sand.
  const rayShape = new THREE.CylinderGeometry(.35, 1.25, 8, 14, 4, true).translate(0, -4, 0), rayColors = [];
  for (let i = 0; i < rayShape.attributes.position.count; i++) { const k = smooth(1 + rayShape.attributes.position.getY(i) / 8) * smooth(-rayShape.attributes.position.getY(i) / 2); rayColors.push(k, k, k); }
  rayShape.setAttribute('color', new THREE.Float32BufferAttribute(rayColors, 3));
  const rayMaterial = new THREE.MeshBasicMaterial({ color: 0xbff6ff, vertexColors: true, transparent: true, opacity: .2, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const rays = [[-1.7, -3, .16, .9], [.3, -3.4, 0, 1.25], [2.1, -3, -.14, .8]].map(([x, z, tilt, width], i) => {
    const ray = new THREE.Mesh(rayShape, rayMaterial);
    ray.name = 'Grotto light'; ray.position.set(x, 8.2, z); ray.scale.set(width, 1, width); ray.renderOrder = 1;
    scene.add(ray);
    return { ray, tilt, phase: i * 2.1 };
  });

  // Rocks hanging from the roof, seen on an upright screen.
  for (const [x, y, z, w, h] of [[-3.6, 9.2, -3.4, .9, 2.1], [-2.2, 9.9, -2.6, .6, 1.3], [3.1, 9.4, -3.1, 1.1, 1.8], [4.6, 8.8, -2.4, .7, 2.4], [-5.2, 8.6, -2, 1.2, 1.7]])
    mesh(kit.facet, matte(0x4d5fa0), x, y, z, w, h, w * .9).rotation.y = x;

  // The rocks the spoon and the starfish lean on.
  for (const [x, z, w, h] of [[-1.25, .55, .8, .5], [1.2, .5, .7, .5]]) mesh(kit.facet, matte(0x8379b5), x, grottoHeight(x, z) + h * .25, z, w, h, .5).rotation.y = x;

  const sway = [];
  // Left: ribbons of sea grass of different lengths, and a round orange brain coral.
  const grass = addGroup(THREE, scene, 'Grotto sea grass', -5.3, grottoHeight(-5.3, -1.6), -1.6);
  [[-.45, 0, 2.4, 0x2f9e78], [-.1, .25, 3.3, 0x46b88a], [.25, -.1, 2.8, 0x2a8f86], [.55, .2, 1.9, 0x5cc79a]].forEach(([x, z, h, tone], i) => {
    const blade = addGroup(THREE, grass, 'Grotto grass blade', x, 0, z);
    const curve = new THREE.CatmullRomCurve3([[0, 0], [.16, .3], [-.12, .62], [.1, 1]].map(([cx, cy]) => new THREE.Vector3(cx, cy * h, 0)));
    mesh(new THREE.TubeGeometry(curve, 12, .11, 5, false), matte(tone), 0, 0, 0, 1, 1, .45, blade);
    sway.push({ object: blade, phase: i * 1.3, size: .07 });
  });
  mesh(kit.round, matte(0xff9a5c), -4.9, grottoHeight(-4.9, .9) + .25, .9, .75, .55, .7);
  mesh(kit.round, matte(0xffb37a), -4.25, grottoHeight(-4.25, 1.5) + .12, 1.5, .38, .28, .36);
  // Left at the back: an old jar and a heap of gold.
  const jar = new THREE.LatheGeometry([[0, 0], [.34, 0], [.62, .55], [.58, 1], [.27, 1.35], [.25, 1.6], [.38, 1.72]].map(([x, y]) => new THREE.Vector2(x, y)), 10);
  const amphora = mesh(jar, new THREE.MeshLambertMaterial({ color: 0xd9825b, flatShading: true, side: THREE.DoubleSide }), -4.5, grottoHeight(-4.5, -3.3), -3.3, 1, 1, 1);
  amphora.rotation.z = .2;
  // Right: a pink branching coral, and a ship's wheel against the back wall.
  const coral = addGroup(THREE, scene, 'Grotto coral', 5.2, grottoHeight(5.2, -1.5), -1.5), branch = new THREE.CylinderGeometry(.09, .15, 1, 6).translate(0, .5, 0);
  for (const [x, y, lean, turn, h, w] of [[0, 0, 0, 0, 1.5, 1.5], [0, .7, .7, .4, 1.1, 1], [0, .9, -.65, .2, 1.25, 1], [.05, .5, -.9, 2, .8, .9], [-.1, 1.3, .35, 1, .9, .8], [.1, 1.3, -.3, 2.6, 1, .8]]) {
    const arm = mesh(branch, matte(0xff7fa6), x, y, 0, w, h, w, coral);
    arm.rotation.set(0, turn, lean, 'YXZ');
  }
  sway.push({ object: coral, phase: .8, size: .025 });
  const wheel = addGroup(THREE, scene, 'Grotto ship wheel', 4.9, grottoHeight(4.9, -3.6) + .85, -3.6, -.35), wood = matte(0x9a6a45), brass = matte(0xd9b25a);
  wheel.rotation.x = -.25;
  mesh(new THREE.TorusGeometry(.78, .09, 6, 18), wood, 0, 0, 0, 1, 1, 1, wheel);
  mesh(kit.round, brass, 0, 0, 0, .17, .17, .14, wheel);
  for (let k = 0; k < 4; k++) mesh(kit.box, wood, 0, 0, 0, .08, 2.2, .08, wheel).rotation.z = k * Math.PI / 4;
  // Right in front: a clam that breathes, with its pearl.
  const clam = createClam({ THREE, scene, kit, sea: { height: grottoHeight }, bubbles: { emit() {} }, sound, reducedMotion }, { id: 'grotto', x: 4.9, z: 1.2, yaw: -.6, scale: 1.5 });

  // Coins and pearls that rolled down the steps, and a few pebbles in the sand in front.
  const scatter = (geometry, material, name, spots, flat) => {
    const all = new THREE.InstancedMesh(geometry, material, spots.length), node = new THREE.Object3D();
    all.name = name;
    spots.forEach(([x, z, size, lift = 0], i) => {
      node.position.set(x, grottoHeight(x, z) + lift + (flat ? .02 : size * .4), z);
      node.rotation.set(flat ? between(-.35, .35) : 0, between(0, TAU), flat ? between(-.35, .35) : 0);
      node.scale.setScalar(size); node.updateMatrix(); all.setMatrixAt(i, node.matrix);
    });
    scene.add(all);
  };
  const heap = (x, z, count, wide) => Array.from({ length: count }, () => { const a = random() * TAU, r = random() ** .7; return [x + Math.sin(a) * r * wide, z + Math.cos(a) * r * wide * .7, between(.9, 1.2), (1 - r) * .32]; });
  scatter(new THREE.CylinderGeometry(.13, .13, .035, 9), new THREE.MeshLambertMaterial({ color: 0xffcf4d, emissive: 0x4a3000, flatShading: true }), 'Grotto coins',
    [...heap(-4.1, -2.5, 26, .6), ...heap(4, -2.4, 12, .45), [-4, .3, 1], [3.95, .6, 1], [-3.9, 2.1, 1], [3.5, 2.6, 1]], true);
  scatter(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xfff3f7, emissive: 0x3a2f3c }), 'Grotto pearls',
    [[-3.75, -2.1, .1], [-4.5, -2.1, .12], [3.6, -2.2, .1], [4.2, 2, .13], [4, 1.8, .09], [-4.1, 2.3, .11]], false);
  scatter(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xa79bcf, flatShading: true }), 'Grotto pebbles',
    Array.from({ length: 18 }, () => [between(-5.5, 5.5), between(3.6, 9), between(.08, .24)]), false);

  // Two fish on slow rounds behind the mermaid, above the steps.
  const fish = ['clown', 'tang'].map((kind, i) => {
    const model = buildFish({ THREE }, scene, kind, `Grotto fish ${i + 1}`);
    model.root.scale.setScalar(.9);
    return { ...model, phase: i * 2.6, y: 3.3 + i * .75, way: i ? -1 : 1 };
  });

  const bubbles = createBubbles(THREE, scene, { count: 96, ceiling: 9.5, color: 0xe6fbff, opacity: .6 });
  const sparkles = createSparkles(THREE, scene, { count: 96 });
  const vents = [[-3.9, -1.2], [4, -.9], [.6, -3.9]].map(([x, z]) => ({ x, y: grottoHeight(x, z) + .1, z, wait: between(.3, 2) }));
  let time = 0, rising = 0, wait = 0;
  function update(dt) {
    time += dt;
    const calm = reducedMotion() ? .35 : 1;
    for (const { object, phase, size } of sway) object.rotation.z = Math.sin(time * .9 + phase) * size * calm;
    for (const { ray, tilt, phase } of rays) ray.rotation.z = tilt + Math.sin(time * .3 + phase) * .04 * calm;
    rayMaterial.opacity = .2 + Math.sin(time * .7) * .03 * calm;
    for (const member of fish) {
      const a = member.phase + time * .28 * member.way * calm;
      member.root.position.set(Math.sin(a) * 4.2, member.y + Math.sin(time * .8 + member.phase) * .12, -4 + Math.cos(a) * .9);
      member.root.rotation.y = Math.atan2(Math.cos(a) * 4.2 * member.way, -Math.sin(a) * .9 * member.way);
      member.tail.rotation.y = Math.sin(time * 5 + member.phase) * .35;
    }
    clam.update(dt, time);
    for (const vent of vents) {
      vent.wait -= dt;
      if (vent.wait > 0) continue;
      vent.wait = reducedMotion() ? 6 : between(2.2, 4.5);
      bubbles.emit(vent, { amount: 3, speed: 1, spread: .25, size: .07 });
    }
    if (rising > 0) { // the whole grotto fills with bubbles
      rising -= dt; wait -= dt;
      if (wait <= 0) {
        wait = .09;
        const x = (Math.random() * 2 - 1) * 4.2, z = Math.random() * 3.4 - 1;
        bubbles.emit({ x, y: grottoHeight(x, z) + .1, z }, { amount: reducedMotion() ? 1 : 3, speed: 2.2, spread: .6, size: .1 });
      }
    }
    bubbles.update(dt); sparkles.update(dt);
  }
  return {
    bubbles, sparkles, update,
    celebrate() { rising = 2.6; wait = 0; },
    reset() { rising = 0; bubbles.clear(); sparkles.clear(); clam.reset(); },
  };
}
