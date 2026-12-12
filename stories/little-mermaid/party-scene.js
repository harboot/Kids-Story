import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { addGroup } from '../../core/geometry.js';
import { metadata } from './metadata.js';
import { createNightSea, NIGHT } from './night-sea.js';
import { createDistantDolphins } from './dolphins.js';
import { DECK, SEA_LEVEL, DECK_SIZE, createDancingCouple, createDistantIslands, createPartyShip, createRailMermaid, createShipDetails } from './party.js';
import { createHarpist, createPartyDecor, createVisitor } from './garden.js';
import { createVoiceNotes } from './cave.js';
import { createStorySound, music } from './audio.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'party');

// Where things are in scene 9 (on the party ship's deck, y = DECK; the bow points
// to +X, the front rail is at z ≈ 3.15). The sea lies below at y = SEA_LEVEL.
export const PARTY_LAYOUT = Object.freeze({
  hero: { x: 1.8, z: 2.7, yaw: 0 }, // at the front rail, looking out to sea
  couple: { x: -.8, z: -.4 },
  harpist: { x: -5.2, z: .9, yaw: 1.3 }, // under the tent
  visitors: [
    { id: 'lady', action: 'clap', x: -2.7, z: 1.7, yaw: 2.4,
      look: { body: { preset: 'female', height: 1.65, headSize: 1.1 }, skin: { color: '#e3b08c' }, hair: { style: 'bun', color: '#c8843a' },
        clothing: { top: { style: 'long_sleeve_shirt', color: '#b69cff' }, bottom: { style: 'trousers', color: '#5a4a8a' }, footwear: { style: 'shoes' } } } },
    { id: 'gentleman', action: 'clap', x: 1.3, z: -2.1, yaw: -.9,
      look: { body: { preset: 'normal', height: 1.75, headSize: 1.1 }, skin: { color: '#8d5a3c' }, hair: { style: 'side_parted', color: '#1f1a24' },
        clothing: { top: { style: 'jacket', color: '#2f6a5a' }, bottom: { style: 'trousers', color: '#e8e0cc' }, footwear: { style: 'shoes' } } } },
    { id: 'sailor', action: 'salute', x: 6.2, z: -1.6, yaw: -1.6,
      look: { body: { preset: 'muscular', height: 1.75, headSize: 1.1 }, skin: { color: '#c98b62' }, hair: { style: 'buzz_cut', color: '#2a1f1a' },
        clothing: { top: { style: 't_shirt', color: '#f4f1e6' }, bottom: { style: 'trousers', color: '#27406b' }, footwear: { style: 'boots' } } } },
    { id: 'child', action: 'jump', x: -2.9, z: -2, yaw: .9,
      look: { body: { preset: 'slim', height: 1.45, headSize: 1.2 }, skin: { color: '#f1c7a5' }, hair: { style: 'short', color: '#f2c14e' },
        clothing: { top: { style: 't_shirt', color: '#ffd166' }, bottom: { style: 'shorts', color: '#4a7fd0' }, footwear: { style: 'sandals' } } } },
    { id: 'captain', action: 'salute', x: 5.5, z: 1.4, yaw: 1.6,
      look: { body: { preset: 'heavy', height: 1.75, headSize: 1.1 }, skin: { color: '#e3b08c' }, hair: { style: 'short', color: '#f4f1e6' },
        clothing: { top: { style: 'jacket', color: '#1f2a44' }, bottom: { style: 'trousers', color: '#f4f1e6' }, footwear: { style: 'boots' } } } },
    { id: 'child-2', action: 'jump', x: 4.6, z: -2.3, yaw: -2.6,
      look: { body: { preset: 'slim', height: 1.42, headSize: 1.2 }, skin: { color: '#8d5a3c' }, hair: { style: 'ponytail', color: '#1f1a24' },
        clothing: { top: { style: 't_shirt', color: '#ff7aa8' }, bottom: { style: 'shorts', color: '#9de0c0' }, footwear: { style: 'sandals' } } } },
    { id: 'old-lady', action: 'clap', x: -4.2, z: -1.3, yaw: -1.7,
      look: { body: { preset: 'female', height: 1.6, headSize: 1.1 }, skin: { color: '#f1c7a5' }, hair: { style: 'bun', color: '#d8d8d8' },
        clothing: { top: { style: 'long_sleeve_shirt', color: '#7a4a8a' }, bottom: { style: 'trousers', color: '#3a2a4a' }, footwear: { style: 'shoes' } } } },
    { id: 'guest', action: 'clap', x: -1.4, z: -2.6, yaw: .3,
      look: { body: { preset: 'normal', height: 1.72, headSize: 1.1 }, skin: { color: '#c98b62' }, hair: { style: 'ponytail', color: '#5a3a2a' },
        clothing: { top: { style: 'long_sleeve_shirt', color: '#e05aa0' }, bottom: { style: 'trousers', color: '#2f2f4a' }, footwear: { style: 'shoes' } } } },
    { id: 'waiter', action: 'salute', x: -2.2, z: -.5, yaw: 1.4,
      look: { body: { preset: 'slim', height: 1.7, headSize: 1.1 }, skin: { color: '#8d5a3c' }, hair: { style: 'side_parted', color: '#1f1a24' },
        clothing: { top: { style: 'jacket', color: '#f4f1e6' }, bottom: { style: 'trousers', color: '#1f1a24' }, footwear: { style: 'shoes' } } } },
  ],
  // Party accessories on the deck: a buffet table under the tent, balloons at the corners.
  tables: [{ x: -5.8, z: -1.5, yaw: 0 }],
  balloons: [{ id: 'balloons-1', x: -7, z: -2.6 }, { id: 'balloons-2', x: -7, z: 2.6 }, { id: 'balloons-3', x: 7.1, z: 2.3 }, { id: 'balloons-4', x: 2.6, z: -2.7 }],
  islands: [{ x: -32, z: -6, size: 1.2, lighthouse: true }, { x: 34, z: -18, size: .9 }, { x: 30, z: 26, size: 1.1 }, { x: -34, z: 20, size: .8 }, { x: 6, z: 40, size: 1, lighthouse: true }],
  distantDolphins: [{ x: 14, z: -16, heading: -2, delay: 1 }, { x: 16, z: -14.5, heading: -2, delay: 1.5 }, { x: -17, z: 12, heading: .8, delay: 3.2 }],
});
const L = PARTY_LAYOUT;
const onDeck = ({ x, z }, y) => [x, DECK + y, z];

/**
 * The 10-second opening cinematic follows the story text: down from the starry
 * sky to the ship full of lanterns, the prince and the girl from the beach dancing
 * ("they were very happy together"), round them, then the Little Mermaid at the
 * rail, sad but wishing them joy.
 */
export const PARTY_INTRO = Object.freeze({
  duration: 10,
  keys: Object.freeze([
    { t: 0, look: [0, 3, 0], angle: .5, distance: 5, height: 12 },
    { t: 2.4, look: onDeck(L.couple, 1.2), angle: .35, distance: 3.6, height: .7 },
    { t: 4.6, look: onDeck(L.couple, 1.2), angle: 1.5, distance: 3.4, height: 1.1 },
    { t: 6.6, look: onDeck(L.hero, 1.4), angle: .1, distance: 3.2, height: .7 },
    { t: 8.3, look: onDeck(L.hero, 1.6), angle: -.7, distance: 2.5, height: .1 },
  ]),
});

// Scene 9: the party ship. Reuses scene 3's night sea (stars, the moon set in the
// sea, fireworks), the prince and the girl, the dressed Little Mermaid, the harp
// player and garden visitors from scene 8, and the distant dolphins.
export function createPartyScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: PARTY_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: NIGHT.sky, fog: [24, 75], fogColor: NIGHT.fog,
    hemisphere: [0xa8b8e8, 0x1a2440, 1.7],
    sun: { color: 0xffe2b0, intensity: 1.2, position: [-6, 14, 8] },
  });
  const sound = createStorySound(audio);
  const base = { THREE, scene, kit, sound, reducedMotion };
  // The sea sits below the deck: its whole world (water, sky, moon, fireworks) in one lowered group.
  const seaGroup = addGroup(THREE, scene, 'Sea below', 0, SEA_LEVEL, 0);
  const sea = createNightSea({ ...base, scene: seaGroup });
  const distant = createDistantDolphins({ ...base, scene: seaGroup, sea, splash: sea.splash }, L.distantDolphins);
  const party = createPartyShip({ ...base, sparkles: sea.sparkles });
  createShipDetails(base, party.ship);
  createDistantIslands(base, seaGroup, { spots: L.islands });
  const people = { ...base, scene: party.deck, sparkles: sea.sparkles };
  const couple = createDancingCouple(people, party.deck, L.couple);
  const hero = createRailMermaid(people, party.deck, { ...L.hero, couple: L.couple });
  const notes = createVoiceNotes(base); // world space: the harp hands it world positions
  const harpist = createHarpist(people, { ...L.harpist, notes });
  const visitors = L.visitors.map(v => createVisitor(people, v));
  const decor = createPartyDecor(people, { poles: [], tables: L.tables, balloons: L.balloons });

  // The calm sea: a tap splashes small waves against the hull.
  const waterHit = new THREE.Mesh(new THREE.CircleGeometry(18, 18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide }));
  waterHit.name = 'waves hit area';
  waterHit.position.y = .2;
  seaGroup.add(waterHit);
  const waves = {
    id: 'waves', object: waterHit, hit: waterHit,
    onTap() {
      sound('hullSplash');
      for (let k = 0; k < 6; k++) {
        const side = k % 2 ? 1 : -1, x = -6 + k * 2.4;
        sea.splash.emit({ x, y: sea.height(x, side * 3.3), z: side * (DECK_SIZE.width / 2 + .1) }, { amount: 7, speed: 2.4, spread: .5 });
      }
    },
  };
  const figures = [hero, couple, harpist, ...visitors, ...decor.balloons];
  let time = 0, nextFirework = 3;

  return template.complete({
    tapTargets: [...figures, party.lanterns, party.flag, waves].map(({ id, object, hit, onTap }) => ({ id, object, pickObject: object, hitArea: hit, onTap }))
      .concat(sea.tapTargets),
    music,
    update(dt) {
      time += dt;
      sea.update(dt);
      distant.update(dt);
      party.update(dt, time);
      notes.update(dt);
      for (const figure of figures) figure.update(dt);
      // Now and then a gentle firework over the party.
      nextFirework -= dt;
      if (nextFirework <= 0) {
        nextFirework = reducedMotion() ? 14 : 6 + Math.random() * 3;
        sea.burst(new THREE.Vector3((Math.random() - .5) * 16, 12 + Math.random() * 3, -14 - Math.random() * 4), { size: .8 });
      }
    },
    reset() { time = 0; nextFirework = 3; sea.reset(); party.reset(); notes.reset(); for (const figure of figures) figure.reset(); },
  });
}
