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
import { createStorySound, music } from './audio.js';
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
// Everything tall stays inside r 9 or beyond r 16, clear of the camera ring.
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

/**
 * The 10-second cinematic follows the story text: from the night sky down over the
 * glittering sea, Big Blue surfaces and spouts under the moon, the lighthouse beam
 * sweeps the waves, the camera turns back to the shore, a close-up of Pinocchio's
 * brave face, then he jumps into the sea.
 */
export const SHORE_INTRO = Object.freeze({
  duration: 10,
  keys: Object.freeze([
    { t: 0, look: [L.whale.x, 2, L.whale.z], angle: .1, distance: 15, height: 11 },
    { t: 2.4, look: [L.whale.x, 1.5, L.whale.z], angle: .45, distance: 12, height: 3.8 },
    { t: 4.2, look: [L.whale.x, 3.5, L.whale.z + 2], angle: -.3, distance: 12, height: 2.6 },
    { t: 6.2, look: [6, 1, -8], angle: .9, distance: 9, height: 3.2 },
    { t: 7.4, look: [P.x, 1.8, P.z], angle: .35, distance: 2.4, height: .3 },
    { t: 8.8, look: [P.x, .8, P.z - 1.6], angle: 1.25, distance: 5.6, height: 2 },
  ]),
});
// The opening, in step with the cinematic.
export const SHORE_STEPS = Object.freeze({ surface: 1.2, up: 3.4, spout: 4, chirp: 6.3, dive: 8.4 });
// Pinocchio's dive (a tap, or the end of the opening): seconds into the sequence.
export const DIVE = Object.freeze({ jump: .45, land: 1.1, climb: 2.4, back: 3.2 });

// Scene 7: late at night Chirp brings the news that Geppetto's boat was swallowed by
// a giant whale. Pinocchio sees Big Blue in the moonlit sea and jumps in.
export function createShoreScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: SHORE_INTRO, target: [0, 1.4, -1], position: [0, 4.6, 10.5] });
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
  let mode = -1, act = 0, next = 0, yaw = P.yaw, swimClock = 0, splashed = false, climbed = false;
  const w = { hat: 0, crouch: 0, dive: 0, swim: 0 }, want = { ...w };
  const startDive = () => { mode = 1; act = 0; splashed = climbed = false; sound('yes'); };
  const pinocchioTarget = {
    ...pinocchio, object: perch,
    onTap() {
      if (mode === 1) { pinocchio.onTap(); return; } // mid-dive: a happy wave from the water
      if (next === 0) { mode = 0; act = 0; sound('hatTug'); } else startDive();
      next = 1 - next;
    },
  };
  const diving = {
    update(dt) {
      if (mode >= 0) act += dt;
      if (mode === 0 && act > 2.2) mode = -1;
      if (mode === 1 && act > DIVE.back) mode = -1;
      const t = act, d = mode === 1;
      want.hat = mode === 0 ? hold(t / 2.2, 0, .8) : 0;
      want.crouch = d ? hold(t, 0, DIVE.jump, .15) : 0;
      want.dive = d && t > DIVE.jump - .1 && t < DIVE.land + .15 ? 1 : 0;
      want.swim = d && t > DIVE.land && t < DIVE.climb ? 1 : 0;
      for (const key of Object.keys(w)) w[key] = ease(w[key], want[key], dt, 6, 1.7);
      yaw = ease(yaw, d && t < DIVE.climb ? Math.PI : d ? 0 : P.yaw, dt, 5, 4);
      // Where he is (in the rock's space): on the rock, in a leap, in the water, climbing back.
      let y = P.rock, z = 0;
      if (d && t > DIVE.jump && t <= DIVE.land) { const u = (t - DIVE.jump) / (DIVE.land - DIVE.jump); y = lerp(P.rock, -1.15, u) + 1.3 * Math.sin(Math.PI * u); z = -2.4 * u; }
      else if (d && t > DIVE.land && t <= DIVE.climb) { y = -1.15 + Math.sin(swimClock * .8) * .05; z = -2.4 - .6 * Math.sin(Math.PI * (t - DIVE.land) / (DIVE.climb - DIVE.land)); }
      else if (d && t > DIVE.climb && t <= DIVE.back) { const u = (t - DIVE.climb) / (DIVE.back - DIVE.climb); y = lerp(-1.15, P.rock, u) + 1.1 * Math.sin(Math.PI * u); z = -2.4 * (1 - u); }
      pinocchio.root.position.set(0, y, z);
      pinocchio.root.rotation.y = yaw;
      if (d && t > DIVE.land && !splashed) { splashed = true; sound('splash'); splash.emit(perch.localToWorld(at.set(0, -.3, -2.4)).setY(-.3), { amount: 26, speed: 3.4, spread: 1, size: .13 }); }
      if (d && t > DIVE.climb && !climbed) { climbed = true; splash.emit(perch.localToWorld(at.set(0, -.3, -2.4)).setY(-.3), { amount: 12, speed: 2.2, spread: .6, size: .1 }); }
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
      turn('head', .25 * w.hat * Math.max(0, Math.sin(act * 5)) - .3 * w.swim, 0, 0);
    },
    reset() { mode = -1; act = 0; next = 0; yaw = P.yaw; swimClock = 0; for (const key of Object.keys(w)) w[key] = want[key] = 0; },
  };

  // The opening: Big Blue rises out of the sea and spouts, Chirp chirps the news,
  // and Pinocchio dives in.
  let story = 0;
  const opening = {
    update(dt) {
      if (reducedMotion() && story < SHORE_STEPS.up) story = SHORE_STEPS.up;
      const before = story;
      story += dt;
      whale.root.position.y = L.whale.float - 3 * (1 - smooth((story - SHORE_STEPS.surface) / (SHORE_STEPS.up - SHORE_STEPS.surface)));
      const passed = step => before < step && story >= step;
      if (passed(SHORE_STEPS.spout)) whale.onTap();
      if (passed(SHORE_STEPS.chirp)) chirpTarget.onTap();
      if (passed(SHORE_STEPS.dive) && !reducedMotion()) { startDive(); next = 0; }
    },
    reset() { story = 0; },
  };

  const targets = [whale, pinocchioTarget, chirpTarget, crab, moonTarget, lighthouse, waves];
  const things = [opening, diving, whale, pinocchio, chirp, boat, moored, crab, moonTarget, lighthouse, waves];
  mergeRigidParts(THREE, scene); // fewer draw calls on phones
  return template.complete({
    tapTargets: targets.map(({ id, object, hit, onTap }) => ({ id, object, pickObject: object, hitArea: hit, onTap })),
    music,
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
