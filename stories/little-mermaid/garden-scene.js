import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { metadata } from './metadata.js';
import { createPalace } from './palace.js';
import { GARDEN, createVisitor, createDancer, createDoves, createFlowerBed, createFountain, createGarden, createGardenPrince, createHarpist } from './garden.js';
import { createVoiceNotes } from './cave.js';
import { createStorySound, music } from './audio.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'garden');

// Where things are in scene 8 (the palace garden). The great palace of scene 6 (four
// times its first size) stands far back (−Z), its marble steps coming down to the
// lawn; she dances in the garden with visitors all around.
export const GARDEN_LAYOUT = Object.freeze({
  palace: { x: 0, y: 5.1, z: -32, yaw: 0, scale: 4 },
  hero: { x: .2, z: -2.4, yaw: .15 },
  prince: { x: -1.7, z: -1.3, yaw: 1.15 },
  fountain: { x: 4, z: -1.6 },
  flowers: [{ id: 'flowers-1', x: -4.3, z: 1.8 }, { id: 'flowers-2', x: 3.6, z: 3, colors: [0xff9f43, 0xffffff, 0xff6b8a] }],
  doves: { x: -4.6, z: -2.6, yaw: 1.2 },
  harpist: { x: -1.6, z: 3.6, yaw: 2.6 },
  visitors: [
    { id: 'guard', action: 'salute', x: -3.4, z: -8.6, yaw: .3,
      look: { body: { preset: 'normal', height: 1.75, headSize: 1.1 }, skin: { color: '#c98b62' }, hair: { style: 'short', color: '#2a1f1a' },
        clothing: { top: { style: 'jacket', color: '#c0392b' }, bottom: { style: 'trousers', color: '#1f2a44' }, footwear: { style: 'boots' } } } },
    { id: 'gardener', action: 'water', x: -5.8, z: .4, yaw: 1.3,
      look: { body: { preset: 'heavy', height: 1.65, headSize: 1.1 }, skin: { color: '#e3b08c' }, hair: { style: 'buzz_cut', color: '#9a9a9a' },
        clothing: { top: { style: 't_shirt', color: '#7fb069' }, bottom: { style: 'trousers', color: '#8a6a44' }, footwear: { style: 'boots' } } } },
    { id: 'child-1', action: 'jump', x: 6.2, z: .4, yaw: -2.4,
      look: { body: { preset: 'slim', height: 1.45, headSize: 1.2 }, skin: { color: '#8d5a3c' }, hair: { style: 'ponytail', color: '#1f1a24' },
        clothing: { top: { style: 't_shirt', color: '#ff9f43' }, bottom: { style: 'shorts', color: '#4a7fd0' }, footwear: { style: 'shoes' } } } },
    { id: 'child-2', action: 'jump', x: 5.2, z: 1.8, yaw: -2.9,
      look: { body: { preset: 'slim', height: 1.45, headSize: 1.2 }, skin: { color: '#f1c7a5' }, hair: { style: 'short', color: '#c8843a' },
        clothing: { top: { style: 't_shirt', color: '#9de0c0' }, bottom: { style: 'shorts', color: '#e05aa0' }, footwear: { style: 'sandals' } } } },
  ],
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
    { t: 0, look: [0, 7, -20], angle: .2, distance: 8, height: 7 }, // the great palace and its steps far back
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
  const visitors = L.visitors.map(v => createVisitor(context, v));
  const things = [hero, prince, fountain, ...flowers, doves, harpist, ...visitors];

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
