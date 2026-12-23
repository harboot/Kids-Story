import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox } from '../../core/story-scene.js';
import { addGroup } from '../../core/geometry.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createPathMover } from '../../core/path-mover.js';
import { createGroundMesh } from '../../core/terrain.js';
import { metadata } from './metadata.js';
import { mergeRigidParts } from './merge-parts.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { clearRound, pinocchioPose } from './camera.js';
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
// middle. The camera turns round Pinocchio (camera.js) and glides closer in front of the trees.
export const TREEHOUSE_LAYOUT = Object.freeze({
  tree: { x: 0, z: -3.9, deck: 4.2, second: { x: 3.7, z: -7.5 } },
  pinocchio: { x: 1.1, z: 1.7, yaw: -.95 },
  stella: { x: -1.5, z: 1.25, yaw: .7, float: 1, wings: 3.1 },
  chirp: { x: 2.6, z: .5, yaw: -1.2 }, // on a big mushroom
  oak: { x: -5.3, z: -3.2, yaw: toward(-5.3, -3.2, [0, 0]) },
  mushrooms: { x: 3.6, z: 3.4 },
  deer: { x: 6.7, z: 4.9, yaw: -2.2 },
  woodcutter: { x: 6.4, z: -2.2, yaw: toward(6.4, -2.2, [0, 0]) },
  badger: { x: -3.9, z: 4.4, yaw: toward(-3.9, 4.4, [0, 0]) },
  // The stream winds across the left side; the light path leads off to the village (+x).
  stream: t => [-6.8 + Math.sin(t * 5) * 1.1, -14 + t * 28],
  lightPath: { from: [1.6, 2.2], to: [14, 5.5], count: 18 },
});
const L = TREEHOUSE_LAYOUT;
const TREE = L.tree;

// The opening (user, 2026-12-14: it tells the whole scene, nose and all): Pinocchio
// skips through the woods past the oak (0.6 to 3.6 s), Stella floats down from her
// window (3.5 to 5.5), she asks (6), he says yes and his nose grows four times
// (OPEN_GROW after the lie at 6.4), he says sorry (11.4), the nose pops back (12.6)
// and Stella lights the way home (13.2); play starts with his nose short again.
export const TREEHOUSE_STEPS = Object.freeze({ squirrel: .4, skip: [.6, 3.6], descend: 3.5, arrive: 5.5, ask: 6, lie: 6.4, confess: 11.4, settle: 14.2 });
const STEPS = TREEHOUSE_STEPS;
export const OPEN_GROW = Object.freeze([1.2, 2.1, 3, 3.9]); // after the lie, a little quicker than a tap's
export const PLAY_PATH = Object.freeze([[-3.6, 0, -.8], [-3.3, 0, 1.6], [-1.9, 0, 2.9], [-.2, 0, 3], [L.pinocchio.x, 0, L.pinocchio.z]]);

// The nose cinematic (played from the current camera on a tap on Pinocchio, and back):
// a close-up of his face, then the camera steps back, round toward his profile, as
// the nose grows (at GROW_AT seconds), so the whole long nose and the birds fit.
const P = L.pinocchio, FACE = Math.atan2(Math.sin(P.yaw), Math.cos(P.yaw)), NOSE = [Math.sin(P.yaw), Math.cos(P.yaw)];
const along = d => [P.x + NOSE[0] * d, 1.45, P.z + NOSE[1] * d];
export const GROW_AT = Object.freeze([2, 3.2, 4.4, 5.6]);
export const NOSE_CINEMATIC = Object.freeze({
  duration: 9, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1.7, look: along(.05), angle: FACE + .7, distance: 1.3, height: .05 },
    { t: 3, look: along(.2), angle: FACE + .9, distance: 1.8, height: .1 },
    { t: 4.2, look: along(.45), angle: FACE + 1.15, distance: 2.5, height: .2 },
    { t: 5.4, look: along(.7), angle: FACE + 1.35, distance: 3.2, height: .3 },
    { t: 6.8, look: along(.85), angle: FACE + 1.5, distance: 3.8, height: .4 },
  ]),
});

/**
 * The 14-second cinematic follows the story text: Pinocchio skipping through the
 * golden woods, Stella floating down from her round window, the two face to face,
 * then close on his face as he says yes and the camera steps back while his nose
 * grows (leaves, birds), and wide again as he says sorry and Stella lights the way.
 */
export const TREEHOUSE_INTRO = Object.freeze({
  duration: 14, absolute: true,
  keys: Object.freeze([
    { t: 0, look: [-2.8, 1.2, .6], angle: -.6, distance: 5.5, height: 1.4 },
    { t: 2.6, look: [-.8, 1.3, 2.4], angle: .1, distance: 5, height: 1 },
    { t: 4.4, look: [L.stella.x, 2.6, L.stella.z], angle: -.3, distance: 4.6, height: .6 },
    { t: 6.2, look: [-.2, 1.5, 1.5], angle: .2, distance: 4, height: .5 },
    { t: 7.3, look: along(.05), angle: FACE + .7, distance: 1.3, height: .05 },
    { t: 8.3, look: along(.2), angle: FACE + .9, distance: 1.8, height: .1 },
    { t: 9.2, look: along(.45), angle: FACE + 1.15, distance: 2.5, height: .2 },
    { t: 10.1, look: along(.7), angle: FACE + 1.35, distance: 3.2, height: .3 },
    { t: 11.2, look: along(.85), angle: FACE + 1.5, distance: 3.8, height: .4 },
    { t: 12.6, look: [-.2, 1.7, 1.5], angle: .3, distance: 5, height: 1 },
  ]),
});

export const TREEHOUSE_POSE = Object.freeze({
  ...pinocchioPose({ ...L.pinocchio, angle: -.3 }),
  orbitGround: clearRound(L.pinocchio, [{ ...TREE, r: 3.6, half: .62 }, { ...TREE.second, r: 2.2 }, { ...L.oak, r: 2.3 }]), // in front of the giant tree, the small tree and the oak
});

// Scene 5: Pinocchio played in the woods all afternoon. Stella asks if he went to
// school; he says yes, and his nose grows and grows (leaves, birds). He says sorry.
export function createTreehouseScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: TREEHOUSE_INTRO, ...TREEHOUSE_POSE });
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

  // Tap Pinocchio: he says yes, he went to school, and a camera moment plays
  // (NOSE_CINEMATIC): close up on his face, then back as his nose grows four times,
  // leaves at the third, birds at the fourth. Tap him again: "I'm sorry, I told a
  // lie", he hides his face, the birds fly off and his nose pops back.
  let lie = -1, grown = 0, confess = -1, growAt = GROW_AT;
  const pinocchioTarget = {
    ...pinocchio,
    cinematic: () => (story >= STEPS.settle && lie < 0 && grown === 0 && confess < 0 ? NOSE_CINEMATIC : null),
    onTap() {
      if (lie >= 0 || confess >= 0 || story < STEPS.settle) { sound('giggle'); return; } // mid-way (or while the opening tells it): a nervous giggle
      if (grown === 0) { growAt = GROW_AT; lie = 0; sound('yes'); stella.onTap(); return; }
      confess = 0; pinocchio.sorry(); sound('sorry');
    },
  };
  const story5 = {
    update(dt) {
      if (lie >= 0) {
        const before = lie;
        lie += dt;
        for (const at_ of growAt) if (before < at_ && lie >= at_) {
          pinocchio.nose.grow(); grown = pinocchio.nose.steps; sound('boing');
          if (grown === 3) { sound('leaves'); sparkles.emit(pinocchio.head.localToWorld(at.set(0, .2, .8)), { amount: 8, spread: .3, speed: .4, size: .06, life: 1.2, tint: 0x8fc070 }); }
          if (grown === 4) sound('sparrow');
        }
        if (lie > growAt[growAt.length - 1] + 1) lie = -1;
      }
      if (confess >= 0) {
        const before = confess;
        confess += dt;
        if (before < 1.2 && confess >= 1.2) {
          pinocchio.nose.pop(); grown = 0; sound('pop');
          sparkles.emit(pinocchio.head.localToWorld(at.set(0, 0, .5)), { amount: 14, spread: .4, speed: .9, size: .08, life: 1.2, tint: 0xe8c690 });
        }
        if (before < 1.8 && confess >= 1.8) { stella.onTap(); lightPath.show(); sound('fairy'); } // he told the truth: Stella lights the way home
        if (confess > 2.6) confess = -1;
      }
    },
    reset() { lie = confess = -1; grown = 0; growAt = GROW_AT; },
  };

  // The opening: Pinocchio skips through the woods, Stella floats down from her
  // window and asks, he lies and his nose grows, he says sorry and it pops back.
  const home = new THREE.Vector3(L.stella.x, 0, L.stella.z), window = treeHouse.windowPoint.clone().setY(treeHouse.windowPoint.y - L.stella.float - 1);
  const play = createPathMover(PLAY_PATH);
  const hold = (t, [a, b], edge) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
  const turnToward = (from, to, dt) => { const d = Math.atan2(Math.sin(to - from), Math.cos(to - from)); return Math.abs(d) <= dt * 3.4 ? to : from + Math.sign(d) * dt * 3.4; }; // calm turns
  let story = 0, heading = PLAY_PATH[0] && Math.atan2(PLAY_PATH[1][0] - PLAY_PATH[0][0], PLAY_PATH[1][2] - PLAY_PATH[0][2]), settled = false;
  const START_YAW = heading;
  const opening = {
    update(dt) {
      if (reducedMotion() && story < STEPS.settle) { story = STEPS.settle; heading = P.yaw; }
      const before = story;
      story += dt;
      const t = story, passed = step => before < step && t >= step;
      const down = smooth((t - STEPS.descend) / (STEPS.arrive - STEPS.descend));
      stella.root.position.lerpVectors(window, home, t < STEPS.descend ? 0 : down);
      stella.root.visible = t > 1.2;
      if (passed(STEPS.squirrel)) oak.onTap();
      if (passed(STEPS.ask) && !stella.busy) { stella.onTap(); sound('hello'); }
      if (passed(STEPS.lie)) { growAt = OPEN_GROW; lie = 0; sound('yes'); }
      if (passed(STEPS.confess)) { confess = 0; pinocchio.sorry(); sound('sorry'); }
      if (!settled) {
        const place = t < STEPS.skip[1] ? play.progress(smooth((t - STEPS.skip[0]) / (STEPS.skip[1] - STEPS.skip[0]))) : { position: PLAY_PATH[PLAY_PATH.length - 1], yaw: P.yaw };
        heading = turnToward(heading, place.yaw, dt);
        Object.assign(pinocchio.travel, { weight: 1, x: place.position[0], z: place.position[2], yaw: heading, skip: hold(t, STEPS.skip, .5) });
        if (t >= STEPS.settle && heading === P.yaw && lie < 0 && confess < 0 && !stella.busy && !pinocchio.busy) { settled = true; pinocchio.reset(); stella.reset(); }
      }
    },
    reset() { story = 0; settled = false; heading = START_YAW; },
  };

  const targets = [stellaTarget, pinocchioTarget, chirpTarget, woodcutter, badger, deer, treeHouse.lanterns, oak, mushrooms, stream];
  const things = [opening, story5, stella, pinocchio, chirp, woodcutter, badger, deer, treeHouse.lanterns, oak, mushrooms, stream, lightPath];
  mergeRigidParts(THREE, scene); // fewer draw calls on phones
  return template.complete({
    tapTargets: targets.map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music: MUSIC.treehouse,
    update(dt) {
      for (const thing of things) thing.update(dt);
      notes.update(dt);
      sparkles.update(dt);
    },
    reset() { sparkles.clear(); notes.clear(); for (const thing of things) thing.reset(); },
  });
}
