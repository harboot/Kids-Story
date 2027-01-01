import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { createShadowClock } from '../../core/shadow-clock.js';
import { createTreasureFinish } from './treasure-finish.js';
import { metadata } from './metadata.js';
import { BEACH, beachHeight, createBeach, createChapel, createOrangeTree, createPelican, createShoreScenery } from './beach.js';
import { createMermaid, MERMAIDS } from './mermaids.js';
import { createGirl, createLyingPrince } from './shore-people.js';
import { createClam, createCrab } from './seabed-creatures.js';
import { createShipwreck } from './treasures.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createBeachFilm } from './beach-watch.js';
import { playPose } from './camera.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'beach');

// Where things are in scene 5 (the morning beach). The sea is toward +X, the
// waterline is about x = 3.6; the sand rises inland toward −X.
export const BEACH_LAYOUT = Object.freeze({
  // In the water behind the rock, looking toward the prince on the sand.
  hero: { x: 6, y: .6, z: 2.4, yaw: -Math.PI / 2 },
  rock: { x: 4.4, z: 2.2 },
  prince: { x: 1.4, z: .6 }, // his feet; his head lies toward −X
  girl: { x: -.9, z: 1.5, yaw: 2.3, toward: 2.3 }, // facing the prince (his chest is toward +X, −Z of her)
  chapel: { x: -18.5, z: -6.5, yaw: 1.4 }, // far inland, with the village
  // Big rocks along the shore and boulders on the sand (scenery).
  rocks: [{ x: 2.6, z: -3.4, s: 1.3 }, { x: 4.6, z: -5.6, s: 1.6 }, { x: 4.6, z: 6.6, s: 1.4 }, { x: 5.4, z: -.6, s: .9 },
    { x: -3.6, z: -3, s: .8 }, { x: -12.6, z: 7, s: 1.4 }, { x: .2, z: 7.2, s: .8 }, { x: -2.6, z: 6.2, s: .6 }],
  pelican: { x: 2.6, z: -3.4, yaw: -1.2 }, // standing on the first big rock
  crabs: [{ id: 'crab-1', x: -2.6, z: 3.4, yaw: .6 }, { id: 'crab-2', x: 1.6, z: -1.8, yaw: -2.2, color: 0xf06a3a }],
  wreck: { x: 6.8, z: -2.6, yaw: -1.2 }, // half sunk in the sea
  orangeTree: { x: -5, z: -.8 },
  shell: { x: 2.2, z: 3.6, yaw: .6 },
});
const L = BEACH_LAYOUT;

const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const span = (s, [a, b]) => Math.max(0, Math.min(1, (s - a) / (b - a)));

// The story tap on her: from over her shoulder the prince smiles at the girl, then
// her face, sad but glad that he is safe, and she dives under the water.
export const SHORE_MOMENT = Object.freeze({ up: [.2, 1], kneel: 1.2, wake: 1.7, down: [4.7, 5.5], splash: 5, back: [5.6, 6.8] });
const PEEK = Object.freeze({ x: 5.5, y: 1.05, z: 1.3 }); // beside the rock, looking out at the prince
const MIDDLE = [(L.prince.x + L.girl.x) / 2, .8, (L.prince.z + L.girl.z) / 2];
const fromPeek = Math.atan2(PEEK.x - MIDDLE[0], PEEK.z - MIDDLE[2]), peekDistance = Math.hypot(PEEK.x - MIDDLE[0], PEEK.z - MIDDLE[2]);
export const SHORE_CINEMATIC = Object.freeze({
  duration: 7.4, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1.2, look: MIDDLE, angle: fromPeek + .05, distance: peekDistance + 1.4, height: 1.2 },
    { t: 3, look: [MIDDLE[0] + .3, .8, MIDDLE[2]], angle: fromPeek + .02, distance: peekDistance + .7, height: 1.1 },
    { t: 4.5, look: [PEEK.x, 1.5, PEEK.z], angle: -1.75, distance: 2.1, height: .6 },
    { t: 6, look: [PEEK.x + .2, 1, PEEK.z + .4], angle: -1.4, distance: 3.6, height: 1.4 },
  ]),
});

export const BEACH_POSE = playPose();

// Scene 5: saved on the shore. Reuses the Little Mermaid (who now peeks from
// behind a rock), the prince and the clam; adds the beach, chapel and girl.
export function createBeachScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, ...BEACH_POSE, orbitGround: (x, z) => beachHeight(x, z) });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { sun } = setupSceneLighting(THREE, scene, {
    sky: BEACH.sky, fog: [20, 60], fogColor: BEACH.fog,
    hemisphere: [0xd8ecff, 0xe8cfa0, 1.5],
    sun: { color: 0xffe2b8, intensity: 2.0, position: [14, 10, -6] },
  });
  const sound = createStorySound(audio);
  const base = { THREE, scene, kit, sound, reducedMotion };
  const beach = createBeach(base, { pilot: true });
  // On the beach there are no bubbles: taps that would blow bubbles sparkle instead.
  const glints = { emit(at, { amount = 4 } = {}) { beach.sparkles.emit(at, { amount, spread: .35, tint: 0xfff1c4 }); } };
  const context = { ...base, finish: createTreasureFinish(THREE), sea: { height: beach.seaHeight }, bubbles: glints, splash: beach.splash, sparkles: beach.sparkles };
  const hero = createMermaid(context, { ...MERMAIDS[0], ...L.hero }, { reaction: 'peek', water: 0, pilot: true });
  const prince = createLyingPrince(context, { ...L.prince, pilot: true });
  const girl = createGirl(context, { ...L.girl, pilot: true });
  const chapel = createChapel(context, L.chapel);
  const tree = createOrangeTree(context, L.orangeTree);
  const shell = createClam({ ...context, sea: { height: beachHeight } }, { id: 'shell', ...L.shell, scale: 1.85 });
  createShoreScenery(context, { rocks: L.rocks, pilot: true });
  const pelican = createPelican(context, { ...L.pelican, y: beachHeight(L.pelican.x, L.pelican.z) + 1.65 });
  const crabs = L.crabs.map(crab => createCrab({ ...context, sea: { height: beachHeight } }, crab));
  const wreck = createShipwreck({ ...context, sea: { height: beachHeight } }, L.wreck);
  const props = [chapel, tree, shell, pelican, ...crabs, wreck];
  // Fit one CORE-managed shadow map to the rescue area on the sand.
  scene.getObjectByName('Beach').receiveShadow = true;
  for (const root of [prince.root, girl.root, tree.root]) root.traverse(node => {
    if (node.isMesh && node.material?.visible !== false && !node.material?.transparent) node.castShadow = true;
  });
  sun.castShadow = true;
  sun.shadow.mapSize.set(512, 512);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: .5, far: 30 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -.0003;
  sun.shadow.normalBias = .035;
  sun.shadow.intensity = .48;
  const shadows = createShadowClock(scene, sun);
  let time = 0;

  const calm = figure => { if (!figure.busy) figure.reset(); }; // next tap starts from the first reaction (never cut one short)
  const setHero = (x, y, z, yaw) => { hero.travel.position.set(x, y + beach.seaHeight(x, z) * .8, z); hero.travel.yaw = yaw; };
  // Watch mode's film (beach-watch.js).
  const film = createBeachFilm({ hero, prince, girl, chapel, beach, sound, layout: L, peek: PEEK });

  // The story tap on her (SHORE_CINEMATIC): up beside the rock to watch, then down.
  const M = SHORE_MOMENT;
  let moment = -1;
  const shoreMoment = {
    update(dt) {
      if (moment < 0) return;
      const before = moment;
      moment += dt;
      const passed = when => before < when && moment >= when;
      if (passed(M.kneel) && !girl.busy) girl.onTap();
      if (passed(M.wake) && !prince.busy) prince.onTap();
      if (passed(M.down[0])) sound('peek');
      if (passed(M.splash)) beach.splash.emit({ x: PEEK.x, y: 0, z: PEEK.z }, { amount: 12, speed: 2.2, spread: .5 });
      const up = smooth(span(moment, M.up)), down = smooth(span(moment, M.down)), back = smooth(span(moment, M.back));
      const toPrince = Math.atan2(L.prince.x - PEEK.x, L.prince.z - PEEK.z);
      // Up beside the rock, then a dive under, then back up on her spot.
      const x = PEEK.x + (L.hero.x - PEEK.x) * down, z = PEEK.z + (L.hero.z - PEEK.z) * down;
      setHero(x, PEEK.y - (PEEK.y + .9) * down + (L.hero.y + .9) * back, z, toPrince + (L.hero.yaw - toPrince) * down);
      const t = hero.travel;
      t.weight = up * (1 - back); t.swim = Math.sin(Math.PI * down) * .8;
      if (moment > SHORE_CINEMATIC.duration) { moment = -1; t.weight = t.swim = 0; calm(girl); calm(prince); }
    },
    reset() { moment = -1; },
  };
  const heroTarget = {
    ...hero,
    cinematic: () => (moment < 0 ? SHORE_CINEMATIC : null),
    onTap() { if (moment < 0) { moment = 0; sound('peek'); return; } hero.onTap(); },
  };

  return Object.assign(template.complete({
    tapTargets: [heroTarget, prince, girl, ...props].map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music: MUSIC.beach,
    update(dt) {
      time += dt;
      beach.update(dt);
      shoreMoment.update(dt);
      hero.update(dt, time);
      prince.update(dt);
      girl.update(dt);
      chapel.update(dt);
      tree.update(dt, time);
      shell.update(dt, time);
      pelican.update(dt);
      for (const crab of crabs) crab.update(dt, time);
      wreck.update(dt, time);
      shadows.update(dt);
    },
    reset() { time = 0; shadows.reset(); beach.reset(); hero.reset(); prince.reset(); girl.reset(); for (const prop of props) prop.reset(); shoreMoment.reset(); film.reset(); },
  }), { watch: film });
}
