import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { metadata } from './metadata.js';
import { mergeRigidParts } from './merge-parts.js';
import { createStorySound, music } from './audio.js';
import { createBruno, createChirp, createMusicNotes, createPinocchio } from './characters.js';
import { buildSquareSet } from './square-scene.js';
import { createBunting, createCaravan, createGoldCoins, createParasols, createPuppetStage, createStagePuppet } from './stage.js';
import { createDuckFamily, createGoosePostman, createHedgehogCart, createVillager } from './folk.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'show');
// A bright, hot noon on the square.
export const NOON = Object.freeze({ grass: 0xb8c060, dry: 0xe0c870, cobble: 0xe2cfa6, cobbleDark: 0xc0a882, sky: 0x4aa0f0, horizon: 0xfff0c0, fog: 0xfaecc8 }); // hot and hazy
const toward = (x, z, [tx, tz]) => Math.atan2(tx - x, tz - z); // the yaw that looks at a point

// Where things stand (world space). Bruno's theatre stands on the square where the
// fountain was in the morning view; the fountain is off to one side.
const STAGE = { x: 0, z: -3.2, width: 6.4, depth: 3.2, floor: .9, height: 3.2 };
const FLOOR = STAGE.floor, CENTER = [STAGE.x, STAGE.z + .7];
export const SHOW_LAYOUT = Object.freeze({
  stage: STAGE,
  fountain: { x: 8.6, z: -8.4, radius: 1.6 },
  caravan: { x: 0, z: -10.6, yaw: 0 },
  pinocchio: { x: 0, y: FLOOR, z: -2.4, yaw: 0 },
  bruno: { x: 2.35, y: FLOOR, z: -2.5, yaw: -.5 },
  puppets: [
    { kind: 'clown', x: -2.15, y: FLOOR, z: -2.3, yaw: .35 },
    { kind: 'ballerina', x: -1.1, y: FLOOR, z: -3.25, yaw: .15 },
    { kind: 'knight', x: 1.15, y: FLOOR, z: -3.25, yaw: -.15 },
  ],
  coins: { x: 1.2, y: FLOOR, z: -1.95 },
  chirp: { x: -1.05, y: FLOOR, z: -1.95, yaw: .2 }, // on Pinocchio's school books, left on the stage
  // The audience: people and animals in an arc in front of the stage.
  // The camera sits close to the theatre (orbit r about 7.4 round the stage front).
  view: { target: [0, 1.9, -2.2], position: [0, 3.6, 5.2] },
  audience: [
    { kind: 'hen', x: -5.4, z: -.4 }, { kind: 'lady', x: -4.2, z: 1.7 }, { kind: 'dog', x: -2.4, z: 2.5 },
    { kind: 'badger', x: 2.5, z: 2.5 }, { kind: 'farmer', x: 4.3, z: 1.7 }, { kind: 'grandpa', x: 5.4, z: -.3 },
  ].map(spot => ({ ...spot, yaw: toward(spot.x, spot.z, CENTER) })),
  ducks: { x: 0, z: 3.4, radius: 1 },
  goose: { x: 6.6, z: 2.6, yaw: toward(6.6, 2.6, CENTER) },
  hedgehog: { x: -6.9, z: 2.6, yaw: toward(-6.9, 2.6, CENTER) + Math.PI / 2 },
});
const L = SHOW_LAYOUT;
const TOP = FLOOR + STAGE.height;

/**
 * The 10-second cinematic follows the story text: from the fountain the camera
 * slides across to Bruno's theatre, the curtains open, Pinocchio dances among the
 * puppets, a close-up of Bruno's twitching nose and his big sneeze, then the gold
 * coins glinting at Pinocchio's feet.
 */
export const SHOW_INTRO = Object.freeze({
  duration: 10,
  keys: Object.freeze([
    { t: 0, look: [L.fountain.x, 1.6, L.fountain.z], angle: .6, distance: 5, height: 2 },
    { t: 2.2, look: [STAGE.x, 2.4, STAGE.z + .8], angle: .3, distance: 8, height: 1.5 },
    { t: 4, look: [L.pinocchio.x, 2, L.pinocchio.z], angle: -.15, distance: 3.8, height: .5 },
    { t: 6, look: [L.bruno.x, 2.8, L.bruno.z], angle: -.35, distance: 3.6, height: .3 },
    { t: 8.4, look: [L.coins.x, 1.6, L.coins.z], angle: .1, distance: 3.2, height: .9 },
  ]),
});
// The opening on the stage, in step with the cinematic.
const STEPS = Object.freeze({ curtain: 2.4, dance: 3.4, sneeze: 6, coins: 8.6 });

// Scene 4: on the way to school Pinocchio joins Bruno's puppet show, dances with the
// puppets, and Bruno (sneezing and crying with joy) gives him five gold coins.
export function createShowScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: SHOW_INTRO, target: L.view.target, position: L.view.position });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const light = setupSceneLighting(THREE, scene, {
    sky: NOON.sky, fog: [34, 96], fogColor: NOON.fog,
    hemisphere: [0xfff8e8, 0xb09a6a, 1.6],
    sun: { color: 0xfff0c8, intensity: 3, position: [5, 22, 8] }, // the hot noon sun, high
  });
  const sound = createStorySound(audio);
  const sparkles = createSparkles(THREE, scene, { count: 80 });
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  const at = new THREE.Vector3();

  // The square from scene 3 at noon (no small tent: Bruno's big theatre stands here now).
  const audienceBenches = [-1, 1].map(s => ({ x: s * 2.7, z: .5, yaw: toward(s * 2.7, .5, CENTER) }));
  const ring = Math.hypot(L.view.position[0] - L.view.target[0], L.view.position[2] - L.view.target[2]);
  const set = buildSquareSet(ctx, {
    palette: NOON, fountain: L.fountain, tent: false,
    clear: (x, z) => Math.abs(Math.hypot(x - L.view.target[0], z - L.view.target[2]) - ring) < 1.4, // nothing tall on the camera's path
    benches: [{ x: -7.8, z: 4.2, yaw: toward(-7.8, 4.2, [0, 0]) }, { x: 8, z: 3.2, yaw: toward(8, 3.2, [0, 0]) }, ...audienceBenches],
    crates: [{ x: -7.2, z: -3.4, yaw: .6 }, { x: 5.4, z: -7.6, yaw: -.4 }],
  });
  const stage = createPuppetStage(ctx, STAGE);
  createCaravan(ctx, L.caravan);
  const front = STAGE.z + STAGE.depth / 2;
  createBunting(ctx, [
    [[-STAGE.width / 2, TOP + .1, front], [-9.2, 3, -.2]],
    [[STAGE.width / 2, TOP + .1, front], [9.2, 3, .2]],
    [[-STAGE.width / 2, TOP + .1, front], [STAGE.width / 2, TOP + .1, front]],
  ]);

  // On the stage: Pinocchio dancing, the three puppets, Bruno, the coins, Chirp.
  const notes = createMusicNotes(THREE, scene, { count: 14, color: 0x3a2f6a });
  const pinocchio = createPinocchio({ ...ctx, notes }, { ...L.pinocchio, alive: true, show: true });
  const puppets = L.puppets.map(({ kind, ...spot }) => createStagePuppet(ctx, kind, spot));
  const bruno = createBruno({
    ...ctx,
    onSneeze(point) { // the sneeze makes the curtains billow and the flags fly
      stage.flutter();
      sparkles.emit(point, { amount: 24, spread: .5, speed: 1.4, size: .1, life: 1.3, tint: 0xffffff });
    },
  }, L.bruno);
  const coins = createGoldCoins(ctx, L.coins);
  const chirp = createChirp({ ...ctx, notes }, L.chirp);
  // Pinocchio's tap: he dances a cancan and the puppets dance with him.
  let noteWait = 0;
  const pinocchioTarget = { ...pinocchio, onTap() { pinocchio.onTap(); for (const puppet of puppets) puppet.onTap(); noteWait = 1.4; } };

  // The audience, people and animals, and more folk round the square.
  const audience = L.audience.map(({ kind, ...spot }) => createVillager(ctx, kind, { ...spot, audience: true, hot: true }));
  createParasols(ctx, audienceBenches);
  const ducks = createDuckFamily(ctx, L.ducks);
  const goose = createGoosePostman(ctx, L.goose);
  const hedgehog = createHedgehogCart(ctx, L.hedgehog);

  // The opening: curtains closed, then they open, the dance starts, Bruno sneezes and the coins glint.
  let story = 0, done = {};
  const opening = {
    update(dt) {
      if (reducedMotion() && story < STEPS.coins) story = STEPS.coins;
      story += dt;
      stage.setOpen(story >= STEPS.curtain ? 1 : 0);
      const cue = (key, fn) => { if (story >= STEPS[key] && !done[key]) { done[key] = true; fn(); } };
      cue('curtain', () => { sound('tada'); sparkles.emit(at.set(STAGE.x, TOP - .3, front + .2), { amount: 18, spread: 1.2, speed: .8, size: .1, life: 1.6, tint: 0xffe08a }); });
      cue('dance', () => pinocchioTarget.onTap());
      cue('sneeze', () => bruno.onTap());
      cue('coins', () => coins.onTap());
      // Music notes rise over the stage while the dance is on.
      noteWait -= dt;
      if (noteWait > 0 && Math.floor(noteWait * 3) !== Math.floor((noteWait + dt) * 3)) notes.emit(pinocchio.head.localToWorld(at.set(0, .3, 0)));
    },
    reset() { story = 0; done = {}; noteWait = 0; },
  };

  // Real-time shadows under the high sun (updated every frame: things move), in a box
  // round the theatre and its audience. Sky, ground glow and effects cast none.
  const sun = light.sun;
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 4, far: 50 });
  sun.shadow.bias = -.0006;
  sun.shadow.normalBias = .03;
  sun.target.position.set(0, 0, -1);
  scene.add(sun.target);
  scene.traverse(node => {
    if (!node.isMesh || node.material?.transparent || /sky|Sparkle/i.test(node.name)) return;
    if (/ground/i.test(node.name)) { node.receiveShadow = true; return; }
    node.castShadow = true;
    node.receiveShadow = true;
  });
  scene.userData.liveShadows = true;

  const targets = [bruno, pinocchioTarget, ...puppets, chirp, stage, coins, ...audience, ducks, goose, hedgehog, ...set.targets];
  const things = [opening, stage, pinocchio, ...puppets, bruno, coins, chirp, ...audience, ducks, goose, hedgehog, set];
  mergeRigidParts(THREE, scene); // fewer draw calls on phones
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

