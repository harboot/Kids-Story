import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { smooth } from '../../core/math.js';
import { createPathMover } from '../../core/path-mover.js';
import { metadata } from './metadata.js';
import { createPig, createWolf } from './characters.js';
import { createDucks, createHuffBlast, createRabbits, createStrawBits, createWindStreaks } from './meadow.js';
import { createLongShadows } from './forest.js';
import { createBrickHouse, createBrickPile, createBuilderProps, createSheep } from './bricks.js';
import { BRICKS_LAYOUT, buildBrickHill } from './bricks-scene.js';
import { createStorySound } from './audio.js';
import { createStrongFilm, STRONG_STEPS } from './strong-watch.js';
import { MUSIC } from './music.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'strong');
const L = BRICKS_LAYOUT; // Penny's hill from scene 4, the house now finished
// A grey, windy dusk (shared with scene 7): low clouds racing over the hill, the last
// warm light on the horizon, bright enough to see everything; the night of scene 9 is near.
export const WINDY = Object.freeze({ sky: 0x9a98b0, horizon: 0xe6bfa4, top: 0x646c8c, fog: 0xaea6b4, grass: 0x728e58, dark: 0x547046, path: 0xa8947a, sun: [-9, 9, 9] });
export const WINDY_LAND = Object.freeze({
  palette: WINDY, name: 'Windy', site: 0x8a7e64,
  hills: [0x66805a, 0x748c60, 0x5a7452], mountains: [0x80829e, 0x9090aa, 0x70748e], snow: 0xf0e2e0,
  clouds: { count: 18, seed: 41, color: 0xc8b8c0, emissive: 0x483c48 }, tufts: [0x6a8a4a, 0x5a7a40, 0x7a9a56],
  keepClear: [{ x: -4.2, z: 2.4, r: 1.6 }, { x: -6, z: -.6, r: 1.2 }],
});

// The three pigs hide in the finished brick house and peek out of its windows;
// Wolfie stands in front of the door and blows at it.
const W = 3.5, D = 2.8; // half the house's width and depth (createBrickHouse defaults)
export const STRONG_LAYOUT = Object.freeze({
  wolfie: { x: 1.4, z: .8, scale: 1.25 },
  pip: { x: L.house.x - 2.1, z: L.house.z + D - .5, yaw: 0 }, // at the front-left window
  pod: { x: L.house.x + 2.1, z: L.house.z + D - .5, yaw: 0 }, // at the front-right window
  penny: { x: L.house.x + W - .5, z: L.house.z + .8, yaw: Math.PI / 2 }, // at the side window
  pig: { scale: 1, pedestal: .3 }, // the same size; up on a brick step so their heads reach the sill
  sheep: L.sheep, rabbits: { x: -6, z: -.6, yaw: .7 }, ducks: { x: -4.2, z: 2.4, radius: .75 }, pile: L.pile,
});
const S = STRONG_LAYOUT;
const door = [L.house.x, L.house.z + D];
const windLength = Math.hypot(door[0] - S.wolfie.x, door[1] - S.wolfie.z), WIND = [(door[0] - S.wolfie.x) / windLength, (door[1] - S.wolfie.z) / windLength];

const hold = (t, a, b, edge) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const WOLF_YAW = Math.atan2(WIND[0], WIND[1]); // facing the door, blowing

export const DOOR = Object.freeze({ x: L.house.x, z: L.house.z + D + .9 }); // on the path, before the door step
const ROAD = { x: 5.6, z: 6.2 };
const TO_DOOR = createPathMover([[ROAD.x, 0, ROAD.z], [2.6, 0, 2.4], [DOOR.x, 0, DOOR.z]]);
const BACK = createPathMover([[DOOR.x, 0, DOOR.z], [S.wolfie.x, 0, S.wolfie.z]]);

// The story tap on the brick house (every other tap): "it does not move". Wolfie huffs
// three times, the camera on his cheeks, on the house that stands, on the pigs at the
// windows, then on Wolfie out of breath.
export const STAND = Object.freeze({ blow: .3, end: 7.8 });
export const STAND_CINEMATIC = Object.freeze({
  duration: 8, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1, look: [S.wolfie.x, 2, S.wolfie.z], angle: -.6, distance: 3.4, height: .6 },
    { t: 3, look: [L.house.x + .5, 2.4, L.house.z + D], angle: .4, distance: 7.5, height: 1.6 },
    { t: 5, look: [L.house.x, 1.6, L.house.z + D], angle: -.2, distance: 5, height: .8 },
    { t: 6.6, look: [S.wolfie.x - .3, 1.5, S.wolfie.z - .6], angle: 1.1, distance: 4.2, height: .8 },
  ]),
});

/** The cloudy dusk light on the hill (shared with scene 7). */
export function setupDuskLight(THREE, scene) {
  setupSceneLighting(THREE, scene, {
    sky: WINDY.sky, fog: [26, 100], fogColor: WINDY.fog,
    hemisphere: [0xece6f0, 0x7a7a6a, 1.75],
    sun: { color: 0xffd2a0, intensity: 1.35, position: WINDY.sun },
  });
}

// Scene 8: the pigs hide in the brick house; Wolfie huffs and puffs three times, the
// house does not move, and Wolfie ends up all out of breath.
export function createStrongScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupDuskLight(THREE, scene);
  const sound = createStorySound(audio);
  const sparkles = createSparkles(THREE, scene, { count: 48 });
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  const { clouds, woods } = buildBrickHill(ctx, WINDY_LAND);
  createBuilderProps(ctx, L.props);
  const at = new THREE.Vector3();

  // A windy dusk: streaks of wind, leaves and dust blowing across the hill.
  const wind = createWindStreaks(ctx, { direction: WIND, strength: .5, count: 60 });
  const leaves = createStrawBits(THREE, scene, { count: 70, color: 0x8aa04a, size: .18 });
  const dust = createStrawBits(THREE, scene, { count: 80, color: 0xc8b49a, size: .1 });
  for (const bits of [leaves, dust]) bits.setWind(WIND[0] * 2.4, WIND[1] * 2.4);

  // The house, Wolfie (one tap: three huffs, then out of breath) and the peeking pigs.
  const house = createBrickHouse(ctx, { ...L.house, torches: [], finished: true });
  let gust = 0, tiredSaid = false;
  const blast = createHuffBlast(ctx);
  const mouth = new THREE.Vector3();
  const wolfie = createWolf({ ...ctx, onBlow() {
    gust = 1; sound('bigGust');
    wolfie.head.getWorldPosition(mouth).add(at.set(WIND[0] * .45, -.1, WIND[1] * .45));
    blast.start(mouth, WIND, Math.hypot(door[0] - mouth.x, door[1] - mouth.z) - 1);
    house.withstand();
  } }, { ...S.wolfie, yaw: Math.atan2(WIND[0], WIND[1]), huffs: 3 });
  const pigs = [
    createPig(ctx, 'pip', { ...S.pip, ...S.pig, laugh: true, peek: true }),
    createPig(ctx, 'pod', { ...S.pod, ...S.pig, laugh: true, peek: true }),
    createPig(ctx, 'penny', { ...S.penny, ...S.pig, peek: true }),
  ];
  const pile = createBrickPile(ctx, S.pile);
  const sheep = createSheep(ctx, S.sheep);
  const rabbits = createRabbits(ctx, S.rabbits);
  const ducks = createDucks(ctx, S.ducks);
  createLongShadows(ctx, { sun: WINDY.sun, opacity: .1, maxLength: 3, spots: [...woods.spots, { x: L.house.x, z: L.house.z, h: 6, w: 7 }] });
  const things = [wolfie, ...pigs, house, pile, sheep, rabbits, ducks];
  let blowWait = 0, blastWait = 0;

  // Watch mode's film (strong-watch.js): his walk to the door and back.
  const legs = [
    { when: STRONG_STEPS.walk, path: TO_DOOR, then: Math.PI }, // facing the door
    { when: STRONG_STEPS.back, path: BACK, then: WOLF_YAW },
  ];
  const film = createStrongFilm({ wolfie, pigs, sound, legs, layout: L, wolf: S.wolfie, door: DOOR, depth: D });

  // The story tap on the house (every other tap): STAND_CINEMATIC.
  let moment = -1, houseTaps = 0;
  const standing = {
    update(dt) {
      if (moment < 0) return;
      const before = moment;
      moment += dt;
      if (before < STAND.blow && moment >= STAND.blow && !wolfie.busy) wolfie.blow();
      if (moment > STAND.end) moment = -1;
    },
    reset() { moment = -1; houseTaps = 0; },
  };
  const ready = () => !film.playing && moment < 0 && !wolfie.busy;
  const storyTap = () => ready() && houseTaps % 2 === 0;
  const houseTarget = {
    ...house,
    cinematic: () => (storyTap() ? STAND_CINEMATIC : null),
    onTap() {
      const tell = storyTap();
      if (ready()) houseTaps++;
      if (tell) { moment = 0; return; }
      house.onTap(); // its usual little shiver
    },
  };

  return Object.assign(template.complete({
    tapTargets: things.map(thing => (thing === house ? houseTarget : thing)).map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music: MUSIC.strong,
    update(dt) {
      standing.update(dt);
      for (const thing of things) thing.update(dt);
      // The pigs duck at a knock or while the wind roars, and peek out again (giggling) once Wolfie is puffed out.
      for (const pig of pigs) pig.duck(gust > .2 || wolfie.travel.knock > .2);
      if (wolfie.tired > .3 && !tiredSaid) { tiredSaid = true; sound('pant'); sound('giggle'); }
      else if (wolfie.tired === 0) tiredSaid = false;
      gust = Math.max(0, gust - dt * .7);
      wind.gust(gust);
      blast.update(dt);
      blastWait -= dt;
      if (gust > .25 && blastWait <= 0) { // dust and leaves whipped up along the blast
        blastWait = reducedMotion() ? .25 : .06;
        const along = Math.random(), push = [WIND[0] * 6 * gust, WIND[1] * 6 * gust];
        at.set(S.wolfie.x + (door[0] - S.wolfie.x) * along, .1, S.wolfie.z + (door[1] - S.wolfie.z) * along);
        dust.emit(at, 3, .8, .5, push);
        leaves.emit(at, 1, 1, 1.1, push);
      }
      blowWait -= dt; // and a few leaves on the steady wind all the time
      if (blowWait <= 0) {
        blowWait = reducedMotion() ? .6 : .25;
        const across = (Math.random() - .5) * 16, back = 8 + Math.random() * 3;
        leaves.emit(at.set(-WIND[0] * back - WIND[1] * across, .2, -WIND[1] * back + WIND[0] * across), 1, 1, .9);
      }
      for (const bits of [leaves, dust]) bits.update(dt);
      wind.update(dt);
      clouds.update(dt);
      sparkles.update(dt);
    },
    reset() { gust = 0; tiredSaid = false; blast.clear(); for (const bits of [leaves, dust]) bits.clear(); sparkles.clear(); for (const thing of things) thing.reset(); standing.reset(); film.reset(); },
  }), { watch: film });
}
