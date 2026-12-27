import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { metadata } from './metadata.js';
import { createSeaFloor, SEA } from './sea-floor.js';
import { CREATURE_LAYOUT } from './sea-creatures.js';
import { createSeaCreatures } from './sea-creatures.js';
import { createMermaids, MERMAIDS } from './mermaids.js';
import { createPathMover } from '../../core/path-mover.js';
import { composeWatchPlan, createCues, restKey } from '../../core/story-watch.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { playPose } from './camera.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'under-the-sea');
const TAU = Math.PI * 2;
const HERO_FACE = [0, 2.7, .7]; // The Little Mermaid's head and shoulders.
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const HERO = MERMAIDS.find(m => m.id === 'little-mermaid');
const home = look => [look.x, look.y, look.z];

// The opening's story actions, in step with the camera (seconds): she swims down from
// near the surface, her sisters swim in and somersault, the fish swirl round her, she
// waves to the octopus (who waves all its arms back), and everyone twirls together.
export const UNDER_THE_SEA_STEPS = Object.freeze({ down: [0, 3.2], sisters: [2.2, 3.9], flip: 4, fish: 5, octopus: 6.1, twirl: 8 });
const DOWN = createPathMover([[2.6, 9.5, -1.8], [1.8, 6.5, 1.6], [-.9, 3.8, 1.4], home(HERO)]);
const SISTER_FROM = { 'sister-1': [-5.5, 3.2, -4.5], 'sister-2': [5.5, 3.6, -4.8] };

// The story tap on the Little Mermaid (every other tap): "come and play!" She leads a
// big swim once round the coral garden and back, the fish darting along, and the
// camera swims beside her (from the current camera and back).
export const PLAY_SWIM = Object.freeze({ start: .6, end: 6.4 });
const LOOP = createPathMover([home(HERO), [3.2, 2.5, 2.6], [4.4, 3, -1.4], [.2, 3.3, -4.4], [-4.3, 3, -1.6], [-3.2, 2.5, 2.6], home(HERO)], { smoothing: 1.2 });
const swimAt = t => // where she is t seconds into the story tap
  LOOP.progress(smooth((t - PLAY_SWIM.start) / (PLAY_SWIM.end - PLAY_SWIM.start)));
export const PLAY_CINEMATIC = Object.freeze({
  duration: 7.4, fromPose: true, absolute: true,
  keys: Object.freeze([1.3, 2.4, 3.4, 4.4, 5.5].map(t => {
    const { position, yaw } = swimAt(t);
    return { t, look: [position[0] * .8, position[1] + .2, position[2] * .8], angle: Math.atan2(position[0], position[2]), distance: 4.6, height: 1.2 }; // outside her, as she circles
  })),
});

export const UNDER_THE_SEA_POSE = playPose();

/**
 * The 10-second opening cinematic follows the story text:
 * "Deep in the blue sea": high above, looking down on the Little Mermaid, then
 * spiralling down toward the sea floor; "lives the Little Mermaid": a close-up of
 * her; then a full turn that pulls back to show all the sea life around her.
 */
export const UNDER_THE_SEA_INTRO = Object.freeze({
  duration: 10,
  endAngle: -TAU,
  keys: Object.freeze([
    { t: 0, look: [0, 2, .7], angle: 2.2, distance: .9, height: 18 }, // straight down on her from near the surface
    { t: 2.4, look: [0, 1.3, .7], angle: .9, distance: 4.6, height: 3.4 }, // spiralling down: the deep sea floor
    { t: 3.8, look: HERO_FACE, angle: -.25, distance: 2.3, height: .25 }, // close-up of the Little Mermaid
    { t: 5, look: HERO_FACE, angle: -.45, distance: 2.1, height: .3 },
    { t: 7.4, look: [0, 1.3, 0], angle: -3.4, distance: 7.4, height: 4.2 }, // turning round the sea life
  ]),
});

// Watch mode: the opening, then she leads the big swim (the story tap's), then she and
// her sisters greet the viewer up close.
export const UNDER_THE_SEA_WATCH = composeWatchPlan(26, [
  { keys: UNDER_THE_SEA_INTRO.keys },
  { keys: [restKey(UNDER_THE_SEA_POSE, 10)] },
  { at: 10.5, keys: PLAY_CINEMATIC.keys, absolute: true },
  { keys: [
    { t: 19.6, look: HERO_FACE, angle: 0, distance: 3, height: .5 },
    { t: 23, look: [0, 2.3, 0], angle: .45, distance: 5.2, height: 1.2 },
  ], absolute: true },
]);

// The light and the sea floor of this scene, also the stage of the coloring page (coloring.js).
export const lightSea = (THREE, scene) => setupSceneLighting(THREE, scene, {
  sky: SEA.water, fog: [14, 44], fogColor: SEA.water,
  hemisphere: [0xc7efff, 0x2f6d6a, 2.3],
  sun: { color: 0xfff3d6, intensity: 1.8, position: [4, 12, 6] },
});
export function createSceneSea(context) {
  const { a, r } = CREATURE_LAYOUT.clam; // keep rocks, kelp and coral clear of the clam, so it is seen whole up close
  return createSeaFloor(context, { clear: [{ x: Math.sin(a) * r, z: Math.cos(a) * r, r: 1.5 }] });
}

// Scene 1: the undersea diorama (sea-floor.js) and the creatures that live in it
// (sea-creatures.js), with the Little Mermaid and her two sisters in the middle
// (mermaids.js).
export function createUnderTheSeaScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: UNDER_THE_SEA_INTRO, ...UNDER_THE_SEA_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });

  lightSea(THREE, scene);
  const sound = createStorySound(audio);
  const sea = createSceneSea({ THREE, scene, kit, sound, reducedMotion });
  const context = { THREE, scene, kit, sea, bubbles: sea.bubbles, sound, reducedMotion };
  const creatures = createSeaCreatures(context);
  const mermaids = createMermaids(context);
  const hero = mermaids.find(m => m.id === 'little-mermaid'), sisters = mermaids.filter(m => m !== hero);
  const creature = id => creatures.tapTargets.find(t => t.id === id);
  const fish = creatures.tapTargets.filter(t => /fish$|tang$/.test(t.id));
  let time = 0;

  // The opening: what the story text says happens, played as the camera flies in.
  const S = UNDER_THE_SEA_STEPS;
  let story = 0;
  const opening = {
    update(dt) {
      if (reducedMotion() && story < S.flip) story = S.flip - .01;
      const before = story;
      story += dt;
      const passed = at => before < at && story >= at;
      if (story < S.down[1] + .8) { // swimming down from near the surface
        const u = smooth((story - S.down[0]) / (S.down[1] - S.down[0])), { position, yaw } = DOWN.progress(u);
        hero.travel.position.set(...position); hero.travel.yaw = yaw;
        hero.travel.weight = 1 - smooth((story - S.down[1]) / .8);
        hero.travel.swim = hero.travel.weight * (1 - u * .5);
      }
      for (const sister of sisters) { // the sisters swim in from both sides
        const from = SISTER_FROM[sister.id], look = MERMAIDS.find(m => m.id === sister.id);
        const u = smooth((story - S.sisters[0]) / (S.sisters[1] - S.sisters[0]));
        sister.travel.position.set(from[0] + (look.x - from[0]) * u, from[1] + (look.y - from[1]) * u, from[2] + (look.z - from[2]) * u);
        sister.travel.yaw = Math.atan2(look.x - from[0], look.z - from[2]);
        sister.travel.weight = 1 - smooth((story - S.sisters[1]) / .6);
        sister.travel.swim = sister.travel.weight * hold(story, S.sisters[0], S.sisters[1], .4);
        sister.root.visible = story >= S.sisters[0] - .05 || story > S.twirl;
      }
      if (passed(S.flip)) for (const sister of sisters) sister.onTap(); // somersaults
      if (passed(S.fish)) for (const school of fish) school.onTap({});
      if (passed(S.octopus)) { hero.onTap(); creature('octopus')?.onTap({}); }
      if (passed(S.twirl + 1)) hero.reset(); // her wave is over: her next tap starts from her first reaction again
      if (passed(S.twirl)) { for (const sister of sisters) sister.onTap(); for (const id of ['starfish-1', 'crab-1']) creature(id)?.onTap({}); }
    },
    reset() { story = 0; for (const m of mermaids) { m.travel.weight = m.travel.swim = 0; m.root.visible = true; } },
  };

  // The story tap on the Little Mermaid: every other tap she leads a swim round the
  // coral garden (PLAY_CINEMATIC); the taps in between play her usual reactions.
  let play = -1, swimNext = true;
  const playing = {
    update(dt) {
      if (play < 0) return;
      play += dt;
      const { position, yaw } = swimAt(play);
      hero.travel.position.set(...position); hero.travel.yaw = yaw;
      hero.travel.weight = hold(play, PLAY_SWIM.start - .5, PLAY_SWIM.end, .5);
      hero.travel.swim = hold(play, PLAY_SWIM.start - .3, PLAY_SWIM.end - .3, .6);
      if (play > PLAY_SWIM.end + .6) { play = -1; hero.travel.weight = hero.travel.swim = 0; }
    },
    reset() { play = -1; swimNext = true; },
  };
  const heroTarget = {
    ...hero,
    cinematic: () => (swimNext && play < 0 && story > S.twirl ? PLAY_CINEMATIC : null),
    onTap() {
      if (play >= 0) { swimNext = true; hero.onTap(); return; } // mid-swim: her usual spin or cheer
      if (swimNext && story > S.twirl) { play = 0; swimNext = false; sound('swimOn'); for (const school of fish) school.onTap({}); return; }
      swimNext = true; hero.onTap();
    },
  };
  const mermaidTargets = [heroTarget, ...sisters];
  const cues = createCues([
    [10.5, () => { swimNext = true; heroTarget.onTap(); }], // the swim round the garden
    [19.6, () => hero.onTap()],
    [21.4, () => { for (const sister of sisters) sister.onTap(); }],
  ]);

  return Object.assign(template.complete({
    tapTargets: [
      ...mermaidTargets.map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
      ...creatures.tapTargets,
      ...sea.tapTargets,
    ],
    music: MUSIC.underTheSea,
    update(dt) {
      opening.update(dt);
      playing.update(dt);
      sea.update(dt);
      creatures.update(dt);
      time += dt;
      for (const mermaid of mermaids) mermaid.update(dt, time);
    },
    reset() { time = 0; sea.reset(); creatures.reset(); for (const mermaid of mermaids) mermaid.reset(); opening.reset(); playing.reset(); },
  }), { watch: { plan: UNDER_THE_SEA_WATCH, ...cues } });
}
