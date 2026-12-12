import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { metadata } from './metadata.js';
import { createMusicNotes, createPig, createWolf } from './characters.js';
import { createFireflies } from './forest.js';
import { createBrickHouse, createOwl, createSheep } from './bricks.js';
import { BRICKS_LAYOUT, NIGHT, NIGHT_LAND, buildBrickHill } from './bricks-scene.js';
import { createBrickInterior, createCat, createSoupPot, createWashing } from './interior.js';
import { createStorySound, music } from './audio.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'dinner');
const L = BRICKS_LAYOUT; // the same hill and the same open-front brick house as scene 8
const H = L.house, W = 3.5, D = 2.8, CHIMNEY_Z = -D * .45;
// Two torches by the front corners, out to the sides so they never block the view inside (house space).
const SIDE_TORCHES = [{ x: -W - 1.1, z: D - .4 }, { x: W + 1.1, z: D - .4 }];
const local = (x, z, yaw = 0) => ({ x: H.x + x, z: H.z + z, yaw });

// Everyone round the long dinner table: the pigs behind it (facing the open front),
// Wolfie at one end with his spoon, Mother Pig at the other, the soup pot on the fire.
export const DINNER_LAYOUT = Object.freeze({
  pip: { ...local(-1.9, -.35), scale: 1.15 },
  pod: { ...local(-.9, -.35), scale: 1.15 },
  penny: { ...local(.15, -.35), scale: 1.15 },
  mother: { ...local(-2.95, .6, Math.PI / 2), scale: .95 },
  wolfie: { ...local(1.75, .6, -Math.PI / 2), scale: 1.25 },
  pot: { ...local(W - .9, CHIMNEY_Z), y: .25 },
  cat: local(-2.75, -.6, Math.PI / 2),
  washing: local(0, -.9),
  owl: { x: -7.2, z: -1.4, yaw: .8 }, sheep: L.sheep,
});
const P = DINNER_LAYOUT;

/**
 * The 10-second cinematic follows the story text: close on Wolfie's rumbling tummy,
 * up to his shy face, across to Mother Pig at the end of the table, then back and
 * round the table where they all eat together.
 */
export const DINNER_INTRO = Object.freeze({
  duration: 10,
  keys: Object.freeze([
    { t: 0, look: [P.wolfie.x, 1.1, P.wolfie.z], angle: .35, distance: 4.2, height: .2 },
    { t: 2.6, look: [P.wolfie.x, 1.9, P.wolfie.z], angle: .2, distance: 3.8, height: .3 },
    { t: 5.2, look: [P.mother.x, 1.4, P.mother.z], angle: -.25, distance: 4.4, height: .6 },
    { t: 7.8, look: [H.x - .6, 1.2, H.z + .4], angle: .3, distance: 7.2, height: 2.4 },
  ]),
});

// Scene 9: Wolfie was only hungry and lonely; everyone shares warm soup as friends.
export function createDinnerScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: DINNER_INTRO, target: [H.x, 1.8, H.z + .6], position: [H.x, 5.2, H.z + .6 + 10.5] });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: NIGHT.sky, fog: [30, 105], fogColor: NIGHT.fog,
    hemisphere: [0x9aaae0, 0x3a3a50, 1.6],
    sun: { color: 0xd0dcff, intensity: 1.5, position: NIGHT.moon },
  });
  const sound = createStorySound(audio);
  const sparkles = createSparkles(THREE, scene, { count: 56 });
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  const { stars, clouds } = buildBrickHill(ctx, NIGHT_LAND);

  // The house, open at the front; the dining room with its long table and the feast.
  const house = createBrickHouse(ctx, { ...H, finished: true, cutaway: true, torches: SIDE_TORCHES });
  const inside = createBrickInterior(ctx, { ...H, dining: true });
  const lamp = new THREE.PointLight(0xffc070, 3, 9, 1.2);
  lamp.position.copy(inside.lantern);
  const fireLight = new THREE.PointLight(0xff9040, 1.6, 4, 1.4);
  fireLight.position.set(P.pot.x, .9, P.pot.z);
  scene.add(lamp, fireLight);
  const notes = createMusicNotes(THREE, scene);
  const pot = createSoupPot(ctx, { ...P.pot, fire: true });
  const washing = createWashing(ctx, P.washing);
  const cat = createCat(ctx, P.cat);
  const wolfie = createWolf(ctx, { ...P.wolfie, dinner: true });
  const pip = createPig({ ...ctx, notes }, 'pip', { ...P.pip, laugh: true, party: 'sing' });
  const pod = createPig({ ...ctx, notes }, 'pod', { ...P.pod, laugh: true, party: 'laugh' });
  const penny = createPig({ ...ctx, notes }, 'penny', { ...P.penny, ladle: true, party: 'toast' });
  const mother = createPig({ ...ctx, notes }, 'mother', { ...P.mother, party: 'sway' });
  const owl = createOwl(ctx, P.owl);
  const sheep = createSheep(ctx, P.sheep);
  const fireflies = createFireflies(ctx, { count: 40, seed: 9, area: [[-12, 12], [-12, 6]] });
  const things = [wolfie, mother, pip, pod, penny, pot, washing, cat, owl, sheep];
  let glow = 0;

  return template.complete({
    tapTargets: things.map(({ id, object, hit, onTap }) => ({ id, object, pickObject: object, hitArea: hit, onTap })),
    music,
    update(dt) {
      for (const thing of things) thing.update(dt);
      house.update(dt);
      glow += dt * 7;
      fireLight.intensity = 1.6 + Math.sin(glow) * .2 + Math.sin(glow * 1.7) * .1;
      notes.update(dt);
      stars?.update(dt);
      clouds.update(dt);
      fireflies.update(dt);
      sparkles.update(dt);
    },
    reset() { notes.clear(); sparkles.clear(); house.reset(); for (const thing of things) thing.reset(); },
  });
}
