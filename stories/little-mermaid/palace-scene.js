import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { metadata } from './metadata.js';
import { createBeach, createShoreScenery } from './beach.js';
import { createBoat, createPalace, createSwan, createWatchRock, DUSK } from './palace.js';
import { createMermaid, MERMAIDS } from './mermaids.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createPalaceFilm } from './palace-watch.js';
import { playPose } from './camera.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'palace');

// Where things are in scene 6 (the palace by the sea at dusk). The sea is toward
// +X, the shore at x = −1.8, with scene 5's rocks and trees. The palace (four times
// its first size) stands far away inland toward −X, facing the sea.
export const PALACE_LAYOUT = Object.freeze({
  shore: -1.8,
  palace: { x: -36, z: -1.2, yaw: Math.PI / 2, scale: 4 },
  rocks: [{ x: -2.4, z: -4.4, s: 1.3 }, { x: -1.4, z: 4.8, s: 1.4 }, { x: -3.4, z: -7.2, s: 1.2 }, { x: -.8, z: 7.2, s: 1 },
    { x: -6, z: 2.6, s: .8 }, { x: -7, z: -3.6, s: .9 }, { x: -4.2, z: 6.4, s: .7 }],
  // She rests her arms on a low rock, gazing at the palace (−X).
  rock: { x: 3, z: 1.3 },
  hero: { x: 3.75, y: .62, z: 1.3, yaw: -Math.PI / 2 },
  sisters: [{ x: 5.6, y: .3, z: -1.2, yaw: -1.2 }, { x: 5.4, y: .3, z: 3.8, yaw: -2 }],
  boat: { x: .6, z: -4.2, yaw: .5 },
  swans: [{ id: 'swan-1', x: .4, z: 3.4, yaw: -2.2 }, { id: 'swan-2', x: 1.6, z: 4.6, yaw: -1.7 }],
});
const L = PALACE_LAYOUT;

const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const span = (s, [a, b]) => Math.max(0, Math.min(1, (s - a) / (b - a)));
const turnTo = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;
// The balcony (palace space 0, 1.75, 0.95), in the world: the palace faces +X.
export const BALCONY = Object.freeze([L.palace.x + .95 * L.palace.scale, 1 + 1.4 + 1.75 * L.palace.scale, L.palace.z]);
// The middle of the prince when he steps out (he stands on the balcony floor, about
// 4.3 tall at the palace's scale): the camera frames him whole, not just his feet.
export const PRINCE_ON_BALCONY = Object.freeze([BALCONY[0] + .6, BALCONY[1] + 2.3, BALCONY[2]]);

// The story tap on the palace: the windows light up and the prince comes out on the
// balcony; the camera goes from the balcony to her face and back out to the palace.
export const PALACE_MOMENT = Object.freeze({ sigh: 6.1 });
export const PALACE_CINEMATIC = Object.freeze({
  duration: 9.8, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 2.4, look: PRINCE_ON_BALCONY, angle: 1.55, distance: 10, height: .3 },
    { t: 3.8, look: PRINCE_ON_BALCONY, angle: 1.5, distance: 8.6, height: .2 },
    { t: 6.4, look: [L.hero.x, 1.25, L.hero.z], angle: -1.2, distance: 2.6, height: .9 },
    { t: 8.3, look: [-6, 2.6, L.palace.z], angle: 1.5, distance: 11, height: .3 },
  ]),
});

export const PALACE_POSE = playPose();

// Scene 6: watching the palace. Reuses the coast from scene 5 (at dusk), the
// Little Mermaid and her sisters and the prince; adds the palace, boat and swans.
export function createPalaceScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, ...PALACE_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: DUSK.sky, fog: [26, 95], fogColor: DUSK.fog, // far enough to see the palace
    hemisphere: [0xffb59a, 0x5a4a6a, 1.35],
    sun: { color: 0xffa070, intensity: 1.7, position: [14, 5, 4] },
  });
  const sound = createStorySound(audio);
  const base = { THREE, scene, kit, sound, reducedMotion };
  const coast = createBeach(base, { palette: DUSK, shore: L.shore, top: 1, sun: [55, 4, 12], sunColor: 0xffb060, rock: null, seed: 6 });
  // At the surface her sigh shows as a few glints of spray instead of bubbles.
  const glints = { emit(at, { amount = 4 } = {}) { coast.sparkles.emit(at, { amount, spread: .3, tint: 0xe6f6ff }); } };
  const context = { ...base, sea: { height: coast.seaHeight }, bubbles: glints, splash: coast.splash, sparkles: coast.sparkles };
  createShoreScenery(context, { rocks: L.rocks, shore: L.shore, top: 1, seed: 10 });
  const palace = createPalace(context, { ...L.palace, y: coast.ground(L.palace.x, L.palace.z) + 1.4 });
  createWatchRock(context, L.rock);
  const hero = createMermaid(context, { ...MERMAIDS[0], ...L.hero }, { reaction: 'longing', water: 0 });
  const sisters = MERMAIDS.slice(1).map((look, i) => createMermaid(context, { ...look, ...L.sisters[i] }, { reaction: 'comfort', water: 0, comfort: L.hero }));
  const boat = createBoat(context, L.boat);
  const swans = L.swans.map(swan => createSwan(context, swan));
  const mermaids = [hero, ...sisters];
  let time = 0;

  // Watch mode's film (palace-watch.js).
  const film = createPalaceFilm({ mermaids, palace, coast, sound, layout: L, prince: PRINCE_ON_BALCONY });

  // The story tap on the palace (PALACE_CINEMATIC): lights, the prince, her sigh.
  let moment = -1;
  const palaceMoment = {
    update(dt) {
      if (moment < 0) return;
      const before = moment;
      moment += dt;
      if (before < PALACE_MOMENT.sigh && moment >= PALACE_MOMENT.sigh) hero.onTap();
      if (moment > PALACE_CINEMATIC.duration) moment = -1;
    },
    reset() { moment = -1; },
  };
  const palaceTarget = {
    ...palace.palace,
    cinematic: () => (moment < 0 ? PALACE_CINEMATIC : null),
    onTap() { if (moment < 0) moment = 0; palace.palace.onTap(); },
  };

  return Object.assign(template.complete({
    tapTargets: [...mermaids, palaceTarget, boat, ...swans]
      .map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music: MUSIC.palace,
    update(dt) {
      time += dt;
      coast.update(dt);
      palaceMoment.update(dt);
      palace.update(dt);
      for (const mermaid of mermaids) mermaid.update(dt, time);
      boat.update(dt, time);
      for (const swan of swans) swan.update(dt, time);
    },
    reset() { time = 0; coast.reset(); palace.reset(); boat.reset(); for (const item of [...mermaids, ...swans]) item.reset(); palaceMoment.reset(); film.reset(); },
  }), { watch: film });
}
