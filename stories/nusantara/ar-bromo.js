// Scene 4 in AR: a slab of the Tengger sand sea floating above the floor, with Mount Bromo,
// its open crater and Batok on it. The sun comes up behind, the crater smokes, two horses
// walk round on the sand, and now and then the smoke gathers into a heart. Tap it for the
// next shape (user, 2026-12-26).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { smooth } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createHorse } from './horse.js';
import { TAU, createKit } from './props.js';
import { createSmoke } from './smoke.js';
import { createIslandGeometry, createVolcanoGeometry, volcanoMaterial } from './volcano.js';

export const AR_BROMO_SCALE = .042; // meters for one unit of the model: the island is about 80 cm across
export const AR_BROMO_CYCLE = 20; // seconds: dark, sunrise, a heart of smoke, dusk
export const AR_BROMO_STEPS = Object.freeze({ dawn: [1, 6], heart: [8, 12.5], dusk: [17, 20] });
const DEPTH = 4.6, TOP = 7.4; // units: the slab is DEPTH deep and hangs TOP above the floor at its sand
const S = AR_BROMO_STEPS, CRATER = 5.2, RING = 7.8, SHAPES = ['heart', 'ring', 'star'];
const part = (t, [a, b]) => smooth(Math.max(0, Math.min(1, (t - a) / (b - a))));

export function createBromoAR({ THREE, reducedMotion = () => false, audio } = {}) {
  const object = new THREE.Group();
  object.name = 'AR Mount Bromo';
  const figure = addGroup(THREE, object, 'AR Bromo');
  figure.scale.setScalar(AR_BROMO_SCALE);
  const kit = createKit(THREE, figure), { mesh, round, matte } = kit, sound = createStorySound(audio);
  const drum = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n);

  // Everything rides on the island: a slab of the caldera lifted into the air.
  const island = addGroup(THREE, figure, 'AR island', 0, TOP, 0);
  const land = addGroup(THREE, island, 'AR sand'), ground = volcanoMaterial(THREE);
  const painted = (geometry, x, y, z, parent, name) => { const object = new THREE.Mesh(geometry, ground); object.name = name; object.position.set(x, y, z); parent.add(object); return object; };
  painted(createIslandGeometry(THREE, { radius: 9.4, depth: DEPTH }), 0, 0, 0, land, 'AR slab');
  painted(createVolcanoGeometry(THREE, { base: 5.3, top: 2.15, height: CRATER, depth: 1.7, ridges: 18, tints: [0xbcac9c, 0x7c6a60, 0xe0d0b8] }), -1.2, -.02, -1, land, 'AR mountain');
  painted(createVolcanoGeometry(THREE, { base: 2.7, top: .55, height: 3.5, depth: .2, ridges: 14, seed: 4, floor: 0x7a8a5a, tints: [0x7a9a5c, 0x42603e, 0x9aa878] }), 3.9, -.02, -2.4, land, 'AR mountain');
  const glow = addGroup(THREE, land, 'AR glow', -1.2, CRATER - 1.55, -1);
  mesh(new THREE.CircleGeometry(.62, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff8a3a }), 0, 0, 0, 1, 1, 1, glow);
  for (const [x, z] of [[-6.4, 3], [6, 2.4], [2.4, 4.9], [-3.2, 5.6]]) {
    mesh(round, matte(0x8aa078), x, .2, z, .62, .42, .62, land);
    for (let i = 0; i < 6; i++) mesh(round, matte(i % 3 ? 0xfff2dc : 0xf2c03a), x + Math.sin(i * 2.3) * .42, .52 + .08 * (i % 3), z + Math.cos(i * 2.3) * .42, .17, .14, .17, land);
  }
  for (let i = 0; i < 26; i++) mesh(round, matte(i % 2 ? 0x8a7668 : 0x6a5a52), Math.sin(i * 2.4) * (6.4 + i % 4 * .7), .06, Math.cos(i * 2.4) * (6.4 + i % 4 * .7), .2 + .08 * (i % 3), .14, .2, land);
  // Little rocks that broke off and hang in the air under the rim.
  const rocks = [[-8.6, -2.4, 2.6, .8], [7.8, -3.2, 3.8, .65], [-4.6, -4.4, 6.2, .5], [5.2, -5.2, -5.4, .9], [1.4, -6.1, 4.6, .4]].map(([x, y, z, size]) => {
    const rock = addGroup(THREE, island, 'AR rock', x, y, z);
    mesh(new THREE.DodecahedronGeometry(size, 0), matte(0x7a5c4a), 0, 0, 0, 1, .8, 1, rock);
    mesh(new THREE.DodecahedronGeometry(size * .8, 0), matte(0xc2aa90), 0, size * .4, 0, 1, .3, 1, rock);
    return { rock, y };
  });

  const sun = addGroup(THREE, island, 'AR sun'), flame = color => new THREE.MeshBasicMaterial({ color });
  mesh(new THREE.IcosahedronGeometry(1.25, 2), flame(0xffdc60), 0, 0, 0, 1, 1, 1, sun);
  const rays = addGroup(THREE, sun, 'AR sun rays');
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mesh(new THREE.ConeGeometry(.18, .8, 4), flame(0xffb840), Math.sin(a) * 1.9, Math.cos(a) * 1.9, 0, 1, 1, 1, rays).rotation.z = -a; }

  const vent = addGroup(THREE, island, 'AR vent', -1.2, CRATER - .5, -1);
  vent.scale.setScalar(.42);
  const smoke = createSmoke(THREE, vent, { x: 0, y: 0, z: 0 });
  const horses = [[0x9a5a34, 0xd8402e], [0xf0e4d4, 0x3a7ac0]].map(([coat, cloth], i) => {
    const horse = createHorse(THREE, island, kit, { id: `ar-horse-${i + 1}`, name: `AR horse ${i + 1}`, x: 0, z: 0, coat, cloth });
    // The invisible story tap target must not affect the AR size.
    horse.hit.removeFromParent();
    horse.hit.geometry.dispose();
    horse.hit.material.dispose();
    horse.object.scale.setScalar(1.15);
    return horse;
  });
  const shadow = createSoftShadow(THREE, figure, { radius: 9.6, opacity: .55, y: .003 / AR_BROMO_SCALE, name: 'AR Bromo shadow' });
  shadow.setHeight(.3);

  let clock = 0, afloat = 0, turned = 0, asked = 0, next = 0, shape = 0;
  function pose(step) {
    const day = part(clock, S.dawn) * (1 - part(clock, S.dusk)), calm = reducedMotion();
    afloat += step;
    island.position.y = TOP + (calm ? 0 : .22 * Math.sin(afloat * .9));
    island.rotation.z = calm ? 0 : .012 * Math.sin(afloat * .7);
    rocks.forEach(({ rock, y }, i) => { rock.position.y = y + (calm ? 0 : .35 * Math.sin(afloat * 1.1 + i * 1.7)); rock.rotation.y += calm ? 0 : step * .25; });
    glow.scale.setScalar(1 + .12 * Math.sin(afloat * 3.2));
    sun.position.set(2.2, 2.6 + 6.4 * day, -5.5);
    sun.scale.setScalar(.2 + .8 * day);
    rays.rotation.z += step * .3;
    turned += step * (calm ? .14 : .28);
    horses.forEach((horse, i) => {
      const a = turned + i * Math.PI;
      horse.object.position.set(Math.sin(a) * RING, .02, Math.cos(a) * RING);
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
    target.center.set(0, TOP + 2.5, 0).applyMatrix4(figure.matrixWorld);
    target.radius = 8 * figure.getWorldScale(new THREE.Vector3()).x;
    if (!raycaster.ray.intersectsSphere(target)) return false;
    smoke.shape = SHAPES[shape++ % SHAPES.length];
    asked = 4;
    sound('gasp');
    return true;
  }
  pose(0);
  mergeColoredParts(THREE, land);
  mergeColoredParts(THREE, glow);
  for (const { rock } of rocks) mergeColoredParts(THREE, rock);
  mergeColoredParts(THREE, rays);
  for (const horse of horses) mergeColoredParts(THREE, horse.object);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update, tap }; // Bromo in front, Batok to its right, the sun behind
}
