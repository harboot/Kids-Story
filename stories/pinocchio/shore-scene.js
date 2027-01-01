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
import { createShoreFilm } from './shore-watch.js';
import { mergeRigidParts } from './merge-parts.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { pinocchioPose } from './camera.js';
import { createBigBlue, createChirp, createMusicNotes, createPinocchio } from './characters.js';
import { createMoon, createStarrySky, createVillage } from './workshop.js';
import { createCrab, createFishermanBoat, createLighthouse, createMooredBoats, createNightLand, createSeaMaterial, createShoreDecor, createWaves } from './shore.js';
import { addPainted, grainTexture, lobeGeometry } from './finish.js';
import { createSunShadows } from './light.js';
import { createCloseUps } from './close-up.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'shore');
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const ease = (value, target, dt, rate = 7, speed = 2.4) => value + Math.max(-dt * speed, Math.min(dt * speed, (target - value) * Math.min(1, dt * rate)));
const lerp = (a, b, t) => a + (b - a) * t;
// A bright full-moon night by the sea (light enough to see everything).
export const MOONLIT = Object.freeze({ sand: 0xc8b890, wet: 0x8a8070, grass: 0x5a7a5a, sea: 0x3f7fa8, deep: 0x123048, sky: 0x24366e, horizon: 0x56609a, fog: 0x2a3a6a });

// Where things stand (world space). The beach runs along x; the sea lies toward -z
// (the shore line is at about z -1.4), the village is on the land behind (+z).
// The camera turns round Pinocchio on his rock (camera.js): keep tall things 8.5 away from him.
export const SHORE_LAYOUT = Object.freeze({
  shore: -1.4,
  pinocchio: { x: 1.2, z: -1.8, rock: .58, yaw: .5 }, // on a big rock in the shallows
  chirp: { x: 2.8, z: -.8, yaw: -.4 }, // on a small rock beside him
  whale: { x: -3, z: -31, yaw: Math.PI / 2, scale: 1.45, float: -.6, lift: .1 }, // far out, its belly under the water, its head a little up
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
// The opening, in step with the cinematic: he looks out to sea (hand over his eyes),
// Chirp hops down to his little rock and chirps the news, Big Blue rises and spouts,
// Pinocchio points, dives in and swims far out; (cut) back on his rock.
export const SHORE_STEPS = Object.freeze({ look: [0, 2.6], hop: [2, 4], chirp: 4.2, surface: 4.6, up: 5.4, spout: 5.6, point: [6.6, 7.8], dive: 7.6, cut: 11.5, settle: 13 });
// Pinocchio's long swim (the story tap; the opening's swim stays out): seconds into it.
export const SWIM = Object.freeze({ jump: .45, land: 1.1, out: [1.1, 4.2], far: 11, turn: [4.2, 4.9], home: [4.9, 7.2], climb: 7.2, back: 8 });
export const OPEN_SWIM = Object.freeze({ ...SWIM, out: [1.1, 26], far: 20.4, turn: [99, 99], home: [99, 99], climb: 99, back: 99 });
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

// Close-ups of the small and the far things (close-up.js).
export const SHORE_CLOSE_UPS = Object.freeze({
  'big-blue': { look: [W.x + 3.5, 1.9, W.z], angle: .25, distance: 12.5, height: 1.5, lead: 1.4, hold: 3, back: 1.7 },
  chirp: { look: [L.chirp.x, 1.05, L.chirp.z], angle: .2, distance: 2.2, height: .35 },
  crab: { look: [L.crab.x, .45, L.crab.z], angle: .6, distance: 2.3, height: .7 },
  moon: { look: [L.moon.x, L.moon.y, L.moon.z], angle: .2, distance: 27, height: -3, lead: 1.4, hold: 2.6, back: 1.7 },
  lighthouse: { look: [L.lighthouse.x, 6.4, L.lighthouse.z], angle: -.5, distance: 11, height: 1.2, lead: 1.3, hold: 2.6, back: 1.6 },
});

export const SHORE_POSE = pinocchioPose({ ...P, y: P.rock, angle: .25 });

// Scene 7: late at night Chirp brings the news that Geppetto's boat was swallowed by
// a giant whale. Pinocchio sees Big Blue in the moonlit sea and jumps in.
export function createShoreScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, ...SHORE_POSE });
  const kit = createSceneKit(THREE, scene);
  const { mesh } = kit;
  const { sun } = setupSceneLighting(THREE, scene, {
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
  const beach = createGroundMesh(THREE, {
    size: [160, 160], segments: [80, 80], name: 'Beach', height,
    tint(x, z, color) {
      const ripple = .07 * Math.sin(z * 5 + Math.sin(x * .7) * 2) + .05 * Math.sin(x * 1.3) * Math.sin(z * 1.7);
      if (z > 7 + Math.sin(x * .3) * 1.5) return color.copy(grass).lerp(sand, .15 + .1 * Math.sin(x * .8)).offsetHSL(0, 0, .03 * Math.sin(x * .9 + z * .6));
      return color.copy(sand).lerp(wet, .08 + Math.abs(ripple) + .8 * (1 - smooth((z + .1) / .9)));
    },
  });
  beach.material.map = grainTexture(THREE, { repeat: [60, 60] });
  scene.add(beach);
  // The sea: pale and green over the sand, deep blue farther out, with a silver sheen toward the moon.
  const water = createSeaMaterial(THREE, { color: MOONLIT.sea, emissive: MOONLIT.deep });
  const seaGeometry = new THREE.PlaneGeometry(300, 300, 60, 60).rotateX(-Math.PI / 2), seaAt = seaGeometry.attributes.position, seaTint = [], shallow = new THREE.Color(1.35, 1.4, 1.2), open = new THREE.Color(.86, .92, 1.02), silver = new THREE.Color(1.75, 1.6, 1.4), tint = new THREE.Color();
  for (let i = 0; i < seaAt.count; i++) { // (rows crowd together near the shore, where the colours change)
    const far = -(seaAt.getZ(i) - 150), z = -300 * (far / 300) ** 2.4, x = seaAt.getX(i) * (.35 + .65 * far / 300), off = Math.abs(x - z * L.moon.x / L.moon.z);
    seaAt.setX(i, x); seaAt.setZ(i, z + 150);
    tint.copy(open).lerp(shallow, 1 - smooth((-z - 1) / 9)).lerp(silver, .5 * smooth((-z - 8) / 20) * (1 - smooth(off / (5 - z * .09))));
    seaTint.push(tint.r, tint.g, tint.b);
  }
  seaGeometry.setAttribute('color', new THREE.Float32BufferAttribute(seaTint, 3));
  { const uv = seaGeometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, seaAt.getX(i) / 300, seaAt.getZ(i) / 300); }
  const sea = mesh(seaGeometry, water.material, 0, -.3, -150, 1, 1, 1);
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
  const glints = new THREE.InstancedMesh(new THREE.CircleGeometry(.14, 8).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf2f6ff }), glintCount);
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
        glints.setMatrixAt(i, matrix.compose(p.set(x, -.27, z), q, s.set(1 + k * 3, 1, .5 + k * .6).multiplyScalar(.2 + k)));
      });
      glints.instanceMatrix.needsUpdate = true;
      moon.root.scale.setScalar(1 + shine * .12);
      moon.smile.scale.set(1 + shine * .4, 1 + shine * 1.2, 1);
    },
    reset() { glintClock = shine = shineFor = 0; },
  };

  // The village on the land behind (lit windows), and dark hills beyond it.
  createVillage(ctx, { inner: 18, outer: 27, count: 20, seed: 3, night: true, clear: [[1.2, 3.2], [-3.2, -1.2]] });
  const moonAngle = Math.atan2(L.moon.x, L.moon.z), peaks = [];
  for (let k = 0; k < 22; k++) { // mountains all round in the distance (lower across the sea, none under the moon)
    const a = k / 22 * TAU + .1;
    if (Math.abs(Math.atan2(Math.sin(a - moonAngle), Math.cos(a - moonAngle))) < .4) continue;
    const seaward = Math.cos(a) < -.3, r = (seaward ? 84 : 66) + (k % 3) * 7, h = (seaward ? 11 : 20) + ((k * 7) % 5) * 2.6;
    peaks.push([Math.sin(a) * r, Math.cos(a) * r, h * (.9 + (k % 2) * .3), h]);
  }
  createNightLand(THREE, scene, { peaks, hills: [
    ...Array.from({ length: 9 }, (_, k) => { const a = -1.3 + k / 8 * 2.6; return [Math.sin(a) * 38, Math.cos(a) * 38, 9 + (k % 3) * 2, 5 + (k % 2) * 3, 7]; }),
    ...[-1, 1].flatMap(sx => [[sx * 30, -6, 8, 5, 10], [sx * 25, -12, 4, 2.6, 5]]), // headlands at both ends of the bay
  ] });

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
  whale.root.rotation.order = 'YXZ'; whale.root.rotation.x = -W.lift;
  whale.root.position.y = L.whale.float - 4; // under the sea until the opening brings it up

  // An empty little boat at anchor, rocking on the swell.
  const boat = createFishermanBoat(ctx, L.rowboat);

  // Pinocchio on a big rock in the shallows, Chirp on a little rock beside him.
  const notes = createMusicNotes(THREE, scene, { count: 10, color: 0xfff2a8 });
  const perch = addGroup(THREE, scene, 'Pinocchio on the rock', P.x, 0, P.z);
  const stone = (seed, at, size, color = 0x9094a8) => ({ geometry: lobeGeometry(THREE, seed, 2), color, low: 0x343a50, at, size });
  addPainted(THREE, perch, 'Big rock', [{ geometry: new THREE.CylinderGeometry(.62, .84, .78, 16, 3), color: 0x9ea2b6, low: 0x3a4056, at: [0, .18, 0] }, stone(3, [0, -.28, 0], [1.05, .72, .95]), stone(5, [.72, -.3, .34], [.5, .45, .42]), stone(8, [-.78, -.32, .2], [.42, .36, .4]), stone(4, [.25, .06, .62], [.34, .2, .26], 0x6f9a78)]);
  const pinocchio = createPinocchio({ ...ctx, notes }, { y: P.rock, yaw: P.yaw, alive: true, parent: perch });
  const turn = createRigRotator(pinocchio.character);
  const chirpRock = addGroup(THREE, scene, 'Chirp rock', L.chirp.x, 0, L.chirp.z, L.chirp.yaw);
  addPainted(THREE, chirpRock, 'Little rock', [{ geometry: new THREE.CylinderGeometry(.34, .5, .6, 14, 2), color: 0xa6aabc, low: 0x4a5068, at: [0, .25, 0] }, stone(6, [0, .02, 0], [.58, .42, .52]), stone(2, [-.42, 0, .2], [.24, .2, .22])]);
  const chirp = createChirp({ ...ctx, notes }, { x: 0, y: .55, z: 0, perch: false, parent: chirpRock });
  const chirpTarget = { ...chirp, object: chirpRock, hit: createHitBox(THREE, chirpRock, { radius: .72, y: .8, name: 'Chirp rock hit area' }),
    onTap() { chirp.onTap(); sound('chirp'); } };

  // Tap Pinocchio: he pulls his hat down tight and nods bravely, or he dives into
  // the sea ("splash!"), swims (wood floats) and climbs back onto his rock.
  // Every other tap (the first after the opening) is the story tap: a long swim out
  // toward Big Blue and back (SWIM, with SWIM_CINEMATIC).
  let mode = -1, act = 0, yaw = P.yaw, pitch = 0, swimClock = 0, splashed = false, climbed = false, plan = SWIM;
  let kicked = 0, swimNext = true, settled = false, lookYaw = null;
  const FLOAT = -.85; // his feet, when he swims
  pinocchio.root.rotation.order = 'YXZ';
  const w = { hat: 0, crouch: 0, dive: 0, swim: 0, look: 0, point: 0 }, want = { ...w };
  const startSwim = which => { plan = which; mode = 1; act = 0; splashed = climbed = false; sound('yes'); };
  const ready = () => settled && mode < 0 && !pinocchio.busy;
  const pinocchioTarget = {
    ...pinocchio, object: perch,
    cinematic: () => (!film.playing && !closeUps.playing && swimNext && ready() ? SWIM_CINEMATIC : null),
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
      if (d && t > D.jump && t <= D.land) { const u = (t - D.jump) / (D.land - D.jump); y = lerp(P.rock, FLOAT, u) + 1.1 * Math.sin(Math.PI * u); z = -2.4 * u; }
      else if (d && t > D.land && t <= D.climb) { y = FLOAT + Math.sin(swimClock * .8) * .05 * smooth((t - D.land) / .6) * (1 - smooth((t - D.climb + .5) / .5)); z = -2.4 - D.far * smooth(span(D.out)) * (1 - smooth(span(D.home))); } // out toward Big Blue, and home
      else if (d && t > D.climb && t <= D.back) { const u = (t - D.climb) / (D.back - D.climb); y = lerp(FLOAT, P.rock, u) + 1.1 * Math.sin(Math.PI * u); z = -2.4 * (1 - u); }
      // Head first off the rock, then lying in the water with his face out of it.
      pitch = ease(pitch, !d ? 0 : t > D.jump + .12 && t < D.land + .1 ? 1.3 : want.swim && t < D.climb - .25 ? .85 : 0, dt, 9, 4);
      pinocchio.root.rotation.x = pitch;
      pinocchio.root.position.set(0, y, z);
      pinocchio.root.rotation.y = yaw;
      if (d && t > D.land && !splashed) { splashed = true; sound('splash'); splash.emit(perch.localToWorld(at.set(0, -.3, -3.3)).setY(-.3), { amount: 40, speed: 3.4, spread: 1, size: .12 }); }
      if (d && t > D.climb && !climbed) { climbed = true; splash.emit(perch.localToWorld(at.set(0, -.3, -2.4)).setY(-.3), { amount: 12, speed: 2.2, spread: .6, size: .1 }); }
      if (w.swim > .5 && (kicked -= dt) < 0) { kicked = .32; splash.emit(perch.localToWorld(at.set(0, 0, z + (t < D.turn[0] ? .2 : -.2))).setY(-.3), { amount: 3, speed: 1.3, spread: .35, size: .06 }); } // his feet splash
      swimClock += dt * 5;
    },
    pose() {
      // Added on top of Pinocchio's own pose (after his update).
      const stroke = Math.sin(swimClock), calm = reducedMotion() ? .4 : 1;
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        // The crawl: one arm reaches out ahead while the other pulls back through the water.
        const reach = sign * stroke, over = Math.max(0, sign * Math.cos(swimClock));
        turn(`${side}Shoulder`, -2.3 * w.hat - 2.8 * w.dive * (1 - w.swim) - (1.45 + reach * 1.35 * calm) * w.swim, 0, sign * (.15 + over * .55 * calm) * w.swim);
        turn(`${side}Elbow`, -1.5 * w.hat - .1 * w.dive - (.2 + over * .8) * w.swim);
        turn(`${side}Hip`, -.6 * w.crouch + sign * Math.sin(swimClock * 2) * .32 * w.swim * calm);
        turn(`${side}Knee`, 1.1 * w.crouch + (.25 + .2 * sign * Math.cos(swimClock * 2) * calm) * w.swim);
      }
      // Story poses: a hand over his eyes (looking out to sea), pointing at Big Blue.
      turn('rightShoulder', -2.5 * w.look - 1.55 * w.point, 0, -.35 * w.look); turn('rightElbow', -2 * w.look - .15 * w.point);
      turn('head', .25 * w.hat * Math.max(0, Math.sin(act * 5)) - .75 * w.swim + .5 * w.dive * (1 - w.swim), .22 * stroke * w.swim * calm, 0);
    },
    reset() { mode = -1; act = 0; swimNext = true; plan = SWIM; yaw = P.yaw; pitch = kicked = 0; swimClock = 0; pinocchio.root.rotation.x = 0; for (const key of Object.keys(w)) w[key] = want[key] = 0; },
  };

  // The opening: he looks out to sea, Chirp hops down from the village with the news,
  // Big Blue rises and spouts, he points, dives in and swims far out; (cut) back on his rock.
  const S = SHORE_STEPS;
  const chirpPath = [[3.8, 4.2], [3.4, 1.2], [L.chirp.x, L.chirp.z]];
  const chirpHome = chirp.root.position.clone(), local = new THREE.Vector3();
  const towardWhale = Math.atan2(W.x - P.x, W.z - P.z) + TAU, towardChirp = Math.atan2(L.chirp.x - P.x, L.chirp.z - P.z);
  const range = (t, [a, b], edge = .7) => smooth((t - a) / edge) * (1 - smooth((t - b + edge) / edge));
  // The story, played by the film (shore-watch.js); at rest it has all happened.
  let story = 0, filmAt = 0;
  const opening = {
    update(dt) {
      const before = story;
      story = film.playing ? filmAt : story + dt;
      const t = story, passed = step => before < step && t >= step;
      whale.root.position.y = W.float - 4 * (1 - smooth((t - S.surface) / (S.up - S.surface)));
      // Where Pinocchio looks: out to sea, at Chirp, at Big Blue (then his own way).
      lookYaw = t < S.settle ? (t < S.chirp - .6 ? Math.PI : t < S.surface + .15 ? towardChirp : towardWhale) : null;
      if (before === 0) yaw = lookYaw ?? P.yaw;
      want.look = t < S.settle ? range(t, S.look) : 0;
      want.point = t < S.settle ? range(t, S.point, .6) : 0;
      // Chirp hops down the village path to his little rock.
      if (t < S.hop[1] + .1) {
        const u = Math.max(0, Math.min(1, (t - S.hop[0]) / (S.hop[1] - S.hop[0]))), k = u * 2, i = Math.min(1, Math.floor(k)), f = k - i;
        const [ax, az] = chirpPath[i], [bx, bz] = chirpPath[i + 1], x = ax + (bx - ax) * f, z = az + (bz - az) * f;
        chirpRock.updateMatrixWorld();
        chirpRock.worldToLocal(local.set(x, 0, z));
        const hops = u > 0 && u < 1 ? Math.abs(Math.sin(u * Math.PI * 11)) * .3 : 0;
        chirp.root.position.set(local.x, lerp(height(x, z), chirpHome.y, smooth((u - .8) / .2)) + hops, local.z);
        chirp.root.rotation.y = u < 1 ? Math.atan2(bx - ax, bz - az) - L.chirp.yaw : 0;
      } else if (before < S.hop[1] + .1 + dt) { chirp.root.position.copy(chirpHome); chirp.root.rotation.y = 0; }
      if (passed(S.hop[0] + .1)) sound('boing');
      if (passed(S.chirp) && !chirp.busy) chirpTarget.onTap();
      if (passed(S.spout)) whale.onTap();
      if (passed(S.dive)) startSwim(OPEN_SWIM);
      if (passed(S.cut) && !film.playing && mode === 1) { mode = -1; act = 0; plan = SWIM; } // (the camera is out at Big Blue)
      if (!settled && t >= S.settle && mode < 0) settled = true;
    },
    reset() { // at rest: the news told, Big Blue up, Pinocchio back on his rock
      story = S.settle; settled = true; lookYaw = null; yaw = P.yaw; want.look = want.point = 0;
      chirp.root.position.copy(chirpHome); chirp.root.rotation.y = 0; whale.root.position.y = W.float;
    },
  };

  const closeUps = createCloseUps({ ready: () => !film.playing && ready() });
  const targets = [whale, pinocchioTarget, chirpTarget, crab, moonTarget, lighthouse, waves].map(target => (SHORE_CLOSE_UPS[target.id] ? closeUps.wrap(target, SHORE_CLOSE_UPS[target.id]) : target));
  const rippling = { update: dt => water.flow(reducedMotion() ? dt * .4 : dt), reset: () => water.reset() };
  const things = [closeUps, rippling, opening, diving, whale, pinocchio, chirp, boat, moored, crab, moonTarget, lighthouse, waves];
  const film = createShoreFilm({
    crab, moon: moonTarget, hero: pinocchio, chirp, bigBlue: whale, pinocchio: L.pinocchio, whale: W,
    at: seconds => { filmAt = seconds; },
    start() { // before Chirp arrives, Big Blue still under the sea
      sparkles.clear(); notes.clear();
      for (const thing of things) thing.reset();
      story = 0; filmAt = 0; settled = false;
      opening.update(0);
    },
  });
  mergeRigidParts(THREE, scene); // fewer draw calls on phones
  opening.reset();
  things.push(createSunShadows(ctx, sun, { center: [.6, -.2], half: 8, intensity: .6 }));
  return Object.assign(template.complete({
    tapTargets: targets.map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music: MUSIC.shore,
    update(dt) {
      for (const thing of things) thing.update(dt);
      diving.pose();
      notes.update(dt);
      sparkles.update(dt);
      splash.update(dt);
    },
    reset() { film.reset(); sparkles.clear(); notes.clear(); for (const thing of things) thing.reset(); opening.reset(); },
  }), { watch: film });
}
