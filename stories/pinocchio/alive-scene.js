import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createPathMover } from '../../core/path-mover.js';
import { metadata } from './metadata.js';
import { mergeRigidParts } from './merge-parts.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createChirp, createGeppetto, createMusicNotes, createPinocchio, createStardust, createStella, starGeometry } from './characters.js';
import { createCandle } from './workshop.js';
import { NIGHT, WORKSHOP_LAYOUT, WORKSHOP_VIEW, buildWorkshopSet } from './workshop-scene.js';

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
export const SEAT = Object.freeze({ x: A.geppetto.x - fx * .45, z: A.geppetto.z - fz * .45, h: .68, stand: [6.9, 8] });

// Where Geppetto goes to see his boy alive, in front of Pinocchio.
export const MEET_SPOT = Object.freeze({ x: 1.1, z: -.9 });

// The magic of the scene's story, played by the film (alive-watch.js): the star
// falls (0 to 2.6 s), Stella flies in through the window (to 3.6 s), her wand touches
// Pinocchio and he comes alive (5 s), and Geppetto wakes up (6.6 s). He walks over
// (8.2 to 9.8 s) while Pinocchio turns to him, Pinocchio dances (10), Geppetto wipes
// happy tears (10.3 to 12.3) and Stella twirls her stardust (10.6); then Geppetto goes
// back (12.4 to 13.6). The scene opens after it all, Pinocchio alive.
export const ALIVE_STEPS = Object.freeze({ fall: 2.6, enter: 3.6, touch: 4.4, alive: 5, wake: 6.6, walk: [8.2, 9.8], dance: 10, tears: [10.3, 12.3], twirl: 10.6, back: [12.4, 13.6], settle: 13.8 });
const STEPS = ALIVE_STEPS;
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
    hemisphere: [0x9aaae0, 0x4a4a60, 1.7], // a bright moonlit night: everything stays easy to see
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
  let story = 0, trail = 0, done = {}, filmAt = 0, dozing = 0;
  const film = createAliveFilm({ pinocchio, stella, sound, layout: A, meet: MEET_SPOT, window: WINDOW,
    at: seconds => { filmAt = seconds; },
    start() { // the night before the magic
      sparkles.clear();
      for (const thing of [set, stella, pinocchio, chirp, geppetto, candle, stardust, flying]) thing.reset();
      story = 0; trail = 0; done = {}; lastMoment = -99; filmAt = 0; dozing = 0; gHeading = A.geppetto.yaw; pHeading = A.pinocchio.yaw;
      pinocchio.setAlive(false);
    } });
  // Geppetto's walk over to Pinocchio and back.
  const span = (t, [a, b]) => (t - a) / (b - a), hold = (t, [a, b], edge) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
  const turnToward = (from, to, dt) => { const d = Math.atan2(Math.sin(to - from), Math.cos(to - from)); return Math.abs(d) <= dt * 3.2 ? to : from + Math.sign(d) * dt * 3.2; }; // calm turns, never a snap
  const home = [A.geppetto.x, 0, A.geppetto.z], meet = [MEET_SPOT.x, 0, MEET_SPOT.z];
  const toBoy = createPathMover([home, meet]), fromBoy = createPathMover([meet, home]);
  const MEET_YAW = Math.atan2(A.pinocchio.x - MEET_SPOT.x, A.pinocchio.z - MEET_SPOT.z), FACE_GEPPETTO = Math.atan2(MEET_SPOT.x - A.pinocchio.x, MEET_SPOT.z - A.pinocchio.z);
  let gHeading = A.geppetto.yaw, pHeading = A.pinocchio.yaw;
  const magic = {
    update(dt) {
      story = film.playing ? filmAt : story + dt;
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
      // Geppetto comes over to his boy (Pinocchio turns to him), happy tears, and back.
      const t = story;
      let place = { position: [A.geppetto.x, 0, A.geppetto.z], yaw: A.geppetto.yaw };
      if (t >= STEPS.walk[0] && t < STEPS.walk[1]) place = toBoy.progress(smooth(span(t, STEPS.walk)));
      else if (t >= STEPS.walk[1] && t < STEPS.back[0]) place = { position: meet, yaw: MEET_YAW };
      else if (t >= STEPS.back[0] && t < STEPS.back[1]) place = fromBoy.progress(smooth(span(t, STEPS.back)));
      gHeading = turnToward(gHeading, place.yaw, dt);
      pHeading = turnToward(pHeading, t >= STEPS.walk[0] + .4 && t < STEPS.back[0] ? FACE_GEPPETTO : A.pinocchio.yaw, dt);
      const moving = film.playing;
      // Before he wakes he sits asleep on the barrel; then he gets up onto his spot.
      const up = moving ? smooth(span(t, SEAT.stand)) : 1, onSeat = [SEAT.x + fx * .08, SEAT.z + fz * .08];
      if (t < STEPS.walk[0]) place = { position: [onSeat[0] + (A.geppetto.x - onSeat[0]) * up, 0, onSeat[1] + (A.geppetto.z - onSeat[1]) * up], yaw: A.geppetto.yaw };
      dozing = moving && t < STEPS.wake ? 1 : Math.max(0, dozing - dt * 1.5);
      Object.assign(geppetto.travel, {
        weight: moving ? 1 : 0, sit: 1 - up, sleep: dozing, seat: .72 * SEAT.h, x: place.position[0], z: place.position[2], yaw: gHeading,
        walk: hold(t, STEPS.walk, .4) + hold(t, STEPS.back, .4), wipe: hold(t, STEPS.tears, .5),
      });
      Object.assign(pinocchio.travel, { weight: moving && t > STEPS.walk[0] ? 1 : 0, x: A.pinocchio.x, z: A.pinocchio.z, yaw: pHeading });
      if (story >= STEPS.dance && !done.dance) { done.dance = true; if (!pinocchio.busy) pinocchio.onTap(); }
      if (story >= STEPS.twirl && !done.twirl) { done.twirl = true; if (!stella.busy) stella.onTap(); stardust.burst(); }
      if (story >= STEPS.tears[0] + .5 && !done.tear) { done.tear = true; sparkles.emit(geppetto.head.localToWorld(at.set(0, .1, .15)), { amount: 10, spread: .12, speed: .3, size: .05, life: 1.2, tint: 0xbfe6ff }); sound('heart'); }
    },
    reset() { // at rest: the magic done, Pinocchio alive and Stella in the room
      story = STEPS.settle; trail = 0; lastMoment = -99; gHeading = A.geppetto.yaw; pHeading = A.pinocchio.yaw; magicNext = true; flight = -1;
      done = { touch: true, alive: true, wake: true, dance: true, twirl: true, tear: true, settle: true };
      comet.visible = false;
      stella.root.visible = true; stella.root.scale.setScalar(1); stella.root.position.copy(stellaHome);
      pinocchio.setAlive(true);
    },
  };

  // Stella's tap: she twirls, sprinkles stardust, and every toy on the shelf and the
  // floor comes alive for a moment.
  // Every other tap after the opening: her magic again (MAGIC_CINEMATIC), a flight
  // once round Pinocchio and a touch of her wand.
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
  const magicReady = () => done.settle && flight < 0 && !stella.busy;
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
      if (!done.alive || story - lastMoment < DANCE_CINEMATIC.duration || flight >= 0) return null; // not twice at once, nor during Stella's magic
      lastMoment = story;
      return DANCE_CINEMATIC;
    },
  };
  const targets = [stellaTarget, pinocchioTarget, chirp, geppetto, candle, ...set.targets];
  const things = [magic, flying, stella, pinocchio, chirp, geppetto, candle, stardust, set];
  mergeRigidParts(THREE, scene); // fewer draw calls on phones
  magic.reset();
  return Object.assign(template.complete({
    tapTargets: targets.map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music: MUSIC.alive,
    update(dt) {
      for (const thing of things) thing.update(dt);
      notes.update(dt);
      sparkles.update(dt);
    },
    reset() { sparkles.clear(); notes.clear(); for (const thing of things) thing.reset(); film.reset(); },
  }), { watch: film });
}

