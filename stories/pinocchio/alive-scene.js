import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { smooth, span, turnToward } from '../../core/story-timeline.js';
import { createPathMover } from '../../core/path-mover.js';
import { metadata } from './metadata.js';
import { mergeRigidParts } from './merge-parts.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createChirp, createGeppetto, createMusicNotes, createPinocchio, createStardust, createStella, starGeometry } from './characters.js';
import { createCandle } from './workshop.js';
import { createHalo } from './finish.js';
import { createCloseUps } from './close-up.js';
import { NIGHT, WORKSHOP_CLOSE_UPS, WORKSHOP_LAYOUT, WORKSHOP_VIEW, buildWorkshopSet, createWorkshopShadows } from './workshop-scene.js';
import { createAliveFilm } from './alive-watch.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'alive');
const R = WORKSHOP_LAYOUT.room;
const WINDOW = { x: R.x, y: 2.05, z: R.z - R.depth / 2 };

// Where things stand (world space), in scene 1's workshop at night.
export const ALIVE_LAYOUT = Object.freeze({
  pinocchio: { x: .4, z: -.75, yaw: .15 }, // on the floor now, among the shavings
  geppetto: { x: 1.95, z: -1.45, yaw: -.95 }, // woken up, in his nightcap
  stella: { x: -1.35, z: -1.25, yaw: .55, float: .55, wings: 3.1 },
  chirp: { x: .25, y: .99, z: -2.05, yaw: .3 }, // on two books on the workbench
  candle: { x: 1.3, y: .53, z: -.4 }, // on the stool
  starFrom: [-9, 13, -24], // where the falling star starts, high in the night sky
});
const A = ALIVE_LAYOUT;

// Geppetto dozes on the barrel behind his spot, then stands up when he wakes.
const [fx, fz] = [Math.sin(A.geppetto.yaw), Math.cos(A.geppetto.yaw)];
export const SEAT = Object.freeze({ x: A.geppetto.x - fx * .45, z: A.geppetto.z - fz * .45, h: .68 });

// Where Geppetto goes to see his boy alive, in front of Pinocchio.
export const MEET_SPOT = Object.freeze({ x: 1.1, z: -.9 });

// Small things with a camera moment of their own (close-up.js): the set's, and Chirp.
export const ALIVE_CLOSE_UPS = Object.freeze({
  ...WORKSHOP_CLOSE_UPS,
  chirp: Object.freeze({ look: [A.chirp.x, A.chirp.y + .55, A.chirp.z], angle: -.62, distance: 1.9, height: .2 }),
});

// A camera moment for Pinocchio's lively dance (each tap once he is alive): from the
// current camera to a close-up of him dancing, and back.
const AP = ALIVE_LAYOUT.pinocchio;
export const DANCE_CINEMATIC = Object.freeze({
  duration: 4.4, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1, look: [AP.x, .75, AP.z], angle: AP.yaw + .25, distance: 2, height: .25 },
    { t: 2.4, look: [AP.x, .8, AP.z], angle: AP.yaw - .2, distance: 1.9, height: .2 },
    { t: 3.2, look: [AP.x, .8, AP.z], angle: AP.yaw - .3, distance: 2, height: .25 },
  ]),
});

// The story tap on Stella (every other tap, beside Pinocchio's dance close-up): she
// flies once round Pinocchio, touches him with her wand again and he dances; the
// camera goes from her to the wand's touch and back to her.
export const MAGIC = Object.freeze({ fly: [.4, 5.4], touch: 3.2, end: 6.2 });
export const MAGIC_CINEMATIC = Object.freeze({
  duration: 7, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1.6, look: [-.5, 1.4, -1], angle: -.2, distance: 4.6, height: .6 },
    { t: 3.4, look: [AP.x, 1, AP.z], angle: .1, distance: 3.6, height: .4 },
    { t: 5.4, look: [A.stella.x, 1.6, A.stella.z], angle: -.3, distance: 4.6, height: .6 },
  ]),
});

// Scene 2: at night Stella the star fairy brings Pinocchio to life.
export function createAliveScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, target: WORKSHOP_VIEW.target, position: WORKSHOP_VIEW.position, turnLimit: WORKSHOP_LAYOUT.turnLimit });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: NIGHT.sky, fog: [30, 95], fogColor: NIGHT.fog,
    hemisphere: [0x9aaae0, 0x4a4a60, 1.35], // a bright moonlit night: everything stays easy to see
    sun: { color: 0xc8d8ff, intensity: 1.4, position: [-8, 9, -12] },
  });
  const sound = createStorySound(audio);
  const sparkles = createSparkles(THREE, scene, { count: 90 });
  const at = new THREE.Vector3();
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  const set = buildWorkshopSet(ctx, { night: true, barrel: SEAT });

  // The magic: stardust swirling round the room, and a candle on the stool.
  const stardust = createStardust(THREE, scene, { x: 0, y: 1.6, z: -1.3, radius: 2.6 });
  const candle = createCandle(ctx, A.candle);
  const notes = createMusicNotes(THREE, scene, { count: 12, color: 0x4a6ab0 });

  const pinocchio = createPinocchio(ctx, { ...A.pinocchio, alive: false, lively: true }); // once alive, a tap = a lively dance
  const geppetto = createGeppetto({ ...ctx, notes }, { ...A.geppetto, carve: false, night: true, expressive: true });
  const chirp = createChirp({ ...ctx, notes }, A.chirp);
  const stella = createStella({ ...ctx, onSparkle: point => sparkles.emit(point, { amount: 3, spread: .1, speed: .4, size: .07, life: 1.2, tint: 0xfff2a8 }) }, { ...A.stella, expressive: true });
  createHalo(THREE, stella.wandStar, { color: 0xffe9a0, size: .5, opacity: .55 });
  const aura = createHalo(THREE, stella.root, { color: 0x8fe8d8, size: 2.3, opacity: .22, position: [0, A.stella.float + .8, -.2] });
  createHalo(THREE, candle.object, { color: 0xffb860, size: .9, opacity: .4, position: [0, .45, 0] });
  const toys = [set.shelf, set.horse, set.marionettes];

  // The falling star that becomes Stella.
  const comet = new THREE.Mesh(starGeometry(THREE, .35, .15, .08), new THREE.MeshBasicMaterial({ color: 0xfff2a8, fog: false }));
  comet.name = 'Falling star';
  comet.raycast = () => {};
  createHalo(THREE, comet, { color: 0xffe9a0, size: 2.6, opacity: .8 });
  scene.add(comet);
  const stellaHome = new THREE.Vector3(A.stella.x, 0, A.stella.z);
  const film = createAliveFilm({ pinocchio, geppetto, stella, chirp, comet, stardust, sound, layout: A, meet: MEET_SPOT, seat: SEAT, window: WINDOW,
    sparkle: (point, amount = 12, tint = 0xfff2a8, size = .09) => sparkles.emit(point, { amount, spread: .45, speed: 1, size, life: 1.7, tint }),
    start() { // the night before the magic
      sparkles.clear();
      for (const thing of things) thing.reset?.();
      pinocchio.setAlive(false);
    } });
  let clock = 0, trail = 0;
  const magic = {
    update(dt) {
      clock += dt;
      aura.material.opacity = .2 + Math.sin(clock * 1.7) * .05;
      trail -= dt;
      if (comet.visible && trail <= 0) { trail = .08; sparkles.emit(comet.position, { amount: 3, spread: .15, speed: .3, size: .1, life: 1.1, tint: 0xfff2a8 }); }
    },
    reset() { // at rest: the magic done, Pinocchio alive and Stella in the room
      clock = trail = 0; lastMoment = -99; magicNext = true; flight = -1;
      comet.visible = false; comet.scale.setScalar(1);
      stella.root.visible = true; stella.root.scale.setScalar(1); stella.root.position.copy(stellaHome);
      pinocchio.setAlive(true);
    },
  };

  // Stella's tap: she twirls, sprinkles stardust, and every toy on the shelf and the
  // floor comes alive for a moment.
  // Every other tap after the opening: her magic again (MAGIC_CINEMATIC), a flight
  // once round Pinocchio and a touch of her wand.
  const closeUps = createCloseUps({ ready: () => !film.playing && flight < 0 });
  let magicNext = true, flight = -1;
  const loop = createPathMover([[A.stella.x, 0, A.stella.z], [-.6, 0, -.1], [AP.x + .2, 0, AP.z + .75], [AP.x + .9, 0, AP.z], [AP.x + .3, 0, AP.z - .8], [-.5, 0, -1.6], [A.stella.x, 0, A.stella.z]]);
  const flying = {
    update(dt) {
      if (flight < 0) return;
      const before = flight;
      flight += dt;
      const u = smooth(span(flight, MAGIC.fly)), { position, yaw } = loop.progress(u);
      const lift = Math.sin(Math.PI * u) * .5;
      stella.root.position.set(position[0], lift, position[2]);
      if (flight > MAGIC.fly[0] && flight < MAGIC.fly[1]) stella.root.rotation.y = turnToward(stella.root.rotation.y, yaw, dt);
      else stella.root.rotation.y = turnToward(stella.root.rotation.y, A.stella.yaw, dt);
      if (before < MAGIC.touch && flight >= MAGIC.touch) {
        stardust.burst(); sound('awaken');
        if (!pinocchio.busy) pinocchio.onTap();
        sparkles.emit(pinocchio.head.getWorldPosition(at), { amount: 24, spread: .5, speed: 1, size: .09, life: 1.6, tint: 0xfff2a8 });
      }
      if (flight > MAGIC.end) { flight = -1; stella.root.position.copy(stellaHome); stella.root.rotation.y = A.stella.yaw; }
    },
    reset() { stella.root.rotation.y = A.stella.yaw; },
  };
  const magicReady = () => !film.playing && flight < 0 && !stella.busy && !closeUps.playing;
  const stellaTarget = {
    ...stella,
    cinematic: () => (magicNext && magicReady() ? MAGIC_CINEMATIC : null),
    onTap() {
      if (magicNext && magicReady()) { flight = 0; magicNext = false; stella.onTap(); return; }
      if (flight < 0) magicNext = true;
      stella.onTap(); stardust.burst(); for (const toy of toys) toy.onTap();
    },
  };
  // Tap Pinocchio (once alive): a lively dance with a close-up camera moment.
  let lastMoment = -99;
  const pinocchioTarget = {
    ...pinocchio,
    cinematic() {
      if (film.playing || clock - lastMoment < DANCE_CINEMATIC.duration || flight >= 0 || closeUps.playing) return null; // not twice at once, nor during Stella's magic
      lastMoment = clock;
      return DANCE_CINEMATIC;
    },
  };
  const targets = [stellaTarget, pinocchioTarget, chirp, geppetto, candle, ...set.targets].map(target => (ALIVE_CLOSE_UPS[target.id] ? closeUps.wrap(target, ALIVE_CLOSE_UPS[target.id]) : target));
  mergeRigidParts(THREE, scene); // fewer draw calls on phones
  const shadows = createWorkshopShadows(ctx, { color: 0xbccaff, intensity: 1.15 });
  const things = [magic, flying, stella, pinocchio, chirp, geppetto, candle, stardust, set, closeUps, shadows];
  magic.reset();
  return Object.assign(template.complete({
    tapTargets: targets.map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music: MUSIC.alive,
    update(dt) {
      for (const thing of things) thing.update?.(dt);
      notes.update(dt);
      sparkles.update(dt);
    },
    reset() { sparkles.clear(); notes.clear(); for (const thing of things) thing.reset?.(); film.reset(); },
  }), { watch: film });
}

