import { createMonkey, PALETTES } from './characters.js';
import { createFlock } from './birds.js';
import { createGrove, groveCameraGround } from './grove.js';
import { createButterflies, LIGHTS } from './land.js';
import { createStage } from './stage.js';
import { CLIMB, climbPart, HOME, TREE_PLAY_CUES, TREE_PLAY_SHOTS, treePlayFilm } from './tree-play-watch.js';

export const TREE_PLAY_POSE = { position: [.1, 4.2, 9.1], target: [0, 2, -.3], orbitGround: groveCameraGround, lookUpLimit: 55, framing: { far: 190 } };
export { groveCameraGround as treePlayGround };
export const CLIMB_CINEMATIC = Object.freeze({ duration: 13.4, fromPose: true, absolute: true, keys: [
  { t: 2.4, look: [-2.35, 1.9, -.4], angle: .3, distance: 5.8, height: .9 },
  { t: 4.6, look: [-1.5, 3.7, -1.15], angle: .16, distance: 5.4, height: .7 },
  { t: 6, look: [.2, 3.8, -1.15], angle: .05, distance: 6.2, height: .6 },
  { t: 8, look: [2.3, 2.3, -.6], angle: -.24, distance: 5.8, height: 1 },
  { t: 11, look: [0, 1.35, 1.1], angle: 0, distance: 6.4, height: 1.7 },
] });

export const createTreePlayScene = ctx => createStage(ctx, {
  id: 'tree-play', pose: TREE_PLAY_POSE, light: LIGHTS.morning, shots: TREE_PLAY_SHOTS, plan: CLIMB_CINEMATIC, end: CLIMB.end, shadow: { height: 2 },
  build({ THREE, scene, kit, sound }) {
    const grove = createGrove(THREE, scene, { sound });
    const miko = createMonkey(THREE, scene, kit, { id: 'miko', name: 'Miko', x: HOME[0], z: HOME[2], yaw: .12, sound });
    const lulu = createMonkey(THREE, scene, kit, { id: 'lulu', name: 'Lulu', x: -3.6, z: 2.65, size: .74, palette: PALETTES.lulu, bow: 0xff7fa8, yaw: .48, phase: .8, sound });
    const koko = createMonkey(THREE, scene, kit, { id: 'koko', name: 'Koko', x: 3, z: 2.4, size: .78, palette: PALETTES.koko, yaw: -.4, phase: 2.1, sound });
    return { cast: [miko, lulu, koko], props: [...grove.trees, grove.mangoes, createButterflies(THREE, scene, { x: 4.6, y: 1.5, z: .3, sound }), createFlock(THREE, scene, { x: 0, y: 9.5, z: -7, radius: 7, size: 1.15, sound })],
      film: { parts: treePlayFilm({ miko, lulu, koko }), cues: TREE_PLAY_CUES },
      tap: { parts: [[miko, climbPart(miko)], [lulu, { play() { lulu.idle(); } }]], cues: [[0, 'chatter'], [1.5, 'climb'], [CLIMB.leap, 'leap'], [CLIMB.down, 'climb'], [11.4, 'cheer']], act(t) { lulu.state.look = t > 2 && t < 8 ? .8 : 0; koko.state.joy = t > 5.5 && t < 8.5 ? 1 : 0; } } };
  },
});
