import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createCueSound } from '../../core/story-sound.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { SOUNDS } from './audio.js';
import { MUSIC } from './music.js';
import { createSetGround, proposalTint } from './ground.js';
import { createBackgroundVillager, createPalacePerson } from './characters.js';
import { createCourtyardDetails } from './courtyard.js';
import { addMountainFlanks, addTropicalFlanks } from './landscape.js';
import { createProposalFilm } from './proposal-watch.js';
import { metadata } from './metadata.js';
import { createPendopo } from './temple.js';
import { addForest, addVillageGarden, createWoodenHouse } from './village.js';

// Scene 2: the palace courtyard at midday. Bandung bows and asks Rara to marry him
// (his face), then the camera turns to Rara: her smile fades and she looks down.
// The Play camera stands on one spot and turns in place.
export const PROPOSAL_STEPS = Object.freeze({ bow: [.9, 2.7], ask: [2.9, 5.5], doubt: [6, 9.2], settle: 10.6 });
const S = PROPOSAL_STEPS;
export const PROPOSAL_LAYOUT = Object.freeze({
  hall: { x: 0, z: -3.75 },
  rara: { x: -.85, z: -.55, yaw: 1.1, away: .4 },
  bandung: { x: .85, z: -.5, yaw: -1.05 },
  gong: { x: 3.9, z: -1.5, yaw: -.75 },
});
const L = PROPOSAL_LAYOUT;
// A ring of village roofs round the courtyard, well back from the camera.
const houses = [
  [-10.9,-7.2,.93,.28,1], [-7.2,-10.8,1.09,.16,0], [-3.64,-11.1,.97,-.15,1], [.57,-11.92,1.04,.17,0],
  [4.6,-10.1,.96,-.18,1], [8.32,-10.76,1.12,-.24,0], [11.55,-8.8,.9,-.26,1], [13.28,-4.5,1.17,-.48,1],
  [-14.2,-1.4,1.03,.27,0], [-12.6,4.2,.98,1.3,1], [12.8,3.6,1.02,-1.4,0], [-8.6,10.4,1.05,2.6,0],
  [8.9,10.8,.95,-2.7,1], [.4,13.2,1.08,3.1,1],
];
export const PROPOSAL_POSE = {
  position: [.2, 1.65, 4.1], target: [0, 1.2, -.6],
  framing: { verticalFov: 55, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 70,
};
// Rara's story tap: the camera comes close while she looks down again.
export const DOUBT_REPLAY = Object.freeze({
  duration: 4.6, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [-.85, 1.48, -.55], angle: .6, distance: 2.4, height: .04 },
    { t: 3.4, look: [-.85, 1.46, -.55], angle: .55, distance: 2.4, height: .05 },
  ],
});
export function proposalGround(x, z) {
  for (const [cx, cz, scale] of houses) {
    if (Math.abs(x - cx) < 2.06 * scale && Math.abs(z - cz) < 1.8 * scale) return 2.84 * scale;
  }
  if (Math.abs(x - L.hall.x) < 3.08 && Math.abs(z - L.hall.z) < 2.15) return 4.43;
  if (Math.hypot(x - L.gong.x, z - L.gong.z) < .9) return 1.9;
  return .14;
}

export function createProposalScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'proposal'),
    renderScene: scene, ...PROPOSAL_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, box, round, facet } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0xf3dcb4, fog: [22, 70], fogColor: 0xe9d4b2,
    hemisphere: [0xfff0d4, 0xb7ab85, 1.78],
    sun: { color: 0xffe2b2, intensity: 1.95, position: [-6, 11, 7] },
  });
  const sound = createCueSound(audio, SOUNDS);
  const courtyard = createCourtyardDetails(THREE, scene, kit, sound);
  const land = addGroup(THREE, scene, 'Palace courtyard');
  const trim = matte(0x9d775b);
  // One patterned floor: flowery grass round the gravel court (the court is a colour of the floor).
  createSetGround(THREE, land, { size: 90, tint: proposalTint() });
  for (let i = 0; i < 30; i++) for (const x of [-4.8, 4.8]) {
    mesh(box, trim, x, .02, -5.9 + i * .421, .16, .066, .40, land);
  }
  // A red carpet runs from the pendopo steps toward the camera.
  mesh(box, matte(0xa4434a), 0, .005, -.6, 1.25, .02, 2.4, land);
  mesh(box, matte(0xd6a35a), 0, .007, -.6, 1.05, .022, 2.2, land);
  for (const [x, z, width, depth, height] of [[-19,-17,11,7,5.7],[0,-24,14,10,7.65],[15,-28,13,11,10.3],[28,-20,11,10,7.2]]) {
    mesh(round, matte(0x7c9477), x, -1.1, z, width, height, depth, land);
    mesh(facet, matte(0x8a9b81), x + 3, -.8, z + 2, width * .86, height * .8, depth * .75, land);
  }
  const trees = addGroup(THREE, scene, 'Courtyard shade trees');
  for (const [x,z,h] of [[-8.6,-4.1,4.9],[-8.4,2.1,4.47],[-5.8,-8.2,4.2],[6.9,-7.6,5.2],[8.4,-1.8,4.1],[-6.4,7.6,4.5],[7.1,5.9,4.1]]) {
    mesh(new THREE.CylinderGeometry(.103,.239,h,8), trim,x,h*.49,z,1,1,1,trees);
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5;
      mesh(round, matte(i % 2 ? 0x638654 : 0x527750), x + Math.cos(a) * .9, h + .2 * (i % 3),
        z + Math.sin(a) * .86, 1.32, .93, 1.26, trees);
    }
  }
  createPendopo(THREE, scene, kit, L.hall.x, L.hall.z);
  for (const house of houses) createWoodenHouse(THREE, scene, kit, ...house);
  addForest(THREE, scene, kit);
  addMountainFlanks(THREE, scene, kit);
  addTropicalFlanks(THREE, scene, kit);
  addVillageGarden(THREE, scene, kit);

  const rara = createPalacePerson(THREE, scene, kit, 'rara', L.rara.x, L.rara.z, L.rara.yaw, sound, { animateFace: true });
  const bandung = createPalacePerson(THREE, scene, kit, 'bandung', L.bandung.x, L.bandung.z, L.bandung.yaw, sound, { animateFace: true });
  const guard = createPalacePerson(THREE, scene, kit, 'guard', -3.3, .9, .85, sound);
  const attendant = createPalacePerson(THREE, scene, kit, 'attendant', -2.05, -1.75, .95, sound);
  const villagers = [
    ['weaver', -4.3, 2.6, 1.9],
    ['farmer', 4.4, 2.5, -2.1],
    ['seller', 5.3, -2.6, -1.1],
    ['porter', -5.2, -1.6, 1.2],
  ].map(([id, x, z, yaw]) => createBackgroundVillager(THREE, scene, kit, id, x, z, yaw, sound));

  const stand = addGroup(THREE, scene, 'Palace gong', L.gong.x, 0, L.gong.z, L.gong.yaw);
  const timber = matte(0x62493e);
  for (const x of [-.59, .59]) {
    mesh(box, timber, x, .9, 0, .1, 1.8, .13, stand);
    mesh(box, timber, x, .093, 0, .22, .184, .59, stand);
  }
  mesh(box, timber, 0, 1.78, 0, 1.36, .124, .14, stand);
  const gong = addGroup(THREE, stand, 'Hanging bronze gong', 0, 1.64, 0);
  const bronze = matte(0xbd925f);
  mesh(round, bronze, 0, -.52, 0, .457, .46, .07, gong);
  mesh(round, matte(0xe1bb7c), 0, -.52, .069, .145, .145, .076, gong);
  for (const x of [-.16, .16]) mesh(box, timber, x, -.092, 0, .022, .226, .027, gong);

  const gongTap = createActionClock(2.16);
  let storyTime = 0, passed = () => false;
  const film = createProposalFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const doubtAgain = createActionClock(DOUBT_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: DOUBT_REPLAY,
    ready: () => !film.playing && !doubtAgain.active,
    playing: () => doubtAgain.active,
    start() { doubtAgain.start(); sound('condition'); },
    react() { rara.onTap(); },
  });

  let facing = L.rara.yaw;
  function update(dt) {
    const t = storyTime, again = doubtAgain.update(dt);
    courtyard.update(dt);
    if (!reducedMotion()) {
      if (passed(S.bow[0])) sound('greet');
      if (passed(S.doubt[0])) sound('condition');
    }
    passed = () => false;
    const arriving = !film.playing ? 1 : smooth(span(t, [0, .91]));
    bandung.object.position.set(L.bandung.x + 2.55 * (1 - arriving), 0, L.bandung.z + .88 * (1 - arriving));
    bandung.object.rotation.y = L.bandung.yaw + .36 * (1 - arriving);
    const asking = hold(t, S.ask, .6);
    bandung.pose(dt, { walk: film.playing ? hold(t, [-.2, .91], .3) : 0, bow: .55 * hold(t, S.bow, .5) + .2 * asking, gesture: .75 * asking,
      talking: t > S.ask[0] + .2 && t < S.ask[1] - .4, expression: 'smile' });
    // Rara's smile fades: she looks down and turns a little away from him.
    const doubt = Math.max(hold(t, [S.doubt[0], S.settle + 1], .8) * (film.playing ? 1 : 0),
      again < 0 ? 0 : hold(again, [.9, 3.8], .7));
    const leaving = film.playing ? smooth(span(t, [7.65, 9.48])) : 0;
    rara.object.position.set(L.rara.x - 1.57 * leaving, 0, L.rara.z + 1.82 * leaving);
    const want = film.playing && t > 7.35 && t < 9.35 ? Math.atan2(-1.57, 1.82) : L.rara.yaw + (L.rara.away - L.rara.yaw) * doubt;
    facing = turnToward(facing, want, dt, 2.6);
    rara.object.rotation.y = facing;
    rara.pose(dt, { walk: hold(t, [7.65, 9.48], .3), bow: .5 * doubt, cheek: .55 * doubt, gesture: .25 * hold(t, [.6, 2.4], .5),
      expression: doubt > .3 ? 'sad' : 'smile' });
    guard.pose(dt, { bow: .46 * hold(t, [1, 2.4], .6) });
    attendant.pose(dt, { bow: .3 * hold(t, [1.2, 2.6], .6) });
    villagers.forEach(actor => actor.pose(dt));
    const ring = gongTap.update(dt);
    gong.rotation.x = ring < 0 ? 0 : .16 * Math.sin(ring * 12) * hold(ring, [0, .6], 1.5);
  }

  function resetPose() {
    storyTime = 0; passed = () => false; facing = L.rara.yaw;
    for (const action of [gongTap, doubtAgain, storyTap, courtyard]) action.reset();
    for (const actor of [rara, bandung, guard, attendant, ...villagers]) actor.reset();
    update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({
    update, reset, music: MUSIC.proposal,
    tapTargets: [
      { ...rara, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      bandung, guard, attendant, ...villagers, ...courtyard.targets,
      { id: 'palace-gong', object: stand, hit: createHitBox(THREE, stand, { y: 1.1, radius: .58 }),
        onTap() { if (!gongTap.active) { gongTap.start(); sound('gong'); } } },
    ].map(toTapTarget),
  }), { watch: film });
}
