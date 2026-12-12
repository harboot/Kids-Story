import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { metadata } from './metadata.js';
import { createMusicNotes, createPig, createWolf } from './characters.js';
import { createAppleTree } from './farm.js';
import { FARM } from './farm-scene.js';
import { createCow, createDucks, createHayCart, createRabbits, createSparrows, createStrawBits, createStrawHouse, createWheatField, createWindStreaks } from './meadow.js';
import { STRAW_LAYOUT, buildMeadowLand } from './straw-scene.js';
import { createStorySound, music } from './audio.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'huff');
const L = STRAW_LAYOUT; // the same meadow as scene 2, the same day

// Wolfie stands front-right of the straw house and blows toward it; the wind (and
// the roof, when the house blows down) goes away from him.
export const HUFF_LAYOUT = Object.freeze({
  wolfie: { x: 2.4, z: -.6, scale: 1.25 },
  pip: { x: .2, z: 1.6, yaw: .3, scale: 1.12 }, // where he runs to when the house blows down
  inside: { x: L.house.x, z: L.house.z + .2, yaw: 0 }, // hidden inside; seen panicking only when the house blows down
  wind: [L.house.x - 2.4, L.house.z + .6], // from Wolfie toward the house
});
const H = HUFF_LAYOUT;
const windLength = Math.hypot(...H.wind), WIND = [H.wind[0] / windLength, H.wind[1] / windLength];

/**
 * The 10-second cinematic follows the story text: from behind Wolfie up to the
 * straw house door, close to his puffed-up cheeks, across the straw blowing in the
 * wind, and on to Pip running off giggling.
 */
export const HUFF_INTRO = Object.freeze({
  duration: 10,
  keys: Object.freeze([
    { t: 0, look: [L.house.x, 1.6, L.house.z], angle: 1.25, distance: 8, height: 4 },
    { t: 2.6, look: [H.wolfie.x, 2, H.wolfie.z], angle: -.4, distance: 3, height: .5 },
    { t: 5.2, look: [L.house.x + .5, 2, L.house.z], angle: .3, distance: 7, height: 3.2 },
    { t: 7.8, look: [H.pip.x, 1, H.pip.z], angle: -.3, distance: 3.6, height: 1 },
  ]),
});

// Scene 5: Wolfie huffs and puffs and blows the straw house down; Pip runs off giggling.
export function createHuffScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: HUFF_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: FARM.sky, fog: [30, 110], fogColor: FARM.fog,
    hemisphere: [0xf8f6ea, 0x9aae5a, 1.7],
    sun: { color: 0xfff0cc, intensity: 2.1, position: [-6, 14, 9] },
  });
  const sound = createStorySound(audio);
  const sparkles = createSparkles(THREE, scene, { count: 32 });
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  const { stream, flowers, clouds } = buildMeadowLand(ctx);

  // A windy day: streaks of wind, straw and bits of grass blowing across the meadow.
  const wind = createWindStreaks(ctx, { direction: WIND, strength: .45 });
  const straw = createStrawBits(THREE, scene, { count: 110 });
  const grassBits = createStrawBits(THREE, scene, { count: 50, color: 0x7fa84a, size: .16 });
  for (const bits of [straw, grassBits]) bits.setWind(WIND[0] * 2.4, WIND[1] * 2.4);

  // The straw house (it can blow down), Wolfie, Pip and the animals.
  const notes = createMusicNotes(THREE, scene);
  const house = createStrawHouse({ ...ctx, straw }, { ...L.house, collapsible: true, fall: WIND });
  let gust = 0;
  const wolfie = createWolf({ ...ctx, onBlow() { gust = 1; sound('gust'); house.blowDown(); } }, { ...H.wolfie, yaw: Math.atan2(WIND[0], WIND[1]) });
  // Pip hides inside his solid house. When it blows down he is seen panicking in the heap,
  // then runs out giggling; when the house is rebuilt he runs back in and is hidden again.
  const pip = createPig({ ...ctx, notes }, 'pip', { ...H.inside, scale: H.pip.scale, run: true, laugh: true, panic: true });
  let pipState = 'inside', pipClock = 0;
  pip.root.visible = false;
  const cart = createHayCart({ ...ctx, straw }, L.cart);
  const cow = createCow(ctx, L.cow);
  const ducks = createDucks(ctx, L.ducks);
  const rabbits = createRabbits(ctx, L.rabbits);
  const sparrows = createSparrows(ctx, { ...L.sparrows, roof: house.top });
  const wheat = createWheatField(ctx, { ...L.wheat, breeze: 2.4 });
  const trees = L.trees.map(tree => createAppleTree(ctx, tree));
  const things = [wolfie, pip, house, cart, cow, ducks, rabbits, sparrows, wheat, ...trees];
  const at = new THREE.Vector3();
  let blowWait = 0;

  return template.complete({
    tapTargets: things.map(({ id, object, hit, onTap }) => ({ id, object, pickObject: object, hitArea: hit, onTap })),
    music,
    update(dt) {
      for (const thing of things) thing.update(dt);
      pipClock += dt;
      if (pipState === 'inside' && house.down && house.level > .3) { pipState = 'panic'; pipClock = 0; pip.place(H.inside.x, H.inside.z, H.inside.yaw, true); pip.root.visible = true; sound('pigScared'); }
      else if (pipState === 'panic' && pipClock > 1.4) { pipState = 'out'; pip.dashTo(H.pip.x, H.pip.z, H.pip.yaw, false); }
      else if ((pipState === 'out' || pipState === 'panic') && !house.down) { pipState = 'back'; pipClock = 0; pip.dashTo(H.inside.x, H.inside.z, H.inside.yaw, true, 1.2); }
      else if (pipState === 'back' && house.down) { pipState = 'out'; pip.dashTo(H.pip.x, H.pip.z, H.pip.yaw, false); }
      else if (pipState === 'back' && pipClock > 1.3 && house.level < .5) { pipState = 'inside'; pip.root.visible = false; }
      gust = Math.max(0, gust - dt * .6);
      wind.gust(gust);
      // Straw and grass bits lifted by the wind, upwind of the middle, more in a gust.
      blowWait -= dt;
      if (blowWait <= 0) {
        blowWait = reducedMotion() ? .5 : .18 - gust * .1;
        const across = (Math.random() - .5) * 14, back = 7 + Math.random() * 3;
        at.set(-WIND[0] * back - WIND[1] * across, .1, -WIND[1] * back + WIND[0] * across);
        straw.emit(at, 2 + Math.round(gust * 5), 1, .8);
        grassBits.emit(at.set(at.x + 1, .05, at.z), 1 + Math.round(gust * 3), 1.4, .6);
      }
      straw.update(dt);
      grassBits.update(dt);
      wind.update(dt);
      stream.update(dt);
      notes.update(dt);
      flowers.update(dt);
      clouds.update(dt);
      sparkles.update(dt);
    },
    reset() { gust = 0; straw.clear(); grassBits.clear(); notes.clear(); sparkles.clear(); for (const thing of things) thing.reset(); pipState = 'inside'; pip.place(H.inside.x, H.inside.z, H.inside.yaw, true); pip.root.visible = false; },
  });
}
