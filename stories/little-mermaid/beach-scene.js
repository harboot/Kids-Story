import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { metadata } from './metadata.js';
import { BEACH, beachHeight, createBeach, createChapel, createOrangeTree, createPelican, createShoreScenery } from './beach.js';
import { createMermaid, MERMAIDS } from './mermaids.js';
import { createGirl, createLyingPrince } from './shore-people.js';
import { createClam, createCrab } from './seabed-creatures.js';
import { createShipwreck } from './treasures.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createPathMover } from '../../core/path-mover.js';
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

// The opening's story actions, in step with the camera: at dawn the Little Mermaid
// pushes the prince through the shallows onto the sand, the chapel bell rings, she
// swims round behind the rock to hide, the kind girl comes running and kneels
// beside him, he opens his eyes and looks at her, and the Little Mermaid peeks out.
export const BEACH_STEPS = Object.freeze({
  push: [.4, 3.4], pushFrom: 4.8, bell: 4, hide: [4.6, 6.4], run: [5.8, 8.4], runFrom: [-9, 4.6],
  kneel: 8.5, wake: 9.3, peek: 9.8, settle: 12.6,
});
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

/**
 * The 12-second opening cinematic follows the story text: high over the morning
 * sea, low in the water beside the Little Mermaid as she brings the prince ashore
 * ("she laid the prince on a sandy beach"), toward the chapel as its bell rings,
 * the kind girl running down to find him, the two of them, and last from behind
 * the rock where the Little Mermaid watches, before settling on the normal view.
 */
export const BEACH_INTRO = Object.freeze({
  duration: 12,
  keys: Object.freeze([
    { t: 0, look: [3, 1, 0], angle: 1.4, distance: 6, height: 12 },
    { t: 2.2, look: [3.4, .8, .6], angle: 1.9, distance: 4.4, height: 1.5 },
    { t: 4.2, look: [-7, 2.6, -2], angle: .9, distance: 8, height: 1.6 },
    { t: 6.4, look: [-4.5, 1.1, 3.4], angle: .5, distance: 4.6, height: 1.6 },
    { t: 8.4, look: [.4, .7, 1], angle: .45, distance: 3.4, height: 1.8 },
    { t: 10.3, look: [1, .8, 1], angle: 1.3, distance: 6.6, height: 1.4 },
  ]),
});

// Scene 5: saved on the shore. Reuses the Little Mermaid (who now peeks from
// behind a rock), the prince and the clam; adds the beach, chapel and girl.
export function createBeachScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: BEACH_INTRO, ...BEACH_POSE, orbitGround: (x, z) => beachHeight(x, z) });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: BEACH.sky, fog: [20, 60], fogColor: BEACH.fog,
    hemisphere: [0xd8ecff, 0xe8cfa0, 1.6],
    sun: { color: 0xffe2b8, intensity: 1.9, position: [14, 10, -6] },
  });
  const sound = createStorySound(audio);
  const base = { THREE, scene, kit, sound, reducedMotion };
  const beach = createBeach(base);
  // On the beach there are no bubbles: taps that would blow bubbles sparkle instead.
  const glints = { emit(at, { amount = 4 } = {}) { beach.sparkles.emit(at, { amount, spread: .35, tint: 0xfff1c4 }); } };
  const context = { ...base, sea: { height: beach.seaHeight }, bubbles: glints, splash: beach.splash, sparkles: beach.sparkles };
  const hero = createMermaid(context, { ...MERMAIDS[0], ...L.hero }, { reaction: 'peek', water: 0 });
  const prince = createLyingPrince(context, L.prince);
  const girl = createGirl(context, L.girl);
  const chapel = createChapel(context, L.chapel);
  const tree = createOrangeTree(context, L.orangeTree);
  const shell = createClam({ ...context, sea: { height: beachHeight } }, { id: 'shell', ...L.shell, scale: 1.85 });
  createShoreScenery(context, { rocks: L.rocks });
  const pelican = createPelican(context, { ...L.pelican, y: beachHeight(L.pelican.x, L.pelican.z) + 1.65 });
  const crabs = L.crabs.map(crab => createCrab({ ...context, sea: { height: beachHeight } }, crab));
  const wreck = createShipwreck({ ...context, sea: { height: beachHeight } }, L.wreck);
  const props = [chapel, tree, shell, pelican, ...crabs, wreck];
  let time = 0;

  // The opening: what the story text says happens, as the camera flies in.
  const B = BEACH_STEPS;
  const hidePath = createPathMover([[3.8, 0, L.prince.z], [5.1, 0, -.3], [6.7, 0, 1.1], [L.hero.x, 0, L.hero.z]]);
  const [runX, runZ] = B.runFrom, runYaw = Math.atan2(L.girl.x - runX, L.girl.z - runZ);
  let story = 0;
  const calm = figure => { if (!figure.busy) figure.reset(); }; // next tap starts from the first reaction (never cut one short)
  const setHero = (x, y, z, yaw) => { hero.travel.position.set(x, y + beach.seaHeight(x, z) * .8, z); hero.travel.yaw = yaw; };
  const opening = {
    update(dt) {
      if (reducedMotion() && story < B.settle) story = B.settle;
      const before = story;
      story += dt;
      const passed = when => before < when && story >= when;
      const t = hero.travel;
      if (story < B.settle) {
        // She pushes him through the shallows; he comes to rest on the sand.
        const u = smooth(span(story, B.push)), px = B.pushFrom + (L.prince.x - B.pushFrom) * u;
        prince.travel.weight = 1; prince.travel.x = px;
        if (story < B.hide[0]) {
          setHero(Math.max(px + 1.3, 3.8), .3, L.prince.z, -Math.PI / 2);
          t.weight = 1; t.swim = .6 * (1 - u); t.hold = 1 - smooth((story - B.push[1]) / .5);
        } else { // round the rock to hide behind it
          const h = span(story, B.hide), at = hidePath.progress(smooth(h));
          setHero(at.position[0], .3 + .3 * h, at.position[2], h > .9 ? at.yaw + (L.hero.yaw - at.yaw) * smooth((h - .9) / .1) : at.yaw);
          t.weight = 1 - smooth((h - .75) / .25); t.swim = h < 1 ? .8 : 0; t.hold = 0;
        }
        // The girl runs down from the chapel path.
        const r = span(story, B.run), e = smooth(r);
        girl.travel.weight = 1 - smooth((story - B.run[1]) / .3);
        girl.travel.x = runX + (L.girl.x - runX) * e; girl.travel.z = runZ + (L.girl.z - runZ) * e;
        girl.travel.yaw = runYaw;
        girl.travel.walk = r > 0 && r < 1 ? smooth(r / .1) * (1 - smooth((r - .9) / .1)) : 0;
      }
      if (passed(B.push[0])) sound('swimOn');
      if (passed(B.bell)) chapel.onTap();
      if (passed(B.kneel) && !girl.busy) girl.onTap(); // she kneels beside him
      if (passed(B.wake) && !prince.busy) prince.onTap(); // he opens his eyes and looks at her
      if (passed(B.peek)) hero.onTap(); // the Little Mermaid peeks out from behind the rock
      if (passed(B.settle)) { prince.travel.weight = girl.travel.weight = 0; t.weight = t.swim = t.hold = 0; hero.reset(); chapel.reset(); calm(girl); calm(prince); } // taps start from the first reaction
    },
    reset() { story = 0; prince.travel.weight = girl.travel.weight = 0; hero.travel.weight = hero.travel.swim = hero.travel.hold = 0; },
  };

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
    cinematic: () => (moment < 0 && story > B.settle ? SHORE_CINEMATIC : null),
    onTap() { if (moment < 0 && story > B.settle) { moment = 0; sound('peek'); return; } hero.onTap(); },
  };

  return template.complete({
    tapTargets: [heroTarget, prince, girl, ...props].map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music: MUSIC.beach,
    update(dt) {
      time += dt;
      beach.update(dt);
      opening.update(dt);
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
    },
    reset() { time = 0; beach.reset(); hero.reset(); prince.reset(); girl.reset(); for (const prop of props) prop.reset(); opening.reset(); shoreMoment.reset(); },
  });
}
