import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox } from '../../core/story-scene.js';
import { addGroup } from '../../core/geometry.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createSplash } from '../../core/effects/splash.js';
import { createGroundMesh } from '../../core/terrain.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { seededRandom } from '../../core/random.js';
import { metadata } from './metadata.js';
import { mergeRigidParts } from './merge-parts.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { pinocchioPose } from './camera.js';
import { createBigBlue, createChirp, createMusicNotes, createPinocchio } from './characters.js';
import { createMoon, createStarrySky, createVillage } from './workshop.js';
import { createCrab, createFishermanBoat, createLighthouse, createMooredBoats, createShoreDecor, createWaves } from './shore.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'shore');
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const ease = (value, target, dt, rate = 7, speed = 2.4) => value + Math.max(-dt * speed, Math.min(dt * speed, (target - value) * Math.min(1, dt * rate)));
const lerp = (a, b, t) => a + (b - a) * t;
// A bright full-moon night by the sea (light enough to see everything).
export const MOONLIT = Object.freeze({ sand: 0xc8b890, wet: 0x8a8070, grass: 0x5a7a5a, sea: 0x2a4a8a, sky: 0x24366e, horizon: 0x56609a, fog: 0x2a3a6a });

// Where things stand (world space). The beach runs along x; the sea lies toward -z
// (the shore line is at about z -1.4), the village is on the land behind (+z).
// The camera turns round Pinocchio on his rock (camera.js): keep tall things 8.5 away from him.
export const SHORE_LAYOUT = Object.freeze({
  shore: -1.4,
  pinocchio: { x: 1.2, z: -1.8, rock: .58, yaw: .5 }, // on a big rock in the shallows
  chirp: { x: 2.8, z: -.8, yaw: -.4 }, // on a small rock beside him
  whale: { x: -3, z: -31, yaw: Math.PI / 2, scale: 1.45, float: -1.2 }, // far out, its belly under the water
  lighthouse: { x: 14, z: -14 },
  rowboat: { x: 5.6, z: -6.2, yaw: -.5 }, // an empty little boat at anchor
  crab: { x: -2.6, z: 1.2, yaw: .7 },
  moored: [{ x: -6.4, z: -3.4, yaw: .4 }, { x: -8.4, z: -2.6, yaw: .9 }, { x: 7.8, z: -3.6, yaw: -.6 }],
  moon: { x: -14, y: 22, z: -62 },
  boulders: [[-4, -1, 1.1], [-3.2, -1.7, .8], [3.6, -1.2, 1], [4.6, -.6, .7], [-9.6, -.5, 1.6], [-11.2, .6, 1.3], [10.4, -.4, 1.5], [12, .8, 1.8], [-12.6, -1.6, 1.4], [13, -1.5, 1.2]],
  lanterns: [[-2.2, 2.8], [5.6, 1.8], [-6.8, 5.2]],
});
const L = SHORE_LAYOUT;
const P = L.pinocchio;

const W = L.whale;
/**
 * The 13-second cinematic follows the story text: Pinocchio on his rock looking out
 * to sea, Chirp hopping down from the village with the news, Big Blue rising and
 * spouting under the moon, Pinocchio's brave face as he points, then low over the
 * water after him as he swims far out toward the whale (cut: back on his rock).
 */
export const SHORE_INTRO = Object.freeze({
  duration: 13, absolute: true,
  keys: Object.freeze([
    { t: 0, look: [P.x, 1.4, P.z], angle: .6, distance: 4, height: 1.6 },
    { t: 2.2, look: [2.8, .8, 0], angle: .3, distance: 5, height: 1.6 },
    { t: 4.2, look: [W.x, 2, W.z], angle: .2, distance: 16, height: 3 },
    { t: 5.7, look: [W.x, 3, W.z + 2], angle: -.25, distance: 13, height: 2.6 },
    { t: 7.2, look: [P.x, 1.8, P.z], angle: .35, distance: 2.4, height: .3 },
    { t: 8.6, look: [P.x, .6, P.z - 4], angle: .2, distance: 5.6, height: 2 },
    { t: 10.2, look: [P.x, .4, P.z - 12], angle: 0, distance: 6, height: 1.8 },
    { t: 11.1, look: [W.x, 2, W.z], angle: .1, distance: 14, height: 2.6 },
  ]),
});
// The opening, in step with the cinematic: he looks out to sea (hand over his eyes),
// Chirp hops down to his little rock and chirps the news, Big Blue rises and spouts,
// Pinocchio points, dives in and swims far out; (cut) back on his rock.
export const SHORE_STEPS = Object.freeze({ look: [0, 2.6], hop: [2, 4], chirp: 4.2, surface: 3.6, up: 5.4, spout: 5.6, point: [6.6, 7.8], dive: 7.6, cut: 11.5, settle: 13 });
// Pinocchio's long swim (the story tap; the opening's swim stays out): seconds into it.
export const SWIM = Object.freeze({ jump: .45, land: 1.1, out: [1.1, 4.2], far: 11, turn: [4.2, 4.9], home: [4.9, 7.2], climb: 7.2, back: 8 });
export const OPEN_SWIM = Object.freeze({ ...SWIM, far: 14, turn: [99, 99], home: [99, 99], climb: 99, back: 99 });
// The camera on the story tap: behind him as he dives, low over the water after him,
// behind him toward Big Blue, then back with him to his rock.
export const SWIM_CINEMATIC = Object.freeze({
  duration: 8.8, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1.2, look: [P.x, .8, P.z - 3], angle: .4, distance: 4, height: 2 },
    { t: 3.2, look: [P.x, .2, P.z - 11], angle: 0, distance: 6, height: 1.6 },
    { t: 4.8, look: [W.x, 2, W.z], angle: .1, distance: 18, height: 2.4 },
    { t: 6.8, look: [P.x, .6, P.z - 5], angle: .3, distance: 5, height: 1.8 },
  ]),
});

export const SHORE_POSE = pinocchioPose({ ...P, y: P.rock, angle: .25 });

// Scene 7: late at night Chirp brings the news that Geppetto's boat was swallowed by
// a giant whale. Pinocchio sees Big Blue in the moonlit sea and jumps in.
export function createShoreScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: SHORE_INTRO, ...SHORE_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte } = kit;
  setupSceneLighting(THREE, scene, {
    sky: MOONLIT.sky, fog: [36, 110], fogColor: MOONLIT.fog,
    hemisphere: [0xb4c2ff, 0x5a5a7a, 2],
    sun: { color: 0xd0dcff, intensity: 1.5, position: [-8, 14, -20] }, // the full moon
  });
  const sound = createStorySound(audio);
  const sparkles = createSparkles(THREE, scene, { count: 90 });
  const splash = createSplash(THREE, scene, { count: 110 });
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  const at = new THREE.Vector3();

  // Sand sloping down under the sea; grass behind the beach toward the village.
  const sand = new THREE.Color(MOONLIT.sand), wet = new THREE.Color(MOONLIT.wet), grass = new THREE.Color(MOONLIT.grass);
  const height = (x, z) => (z >= 0 ? 0 : z > -4.5 ? -1.3 * smooth(-z / 4.5) : -1.3 - Math.min(1, (-z - 4.5) * .1));
  scene.add(createGroundMesh(THREE, {
    size: [160, 160], segments: [80, 80], name: 'Beach', height,
    tint(x, z, color) {
      if (z > 7 + Math.sin(x * .3) * 1.5) return color.copy(grass).lerp(sand, .15 + .1 * Math.sin(x * .8));
      if (z < 0) return color.copy(wet);
      return color.copy(sand).lerp(wet, (Math.sin(x * 1.3) * Math.sin(z * 1.7) + 1) * .08);
    },
  }));
  const sea = mesh(new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: MOONLIT.sea, emissive: 0x0e1a44, flatShading: true }), 0, -.3, -150);
  sea.name = 'Sea';

  // The night sky, stars and the full moon over the sea; a silver path of glints
  // on the water runs toward it. Tap the moon: it shines brighter, the path glows.
  const domeGeometry = new THREE.SphereGeometry(95, 24, 12), low = new THREE.Color(MOONLIT.horizon), high = new THREE.Color(MOONLIT.sky), c = new THREE.Color(), colors = [];
  const dp = domeGeometry.attributes.position;
  for (let i = 0; i < dp.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, dp.getY(i) / 30))); colors.push(c.r, c.g, c.b); }
  domeGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(domeGeometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Night sky';
  dome.renderOrder = -1;
  scene.add(dome);
  createStarrySky(THREE, scene, { count: 150, seed: 9 });
  const moon = createMoon(THREE, scene, { ...L.moon, radius: 3.4 });
  const random = seededRandom(12), glintCount = 90;
  const glints = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.14, 0).scale(1, .2, 1), new THREE.MeshBasicMaterial({ color: 0xf2f6ff }), glintCount);
  glints.name = 'Moon glints';
  glints.raycast = () => {};
  const toMoon = new THREE.Vector2(L.moon.x, L.moon.z).normalize();
  const glintSpots = Array.from({ length: glintCount }, (_, i) => {
    const path = i < 55, r = path ? 4 + random() * 55 : 6 + random() * 40, side = (random() - .5) * (path ? .6 + r * .08 : 60);
    return { x: toMoon.x * r - toMoon.y * side, z: Math.min(-2.2, toMoon.y * r + toMoon.x * side), phase: random() * TAU, rate: .7 + random(), path };
  });
  scene.add(glints);
  const matrix = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
  let glintClock = 0, shine = 0, shineFor = 0;
  const moonTarget = {
    id: 'moon', object: moon.root, hit: moon.hit,
    onTap() { shineFor = 2.4; sound('moonShine'); },
    update(dt) {
      glintClock += dt;
      shineFor = Math.max(0, shineFor - dt);
      shine = ease(shine, shineFor > 0 ? 1 : 0, dt, 4, 2);
      glintSpots.forEach(({ x, z, phase, rate, path }, i) => {
        const k = Math.max(0, Math.sin(glintClock * rate + phase)) * (1 + (path ? shine * 1.5 : 0));
        glints.setMatrixAt(i, matrix.compose(p.set(x, -.27, z), q, s.set(1 + k * 2, 1, 1 + k * 2).multiplyScalar(.2 + k)));
      });
      glints.instanceMatrix.needsUpdate = true;
      moon.root.scale.setScalar(1 + shine * .12);
      moon.smile.scale.set(1 + shine * .4, 1 + shine * 1.2, 1);
    },
    reset() { glintClock = shine = shineFor = 0; },
  };

  // The village on the land behind (lit windows), and dark hills beyond it.
  createVillage(ctx, { inner: 18, outer: 27, count: 20, seed: 3, night: true, clear: [[1.2, 3.2], [-3.2, -1.2]] });
  const hill = matte(0x34445e);
  for (let k = 0; k < 9; k++) { const a = -1.3 + k / 8 * 2.6; mesh(kit.round, hill, Math.sin(a) * 38, -1, Math.cos(a) * 38, 9 + (k % 3) * 2, 5 + (k % 2) * 3, 7, scene); }
  for (const sx of [-1, 1]) mesh(kit.round, hill, sx * 30, -1.5, -6, 8, 5, 10, scene); // headlands at both ends of the bay
  // Big mountains all round in the distance (lower across the sea, none under the moon).
  const rock = [0x3a4a6e, 0x34405f, 0x445478].map(matte), snow = matte(0xdfe6f6);
  const moonAngle = Math.atan2(L.moon.x, L.moon.z);
  for (let k = 0; k < 22; k++) {
    const a = k / 22 * Math.PI * 2 + .1;
    if (Math.abs(Math.atan2(Math.sin(a - moonAngle), Math.cos(a - moonAngle))) < .4) continue;
    const seaward = Math.cos(a) < -.3, r = (seaward ? 84 : 66) + (k % 3) * 7;
    const h = (seaward ? 11 : 20) + ((k * 7) % 5) * 2.6, w = h * (.9 + (k % 2) * .3);
    const peak = mesh(new THREE.ConeGeometry(w, h, 6 + (k % 3), 1), rock[k % 3], Math.sin(a) * r, h / 2 - 1.5, Math.cos(a) * r, 1, 1, 1, scene);
    peak.rotation.y = k;
    mesh(new THREE.ConeGeometry(w * .3, h * .3, 6 + (k % 3), 1), snow, Math.sin(a) * r, h * .85 - 1.5 + .02, Math.cos(a) * r, 1, 1, 1, scene).rotation.y = k;
  }

  // The shore: lighthouse, boats, waves, boulders and beach things.
  createShoreDecor(ctx, { boulders: L.boulders, lanterns: L.lanterns, clear: (x, z) => Math.hypot(x - L.crab.x, z - L.crab.z) < 1.2 });
  const lighthouse = createLighthouse(ctx, { ...L.lighthouse, aim: [L.whale.x, L.whale.z] });
  const moored = createMooredBoats(ctx, L.moored);
  const waves = createWaves(ctx, { from: -14, to: 14, shore: L.shore, out: -5.5, splash: point => splash.emit(point, { amount: 4, speed: 2.4, spread: .5, size: .09 }) });
  const crab = createCrab(ctx, L.crab);

  // Big Blue out in the moonlit sea (main: the largest figure).
  const whale = createBigBlue({ ...ctx,
    onSpout: point => sparkles.emit(point, { amount: 26, spread: 1.4, speed: 1, size: .12, life: 1.8, tint: 0xe8f6ff }),
    onSplash: point => { splash.emit(at.set(point.x, -.3, point.z), { amount: 30, speed: 4, spread: 1.6, size: .2 }); },
  }, L.whale);
  whale.root.position.y = L.whale.float - 3; // under the sea until the opening brings it up

  // An empty little boat at anchor, rocking on the swell.
  const boat = createFishermanBoat(ctx, L.rowboat);

  // Pinocchio on a big rock in the shallows, Chirp on a little rock beside him.
  const notes = createMusicNotes(THREE, scene, { count: 10, color: 0xfff2a8 });
  const perch = addGroup(THREE, scene, 'Pinocchio on the rock', P.x, 0, P.z);
  mesh(kit.round, matte(0x6a6a7a), 0, -.2, 0, .85, .8, .75, perch);
  mesh(kit.round, matte(0x5a5a6a), .5, -.3, .3, .45, .5, .4, perch);
  const pinocchio = createPinocchio({ ...ctx, notes }, { y: P.rock, yaw: P.yaw, alive: true, parent: perch });
  const turn = createRigRotator(pinocchio.character);
  const chirpRock = addGroup(THREE, scene, 'Chirp rock', L.chirp.x, 0, L.chirp.z, L.chirp.yaw);
  mesh(kit.round, matte(0x7a7a8a), 0, .1, 0, .5, .5, .45, chirpRock);
  const chirp = createChirp({ ...ctx, notes }, { x: 0, y: .55, z: 0, perch: false, parent: chirpRock });
  const chirpTarget = { ...chirp, object: chirpRock, hit: createHitBox(THREE, chirpRock, { radius: .72, y: .8, name: 'Chirp rock hit area' }),
    onTap() { chirp.onTap(); sound('chirp'); } };

  // Tap Pinocchio: he pulls his hat down tight and nods bravely, or he dives into
  // the sea ("splash!"), swims (wood floats) and climbs back onto his rock.
  // Every other tap (the first after the opening) is the story tap: a long swim out
  // toward Big Blue and back (SWIM, with SWIM_CINEMATIC).
  let mode = -1, act = 0, yaw = P.yaw, swimClock = 0, splashed = false, climbed = false, plan = SWIM;
  let swimNext = true, settled = false, lookYaw = null;
  const w = { hat: 0, crouch: 0, dive: 0, swim: 0, look: 0, point: 0 }, want = { ...w };
  const startSwim = which => { plan = which; mode = 1; act = 0; splashed = climbed = false; sound('yes'); };
  const ready = () => settled && mode < 0 && !pinocchio.busy;
  const pinocchioTarget = {
    ...pinocchio, object: perch,
    cinematic: () => (swimNext && ready() ? SWIM_CINEMATIC : null),
    onTap() {
      if (mode === 1) { pinocchio.onTap(); return; } // mid-swim: a happy wave from the water
      if (swimNext && ready()) { swimNext = false; startSwim(SWIM); return; }
      swimNext = true; mode = 0; act = 0; sound('hatTug');
    },
  };
  const diving = {
    update(dt) {
      if (mode >= 0) act += dt;
      if (mode === 0 && act > 2.2) mode = -1;
      if (mode === 1 && act > plan.back) mode = -1;
      const t = act, d = mode === 1, D = plan;
      want.hat = mode === 0 ? hold(t / 2.2, 0, .8) : 0;
      want.crouch = d ? hold(t, 0, D.jump, .15) : 0;
      want.dive = d && t > D.jump - .1 && t < D.land + .15 ? 1 : 0;
      want.swim = d && t > D.land && t < D.climb ? 1 : 0;
      for (const key of Object.keys(w)) w[key] = ease(w[key], want[key], dt, 6, 1.7);
      yaw = ease(yaw, d ? (t < D.turn[0] ? Math.PI : 0) : lookYaw ?? P.yaw, dt, 5, 4);
      // Where he is (in the rock's space): on the rock, in a leap, in the water, climbing back.
      let y = P.rock, z = 0;
      const span = ([a, b]) => Math.max(0, Math.min(1, (t - a) / (b - a)));
      if (d && t > D.jump && t <= D.land) { const u = (t - D.jump) / (D.land - D.jump); y = lerp(P.rock, -1.15, u) + 1.3 * Math.sin(Math.PI * u); z = -2.4 * u; }
      else if (d && t > D.land && t <= D.climb) { y = -1.15 + Math.sin(swimClock * .8) * .05; z = -2.4 - D.far * smooth(span(D.out)) * (1 - smooth(span(D.home))); } // out toward Big Blue, and home
      else if (d && t > D.climb && t <= D.back) { const u = (t - D.climb) / (D.back - D.climb); y = lerp(-1.15, P.rock, u) + 1.1 * Math.sin(Math.PI * u); z = -2.4 * (1 - u); }
      pinocchio.root.position.set(0, y, z);
      pinocchio.root.rotation.y = yaw;
      if (d && t > D.land && !splashed) { splashed = true; sound('splash'); splash.emit(perch.localToWorld(at.set(0, -.3, -2.4)).setY(-.3), { amount: 26, speed: 3.4, spread: 1, size: .13 }); }
      if (d && t > D.climb && !climbed) { climbed = true; splash.emit(perch.localToWorld(at.set(0, -.3, -2.4)).setY(-.3), { amount: 12, speed: 2.2, spread: .6, size: .1 }); }
      swimClock += dt * 5;
    },
    pose() {
      // Added on top of Pinocchio's own pose (after his update).
      const stroke = Math.sin(swimClock), calm = reducedMotion() ? .4 : 1;
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -2.3 * w.hat - 2.6 * w.dive - (1.5 + sign * stroke * .9 * calm) * w.swim, 0, 0);
        turn(`${side}Elbow`, -1.5 * w.hat - .2 * w.dive - .5 * w.swim);
        turn(`${side}Hip`, -.6 * w.crouch + sign * stroke * .3 * w.swim * calm);
        turn(`${side}Knee`, 1.1 * w.crouch + .3 * w.swim);
      }
      // Story poses: a hand over his eyes (looking out to sea), pointing at Big Blue.
      turn('rightShoulder', -2.5 * w.look - 1.55 * w.point, 0, -.35 * w.look); turn('rightElbow', -2 * w.look - .15 * w.point);
      turn('head', .25 * w.hat * Math.max(0, Math.sin(act * 5)) - .3 * w.swim, 0, 0);
    },
    reset() { mode = -1; act = 0; swimNext = true; plan = SWIM; yaw = P.yaw; swimClock = 0; for (const key of Object.keys(w)) w[key] = want[key] = 0; },
  };

  // The opening: he looks out to sea, Chirp hops down from the village with the news,
  // Big Blue rises and spouts, he points, dives in and swims far out; (cut) back on his rock.
  const S = SHORE_STEPS;
  const chirpPath = [[3.8, 4.2], [3.4, 1.2], [L.chirp.x, L.chirp.z]];
  const chirpHome = chirp.root.position.clone(), local = new THREE.Vector3();
  const towardWhale = Math.atan2(W.x - P.x, W.z - P.z) + TAU, towardChirp = Math.atan2(L.chirp.x - P.x, L.chirp.z - P.z);
  const range = (t, [a, b], edge = .7) => smooth((t - a) / edge) * (1 - smooth((t - b + edge) / edge));
  let story = 0;
  const opening = {
    update(dt) {
      if (reducedMotion() && story < S.settle) story = S.settle;
      const before = story;
      story += dt;
      const t = story, passed = step => before < step && t >= step;
      whale.root.position.y = W.float - 3 * (1 - smooth((t - S.surface) / (S.up - S.surface)));
      // Where Pinocchio looks: out to sea, at Chirp, at Big Blue (then his own way).
      lookYaw = t < S.settle ? (t < S.chirp - .6 ? Math.PI : t < S.up ? towardChirp : towardWhale) : null;
      if (before === 0) yaw = lookYaw ?? P.yaw;
      want.look = t < S.settle ? range(t, S.look) : 0;
      want.point = t < S.settle ? range(t, S.point, .6) : 0;
      // Chirp hops down the village path to his little rock.
      if (t < S.hop[1] + .1) {
        const u = Math.max(0, Math.min(1, (t - S.hop[0]) / (S.hop[1] - S.hop[0]))), k = u * 2, i = Math.min(1, Math.floor(k)), f = k - i;
        const [ax, az] = chirpPath[i], [bx, bz] = chirpPath[i + 1], x = ax + (bx - ax) * f, z = az + (bz - az) * f;
        chirpRock.updateMatrixWorld();
        chirpRock.worldToLocal(local.set(x, 0, z));
        const hops = u > 0 && u < 1 ? Math.abs(Math.sin(u * Math.PI * 7)) * .35 : 0;
        chirp.root.position.set(local.x, lerp(height(x, z), chirpHome.y, smooth((u - .8) / .2)) + hops, local.z);
        chirp.root.rotation.y = u < 1 ? Math.atan2(bx - ax, bz - az) - L.chirp.yaw : 0;
      } else if (before < S.hop[1] + .1 + dt) { chirp.root.position.copy(chirpHome); chirp.root.rotation.y = 0; }
      if (passed(S.hop[0] + .1)) sound('boing');
      if (passed(S.chirp) && !chirp.busy) chirpTarget.onTap();
      if (passed(S.spout)) whale.onTap();
      if (passed(S.dive) && !reducedMotion()) startSwim(OPEN_SWIM);
      if (passed(S.cut) && mode === 1) { mode = -1; act = 0; plan = SWIM; } // (the camera is out at Big Blue)
      if (!settled && t >= S.settle && mode < 0) settled = true;
    },
    reset() { story = 0; settled = false; lookYaw = null; chirp.root.position.copy(chirpHome); chirp.root.rotation.y = 0; },
  };

  const targets = [whale, pinocchioTarget, chirpTarget, crab, moonTarget, lighthouse, waves];
  const things = [opening, diving, whale, pinocchio, chirp, boat, moored, crab, moonTarget, lighthouse, waves];
  mergeRigidParts(THREE, scene); // fewer draw calls on phones
  return template.complete({
    tapTargets: targets.map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music: MUSIC.shore,
    update(dt) {
      for (const thing of things) thing.update(dt);
      diving.pose();
      notes.update(dt);
      sparkles.update(dt);
      splash.update(dt);
    },
    reset() { sparkles.clear(); notes.clear(); for (const thing of things) thing.reset(); },
  });
}
