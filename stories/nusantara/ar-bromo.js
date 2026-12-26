// Scene 4 in AR: a little Mount Bromo on the floor. The sun comes up behind it, the crater
// smokes, two horses walk round it on the sand, and now and then the smoke gathers into a
// heart. Tap it for the next shape (user, 2026-12-26).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { smooth } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createHorse } from './horse.js';
import { TAU, createKit } from './props.js';
import { createSmoke } from './smoke.js';

export const AR_BROMO_SCALE = .042; // meters for one unit of the model: the sand is about 80 cm across
export const AR_BROMO_CYCLE = 20; // seconds: dark, sunrise, a heart of smoke, dusk
export const AR_BROMO_STEPS = Object.freeze({ dawn: [1, 6], heart: [8, 12.5], dusk: [17, 20] });
const S = AR_BROMO_STEPS, CRATER = 5.2, RING = 7.8, SHAPES = ['heart', 'ring', 'star'];
const part = (t, [a, b]) => smooth(Math.max(0, Math.min(1, (t - a) / (b - a))));

/** A ridged ash cone `height` high, its folds shaded in two tints. */
function cone(THREE, parent, x, z, top, base, height, tints, ridges) {
  const geometry = new THREE.CylinderGeometry(top, base, height, ridges * 2, 3, true), at = geometry.attributes.position, colors = [], c = new THREE.Color();
  for (let i = 0; i < at.count; i++) {
    const a = Math.atan2(at.getX(i), at.getZ(i)), deep = Math.abs(Math.round(a / TAU * ridges * 2)) % 2, fold = deep ? .86 : 1;
    at.setXYZ(i, at.getX(i) * fold, at.getY(i), at.getZ(i) * fold);
    c.setHex(tints[deep]); colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }));
  mesh.name = 'AR mountain';
  mesh.position.set(x, height / 2 + .2, z);
  parent.add(mesh);
}

export function createBromoAR({ THREE, reducedMotion = () => false, audio } = {}) {
  const object = new THREE.Group();
  object.name = 'AR Mount Bromo';
  const figure = addGroup(THREE, object, 'AR Bromo');
  figure.scale.setScalar(AR_BROMO_SCALE);
  const kit = createKit(THREE, figure), { mesh, round, matte } = kit, sound = createStorySound(audio);
  const drum = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n);

  const land = addGroup(THREE, figure, 'AR sand');
  mesh(drum(9.5, 9.7, .2, 36), matte(0xb49c84), 0, .1, 0, 1, 1, 1, land);
  cone(THREE, land, -1.2, -1, 1.7, 5.4, CRATER - .2, [0xb4a494, 0x8a7a6e], 14);
  mesh(new THREE.TorusGeometry(1.65, .22, 6, 22).rotateX(Math.PI / 2), matte(0xc8b8a4), -1.2, CRATER, -1, 1, 1, 1, land);
  mesh(drum(1.55, 1.55, .08, 18), matte(0x6a3a2a), -1.2, CRATER - .18, -1, 1, 1, 1, land);
  cone(THREE, land, 3.6, -2.2, .55, 2.6, 3.4, [0x6a8a50, 0x4a6a44], 12); // Batok, green beside it
  mesh(drum(.57, .57, .12, 12), matte(0x7a8a5a), 3.6, 3.6, -2.2, 1, 1, 1, land);
  for (const [x, z] of [[-6, 2.6], [5.6, 2.2], [2.4, 4.6], [-3.4, 5]]) {
    mesh(round, matte(0x8aa078), x, .4, z, .62, .42, .62, land);
    for (let i = 0; i < 6; i++) mesh(round, matte(i % 3 ? 0xfff2dc : 0xf2c03a), x + Math.sin(i * 2.3) * .42, .72 + .08 * (i % 3), z + Math.cos(i * 2.3) * .42, .17, .14, .17, land);
  }
  for (let i = 0; i < 16; i++) mesh(round, matte(0x7a6a60), Math.sin(i * 2.4) * (6 + i % 3), .26, Math.cos(i * 2.4) * (6 + i % 3), .2 + .06 * (i % 3), .14, .2, land);

  const sun = addGroup(THREE, figure, 'AR sun'), flame = color => new THREE.MeshBasicMaterial({ color });
  mesh(new THREE.IcosahedronGeometry(1.25, 2), flame(0xffdc60), 0, 0, 0, 1, 1, 1, sun);
  const rays = addGroup(THREE, sun, 'AR sun rays');
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mesh(new THREE.ConeGeometry(.18, .8, 4), flame(0xffb840), Math.sin(a) * 1.9, Math.cos(a) * 1.9, 0, 1, 1, 1, rays).rotation.z = -a; }

  const vent = addGroup(THREE, figure, 'AR vent', -1.2, CRATER, -1);
  vent.scale.setScalar(.42);
  const smoke = createSmoke(THREE, vent, { x: 0, y: 0, z: 0 });
  const horses = [[0x9a5a34, 0xd8402e], [0xf0e4d4, 0x3a7ac0]].map(([coat, cloth], i) => {
    const horse = createHorse(THREE, figure, kit, { id: `ar-horse-${i + 1}`, name: `AR horse ${i + 1}`, x: 0, z: 0, coat, cloth });
    // The invisible story tap target must not affect the AR size.
    horse.hit.removeFromParent();
    horse.hit.geometry.dispose();
    horse.hit.material.dispose();
    horse.object.scale.setScalar(1.15);
    return horse;
  });
  createSoftShadow(THREE, figure, { radius: 11.2, opacity: .55, y: .003 / AR_BROMO_SCALE, name: 'AR Bromo shadow' });

  let clock = 0, turned = 0, asked = 0, next = 0, shape = 0;
  function pose(step) {
    const day = part(clock, S.dawn) * (1 - part(clock, S.dusk)), calm = reducedMotion();
    sun.position.set(2.2, 2.6 + 6.4 * day, -5.5);
    sun.scale.setScalar(.2 + .8 * day);
    rays.rotation.z += step * .3;
    turned += step * (calm ? .14 : .28);
    horses.forEach((horse, i) => {
      const a = turned + i * Math.PI;
      horse.object.position.set(Math.sin(a) * RING, .2, Math.cos(a) * RING);
      horse.object.rotation.y = a + Math.PI / 2;
      horse.walk = 1;
      horse.update(step);
    });
    // A tapped shape holds a while; otherwise the heart comes by itself once a morning.
    if (asked > 0) { asked -= step; smoke.gather = asked > 0 ? 1 : 0; }
    else {
      const on = clock >= S.heart[0] && clock < S.heart[1];
      if (on && !smoke.gather) smoke.shape = 'heart';
      smoke.gather = on ? 1 : 0;
    }
    smoke.update(step);
  }
  function update(dt) {
    const step = dt > 0 ? dt : 0, before = clock, passed = time => before < time && clock >= time;
    clock = (clock + step) % AR_BROMO_CYCLE;
    if (passed(S.dawn[0])) sound('dawn');
    if (passed(S.heart[0])) sound('gasp');
    next -= step;
    if (next <= 0 && clock > S.dawn[1]) { sound('hooves'); next = 5; }
    pose(step);
  }
  const target = new THREE.Sphere();
  /** A finger on the model: the smoke makes the next shape. */
  function tap(raycaster) {
    object.updateWorldMatrix(true, true);
    target.center.set(0, 3.5, 0).applyMatrix4(figure.matrixWorld);
    target.radius = 8 * figure.getWorldScale(new THREE.Vector3()).x;
    if (!raycaster.ray.intersectsSphere(target)) return false;
    smoke.shape = SHAPES[shape++ % SHAPES.length];
    asked = 4;
    sound('gasp');
    return true;
  }
  pose(0);
  mergeColoredParts(THREE, land);
  mergeColoredParts(THREE, rays);
  for (const horse of horses) mergeColoredParts(THREE, horse.object);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update, tap }; // Bromo in front, Batok to its right, the sun behind
}
