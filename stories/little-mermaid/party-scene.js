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
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { playPose } from './camera.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'party');

// Where things are in scene 9 (on the party ship's deck, y = DECK; the bow points
// to +X, the front rail is at z ≈ 3.15). The sea lies below at y = SEA_LEVEL.
export const PARTY_LAYOUT = Object.freeze({
  hero: { x: 1.8, z: 2.7, yaw: 0 }, // at the front rail, looking out to sea
  couple: { x: -.8, z: -.4 },
  harpist: { x: -5.2, z: .9, yaw: 1.3 }, // under the tent
  visitors: [
    { id: 'lady', action: 'clap', x: -2.7, z: 1.7, yaw: 2.4,
      costume: { gown: 0x7a62c8, trim: 0xf0e8ff, sash: 0xffd166, collar: 0xffffff, lace: 0xffffff, necklace: 0xffffff, earrings: 0xffffff, ribbon: 0xffd166 },
      look: { body: { preset: 'female', height: 1.65, headSize: 1.1 }, skin: { color: '#e3b08c' }, hair: { style: 'bun', color: '#c8843a' },
        clothing: { top: { style: 'long_sleeve_shirt', color: '#b69cff' }, bottom: { style: 'trousers', color: '#5a4a8a' }, footwear: { style: 'shoes' } } } },
    { id: 'gentleman', action: 'clap', x: 1.3, z: -2.1, yaw: -.9,
      costume: { coat: 0xf6f0de, buttons: 0xffd873, bow: 0xe8b84a, trim: 0x5fae98 },
      look: { body: { preset: 'normal', height: 1.75, headSize: 1.1 }, skin: { color: '#8d5a3c' }, hair: { style: 'side_parted', color: '#1f1a24' },
        clothing: { top: { style: 'jacket', color: '#2f6a5a' }, bottom: { style: 'trousers', color: '#e8e0cc' }, footwear: { style: 'shoes' } } } },
    { id: 'sailor', action: 'salute', x: 6.2, z: -1.6, yaw: -1.6,
      costume: { hat: { kind: 'sailor', color: 0xffffff, band: 0x27406b }, stripes: 0x3f66a8, kerchief: 0xe5484d, belt: 0x5a3a28 },
      look: { body: { preset: 'muscular', height: 1.75, headSize: 1.1 }, skin: { color: '#c98b62' }, hair: { style: 'buzz_cut', color: '#2a1f1a' },
        clothing: { top: { style: 't_shirt', color: '#f4f1e6' }, bottom: { style: 'trousers', color: '#27406b' }, footwear: { style: 'boots' } } } },
    { id: 'child', action: 'jump', x: -2.9, z: -2, yaw: .9,
      costume: { stripes: 0xfff0b8, trim: 0xffffff, bow: 0x4a7fd0 },
      look: { body: { preset: 'slim', height: 1.45, headSize: 1.2 }, skin: { color: '#f1c7a5' }, hair: { style: 'short', color: '#f2c14e' },
        clothing: { top: { style: 't_shirt', color: '#ffd166' }, bottom: { style: 'shorts', color: '#4a7fd0' }, footwear: { style: 'sandals' } } } },
    { id: 'captain', action: 'salute', x: 5.5, z: 1.4, yaw: 1.6,
      costume: { hat: { kind: 'cap', color: 0xf4f1e6, band: 0x1f2a44 }, buttons: 0xffd873, epaulettes: 0xe8b84a, belt: 0x2a2028, trim: 0xe8b84a },
      look: { body: { preset: 'heavy', height: 1.75, headSize: 1.1 }, face: { preset: 'round', expression: 'smile', eyeSize: 1.1, facialHair: 'beard' }, skin: { color: '#e3b08c' }, hair: { style: 'short', color: '#f4f1e6' },
        clothing: { top: { style: 'jacket', color: '#1f2a44' }, bottom: { style: 'trousers', color: '#f4f1e6' }, footwear: { style: 'boots' } } } },
    { id: 'child-2', action: 'jump', x: 4.6, z: -2.3, yaw: -2.6,
      costume: { ribbon: 0x9de0c0, collar: 0xffffff, trim: 0xffd6e4 },
      look: { body: { preset: 'slim', height: 1.42, headSize: 1.2 }, skin: { color: '#8d5a3c' }, hair: { style: 'ponytail', color: '#1f1a24' },
        clothing: { top: { style: 't_shirt', color: '#ff7aa8' }, bottom: { style: 'shorts', color: '#9de0c0' }, footwear: { style: 'sandals' } } } },
    { id: 'old-lady', action: 'clap', x: -4.2, z: -1.3, yaw: -1.7,
      costume: { gown: 0x5f3f78, trim: 0xe6d0f0, shawl: 0xb58ac8, glasses: 0xe0b04a, necklace: 0xffffff },
      look: { body: { preset: 'female', height: 1.6, headSize: 1.1 }, skin: { color: '#f1c7a5' }, hair: { style: 'bun', color: '#d8d8d8' },
        clothing: { top: { style: 'long_sleeve_shirt', color: '#7a4a8a' }, bottom: { style: 'trousers', color: '#3a2a4a' }, footwear: { style: 'shoes' } } } },
    { id: 'guest', action: 'clap', x: -1.4, z: -2.6, yaw: .3,
      costume: { coat: 0xfff0f6, buttons: 0xffd873, bow: 0x8fd3ff, trim: 0xffb3d9, lace: 0xffffff },
      look: { body: { preset: 'normal', height: 1.72, headSize: 1.1 }, skin: { color: '#c98b62' }, hair: { style: 'ponytail', color: '#5a3a2a' },
        clothing: { top: { style: 'long_sleeve_shirt', color: '#e05aa0' }, bottom: { style: 'trousers', color: '#2f2f4a' }, footwear: { style: 'shoes' } } } },
    { id: 'waiter', action: 'salute', x: -2.2, z: -.5, yaw: 1.4,
      costume: { coat: 0xffffff, buttons: 0x1f1a24, oneRow: true, bow: 0x1f1a24, trim: 0xd8d2c4, gloves: 0xfafafa },
      look: { body: { preset: 'slim', height: 1.7, headSize: 1.1 }, skin: { color: '#8d5a3c' }, hair: { style: 'side_parted', color: '#1f1a24' },
        clothing: { top: { style: 'jacket', color: '#f4f1e6' }, bottom: { style: 'trousers', color: '#1f1a24' }, footwear: { style: 'shoes' } } } },
  ],
  // Party accessories on the deck: a buffet table under the tent, balloons at the corners.
  tables: [{ x: -5.8, z: -1.5, yaw: 0 }],
  balloons: [{ id: 'balloons-1', x: -5.2, z: -2.8 }, { id: 'balloons-2', x: -5.2, z: 2.8 }, { id: 'balloons-3', x: 4, z: 2.7 }, { id: 'balloons-4', x: 2.6, z: -2.7 }],
  islands: [{ x: -32, z: -6, size: 1.2, lighthouse: true }, { x: 34, z: -18, size: .9 }, { x: 30, z: 26, size: 1.1 }, { x: -34, z: 20, size: .8 }, { x: 6, z: 40, size: 1, lighthouse: true }],
  distantDolphins: [{ x: 14, z: -16, heading: -2, delay: 1 }, { x: 16, z: -14.5, heading: -2, delay: 1.5 }, { x: -17, z: 12, heading: .8, delay: 3.2 }],
});
const L = PARTY_LAYOUT;
const onDeck = ({ x, z }, y) => [x, DECK + y, z];

const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const span = (s, [a, b]) => Math.max(0, Math.min(1, (s - a) / (b - a)));
// Where the girl comes up on deck from (couple space, before the waltz turns it).
const GIRL_FROM = Object.freeze({ x: 4.4, z: 1.4 });

// The opening's story actions, in step with the camera: fireworks over the ship of
// lanterns, the girl from the beach comes up on deck, the prince knows her and
// opens his arms, they begin to dance; the Little Mermaid at the rail looks down at
// the sea and sighs, then turns, her hand on her heart, wishing them joy as the
// fireworks bloom over them.
export const PARTY_STEPS = Object.freeze({
  fireworks: [.4, 1.3, 9.8, 10.4], walk: [1.4, 3.6], know: [3.4, 5], together: [4.6, 5.4], dance: 5.5, gaze: 6.5, wish: 9.4, settle: 12.3,
});
// The story tap on her: from behind her the dancing couple, then her face as she
// wishes them joy, then the fireworks above.
export const WISH_MOMENT = Object.freeze({ spin: .3, gaze: .4, wish: 3.3, fireworks: [4.6, 5.2, 5.8] });
const fromRail = Math.atan2(L.hero.x - L.couple.x, L.hero.z - L.couple.z), railGap = Math.hypot(L.hero.x - L.couple.x, L.hero.z - L.couple.z);
export const WISH_CINEMATIC = Object.freeze({
  duration: 7.4, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1.2, look: onDeck(L.couple, 1.2), angle: fromRail, distance: railGap + 1.6, height: 1 },
    { t: 2.6, look: onDeck(L.couple, 1.2), angle: fromRail + .06, distance: railGap + 1.3, height: .9 },
    { t: 4.2, look: onDeck(L.hero, 1.6), angle: -.7, distance: 2.4, height: .1 },
    { t: 5.9, look: [L.hero.x - .5, DECK + 6, L.hero.z - 6], angle: .2, distance: 11, height: -1.5 },
  ]),
});

export const PARTY_POSE = playPose();

/**
 * The 12-second opening cinematic follows the story text: down from the starry sky
 * to the ship full of lanterns, the girl from the beach coming up on deck, the
 * prince knowing her, round them as they dance ("they were very happy together"),
 * then the Little Mermaid at the rail, sad but wishing them joy.
 */
export const PARTY_INTRO = Object.freeze({
  duration: 12,
  keys: Object.freeze([
    { t: 0, look: [0, 3, 0], angle: .5, distance: 5, height: 12 },
    { t: 2.2, look: [L.couple.x + 2.4, DECK + 1.2, L.couple.z + .8], angle: .9, distance: 4, height: 1.4 },
    { t: 4, look: [L.couple.x - .3, DECK + 1.5, L.couple.z], angle: 1.4, distance: 2.8, height: .9 },
    { t: 6, look: onDeck(L.couple, 1.2), angle: 2.6, distance: 3.4, height: 1.1 },
    { t: 7.9, look: onDeck(L.hero, 1.4), angle: .1, distance: 3.2, height: .7 },
    { t: 9.6, look: onDeck(L.hero, 1.6), angle: -.7, distance: 2.5, height: .1 },
  ]),
});

// Scene 9: the party ship. Reuses scene 3's night sea (stars, the moon set in the
// sea, fireworks), the prince and the girl, the dressed Little Mermaid, the harp
// player and garden visitors from scene 8, and the distant dolphins.
export function createPartyScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: PARTY_INTRO, ...PARTY_POSE });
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

  const burstAt = (x, y, z) => sea.burst(new THREE.Vector3(x, y, z), { size: .8 });

  // The opening: what the story text says happens, as the camera flies in.
  const P = PARTY_STEPS;
  let story = 0;
  const opening = {
    update(dt) {
      if (reducedMotion() && story < P.settle) story = P.settle;
      const before = story;
      story += dt;
      const passed = when => before < when && story >= when;
      if (story < P.settle) {
        const t = couple.travel, w = span(story, P.walk), e = smooth(w);
        t.apart = 1 - smooth(span(story, P.together));
        t.x = GIRL_FROM.x + (.42 - GIRL_FROM.x) * e; t.z = GIRL_FROM.z * (1 - e);
        t.yaw = Math.atan2(.42 - GIRL_FROM.x, -GIRL_FROM.z) + (-Math.PI / 2 - Math.atan2(.42 - GIRL_FROM.x, -GIRL_FROM.z)) * smooth((w - .7) / .3);
        t.walk = w > 0 && w < 1 ? smooth(w / .1) * (1 - smooth((w - .85) / .15)) : 0;
        t.know = Math.sin(Math.PI * span(story, P.know));
      }
      P.fireworks.forEach((when, i) => { if (passed(when)) burstAt((i % 2 ? 4 : -4) + i, 11 + i, -12 - i); });
      if (passed(P.know[0])) sound('princeCheer'); // he knows her
      if (passed(P.dance) && !couple.busy) couple.onTap(); // they dance, she spins
      if (passed(P.gaze) && !hero.busy) hero.onTap(); // the Little Mermaid looks down at the sea and sighs
      if (passed(P.wish) && !hero.busy) hero.onTap(); // then wishes them joy, a hand on her heart
      if (passed(P.settle)) { couple.travel.apart = 0; for (const f of [hero, couple]) if (!f.busy) f.reset(); } // taps start from the first reaction
    },
    reset() { story = 0; couple.travel.apart = 0; },
  };

  // The story tap on her (WISH_CINEMATIC).
  const M = WISH_MOMENT;
  let moment = -1;
  const wishMoment = {
    update(dt) {
      if (moment < 0) return;
      const before = moment;
      moment += dt;
      const passed = when => before < when && moment >= when;
      if (passed(M.spin) && !couple.busy) couple.onTap();
      if (passed(M.wish) && !hero.busy) hero.onTap();
      M.fireworks.forEach((when, i) => { if (passed(when)) burstAt((i - 1) * 4, 11 + i, -12); });
      if (moment > WISH_CINEMATIC.duration) { moment = -1; for (const f of [hero, couple]) if (!f.busy) f.reset(); }
    },
    reset() { moment = -1; },
  };
  const heroTarget = {
    ...hero,
    cinematic: () => (moment < 0 && story > P.settle ? WISH_CINEMATIC : null),
    onTap() { if (moment < 0 && story > P.settle) moment = 0; hero.onTap(); },
  };

  return template.complete({
    tapTargets: [heroTarget, ...figures.slice(1), party.lanterns, party.flag, waves].map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) }))
      .concat(sea.tapTargets),
    music: MUSIC.party,
    update(dt) {
      time += dt;
      sea.update(dt);
      opening.update(dt);
      wishMoment.update(dt);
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
    reset() { time = 0; nextFirework = 3; sea.reset(); party.reset(); notes.reset(); for (const figure of figures) figure.reset(); opening.reset(); wishMoment.reset(); },
  });
}
