import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { addGroup } from '../../core/geometry.js';
import { metadata } from './metadata.js';
import { CAVE, createAnemone, createCauldron, createCave, createCrocodile, createPotion, createPufferfish, createShark, createVoiceNotes } from './cave.js';
import { createMermaid, MERMAIDS } from './mermaids.js';
import { createStorySound, music } from './audio.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'cave');

/**
 * The sea witch: an original, gentle design. An old mermaid with a silver bun,
 * a lavender top and a deep teal tail with lilac fins, who carries a staff topped
 * with a spiral shell. She is smaller than the Little Mermaid.
 */
export const SEA_WITCH = Object.freeze({ id: 'sea-witch', name: 'Sea witch', height: 1.62, headSize: 1.15,
  skin: '#d9b49c', hair: { style: 'bun', color: '#d8d4e4' }, top: '#8a6cc0', tail: 0x2f6f6a, fin: 0xb9a0e6, scale: 0x4f9a8a });

// Where things are in scene 7 (the cave). The Little Mermaid and the witch face
// each other across the cauldron; the potion bottle stands between them in front.
export const WITCH_LAYOUT = Object.freeze({
  hero: { x: 2.5, y: 2, z: .5, yaw: -1.25 },
  witch: { x: -2.6, y: 1.8, z: -.4, yaw: 1.2 },
  cauldron: { x: -.1, z: -1.6 },
  potion: { x: -.4, z: 1.6 },
  anemones: [{ id: 'anemone-1', x: -4.6, z: 2.8 }, { id: 'anemone-2', x: 3.8, z: -4.2, color: 0x9fb4ff }],
  pufferfish: [
    { id: 'pufferfish', x: 4.4, y: 1.5, z: 3.4, yaw: -2.4 },
    { id: 'pufferfish-2', x: -4.4, y: 2.2, z: -3.4, yaw: .8, color: 0xffb36b },
    { id: 'pufferfish-3', x: 1.8, y: 3.2, z: -4.6, yaw: 2.6, color: 0xc9e86b },
  ],
  shark: { radius: 6.8, y: 3.8, speed: .3 }, // circling high round the cave
  crocodile: { x: 1.9, z: 4.9, yaw: -1.1 }, // resting on the sea floor
});
const L = WITCH_LAYOUT;

/**
 * The 10-second opening cinematic follows the story text: in through the glowing
 * cave to the Little Mermaid arriving, the old sea witch by her cauldron ("I will
 * give you legs"), the potion bottle waiting for a voice, then the Little Mermaid's
 * face as she says yes.
 */
export const WITCH_INTRO = Object.freeze({
  duration: 10,
  keys: Object.freeze([
    { t: 0, look: [-2.4, 1.6, -7.6], angle: .3, distance: 5, height: 6 },
    { t: 2.3, look: [L.hero.x, 2.4, L.hero.z], angle: .9, distance: 3.6, height: .9 },
    { t: 4.5, look: [L.witch.x + .6, 2.1, L.witch.z - .3], angle: .9, distance: 3.6, height: .9 },
    { t: 6.4, look: [L.potion.x, 1.3, L.potion.z], angle: .2, distance: 2.8, height: 1.1 },
    { t: 8.1, look: [L.hero.x, 2.6, L.hero.z], angle: -.6, distance: 2.8, height: .4 },
  ]),
});

/** A staff with a spiral shell on top, held in her right hand. */
function addShellStaff(THREE, kit, hand) {
  const staff = addGroup(THREE, hand, 'Shell staff', 0, -.05, .05);
  staff.rotation.x = 1.35;
  kit.mesh(new THREE.CylinderGeometry(.035, .04, 1.3, 6), kit.matte(0xa57a52), 0, .25, 0, 1, 1, 1, staff);
  const shell = addGroup(THREE, staff, 'Spiral shell', 0, .95, 0);
  const pink = kit.matte(0xffc2d9);
  for (let k = 0; k < 4; k++) kit.mesh(kit.round, pink, 0, k * .09, 0, .16 - k * .035, .09, .16 - k * .035, shell);
  return shell;
}

// Scene 7: the sea witch's cave. Reuses the sea floor shape, the mermaid builder
// (the witch is a mermaid too) and the fish ideas from scene 1.
export function createWitchScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: WITCH_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: CAVE.fog, fog: [13, 40], fogColor: CAVE.fog,
    hemisphere: [0xc4aaff, 0x2f6a5e, 2],
    sun: { color: 0xffd9a8, intensity: 1.3, position: [-3, 9, 6] },
  });
  const sound = createStorySound(audio);
  const base = { THREE, scene, kit, sound, reducedMotion };
  const cave = createCave(base);
  const context = { ...base, sea: cave, bubbles: cave.bubbles, sparkles: cave.sparkles };
  const potion = createPotion(context, L.potion);
  const notes = createVoiceNotes(context);
  const hero = createMermaid(context, { ...MERMAIDS[0], ...L.hero }, { reaction: 'voice' });
  const witch = createMermaid(context, { ...SEA_WITCH, ...L.witch }, { reaction: 'staff' });
  const shell = addShellStaff(THREE, kit, witch.character.joints.get('rightWrist'));
  const cauldron = createCauldron(context, L.cauldron);
  const anemones = L.anemones.map(a => createAnemone(context, a));
  const puffers = L.pufferfish.map(p => createPufferfish(context, p));
  const shark = createShark(context, L.shark);
  const crocodile = createCrocodile(context, L.crocodile);
  const point = new THREE.Vector3();
  let witchSpark = -1, time = 0;

  const heroTap = hero.onTap, witchTap = witch.onTap;
  hero.onTap = () => {
    heroTap();
    // Her voice floats out as little notes and flows into the bottle.
    const mouth = hero.character.joints.get('head').getWorldPosition(point).clone();
    notes.emit(mouth.add(new THREE.Vector3(Math.sin(L.hero.yaw) * .3, -.05, Math.cos(L.hero.yaw) * .3)), potion.mouth(), () => potion.glow());
  };
  witch.onTap = () => { witchTap(); witchSpark = .7; };

  return template.complete({
    tapTargets: [hero, witch, cauldron, potion, ...anemones, ...puffers, shark, crocodile, cave.whirlpool]
      .map(({ id, object, hit, onTap }) => ({ id, object, pickObject: object, hitArea: hit, onTap })),
    music,
    update(dt) {
      time += dt;
      cave.update(dt);
      hero.update(dt, time);
      witch.update(dt, time);
      shell.rotation.y += dt * .6;
      if (witchSpark > 0 && (witchSpark -= dt) <= 0) {
        cave.sparkles.emit(shell.getWorldPosition(point), { amount: 16, spread: .4, speed: 1.1, tint: 0xd8c2ff, sphere: 1 });
      }
      cauldron.update(dt);
      potion.update(dt);
      notes.update(dt);
      for (const anemone of anemones) anemone.update(dt);
      for (const puffer of puffers) puffer.update(dt, time);
      shark.update(dt);
      crocodile.update(dt);
    },
    reset() {
      time = 0; witchSpark = -1;
      cave.reset(); hero.reset(); witch.reset(); cauldron.reset(); potion.reset(); notes.reset(); shark.reset(); crocodile.reset();
      for (const puffer of puffers) puffer.reset();
      for (const anemone of anemones) anemone.reset();
    },
  });
}
