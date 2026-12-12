import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { metadata } from './metadata.js';
import { createPalace } from './palace.js';
import { GARDEN, createPartyDecor, createVisitor, createDancer, createDoves, createFlowerBed, createFountain, createGarden, createGardenPrince, createHarpist } from './garden.js';
import { createVoiceNotes } from './cave.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createStorySound, music } from './audio.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'garden');

// Where things are in scene 8 (the palace garden). The great palace of scene 6 (four
// times its first size) stands far back (−Z), its marble steps coming down to the
// lawn; she dances in the garden with visitors all around.
export const GARDEN_LAYOUT = Object.freeze({
  palace: { x: 0, y: 3.4, z: -52, yaw: 0, scale: 3.5, prince: false }, // far back, so the whole palace shows above the garden
  hero: { x: .2, z: -2.4, yaw: .15 },
  prince: { x: -1.7, z: -1.3, yaw: 1.15 },
  fountain: { x: 4.7, z: -2.6, scale: 1.6 },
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
    { id: 'guard-2', action: 'salute', x: 3.4, z: -8.6, yaw: -.3,
      look: { body: { preset: 'muscular', height: 1.75, headSize: 1.1 }, skin: { color: '#8d5a3c' }, hair: { style: 'buzz_cut', color: '#1f1a24' },
        clothing: { top: { style: 'jacket', color: '#c0392b' }, bottom: { style: 'trousers', color: '#1f2a44' }, footwear: { style: 'boots' } } } },
    { id: 'lady', action: 'clap', x: -6.4, z: -3.4, yaw: .9,
      look: { body: { preset: 'female', height: 1.65, headSize: 1.1 }, skin: { color: '#f1c7a5' }, hair: { style: 'bun', color: '#c8843a' },
        clothing: { top: { style: 'long_sleeve_shirt', color: '#ff9ec4' }, bottom: { style: 'trousers', color: '#7a4a8a' }, footwear: { style: 'shoes' } } } },
    { id: 'gentleman', action: 'clap', x: 7.6, z: 2.4, yaw: -1.9,
      look: { body: { preset: 'normal', height: 1.75, headSize: 1.1 }, skin: { color: '#c98b62' }, hair: { style: 'side_parted', color: '#2a1f1a' },
        clothing: { top: { style: 'jacket', color: '#27406b' }, bottom: { style: 'trousers', color: '#e8e0cc' }, footwear: { style: 'shoes' } } } },
    { id: 'baker', action: 'clap', x: -8.2, z: -6.4, yaw: .7,
      look: { body: { preset: 'heavy', height: 1.7, headSize: 1.1 }, skin: { color: '#e3b08c' }, hair: { style: 'short', color: '#f4f1e6' },
        clothing: { top: { style: 'long_sleeve_shirt', color: '#ffffff' }, bottom: { style: 'trousers', color: '#3a3a4a' }, footwear: { style: 'shoes' } } } },
    { id: 'child-3', action: 'jump', x: 1.4, z: 6.4, yaw: 2.9,
      look: { body: { preset: 'slim', height: 1.42, headSize: 1.2 }, skin: { color: '#c98b62' }, hair: { style: 'bun', color: '#1f1a24' },
        clothing: { top: { style: 't_shirt', color: '#b69cff' }, bottom: { style: 'shorts', color: '#ffd166' }, footwear: { style: 'sandals' } } } },
    { id: 'lady-2', action: 'clap', x: 5.6, z: 6.6, yaw: -2.5,
      look: { body: { preset: 'female', height: 1.62, headSize: 1.1 }, skin: { color: '#8d5a3c' }, hair: { style: 'long', color: '#1f1a24' },
        clothing: { top: { style: 'long_sleeve_shirt', color: '#9be564' }, bottom: { style: 'trousers', color: '#2f6a5a' }, footwear: { style: 'shoes' } } } },
  ],
  // Party decorations: flag poles round the garden (open toward the palace), tables and balloons.
  poles: [[-6.2, -7.6], [-9, -2.4], [-8.6, 3.6], [-5, 7.8], [0, 9.4], [5, 7.8], [8.6, 3.6], [9, -2.4], [6.2, -7.6]],
  tables: [{ x: -8, z: -4.6, yaw: 1.2 }, { x: 7.8, z: 4.6, yaw: -2.1 }, { x: -3.6, z: 7.4, yaw: .4 }],
  balloons: [{ id: 'balloons-1', x: -2.4, z: -5.6 }, { id: 'balloons-2', x: 2.4, z: -5.6 }, { id: 'balloons-3', x: -7.2, z: 1.2 }, { id: 'balloons-4', x: 3.2, z: 7.6 }],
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
    { t: 0, look: [0, 8, -40], angle: .2, distance: 22, height: 4 }, // the great palace and its steps far back
    { t: 2.3, look: [L.hero.x, .9, L.hero.z], angle: .45, distance: 3.2, height: .8 },
    { t: 4.4, look: [L.prince.x, 1.3, L.prince.z], angle: 1.1, distance: 3, height: .7 },
    { t: 6.5, look: [0, 1, 0], angle: -.9, distance: 6.5, height: 2.6 },
    { t: 8.3, look: [L.hero.x, 1.6, L.hero.z], angle: .2, distance: 2.8, height: .4 },
  ]),
});

// Scene 8: dancing at the palace. Reuses the palace from scene 6 (in morning
// light, steps down to the lawn), the prince and the voice notes from scene 7.
export function createGardenScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: GARDEN_INTRO, target: [0, 1.6, 0] });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: GARDEN.sky, fog: [30, 105], fogColor: GARDEN.fog,
    hemisphere: [0xe8f4ff, 0x8fbf6a, 1.7],
    sun: { color: 0xfff1d6, intensity: 2, position: [8, 14, 8] },
  });
  const sound = createStorySound(audio);
  const base = { THREE, scene, kit, sound, reducedMotion };
  const garden = createGarden(base);
  const context = { ...base, sea: garden, sparkles: garden.sparkles };
  const palace = createPalace(context, L.palace);
  // A tap on the palace: its windows light up and festive fireworks burst over it, one after another.
  const fireworks = createSparkles(THREE, scene, { count: 260, name: 'Palace fireworks', fog: false });
  const tints = [0xff6b8a, 0xffd166, 0x7bdff2, 0xb69cff, 0x9be564, 0xff9f43];
  const queue = [];
  let shot = 0;
  const lightUp = palace.palace.onTap;
  palace.palace.onTap = () => {
    lightUp();
    const count = reducedMotion() ? 3 : 7;
    for (let k = 0; k < count; k++) {
      const side = k % 2 ? 1 : -1;
      queue.push({ wait: k * .38, x: L.palace.x + side * (2 + (k * 3.7) % 9), y: 24 + (k * 2.3) % 6, z: L.palace.z + 4 - (k % 3) * 2, tint: tints[shot++ % tints.length] });
    }
  };
  function updateFireworks(dt) {
    for (let i = queue.length - 1; i >= 0; i--) {
      const f = queue[i];
      f.wait -= dt;
      if (f.wait > 0) continue;
      fireworks.emit(f, { amount: 30, sphere: 6, size: .6, life: 1.8, tint: f.tint });
      fireworks.emit(f, { amount: 10, sphere: 2.6, size: .4, life: 1.3, tint: 0xffffff });
      sound('firework');
      queue.splice(i, 1);
    }
    fireworks.update(dt);
  }
  const notes = createVoiceNotes(context);
  const hero = createDancer(context, L.hero);
  const prince = createGardenPrince(context, L.prince);
  const fountain = createFountain(context, L.fountain);
  const flowers = L.flowers.map(bed => createFlowerBed(context, bed));
  const doves = createDoves(context, L.doves);
  const harpist = createHarpist(context, { ...L.harpist, notes });
  const visitors = L.visitors.map(v => createVisitor(context, v));
  const decor = createPartyDecor(context, L);
  const things = [hero, prince, fountain, ...flowers, doves, harpist, ...visitors, ...decor.balloons];

  return template.complete({
    tapTargets: [...things, palace.palace].map(({ id, object, hit, onTap }) => ({ id, object, pickObject: object, hitArea: hit, onTap })),
    music,
    update(dt) {
      garden.update(dt);
      palace.update(dt);
      updateFireworks(dt);
      notes.update(dt);
      for (const thing of things) thing.update(dt);
    },
    reset() { queue.length = 0; fireworks.clear(); garden.reset(); palace.reset(); notes.reset(); for (const thing of things) thing.reset(); },
  });
}
