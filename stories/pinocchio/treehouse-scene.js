import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox } from '../../core/story-scene.js';
import { addGroup } from '../../core/geometry.js';
import { hold, smooth, turnToward } from '../../core/story-timeline.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createPathMover } from '../../core/path-mover.js';
import { createGroundMesh } from '../../core/terrain.js';
import { metadata } from './metadata.js';
import { FILM_GROW, FILM_POP, createTreehouseFilm } from './treehouse-watch.js';
import { mergeRigidParts } from './merge-parts.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { clearRound, pinocchioPose } from './camera.js';
import { createChirp, createMusicNotes, createPinocchio, createStella } from './characters.js';
import { cypressGeometry } from './workshop-scene.js';
import { createSunShadows } from './light.js';
import { createCloseUps } from './close-up.js';
import { createHalo } from './finish.js';
import { createDeer, createForest, createMushrooms, mushroomGeometry, createOakWithSquirrel, createStream, createTreeHouse } from './woods.js';
import { createVillager } from './folk.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'treehouse');
// A golden late afternoon in the woods.
export const AFTERNOON = Object.freeze({ moss: 0x82a04a, earth: 0x9c8450, sunny: 0xc4c05c, path: 0xc8a870, sky: 0x9ab8d8, horizon: 0xffc888, fog: 0xf0d0a0 });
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

// The story (user, 2026-12-14: it tells the whole scene, nose and all): Pinocchio
// skips through the woods past the oak (0.6 to 3.6 s), Stella floats down from her
// window (3.5 to 5.5), she asks (6), he says yes and his nose grows four times
// (OPEN_GROW after the lie at 6.4), he says sorry (11.4), the nose pops back (12.6)
// and Stella lights the way home (13.2); play starts with his nose short again.
export const TREEHOUSE_STEPS = Object.freeze({ squirrel: .4, skip: [.6, 3.6], descend: 3.5, arrive: 5.5, ask: 6, lie: 6.4, confess: 11.4, settle: 14.2 });
const STEPS = TREEHOUSE_STEPS;
export const OPEN_GROW = Object.freeze([1.2, 2.1, 3, 3.9]); // after the lie, a little quicker than a tap's
const POP_AT = 1.2;
export const PLAY_PATH = Object.freeze([[-3.6, 0, -.8], [-3.3, 0, 1.6], [-1.9, 0, 2.9], [-.2, 0, 3], [L.pinocchio.x, 0, L.pinocchio.z]]);

// The nose cinematic (played from the current camera on a tap on Pinocchio, and back):
// a close-up of his face, then the camera steps back, round toward his profile, as
// the nose grows (at GROW_AT seconds), so the whole long nose and the birds fit.
const WATCHING = .48; // (the film) until then he looks at the squirrel, story seconds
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

/** Where the camera goes for a tap on something small, high up or far off (close-up.js). */
export const TREEHOUSE_CLOSE_UPS = Object.freeze({
  squirrel: { look: [L.oak.x + Math.sin(L.oak.yaw) * .9, 1.75, L.oak.z + Math.cos(L.oak.yaw) * .9], angle: L.oak.yaw + .1, distance: 2, height: .25 },
  mushrooms: { look: [L.mushrooms.x, .7, L.mushrooms.z], angle: -.5, distance: 2.8, height: .9 },
  stream: { look: [L.stream(.62)[0], .4, L.stream(.62)[1]], angle: 1.8, distance: 2.7, height: 1 },
  deer: { look: [L.deer.x, 1.1, L.deer.z], angle: -1.2, distance: 3.4, height: .6 },
  lanterns: { look: [0, TREE.deck - .2, TREE.z + 2.5], angle: -.15, distance: 4, height: -.5 },
  woodcutter: { look: [L.woodcutter.x, 1.25, L.woodcutter.z], angle: L.woodcutter.yaw + .25, distance: 3, height: .3 },
  badger: { look: [L.badger.x, 1.2, L.badger.z], angle: L.badger.yaw - .2, distance: 2.9, height: .3 },
});

export const TREEHOUSE_POSE = Object.freeze({
  ...pinocchioPose({ ...L.pinocchio, angle: -.3 }),
  orbitGround: clearRound(L.pinocchio, [{ ...TREE, r: 3.6, half: .62 }, { ...TREE.second, r: 2.2 }, { ...L.oak, r: 2.3 }]), // in front of the giant tree, the small tree and the oak
});

// Scene 5: Pinocchio played in the woods all afternoon. Stella asks if he went to
// school; he says yes, and his nose grows and grows (leaves, birds). He says sorry.
export function createTreehouseScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, ...TREEHOUSE_POSE });
  const kit = createSceneKit(THREE, scene);
  const { sun } = setupSceneLighting(THREE, scene, {
    sky: AFTERNOON.sky, fog: [26, 80], fogColor: AFTERNOON.fog,
    hemisphere: [0xffecc8, 0x6e7040, 1.5],
    sun: { color: 0xffc27a, intensity: 2.9, position: [-12, 9.5, 10] }, // the low sun slanting in
  });
  const sound = createStorySound(audio);
  const sparkles = createSparkles(THREE, scene, { count: 90 });
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  const at = new THREE.Vector3();

  // Ground: moss and earth, a sandy path toward the village.
  const moss = new THREE.Color(AFTERNOON.moss), earth = new THREE.Color(AFTERNOON.earth), sunny = new THREE.Color(AFTERNOON.sunny), sand = new THREE.Color(AFTERNOON.path);
  const { from, to } = L.lightPath;
  const onPath = (x, z) => {
    const dx = to[0] - from[0], dz = to[1] - from[1], t = Math.max(0, Math.min(1, ((x - from[0]) * dx + (z - from[1]) * dz) / (dx * dx + dz * dz)));
    return Math.hypot(x - from[0] - dx * t, z - from[1] - dz * t) < .9 && x > from[0] - .5;
  };
  scene.add(createGroundMesh(THREE, {
    size: [100, 100], segments: [110, 110], name: 'Forest floor ground', flatShading: false,
    tint(x, z, color) {
      if (onPath(x, z)) return color.copy(sand).lerp(earth, (Math.sin(x * 3.1) * Math.sin(z * 2.7) + 1) * .15);
      const patch = Math.sin(x * .6 + Math.sin(z * .4)) * Math.sin(z * .55 + Math.sin(x * .3)), under = Math.max(0, 1 - Math.hypot(x - TREE.x, z - TREE.z) / 5); // bare earth under the giant tree
      return color.copy(moss).lerp(earth, Math.min(.9, .18 + .2 * Math.max(0, -patch) + under * .6)).lerp(sunny, .5 * Math.max(0, patch) * (1 - under)); // patches of sunlight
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
  const clear = [[L.pinocchio, 1.3], [L.stella, 1.2], [L.chirp, .9], [L.oak, 1.9], [L.mushrooms, 1.2], [L.deer, 1.5], [L.woodcutter, 1.1], [L.badger, 1], [TREE, 3.1], [{ x: TREE.second.x, z: TREE.second.z }, 1.2]];
  const free = (x, z) => !onPath(x, z) && !clear.some(([p, r]) => Math.hypot(x - p.x, z - p.z) < r) && !PLAY_PATH.some(([px, , pz]) => Math.hypot(x - px, z - pz) < .7)
    && Math.abs(x - L.stream((z + 14) / 28)[0]) > 1.35;
  const forest = createForest(ctx, { inner: 17.5, outer: 34, count: 78, cypress: cypressGeometry(THREE), free });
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
  const stella = createStella({ ...ctx, onSparkle: point => sparkles.emit(point, { amount: 3, spread: .1, speed: .4, size: .07, life: 1.2, tint: 0xfff2a8 }) }, { ...L.stella, expressive: true });
  const fairyLight = createHalo(THREE, stella.root, { color: 0xbff8e8, size: 3.2, opacity: .22, position: [0, 1.9, -.2] });
  const perch = addGroup(THREE, scene, 'Chirp mushroom', L.chirp.x, 0, L.chirp.z, L.chirp.yaw);
  const perchCap = new THREE.Mesh(mushroomGeometry(THREE, { h: .5, r: .42, cap: 0xf0a848, shade: 0xb86a28, spots: 7 }), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  perchCap.name = 'Chirp mushroom body';
  perch.add(perchCap);
  const chirp = createChirp({ ...ctx, notes }, { x: 0, y: .77, z: 0, perch: false, parent: perch });
  const chirpTarget = { ...chirp, object: perch, hit: createHitBox(THREE, perch, { radius: .72, y: .8, name: 'Chirp mushroom hit area' }) };

  // Stella's light path: glowing dots along the path home to the village. Her tap
  // makes them light up in a wave running toward the village.
  const COUNT = L.lightPath.count, spot = new THREE.Object3D(), tint = new THREE.Color();
  const dots = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.07, 1), new THREE.MeshBasicMaterial({ color: 0xffe890, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), COUNT);
  dots.name = 'Light path dots';
  dots.frustumCulled = false; dots.raycast = () => {};
  scene.add(dots);
  let pathClock = -1, twinkle = 0;
  const lightPath = {
    show() { pathClock = 0; },
    update(dt) {
      twinkle += dt * (reducedMotion() ? .4 : 1);
      if (pathClock >= 0) { pathClock += dt; if (pathClock > 3.2) pathClock = -1; }
      for (let k = 0; k < COUNT; k++) { // little lights that hover; a wave of light runs along them
        const t = k / (COUNT - 1), glow = pathClock >= 0 ? Math.max(0, 1 - Math.abs(pathClock * 1.2 - t * 2.2) * 1.6) : 0;
        spot.position.set(from[0] + (to[0] - from[0]) * t, .3 + glow * .22 + Math.sin(twinkle * 1.4 + k * 1.9) * .05, from[1] + (to[1] - from[1]) * t + Math.sin(t * 7) * .3);
        spot.scale.setScalar(1 + glow * 1.8 + Math.sin(twinkle * 2.1 + k) * .12); spot.updateMatrix();
        dots.setMatrixAt(k, spot.matrix);
        dots.setColorAt(k, tint.setScalar(.35 + glow * .65));
      }
      dots.instanceMatrix.needsUpdate = dots.instanceColor.needsUpdate = true;
    },
    reset() { pathClock = -1; },
  };
  lightPath.update(0);
  const stellaTarget = { ...stella, onTap() { stella.onTap(); lightPath.show(); sound('fairy'); } };

  // Tap Pinocchio: he says yes, he went to school, and a camera moment plays
  // (NOSE_CINEMATIC): close up on his face, then back as his nose grows four times,
  // leaves at the third, birds at the fourth. Tap him again: "I'm sorry, I told a
  // lie", he hides his face, the birds fly off and his nose pops back.
  let lie = -1, grown = 0, confess = -1, growAt = GROW_AT, popAt = POP_AT; // (popAt: seconds after "I'm sorry")
  const pinocchioTarget = {
    ...pinocchio,
    cinematic: () => (!film.playing && !closeUps.playing && story >= STEPS.settle && lie < 0 && grown === 0 && confess < 0 ? NOSE_CINEMATIC : null),
    onTap() {
      if (lie >= 0 || confess >= 0 || story < STEPS.settle) { sound('giggle'); return; } // mid-way (or while the opening tells it): a nervous giggle
      if (grown === 0) { growAt = GROW_AT; lie = 0; sound('yes'); stella.onTap(); return; }
      confess = 0; popAt = POP_AT; pinocchio.sorry(); sound('sorry');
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
        if (before < popAt && confess >= popAt) {
          pinocchio.nose.pop(); grown = 0; sound('pop');
          sparkles.emit(pinocchio.head.localToWorld(at.set(0, 0, .5)), { amount: 14, spread: .4, speed: .9, size: .08, life: 1.2, tint: 0xe8c690 });
        }
        if (before < popAt + .6 && confess >= popAt + .6) { if (!film.playing) stella.onTap(); lightPath.show(); sound('fairy'); } // he told the truth: Stella lights the way home
        if (confess > popAt + 1.4) confess = -1;
      }
    },
    reset() { lie = confess = -1; grown = 0; growAt = GROW_AT; popAt = POP_AT; },
  };

  // The story: Pinocchio skips through the woods, Stella floats down from her window
  // and asks, he lies and his nose grows, he says sorry and it pops back (played by
  // the film, treehouse-watch.js; at rest it has all happened).
  const home = new THREE.Vector3(L.stella.x, 0, L.stella.z), window = treeHouse.windowPoint.clone().setY(treeHouse.windowPoint.y - L.stella.float - 1);
  const play = createPathMover(PLAY_PATH);
  let story = 0, filmAt = 0, heading = PLAY_PATH[0] && Math.atan2(PLAY_PATH[1][0] - PLAY_PATH[0][0], PLAY_PATH[1][2] - PLAY_PATH[0][2]), settled = false;
  const START_YAW = heading, OAK_YAW = toward(PLAY_PATH[0][0], PLAY_PATH[0][2], [L.oak.x, L.oak.z]);
  const opening = {
    update(dt) {
      const before = story;
      story = film.playing ? filmAt : story + dt;
      const t = story, passed = step => before < step && t >= step;
      const down = smooth((t - STEPS.descend) / (STEPS.arrive - STEPS.descend));
      stella.root.position.lerpVectors(window, home, t < STEPS.descend ? 0 : down);
      stella.root.visible = t >= STEPS.descend;
      stella.root.scale.setScalar(.3 + .7 * smooth((t - STEPS.descend) / .8)); // small as a firefly in her window
      if (passed(STEPS.squirrel)) oak.onTap();
      if (passed(STEPS.ask)) { if (!film.playing && !stella.busy) stella.onTap(); sound('hello'); }
      if (passed(STEPS.lie)) { growAt = film.playing ? FILM_GROW : OPEN_GROW; lie = 0; sound('yes'); }
      if (passed(STEPS.confess)) { confess = 0; popAt = film.playing ? FILM_POP : POP_AT; pinocchio.sorry(); sound('sorry'); }
      if (!settled) {
        const place = t < STEPS.skip[1] ? play.progress(smooth((t - STEPS.skip[0]) / (STEPS.skip[1] - STEPS.skip[0]))) : { position: PLAY_PATH[PLAY_PATH.length - 1], yaw: P.yaw };
        const turning = heading;
        heading = turnToward(heading, film.playing && t < WATCHING ? OAK_YAW : place.yaw, dt, 3.4); // first he watches the squirrel
        const stepping = Math.min(1, Math.abs(turning - heading) / Math.max(dt, 1e-4) / 2) * (1 - hold(t, STEPS.skip, .5));
        Object.assign(pinocchio.travel, { weight: 1, x: place.position[0], z: place.position[2], yaw: heading, skip: hold(t, STEPS.skip, .5), walk: pinocchio.travel.walk + (stepping - pinocchio.travel.walk) * Math.min(1, dt * 8) });
        if (!film.playing && t >= STEPS.settle && heading === P.yaw && lie < 0 && confess < 0 && !stella.busy && !pinocchio.busy) { settled = true; pinocchio.reset(); stella.reset(); }
      }
    },
    reset() { // at rest: he has told the truth, Stella beside him
      story = STEPS.settle; settled = true; heading = P.yaw;
      stella.root.scale.setScalar(1);
      stella.root.position.copy(home); stella.root.visible = true;
    },
  };

  const closeUps = createCloseUps({ ready: () => !film.playing && story >= STEPS.settle && lie < 0 && confess < 0 });
  const targets = [stellaTarget, pinocchioTarget, chirpTarget, woodcutter, badger, deer, treeHouse.lanterns, oak, mushrooms, stream]
    .map(target => (TREEHOUSE_CLOSE_UPS[target.id] ? closeUps.wrap(target, TREEHOUSE_CLOSE_UPS[target.id]) : target));
  const things = [opening, story5, stella, pinocchio, chirp, woodcutter, badger, deer, treeHouse.lanterns, oak, mushrooms, stream, lightPath];
  for (const one of [woodcutter, badger]) one.gaze = pinocchio.root;
  const film = createTreehouseFilm({
    chirp, oak, others: [woodcutter, badger, deer], hero: pinocchio, fairy: stella, pinocchio: L.pinocchio, stella: L.stella, nose: FACE,
    at: seconds => { filmAt = seconds; },
    start() { // before he meets Stella
      sparkles.clear(); notes.clear();
      for (const thing of things) thing.reset();
      story = 0; filmAt = 0; settled = false; heading = OAK_YAW;
    },
  });
  mergeRigidParts(THREE, scene); // fewer draw calls on phones
  const shadows = createSunShadows(ctx, sun, { center: [0, .2], half: 9.5, height: 1, intensity: .62 });
  things.push(closeUps, forest, shadows);
  opening.reset();
  return Object.assign(template.complete({
    tapTargets: targets.map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music: MUSIC.treehouse,
    update(dt) {
      for (const thing of things) thing.update(dt);
      notes.update(dt);
      sparkles.update(dt);
    },
    reset() { film.reset(); sparkles.clear(); notes.clear(); for (const thing of things) thing.reset(); opening.reset(); },
  }), { watch: film });
}
