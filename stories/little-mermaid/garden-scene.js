import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { metadata } from './metadata.js';
import { createPalace } from './palace.js';
import { GARDEN, createDancer, createDoves, createFlowerBed, createFountain, createGarden, createGardenPrince, createHarpist } from './garden.js';
import { createVoiceNotes } from './cave.js';
import { createStorySound, music } from './audio.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'garden');

// Where things are in scene 8 (the palace garden). The palace stands at the back
// (−Z) with its marble steps coming down to the lawn; she dances at their foot.
export const GARDEN_LAYOUT = Object.freeze({
  palace: { x: 0, y: 1.3, z: -7.6, yaw: 0 },
  hero: { x: .2, z: -2.4, yaw: .15 },
  prince: { x: -1.7, z: -1.3, yaw: 1.15 },
  fountain: { x: 4, z: -1.6 },
  flowers: [{ id: 'flowers-1', x: -4.3, z: 1.8 }, { id: 'flowers-2', x: 3.6, z: 3, colors: [0xff9f43, 0xffffff, 0xff6b8a] }],
  doves: { x: -4.6, z: -2.6, yaw: 1.2 },
  harpist: { x: -1.6, z: 3.6, yaw: 2.6 },
});
const L = GARDEN_LAYOUT;

/**
 * The 10-second opening cinematic follows the story text: down over the palace to
 * the marble steps, low along her new legs ("she woke on the palace steps with two
 * legs"), the prince who found her, a turn round the smiling garden, and her
 * dancing face.
 */
export const GARDEN_INTRO = Object.freeze({
  duration: 10,
  keys: Object.freeze([
    { t: 0, look: [0, 2, -5.5], angle: .2, distance: 6, height: 10 },
    { t: 2.3, look: [L.hero.x, .9, L.hero.z], angle: .45, distance: 3.2, height: .8 },
    { t: 4.4, look: [L.prince.x, 1.3, L.prince.z], angle: 1.1, distance: 3, height: .7 },
    { t: 6.5, look: [0, 1, 0], angle: -.9, distance: 6.5, height: 2.6 },
    { t: 8.3, look: [L.hero.x, 1.6, L.hero.z], angle: .2, distance: 2.8, height: .4 },
  ]),
});

// Scene 8: dancing at the palace. Reuses the palace from scene 6 (in morning
// light, steps down to the lawn), the prince and the voice notes from scene 7.
export function createGardenScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: GARDEN_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: GARDEN.sky, fog: [22, 60], fogColor: GARDEN.fog,
    hemisphere: [0xe8f4ff, 0x8fbf6a, 1.7],
    sun: { color: 0xfff1d6, intensity: 2, position: [8, 14, 8] },
  });
  const sound = createStorySound(audio);
  const base = { THREE, scene, kit, sound, reducedMotion };
  const garden = createGarden(base);
  const context = { ...base, sea: garden, sparkles: garden.sparkles };
  const palace = createPalace(context, L.palace);
  const notes = createVoiceNotes(context);
  const hero = createDancer(context, L.hero);
  const prince = createGardenPrince(context, L.prince);
  const fountain = createFountain(context, L.fountain);
  const flowers = L.flowers.map(bed => createFlowerBed(context, bed));
  const doves = createDoves(context, L.doves);
  const harpist = createHarpist(context, { ...L.harpist, notes });
  const things = [hero, prince, fountain, ...flowers, doves, harpist];

  return template.complete({
    tapTargets: [...things, palace.palace].map(({ id, object, hit, onTap }) => ({ id, object, pickObject: object, hitArea: hit, onTap })),
    music,
    update(dt) {
      garden.update(dt);
      palace.update(dt);
      notes.update(dt);
      for (const thing of things) thing.update(dt);
    },
    reset() { garden.reset(); palace.reset(); notes.reset(); for (const thing of things) thing.reset(); },
  });
}
