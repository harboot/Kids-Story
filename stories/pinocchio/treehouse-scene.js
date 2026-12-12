import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox } from '../../core/story-scene.js';
import { addGroup } from '../../core/geometry.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createGroundMesh } from '../../core/terrain.js';
import { metadata } from './metadata.js';
import { createStorySound, music } from './audio.js';
import { createChirp, createMusicNotes, createPinocchio, createStella } from './characters.js';
import { cypressGeometry } from './workshop-scene.js';
import { createDeer, createForest, createMushrooms, createOakWithSquirrel, createStream, createTreeHouse } from './woods.js';
import { createVillager } from './folk.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'treehouse');
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
// A golden late afternoon in the woods.
export const AFTERNOON = Object.freeze({ moss: 0x7a9a44, earth: 0x9a8050, path: 0xc8a870, sky: 0x9ab8d8, horizon: 0xffc888, fog: 0xf0d0a0 });
const toward = (x, z, [tx, tz]) => Math.atan2(tx - x, tz - z);

// Where things stand (world space). Stella's giant tree stands just behind the
// middle; everything tall stays inside r 9 or beyond r 17, clear of the camera ring.
export const TREEHOUSE_LAYOUT = Object.freeze({
  tree: { x: 0, z: -2.6, deck: 4.2, second: { x: 3.7, z: -6.2 } },
  pinocchio: { x: 1.1, z: 1.7, yaw: -.95 },
  stella: { x: -1.5, z: 1.25, yaw: .7, float: 1, wings: 3.1 },
  chirp: { x: 2.6, z: .5, yaw: -1.2 }, // on a big mushroom
  oak: { x: -5.3, z: -3.2, yaw: toward(-5.3, -3.2, [0, 0]) },
  mushrooms: { x: 3.6, z: 3.4 },
  deer: { x: 5.6, z: 4.4, yaw: -2.2 },
  woodcutter: { x: 5.4, z: -1.2, yaw: toward(5.4, -1.2, [0, 0]) },
  badger: { x: -3.9, z: 4.4, yaw: toward(-3.9, 4.4, [0, 0]) },
  // The stream winds across the left side; the light path leads off to the village (+x).
  stream: t => [-6.8 + Math.sin(t * 5) * 1.1, -14 + t * 28],
  lightPath: { from: [1.6, 2.2], to: [14, 5.5], count: 18 },
});
const L = TREEHOUSE_LAYOUT;
const TREE = L.tree;

/**
 * The 10-second cinematic follows the story text: in from the edge of the woods
 * with the low sun, up to the tree house and its lanterns, Stella floating down
 * from her round window, a close-up of Pinocchio's nose growing with leaves as he
 * says "yes", then back to show the birds on the end of it.
 */
export const TREEHOUSE_INTRO = Object.freeze({
  duration: 10,
  keys: Object.freeze([
    { t: 0, look: [0, 3, -2], angle: .9, distance: 9, height: 1.6 },
    { t: 2.6, look: [TREE.x, TREE.deck + .8, TREE.z], angle: .2, distance: 7, height: 1.2 },
    { t: 4.6, look: [L.stella.x, 2.2, L.stella.z], angle: -.3, distance: 4.2, height: .6 },
    { t: 6.4, look: [L.pinocchio.x, 1.5, L.pinocchio.z], angle: .2, distance: 2.8, height: .4 },
    { t: 8.4, look: [L.pinocchio.x, 1.8, L.pinocchio.z], angle: .45, distance: 6, height: 1.4 },
  ]),
});
// The opening, in step with the cinematic: Stella floats down, then the first lies.
const STEPS = Object.freeze({ descend: 2.6, arrive: 4.4, lies: [5.6, 6.6, 7.6] });

// Scene 5: Pinocchio played in the woods all afternoon. Stella asks if he went to
// school; he says yes, and his nose grows into a branch with a nest. He says sorry.
export function createTreehouseScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: TREEHOUSE_INTRO, target: [0, 1.8, 0], position: [0, 4.6, 10.5] });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte } = kit;
  setupSceneLighting(THREE, scene, {
    sky: AFTERNOON.sky, fog: [26, 80], fogColor: AFTERNOON.fog,
    hemisphere: [0xffe8c0, 0x6a6a3a, 1.8],
    sun: { color: 0xffbf70, intensity: 2.2, position: [-14, 7, 6] }, // the low sun slanting in
  });
  const sound = createStorySound(audio);
  const sparkles = createSparkles(THREE, scene, { count: 90 });
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  const at = new THREE.Vector3();

  // Ground: moss and earth, a sandy path toward the village.
  const moss = new THREE.Color(AFTERNOON.moss), earth = new THREE.Color(AFTERNOON.earth), sand = new THREE.Color(AFTERNOON.path);
  const { from, to } = L.lightPath;
  const onPath = (x, z) => {
    const dx = to[0] - from[0], dz = to[1] - from[1], t = Math.max(0, Math.min(1, ((x - from[0]) * dx + (z - from[1]) * dz) / (dx * dx + dz * dz)));
    return Math.hypot(x - from[0] - dx * t, z - from[1] - dz * t) < .9 && x > from[0] - .5;
  };
  scene.add(createGroundMesh(THREE, {
    size: [100, 100], segments: [70, 70], name: 'Forest floor',
    tint(x, z, color) {
      if (onPath(x, z)) return color.copy(sand).lerp(earth, (Math.sin(x * 3.1) * Math.sin(z * 2.7) + 1) * .15);
      return color.copy(moss).lerp(earth, .3 + .3 * Math.sin(x * .6) * Math.sin(z * .55));
    },
  }));
  const domeGeometry = new THREE.SphereGeometry(85, 24, 12), low = new THREE.Color(AFTERNOON.horizon), high = new THREE.Color(AFTERNOON.sky), c = new THREE.Color(), colors = [];
  const dp = domeGeometry.attributes.position;
  for (let i = 0; i < dp.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, dp.getY(i) / 30))); colors.push(c.r, c.g, c.b); }
  domeGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(domeGeometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Afternoon sky';
  dome.renderOrder = -1;
  scene.add(dome);

  // The woods: forest round about, Stella's tree and tree house, the oak, mushrooms, the stream.
  createForest(ctx, { inner: 17.5, outer: 34, count: 70, cypress: cypressGeometry(THREE) });
  const treeHouse = createTreeHouse(ctx, TREE);
  const oak = createOakWithSquirrel(ctx, L.oak);
  const mushrooms = createMushrooms(ctx, L.mushrooms);
  const stream = createStream(ctx, { path: L.stream, fishAt: .62 });
  const deer = createDeer(ctx, L.deer);
  const woodcutter = createVillager(ctx, 'woodcutter', L.woodcutter);
  const badger = createVillager(ctx, 'badger', L.badger);

  // Pinocchio (whose nose grows with every lie), Stella, and Chirp on a big mushroom.
  const notes = createMusicNotes(THREE, scene, { count: 10, color: 0x3a2f6a });
  const pinocchio = createPinocchio({ ...ctx, notes }, { ...L.pinocchio, alive: true, lie: true });
  const stella = createStella({ ...ctx, onSparkle: point => sparkles.emit(point, { amount: 3, spread: .1, speed: .4, size: .07, life: 1.2, tint: 0xfff2a8 }) }, L.stella);
  const perch = addGroup(THREE, scene, 'Chirp mushroom', L.chirp.x, 0, L.chirp.z, L.chirp.yaw);
  mesh(new THREE.CylinderGeometry(.14, .18, .5, 7), matte(0xf6efdc), 0, .25, 0, 1, 1, 1, perch);
  mesh(new THREE.SphereGeometry(.42, 10, 5, 0, TAU, 0, Math.PI / 2), matte(0xe8a040), 0, .48, 0, 1, .45, 1, perch);
  const chirp = createChirp({ ...ctx, notes }, { x: 0, y: .62, z: 0, perch: false, parent: perch });
  const chirpTarget = { ...chirp, object: perch, hit: createHitBox(THREE, perch, { radius: .72, y: .8, name: 'Chirp mushroom hit area' }) };

  // Stella's light path: glowing dots along the path home to the village. Her tap
  // makes them light up in a wave running toward the village.
  const dots = [];
  const dotMaterial = new THREE.MeshBasicMaterial({ color: 0xfff2a8, transparent: true, opacity: .25, depthWrite: false });
  for (let k = 0; k < L.lightPath.count; k++) {
    const t = k / (L.lightPath.count - 1);
    const dot = new THREE.Mesh(new THREE.IcosahedronGeometry(.08, 0), dotMaterial.clone());
    dot.name = 'Light path dot';
    dot.raycast = () => {};
    dot.position.set(from[0] + (to[0] - from[0]) * t, .25, from[1] + (to[1] - from[1]) * t + Math.sin(t * 7) * .3);
    scene.add(dot);
    dots.push({ dot, t });
  }
  let pathClock = -1;
  const lightPath = {
    show() { pathClock = 0; },
    update(dt) {
      if (pathClock >= 0) { pathClock += dt; if (pathClock > 3.2) pathClock = -1; }
      for (const { dot, t } of dots) {
        const glow = pathClock >= 0 ? Math.max(0, 1 - Math.abs(pathClock * 1.2 - t * 2.2) * 1.6) : 0;
        dot.material.opacity = .25 + glow * .7;
        dot.scale.setScalar(1 + glow * 1.6);
        dot.position.y = .25 + glow * .15;
      }
    },
    reset() { pathClock = -1; },
  };
  const stellaTarget = { ...stella, onTap() { stella.onTap(); lightPath.show(); sound('fairy'); } };

  // The nose: every tap is one more lie ("yes, I went to school!"): longer, twigs,
  // leaves and a sparrow, a nest and a second bird, three eggs. After the fifth he
  // hides his face, "I'm sorry, I told a lie", the birds fly off and it pops back.
  let confess = -1;
  const noseTarget = pinocchio.noseTarget(() => {
    if (confess >= 0) { sound('sparrow'); sparkles.emit(pinocchio.head.localToWorld(at.set(0, .3, 1)), { amount: 6, spread: .3, speed: .5, size: .06, life: 1, tint: 0xfff2c0 }); return; }
    pinocchio.nose.grow();
    sound('boing');
    const steps = pinocchio.nose.steps;
    if (steps === 3 || steps === 4) sound('sparrow');
    if (steps >= 5) { sound('nest'); confess = 0; }
  });
  const confession = {
    update(dt) {
      if (confess < 0) return;
      const before = confess;
      confess += dt;
      if (before < 1.4 && confess >= 1.4) { pinocchio.sorry(); sound('sorry'); }
      if (before < 3.2 && confess >= 3.2) {
        pinocchio.nose.pop(); sound('pop');
        sparkles.emit(pinocchio.head.localToWorld(at.set(0, 0, .5)), { amount: 14, spread: .4, speed: .9, size: .08, life: 1.2, tint: 0xe8c690 });
        stella.onTap(); // Stella smiles and twirls: he told the truth
      }
      if (confess > 4.2) confess = -1;
    },
    reset() { confess = -1; },
  };

  // The opening: Stella floats down from her window; the first three lies.
  const home = new THREE.Vector3(L.stella.x, 0, L.stella.z), window = treeHouse.windowPoint.clone().setY(treeHouse.windowPoint.y - L.stella.float - 1);
  let story = 0, told = 0;
  const opening = {
    update(dt) {
      if (reducedMotion() && story < STEPS.arrive) story = STEPS.arrive;
      story += dt;
      const down = smooth((story - STEPS.descend) / (STEPS.arrive - STEPS.descend));
      stella.root.position.lerpVectors(window, home, story < STEPS.descend ? 0 : down);
      stella.root.visible = story > 1.2;
      while (told < STEPS.lies.length && story >= STEPS.lies[told]) { told++; noseTarget.onTap(); }
    },
    reset() { story = 0; told = 0; },
  };

  const targets = [stellaTarget, pinocchio, noseTarget, chirpTarget, woodcutter, badger, deer, treeHouse.lanterns, oak, mushrooms, stream];
  const things = [opening, confession, stella, pinocchio, chirp, woodcutter, badger, deer, treeHouse.lanterns, oak, mushrooms, stream, lightPath];
  return template.complete({
    tapTargets: targets.map(({ id, object, hit, onTap }) => ({ id, object, pickObject: object, hitArea: hit, onTap })),
    music,
    update(dt) {
      for (const thing of things) thing.update(dt);
      notes.update(dt);
      sparkles.update(dt);
    },
    reset() { sparkles.clear(); notes.clear(); for (const thing of things) thing.reset(); },
  });
}
