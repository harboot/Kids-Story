// "An Apple's Journey Through the Body" in AR, opened from the last scene (The Complete Story):
// a see-through child stands on the real floor and Pipo goes the whole way through it, each part
// lighting up as Pipo passes (user, 2026-12-25). The peel goes on through the large intestine.
// No poo is shown. Silent, no taps.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { beatAt } from './heart-friends.js';
import { buildPeel } from './peel.js';
import { createPipo } from './pipo.js';

export const AR_BODY_HEIGHT = .8; // metres, from the floor to the top of the hair
export const AR_BODY_CYCLE = 34; // seconds until the program starts again
/** When Pipo is at each part, from-to in seconds. */
export const AR_BODY_STEPS = Object.freeze({ mouth: [2, 4.5], esophagus: [4.5, 7], stomach: [7, 11], small: [11, 16], heart: [18.5, 22], brain: [23.5, 27], large: [16, 26], energy: [27.5, 31] });
const S = AR_BODY_STEPS, TAU = Math.PI * 2, PIPO = .42, PEEL = .28;
const part = (t, [a, b]) => Math.max(0, Math.min(1, span(t, [a, b])));

/** Pipo's way: from one time to the next along these places. */
const WAY = [
  [0, 2, [[0, 6.2, 2]]], [2, 4.5, [[0, 6.2, 2], [0, 6.2, 1.35], [0, 6.05, 1.05]]], [4.5, 7, [[0, 6.05, 1.05], [0, 5.4, .75], [.1, 4.7, .75], [.55, 4.15, .9]]],
  [7, 11, [[.55, 4.15, .9], [.85, 3.95, 1], [.55, 3.75, 1], [.35, 3.95, .95], [.2, 3.55, .85]]],
  [11, 16, [[.2, 3.55, .85], [.5, 3.4, .85], [-.5, 3.25, .9], [.5, 3, .9], [-.5, 2.85, .9], [0, 2.75, .9]]],
  [16, 18.5, [[0, 2.75, .9], [-.3, 3.6, 1.05], [.1, 4.3, 1], [.4, 4.85, .95]]], [22, 23.5, [[.4, 4.85, .95], [.1, 5.7, 1], [0, 6.8, 1.35], [0, 7.45, 1.25]]],
  [27.5, 29, [[0, 7.45, 1.25], [1.6, 7, 1.8], [2.3, 4.5, 1.8]]], [31, 33.5, [[2.3, 4.5, 1.8], [1.5, 6, 2.1], [0, 6.2, 2]]],
];
/** The peel's way: from the small intestine up, over and down the large one, and out of sight. */
const PEEL_WAY = [[0, 2.75, .9], [-.95, 2.55, .75], [-1, 3.3, .75], [-.9, 3.75, .75], [0, 3.85, .8], [.9, 3.75, .75], [1, 3.1, .75], [.6, 2.55, .7], [0, 2.35, .6]];

export function createBodyAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(); object.name = 'AR see-through body';
  const kit = createSceneKit(THREE, object, { flatShading: false }), { mesh, round, matte } = kit;
  const vec = p => new THREE.Vector3(...p), curve = points => new THREE.CatmullRomCurve3(points.map(vec), false, 'centripetal');
  const tube = (points, radius, material, parent, segments = 48) => mesh(new THREE.TubeGeometry(curve(points), segments, radius, 8), material, 0, 0, 0, 1, 1, 1, parent);

  // The child: a clear shell, with face, hair and shoes to show who it is.
  const child = addGroup(THREE, object, 'AR child');
  const glass = new THREE.MeshPhongMaterial({ color: 0x9fdcff, emissive: 0x1c4a66, specular: 0xffffff, shininess: 70, transparent: true, opacity: .2, depthWrite: false });
  const clear = (geometry, x, y, z, a = 1, b = a, c = a) => { const one = mesh(geometry, glass, x, y, z, a, b, c, child); one.name = 'AR shell'; one.renderOrder = 2; return one; };
  const ball = new THREE.SphereGeometry(1, 24, 18), capsule = (radius, length) => new THREE.CapsuleGeometry(radius, length, 6, 16);
  clear(ball, 0, 6.85, 0, 1.3, 1.25, 1.2); clear(capsule(1.35, 1.6), 0, 4.05, 0, 1, 1, .8); clear(capsule(.4, .3), 0, 5.6, 0);
  for (const s of [-1, 1]) { clear(capsule(.32, 2), s * 1.75, 4.25, 0).rotation.z = s * .28; clear(capsule(.45, 1.7), s * .65, 1.65, 0); }
  for (const s of [-1, 1]) {
    mesh(ball, matte(0x3a2430), s * .45, 6.85, 1.13, .12, .16, .07, child); mesh(ball, matte(0xff9a9a), s * .75, 6.5, .95, .18, .11, .05, child);
    mesh(ball, matte(0xe8483c), s * .65, .28, .2, .55, .28, .8, child);
    mesh(ball, matte(0xf2b48c), s * 2.12, 2.95, 0, .3, .32, .28, child); mesh(ball, matte(0xf2b48c), s * 1.28, 6.8, 0, .18, .28, .18, child);
  }
  mesh(new THREE.SphereGeometry(1, 24, 10, 0, TAU, 0, Math.PI * .36), matte(0x4a2c20), 0, 6.9, -.08, 1.38, 1.36, 1.3, child).name = 'AR hair';
  const lips = addGroup(THREE, child, 'AR mouth', 0, 6.25, 1.08);
  mesh(new THREE.TorusGeometry(.3, .07, 8, 24), matte(0xd8485a), 0, 0, 0, 1, .6, 1, lips);

  // The parts inside, each with its own colour so it can light up alone.
  const organ = (name, color, [x, y, z]) => {
    const group = addGroup(THREE, child, name, x, y, z), material = new THREE.MeshPhongMaterial({ color, specular: 0x604040, shininess: 40 }), own = material.color.clone();
    return { group, material, at: points => points.map(([a, b, c]) => [a - x, b - y, c - z]), light(k, swell = 0) { material.emissive.copy(own).multiplyScalar(.55 * k); group.scale.setScalar(1 + swell); } };
  };
  const gullet = organ('AR food pipe', 0xf08a7a, [0, 5.1, .2]); tube(gullet.at([[0, 6.2, .7], [0, 5.6, .25], [0, 4.9, .15], [.45, 4.3, .2]]), .15, gullet.material, gullet.group);
  const stomach = organ('AR stomach', 0xf2708a, [.55, 4, .25]); mesh(ball, stomach.material, 0, 0, 0, .68, .52, .4, stomach.group).rotation.z = .5; mesh(ball, stomach.material, -.35, -.3, 0, .35, .25, .25, stomach.group);
  const small = organ('AR small intestine', 0xffa890, [0, 3.1, .3]); tube(small.at([[.2, 3.6, .3], [.6, 3.45, .3], [-.6, 3.3, .4], [.6, 3.1, .3], [-.6, 2.95, .4], [.55, 2.8, .3], [-.2, 2.65, .35], [-.75, 2.65, .3]]), .14, small.material, small.group, 96);
  const large = organ('AR large intestine', 0xd8849a, [0, 3.1, .2]); tube(large.at([[-.8, 2.6, .2], [-1, 3.3, .2], [-.9, 3.75, .2], [0, 3.8, .05], [.9, 3.75, .2], [1, 3.1, .2], [.6, 2.55, .2], [0, 2.35, .2]]), .23, large.material, large.group, 80);
  const heart = organ('AR heart', 0xe0303c, [.35, 4.85, .25]); for (const s of [-1, 1]) mesh(ball, heart.material, s * .17, .1, 0, .27, .27, .25, heart.group); mesh(new THREE.ConeGeometry(.4, .55, 20), heart.material, 0, -.22, 0, 1, 1, .6, heart.group).rotation.z = Math.PI;
  const brain = organ('AR brain', 0xf6a8c8, [0, 7.55, .05]); for (const [x, y, z, r] of [[-.42, 0, .2, .48], [.42, 0, .2, .48], [-.45, -.05, -.35, .45], [.45, -.05, -.35, .45], [0, .22, -.05, .5]]) mesh(ball, brain.material, x, y, z, r, r * .8, r, brain.group);
  const red = new THREE.MeshPhongMaterial({ color: 0xc4283a });
  tube([[0, 2.9, .1], [-.25, 3.9, -.05], [.35, 4.85, .1]], .055, red, child); tube([[.35, 4.85, .1], [-.15, 5.6, .05], [0, 6.6, 0], [0, 7.4, .05]], .055, red, child);

  // Sparks round the brain, when Pipo gets there.
  const sparks = addGroup(THREE, child, 'AR sparks', 0, 7.55, 0), shine = new THREE.MeshBasicMaterial({ color: 0xfff07a }), star = new THREE.OctahedronGeometry(1, 0);
  const stars = Array.from({ length: 6 }, (_, i) => { const a = i / 6 * TAU; return mesh(star, shine, Math.cos(a) * 1.75, Math.sin(a) * 1.15, .3, .001, .001, .001, sparks); });

  const pipo = createPipo(THREE, object, kit);
  pipo.hit.removeFromParent(); pipo.hit.geometry?.dispose(); pipo.hit.material?.dispose?.(); // no taps in AR
  const peel = addGroup(THREE, object, 'AR peel'), peelBody = addGroup(THREE, peel, 'AR peel held', 0, -1.1, 0);
  buildPeel(THREE, kit, peelBody);

  const ways = WAY.map(([from, to, points]) => ({ from, to, path: points.length > 1 ? curve(points) : null, end: vec(points.at(-1)) })), peelWay = curve(PEEL_WAY), at = new THREE.Vector3();
  const place = t => { let last = ways[0]; for (const way of ways) { if (t < way.from) break; last = way; } if (!last.path || t >= last.to) return at.copy(last.end); return last.path.getPoint(smooth(part(t, [last.from, last.to])), at); };

  let clock = 0;
  function update(dt) {
    clock = (clock + dt) % AR_BODY_CYCLE; const t = clock, move = reducedMotion() ? 0 : 1, here = window => hold(t, window, .6), energy = here(S.energy);
    const gold = smooth(part(t, [13.5, 15.5])) * (1 - smooth(part(t, [31, 33])));
    place(t);
    const size = PIPO * (1 - .2 * hold(t, [5, 26], 1));
    pipo.set({ x: at.x, y: at.y - .76 * size + .08 * move * Math.sin(t * 3), z: at.z, size, gold, glow: Math.max(here(S.brain), energy) * .8, soft: hold(t, [7.5, 14], 1.2), wave: Math.max(hold(t, [.2, 2], .4), energy), left: energy, right: energy, open: Math.max(hold(t, [.2, 2], .4), energy), roll: .3 * move * hold(t, S.stomach, .8) * Math.sin(t * 4), yaw: TAU * smooth(part(t, S.energy)) * move });
    pipo.update(dt);
    const u = smooth(part(t, S.large)), shown = smooth(part(t, [15.4, 16.2])) * (1 - smooth(part(t, [25, 26])));
    peel.visible = shown > .01; peelWay.getPoint(u, peel.position); peel.position.z += .2; peel.scale.setScalar(Math.max(.001, PEEL * shown)); peel.rotation.z = .25 * move * Math.sin(t * 5);
    const open = Math.max(0, hold(t, S.mouth, .7)); lips.scale.set(1 + .3 * open, 1 + 1.2 * open, 1);
    gullet.light(here(S.esophagus));
    stomach.light(here(S.stomach), .1 * move * here(S.stomach) * Math.sin(t * 7));
    small.light(here(S.small), .03 * move * here(S.small) * Math.sin(t * 5));
    large.light(hold(t, [S.large[0] + .5, S.large[1]], .8));
    const beat = beatAt(t) * move; heart.light(here(S.heart), (.08 + .12 * here(S.heart)) * beat);
    const think = here(S.brain); brain.light(think, .04 * move * think * Math.sin(t * 8));
    const lit = Math.max(think, energy); stars.forEach((one, i) => { one.scale.setScalar(Math.max(.001, lit * (.14 + .08 * move * Math.sin(t * 6 + i * 2)))); one.visible = lit > .01; });
    glass.emissive.setRGB(.11 + .4 * energy, .29 + .25 * energy, .4 - .2 * energy);
  }
  update(0);
  mergeRigidParts(THREE, object);

  // The top of the hair is 80 cm above the floor.
  object.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(object.getObjectByName('AR child'), true), scale = AR_BODY_HEIGHT / box.max.y; object.scale.setScalar(scale);
  createSoftShadow(THREE, object, { radius: [2.3, 1.5], opacity: .45, y: .003 / scale, name: 'AR body shadow' }).mesh.renderOrder = -1;
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update };
}
