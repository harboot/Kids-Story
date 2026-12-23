import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { metadata } from './metadata.js';
import { createPalace } from './palace.js';
import { GARDEN, createPartyDecor, createVisitor, createDancer, createDoves, createFlowerBed, createFountain, createGarden, createGardenPrince, createHarpist } from './garden.js';
import { createVoiceNotes } from './cave.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { playPose } from './camera.js';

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
      costume: { hat: { kind: 'cap', color: 0x1f2a44, band: 0xe8b84a }, crossBelts: 0xfafafa, buttons: 0xffd873, epaulettes: 0xe8b84a, belt: 0x2a2028, trim: 0xe8b84a, stripe: 0xc0392b, gloves: 0xfafafa },
      look: { body: { preset: 'normal', height: 1.75, headSize: 1.1 }, skin: { color: '#c98b62' }, hair: { style: 'short', color: '#2a1f1a' },
        clothing: { top: { style: 'jacket', color: '#c0392b' }, bottom: { style: 'trousers', color: '#1f2a44' }, footwear: { style: 'boots' } } } },
    { id: 'gardener', action: 'water', x: -5.8, z: .4, yaw: 1.3,
      costume: { hat: { kind: 'straw', color: 0xe8c878, band: 0x4f8a4a }, apron: 0x5f7f9f, trim: 0xe8f0d8, kerchief: 0xe0663a },
      look: { body: { preset: 'heavy', height: 1.65, headSize: 1.1 }, skin: { color: '#e3b08c' }, face: { preset: 'round', expression: 'smile', eyeSize: 1.1, facialHair: 'mustache' }, hair: { style: 'buzz_cut', color: '#9a9a9a' },
        clothing: { top: { style: 't_shirt', color: '#7fb069' }, bottom: { style: 'trousers', color: '#8a6a44' }, footwear: { style: 'boots' } } } },
    { id: 'child-1', action: 'jump', x: 6.2, z: .4, yaw: -2.4,
      costume: { ribbon: 0xffe066, stripes: 0xffc27a, trim: 0xffffff },
      look: { body: { preset: 'slim', height: 1.45, headSize: 1.2 }, skin: { color: '#8d5a3c' }, hair: { style: 'ponytail', color: '#1f1a24' },
        clothing: { top: { style: 't_shirt', color: '#ff9f43' }, bottom: { style: 'shorts', color: '#4a7fd0' }, footwear: { style: 'shoes' } } } },
    { id: 'child-2', action: 'jump', x: 5.2, z: 1.8, yaw: -2.9,
      costume: { bow: 0xe05aa0, stripes: 0xd8fff0, trim: 0xffffff },
      look: { body: { preset: 'slim', height: 1.45, headSize: 1.2 }, skin: { color: '#f1c7a5' }, hair: { style: 'short', color: '#c8843a' },
        clothing: { top: { style: 't_shirt', color: '#9de0c0' }, bottom: { style: 'shorts', color: '#e05aa0' }, footwear: { style: 'sandals' } } } },
    { id: 'guard-2', action: 'salute', x: 3.4, z: -8.6, yaw: -.3,
      costume: { hat: { kind: 'cap', color: 0x1f2a44, band: 0xe8b84a }, crossBelts: 0xfafafa, buttons: 0xffd873, epaulettes: 0xe8b84a, belt: 0x2a2028, trim: 0xe8b84a, stripe: 0xc0392b, gloves: 0xfafafa },
      look: { body: { preset: 'muscular', height: 1.75, headSize: 1.1 }, skin: { color: '#8d5a3c' }, hair: { style: 'buzz_cut', color: '#1f1a24' },
        clothing: { top: { style: 'jacket', color: '#c0392b' }, bottom: { style: 'trousers', color: '#1f2a44' }, footwear: { style: 'boots' } } } },
    { id: 'lady', action: 'clap', x: -6.4, z: -3.4, yaw: .9,
      costume: { gown: 0x9a5aa8, trim: 0xffe2f0, sash: 0xffd166, collar: 0xffffff, lace: 0xffffff, necklace: 0xffffff, flower: 0xffffff, earrings: 0xffffff },
      look: { body: { preset: 'female', height: 1.65, headSize: 1.1 }, skin: { color: '#f1c7a5' }, hair: { style: 'bun', color: '#c8843a' },
        clothing: { top: { style: 'long_sleeve_shirt', color: '#ff9ec4' }, bottom: { style: 'trousers', color: '#7a4a8a' }, footwear: { style: 'shoes' } } } },
    { id: 'gentleman', action: 'clap', x: 7.6, z: 2.4, yaw: -1.9,
      costume: { coat: 0xf6f0de, buttons: 0xffd873, bow: 0xc93a45, trim: 0x5f86c4 },
      look: { body: { preset: 'normal', height: 1.75, headSize: 1.1 }, skin: { color: '#c98b62' }, hair: { style: 'side_parted', color: '#2a1f1a' },
        clothing: { top: { style: 'jacket', color: '#27406b' }, bottom: { style: 'trousers', color: '#e8e0cc' }, footwear: { style: 'shoes' } } } },
    { id: 'baker', action: 'clap', x: -8.2, z: -6.4, yaw: .7,
      costume: { hat: { kind: 'baker', color: 0xffffff, band: 0xf0e6d8 }, apron: 0xfff2dc, kerchief: 0xe5484d, trim: 0xe8dcc8 },
      look: { body: { preset: 'heavy', height: 1.7, headSize: 1.1 }, skin: { color: '#e3b08c' }, face: { preset: 'round', expression: 'smile', eyeSize: 1.1, facialHair: 'mustache' }, hair: { style: 'short', color: '#f4f1e6' },
        clothing: { top: { style: 'long_sleeve_shirt', color: '#ffffff' }, bottom: { style: 'trousers', color: '#3a3a4a' }, footwear: { style: 'shoes' } } } },
    { id: 'child-3', action: 'jump', x: 1.4, z: 6.4, yaw: 2.9,
      costume: { ribbon: 0xffd166, collar: 0xffffff, trim: 0xe6dcff },
      look: { body: { preset: 'slim', height: 1.42, headSize: 1.2 }, skin: { color: '#c98b62' }, hair: { style: 'bun', color: '#1f1a24' },
        clothing: { top: { style: 't_shirt', color: '#b69cff' }, bottom: { style: 'shorts', color: '#ffd166' }, footwear: { style: 'sandals' } } } },
    { id: 'lady-2', action: 'clap', x: 5.6, z: 6.6, yaw: -2.5,
      costume: { gown: 0x3f8a6a, trim: 0xf4ffd8, sash: 0xffb35c, collar: 0xf4ffd8, necklace: 0xffd873, flower: 0xffb35c, earrings: 0xffd873 },
      look: { body: { preset: 'female', height: 1.62, headSize: 1.1 }, skin: { color: '#8d5a3c' }, hair: { style: 'long', color: '#1f1a24' },
        clothing: { top: { style: 'long_sleeve_shirt', color: '#9be564' }, bottom: { style: 'trousers', color: '#2f6a5a' }, footwear: { style: 'shoes' } } } },
  ],
  // Party decorations: flag poles round the garden (open toward the palace), tables and balloons.
  poles: [[-9.2, -10.6], [-13.4, -3.6], [-12.8, 5.4], [-7.6, 11.7], [0, 14], [7.6, 11.7], [12.8, 5.4], [13.4, -3.6], [9.2, -10.6]],
  tables: [{ x: -8, z: -4.6, yaw: 1.2 }, { x: 7.8, z: 4.6, yaw: -2.1 }, { x: -3.6, z: 7.4, yaw: .4 }],
  balloons: [{ id: 'balloons-1', x: -2.4, z: -5.6 }, { id: 'balloons-2', x: 2.4, z: -5.6 }, { id: 'balloons-3', x: -7.2, z: 1.2 }, { id: 'balloons-4', x: 3.2, z: 7.6 }],
});
const L = GARDEN_LAYOUT;

const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const span = (s, [a, b]) => Math.max(0, Math.min(1, (s - a) / (b - a)));
// Where she wakes, on the path up to the palace, and where the prince finds her.
export const WAKE = Object.freeze({ x: .4, z: -6.2 });
const MEET = Object.freeze({ x: -.7, z: -5.5 }), PRINCE_FROM = Object.freeze({ x: -4.2, z: -7.4 });

// The opening's story actions, in step with the camera: she lies on the path and
// opens her eyes, looks down at her new legs, stands up on wobbly feet; the prince
// comes and holds out his hand; they walk down into the garden, she begins to
// dance and the guests clap.
export const GARDEN_STEPS = Object.freeze({
  look: [1.8, 2.8], rise: [2.8, 3.8], wobble: [3.6, 5.6], come: [3.4, 5.2], offer: [5, 6.6],
  walk: [6.4, 8.4], dance: 8.6, settle: 11.8,
});
// The story tap on her: she twirls, then dances an arabesque, while the camera
// goes all the way round her; the prince and the guests clap at the end.
export const DANCE_MOMENT = Object.freeze({ arabesque: 3, clap: 4.4 });
const danceAround = [.2, 1.8, 3.4, 5, 6.5];
export const DANCE_CINEMATIC = Object.freeze({
  duration: 7.4, fromPose: true, absolute: true,
  keys: Object.freeze(danceAround.map((angle, i) => ({ t: 1 + i * 1.3, look: [L.hero.x, 1.1, L.hero.z], angle: L.hero.yaw + angle, distance: 3.4, height: i % 2 ? 1.2 : .8 }))),
});

export const GARDEN_POSE = playPose({ target: [0, 1.6, 0] });

/**
 * The 12-second opening cinematic follows the story text: the great palace far
 * back, low beside her as she wakes on the path ("she woke on the palace steps with
 * two legs"), her face as she stands, the prince who comes to her, behind them as
 * they walk into the smiling garden, round the dance, then her dancing face.
 */
export const GARDEN_INTRO = Object.freeze({
  duration: 12,
  keys: Object.freeze([
    { t: 0, look: [0, 8, -40], angle: .2, distance: 22, height: 4 }, // the great palace and its steps far back
    { t: 2, look: [WAKE.x, .3, WAKE.z], angle: .6, distance: 2.6, height: 1.3 },
    { t: 3.7, look: [WAKE.x, 1.4, WAKE.z], angle: .3, distance: 2.6, height: .3 },
    { t: 5.4, look: [(WAKE.x + MEET.x) / 2, 1.3, (WAKE.z + MEET.z) / 2], angle: 1.3, distance: 3.6, height: .6 },
    { t: 7.4, look: [-.6, 1.2, -3.8], angle: 3, distance: 4, height: 1 },
    { t: 9.3, look: [L.hero.x, 1.2, L.hero.z], angle: -.9, distance: 5, height: 1.6 },
    { t: 10.8, look: [L.hero.x, 1.6, L.hero.z], angle: .2, distance: 2.8, height: .4 },
  ]),
});

// Scene 8: dancing at the palace. Reuses the palace from scene 6 (in morning
// light, steps down to the lawn), the prince and the voice notes from scene 7.
export function createGardenScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: GARDEN_INTRO, ...GARDEN_POSE });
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

  const clappers = visitors.filter((v, i) => L.visitors[i].action === 'clap');

  // The opening: what the story text says happens, as the camera flies in.
  const G = GARDEN_STEPS;
  const toHer = Math.atan2(WAKE.x - MEET.x, WAKE.z - MEET.z);
  let story = 0;
  const opening = {
    update(dt) {
      if (reducedMotion() && story < G.settle) story = G.settle;
      const before = story;
      story += dt;
      const passed = when => before < when && story >= when;
      if (story < G.settle) {
        const h = hero.travel, p = prince.travel, rise = smooth(span(story, G.rise)), walk = span(story, G.walk), e = smooth(walk);
        const steps = walk > 0 && walk < 1 ? smooth(walk / .1) * (1 - smooth((walk - .9) / .1)) : 0;
        // She wakes lying on the path, looks at her feet, stands up wobbly, then walks down.
        h.weight = 1 - smooth((walk - .85) / .15);
        h.x = WAKE.x + (L.hero.x - WAKE.x) * e; h.z = WAKE.z + (L.hero.z - WAKE.z) * e;
        h.yaw = walk > 0 ? Math.atan2(L.hero.x - WAKE.x, L.hero.z - WAKE.z) + (L.hero.yaw - Math.atan2(L.hero.x - WAKE.x, L.hero.z - WAKE.z)) * smooth((walk - .8) / .2) : rise * (toHer + Math.PI); // face up while lying, then toward the prince
        h.lie = 1 - rise;
        h.look = Math.sin(Math.PI * span(story, G.look)) * (1 - rise) + Math.sin(Math.PI * span(story, [G.rise[1], G.wobble[1]])) * .6;
        h.wobble = Math.sin(Math.PI * span(story, G.wobble));
        h.walk = steps;
        // The prince comes along the path, holds out his hand, and walks down with her.
        const come = span(story, G.come), c = smooth(come);
        const offer = Math.sin(Math.PI * span(story, G.offer));
        p.weight = 1 - smooth((walk - .85) / .15);
        p.x = walk > 0 ? MEET.x + (L.prince.x - MEET.x) * e : PRINCE_FROM.x + (MEET.x - PRINCE_FROM.x) * c;
        p.z = walk > 0 ? MEET.z + (L.prince.z - MEET.z) * e : PRINCE_FROM.z + (MEET.z - PRINCE_FROM.z) * c;
        p.yaw = walk > 0 ? Math.atan2(L.prince.x - MEET.x, L.prince.z - MEET.z) + (L.prince.yaw - Math.atan2(L.prince.x - MEET.x, L.prince.z - MEET.z)) * smooth((walk - .8) / .2)
          : Math.atan2(MEET.x - PRINCE_FROM.x, MEET.z - PRINCE_FROM.z) + (toHer - Math.atan2(MEET.x - PRINCE_FROM.x, MEET.z - PRINCE_FROM.z)) * smooth((come - .8) / .2);
        p.walk = (come > 0 && come < 1 ? smooth(come / .1) * (1 - smooth((come - .9) / .1)) : 0) + steps;
        p.offer = offer;
      }
      if (passed(G.dance)) { hero.onTap(); for (const v of clappers) v.onTap(); } // she dances, the guests clap
      if (passed(G.settle)) { hero.travel.weight = prince.travel.weight = 0; for (const f of [hero, prince]) if (!f.busy) f.reset(); for (const v of clappers) v.reset(); } // taps start from the first reaction
    },
    reset() { story = 0; hero.travel.weight = prince.travel.weight = 0; },
  };

  // The story tap on her (DANCE_CINEMATIC).
  const D = DANCE_MOMENT;
  let moment = -1;
  const danceMoment = {
    update(dt) {
      if (moment < 0) return;
      const before = moment;
      moment += dt;
      const passed = when => before < when && moment >= when;
      if (passed(D.arabesque) && !hero.busy) hero.onTap();
      if (passed(D.clap)) { if (!prince.busy) prince.onTap(); for (const v of clappers) v.onTap(); }
      if (moment > DANCE_CINEMATIC.duration) { moment = -1; for (const f of [hero, prince]) if (!f.busy) f.reset(); }
    },
    reset() { moment = -1; },
  };
  const heroTarget = {
    ...hero,
    cinematic: () => (moment < 0 && story > G.settle ? DANCE_CINEMATIC : null),
    onTap() { if (moment < 0 && story > G.settle) moment = 0; hero.onTap(); },
  };

  return template.complete({
    tapTargets: [heroTarget, ...things.slice(1), palace.palace].map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music: MUSIC.garden,
    update(dt) {
      garden.update(dt);
      opening.update(dt);
      danceMoment.update(dt);
      palace.update(dt);
      updateFireworks(dt);
      notes.update(dt);
      for (const thing of things) thing.update(dt);
    },
    reset() { queue.length = 0; fireworks.clear(); garden.reset(); palace.reset(); notes.reset(); for (const thing of things) thing.reset(); opening.reset(); danceMoment.reset(); },
  });
}
