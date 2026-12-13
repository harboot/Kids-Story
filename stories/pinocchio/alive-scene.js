import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { metadata } from './metadata.js';
import { mergeRigidParts } from './merge-parts.js';
import { createStorySound, music } from './audio.js';
import { createChirp, createGeppetto, createMusicNotes, createPinocchio, createStardust, createStella, starGeometry } from './characters.js';
import { createCandle } from './workshop.js';
import { NIGHT, WORKSHOP_LAYOUT, WORKSHOP_VIEW, buildWorkshopSet } from './workshop-scene.js';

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

/**
 * The 10-second cinematic follows the story text: a star falls slowly from the night
 * sky to the round window, Stella flies in leaving a trail of sparkles, close on her
 * wand touching Pinocchio, then back to see him jump up and Geppetto wake.
 */
export const ALIVE_INTRO = Object.freeze({
  duration: 10,
  keys: Object.freeze([
    { t: 0, look: [-4, 7, -14], angle: .2, distance: 18, height: 1.5 },
    { t: 2.6, look: [WINDOW.x, WINDOW.y, WINDOW.z], angle: -.1, distance: 6.6, height: .6 },
    { t: 5.2, look: [A.pinocchio.x - .3, 1.4, A.pinocchio.z], angle: -.3, distance: 4.4, height: .4 },
    { t: 7.8, look: [.6, 1.3, -1.4], angle: .35, distance: 6.4, height: 1.3 },
  ]),
});

// The magic happens on its own as the scene opens (the cinematic shows it): the star
// falls (0 to 2.6 s), Stella flies in through the window (to 3.6 s), her wand touches
// Pinocchio and he comes alive (5 s), and Geppetto wakes up (6.6 s).
const STEPS = Object.freeze({ fall: 2.6, enter: 3.6, touch: 4.4, alive: 5, wake: 6.6 });
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };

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

// Scene 2: at night Stella the star fairy brings Pinocchio to life.
export function createAliveScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: ALIVE_INTRO, target: WORKSHOP_VIEW.target, position: WORKSHOP_VIEW.position, turnLimit: WORKSHOP_LAYOUT.turnLimit });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: NIGHT.sky, fog: [30, 95], fogColor: NIGHT.fog,
    hemisphere: [0x9aaae0, 0x4a4a60, 1.7], // a bright moonlit night: everything stays easy to see
    sun: { color: 0xc8d8ff, intensity: 1.4, position: [-8, 9, -12] },
  });
  const sound = createStorySound(audio);
  const sparkles = createSparkles(THREE, scene, { count: 90 });
  const at = new THREE.Vector3();
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  const set = buildWorkshopSet(ctx, { night: true });

  // The magic: stardust swirling round the room, and a candle on the stool.
  const stardust = createStardust(THREE, scene, { x: 0, y: 1.6, z: -1.3, radius: 2.6 });
  const candle = createCandle(ctx, A.candle);
  const notes = createMusicNotes(THREE, scene, { count: 12, color: 0x4a6ab0 });

  const pinocchio = createPinocchio(ctx, { ...A.pinocchio, alive: false, lively: true }); // once alive, a tap = a lively dance
  const geppetto = createGeppetto({ ...ctx, notes }, { ...A.geppetto, carve: false, night: true });
  const chirp = createChirp({ ...ctx, notes }, A.chirp);
  const stella = createStella({ ...ctx, onSparkle: point => sparkles.emit(point, { amount: 3, spread: .1, speed: .4, size: .07, life: 1.2, tint: 0xfff2a8 }) }, A.stella);
  const toys = [set.shelf, set.horse, set.marionettes];

  // The falling star that becomes Stella.
  const comet = new THREE.Mesh(starGeometry(THREE, .35, .15, .08), new THREE.MeshBasicMaterial({ color: 0xfff2a8, fog: false }));
  comet.name = 'Falling star';
  comet.raycast = () => {};
  scene.add(comet);
  const stellaHome = new THREE.Vector3(A.stella.x, 0, A.stella.z);
  const starFrom = new THREE.Vector3(...A.starFrom), windowIn = new THREE.Vector3(WINDOW.x, WINDOW.y, WINDOW.z - .4), windowOut = new THREE.Vector3(WINDOW.x, WINDOW.y, WINDOW.z + .5);
  const stellaAt = new THREE.Vector3(A.stella.x, A.stella.float + 1, A.stella.z);
  let story = 0, trail = 0, done = { touch: false, alive: false, wake: false };
  const magic = {
    update(dt) {
      if (reducedMotion() && story < STEPS.alive) story = STEPS.alive - .01;
      story += dt;
      // The falling star: a slow arc down to the window, then in through it.
      if (story < STEPS.enter) {
        const fall = smooth(story / STEPS.fall), enter = smooth((story - STEPS.fall) / (STEPS.enter - STEPS.fall));
        if (story < STEPS.fall) comet.position.lerpVectors(starFrom, windowIn, fall).setY(starFrom.y + (windowIn.y - starFrom.y) * Math.sin(fall * Math.PI / 2));
        else comet.position.lerpVectors(windowOut, stellaAt, enter);
        comet.rotation.z += dt * 4;
        comet.visible = true;
        trail -= dt;
        if (trail <= 0) { trail = .08; sparkles.emit(comet.position, { amount: 3, spread: .15, speed: .3, size: .1, life: 1.1, tint: 0xfff2a8 }); }
      } else comet.visible = false;
      // Stella appears where the star lands.
      const shown = smooth((story - STEPS.fall - .5) / .6);
      stella.root.visible = shown > .01;
      stella.root.scale.setScalar(Math.max(.01, shown));
      stella.root.position.copy(stellaHome);
      if (story >= STEPS.touch && !done.touch) { done.touch = true; stella.onTap(); stardust.burst(); }
      if (story >= STEPS.alive && !done.alive) {
        done.alive = true;
        pinocchio.setAlive(true);
        pinocchio.onTap();
        sound('awaken');
        sparkles.emit(pinocchio.head.getWorldPosition(at), { amount: 30, spread: .5, speed: 1.2, size: .1, life: 1.8, tint: 0xfff2a8 });
      }
      if (story >= STEPS.wake && !done.wake) { done.wake = true; geppetto.onTap(); }
    },
    reset() { story = 0; trail = 0; lastMoment = -99; done = { touch: false, alive: false, wake: false }; pinocchio.setAlive(false); },
  };

  // Stella's tap: she twirls, sprinkles stardust, and every toy on the shelf and the
  // floor comes alive for a moment.
  const stellaTarget = { ...stella, onTap() { stella.onTap(); stardust.burst(); for (const toy of toys) toy.onTap(); } };
  // Tap Pinocchio (once alive): a lively dance with a close-up camera moment.
  let lastMoment = -99;
  const pinocchioTarget = {
    ...pinocchio,
    cinematic() {
      if (!done.alive || story - lastMoment < DANCE_CINEMATIC.duration) return null; // not twice at once
      lastMoment = story;
      return DANCE_CINEMATIC;
    },
  };
  const targets = [stellaTarget, pinocchioTarget, chirp, geppetto, candle, ...set.targets];
  const things = [magic, stella, pinocchio, chirp, geppetto, candle, stardust, set];
  mergeRigidParts(THREE, scene); // fewer draw calls on phones
  return template.complete({
    tapTargets: targets.map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music,
    update(dt) {
      for (const thing of things) thing.update(dt);
      notes.update(dt);
      sparkles.update(dt);
    },
    reset() { sparkles.clear(); notes.clear(); for (const thing of things) thing.reset(); },
  });
}

