import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createCueSound } from '../../core/story-sound.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { SOUNDS } from './audio.js';
import { createBackgroundVillager, createPalacePerson } from './characters.js';
import { createCourtyardDetails } from './courtyard.js';
import { addMountainFlanks, addTropicalFlanks, addVillageLake } from './landscape.js';
import { metadata } from './metadata.js';
import { createPendopo } from './temple.js';
import { addForest, addVillageGarden, createRiceYard, createWoodenHouse, riceYardHouse } from './village.js';

const settle = 13.45;
const wayIn = createPathMover([[.95, 0, 5.8], [1.02, 0, 3.26], [1.13, 0, 1.04]]);
const houses = [
  riceYardHouse, [-10.9,-7.2,.93,.28,1], [-7.2,-10.8,1.09,.16,0],
  [-3.64,-9.1,.97,-.15,1], [.57,-11.92,1.04,.17,0], [4.6,-10.1,.96,-.18,1],
  [8.32,-10.76,1.12,-.24,0], [11.55,-8.8,.9,-.26,1], [13.28,-4.5,1.17,-.48,1],
  [-14.2,-1.4,1.03,.27,0], [-13.75,-11.4,1.04,.24,1], [-10.5,-13.1,.91,.11,0],
  [-4.3,-13.52,1.07,-.22,1], [2.51,-14,.98,.19,1], [15.41,-11.73,1.04,-.16,0],
];
export const CONDITION_POSE = { position: [2.2, 4.15, 11.9], target: [.58, 1.55, -.06] };
export const CONDITION_INTRO = {
  duration: settle, absolute: true,
  keys: [
    { t: 0, look: [-3.9, 2.12, -5.52], angle: -.21, distance: 15.2, height: 4.25 },
    { t: 2.9, look: [-.18, 1.45, 2.12], angle: .45, distance: 6.21, height: 1.57 },
    { t: 5.71, look: [.02, 1.32, .76], angle: .32, distance: 4.82, height: 1.13 },
    { t: 8.61, look: [-.55, 1.4, .69], angle: .4, distance: 4.54, height: 1.11 },
    { t: 11.48, look: [5.3, 1.15, 1.65], angle: .19, distance: 9.1, height: 3.23 },
  ],
};
export function conditionGround(x, z) {
  for (const [cx, cz, scale] of houses) {
    if (Math.abs(x - cx) < 2.06 * scale && Math.abs(z - cz) < 1.8 * scale) return 2.84 * scale;
  }
  if (Math.abs(x + 5.85) < 3.08 && Math.abs(z + 4.5) < 2.15) return 4.43;
  if (Math.abs(z - 4) < 1.5 && Math.abs(x + 6) < 2.1) return 3.2;
  return .14;
}

export function createConditionScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, box, round, facet } = kit;
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0xf6d9b0, fog: [23, 76], fogColor: 0xe7cfad,
    hemisphere: [0xffeccc, 0xb7ab85, 1.73],
    sun: { color: 0xffdfac, intensity: 1.89, position: [-6, 10, 6] },
  });
  const sound = createCueSound(audio, SOUNDS);
  const courtyard = createCourtyardDetails(THREE, scene, kit, sound);
  const land = addGroup(THREE, scene, 'Palace grounds and foothills');
  const grass = matte(0x7b9360), gravel = matte(0xc8ae86), trim = matte(0x9d775b);
  mesh(box, grass, 0, -.19, 0, 85, .35, 73, land);
  mesh(box, gravel, -.46, -.033, 1.0, 8.56, .067, 13.2, land);
  for (let i = 0; i < 11; i++) {
    mesh(round, matte(0x9c9a65), 6.52 + 3.7 * Math.sin(i * 1.4), -.108, -2.84 + 4.9 * Math.cos(i * 1.03), 1.32, .121, .94, land);
  }
  for (let i = 0; i < 30; i++) for (const x of [-4.59, 3.78]) {
    mesh(box, trim, x, .035, -5.32 + i * .421, .16, .066, .40, land);
  }
  for (const [x, z, width, depth, height] of [[-19,-17,11,7,5.7],[0,-24,14,10,7.65],[15,-28,13,11,10.3],[28,-20,11,10,7.2]]) {
    mesh(round, matte(0x7c9477), x, -1.1, z, width, height, depth, land);
    mesh(facet, matte(0x8a9b81), x + 3, -.8, z + 2, width * .86, height * .8, depth * .75, land);
  }
  for (let i = 0; i < 7; i++) {
    const material = matte(i % 2 ? 0x93a267 : 0x87995c);
    mesh(box, material, 13.8 + i * .44, -.029, -3.46 - i * 1.45, 11.7, .063, 1.21, land);
    mesh(box, matte(0x7c875e), 13.8 + i * .44, .022, -4.08 - i * 1.45, 11.7, .11, .11, land);
  }
  const trees = addGroup(THREE, scene, 'Courtyard shade trees');
  for (const [x,z,h] of [[-9,-4.1,4.9],[-8.4,2.1,4.47],[-5.8,-9.2,4.2],[-.9,-14,3.9],[7,-11.6,5.2],[12.1,-6.2,4.1],[-10,7.6,4.5],[11.8,4.45,4.1]]) {
    mesh(new THREE.CylinderGeometry(.103,.239,h,8), trim,x,h*.49,z,1,1,1,trees);
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5;
      mesh(round, matte(i % 2 ? 0x638654 : 0x527750), x + Math.cos(a) * .9, h + .2 * (i % 3),
        z + Math.sin(a) * .86, 1.32, .93, 1.26, trees);
    }
  }
  createPendopo(THREE, scene, kit, -5.85, -4.5);
  for (const house of houses) createWoodenHouse(THREE, scene, kit, ...house);
  addForest(THREE, scene, kit);
  addMountainFlanks(THREE, scene, kit);
  addTropicalFlanks(THREE, scene, kit);
  addVillageGarden(THREE, scene, kit);
  createRiceYard(THREE, scene, kit);
  addVillageLake(THREE, scene, kit);
  const rara = createPalacePerson(THREE, scene, kit, 'rara', -.97, .62, 1.37, sound);
  const bandung = createPalacePerson(THREE, scene, kit, 'bandung', .95, 5.8, Math.PI, sound);
  const guard = createPalacePerson(THREE, scene, kit, 'guard', -2.67, 2.28, .45, sound);
  const attendant = createPalacePerson(THREE, scene, kit, 'attendant', -2.58, -.7, 1.03, sound);
  const villagers = [
    ['weaver',-5.61,2.2,.62],
    ['farmer',-6.9,-1.35,.29],
    ['seller',-1.5,-4.13,.33],
    ['porter',-7.66,3.78,.78],
  ].map(([id,x,z,yaw]) => createBackgroundVillager(THREE, scene, kit, id, x, z, yaw, sound));
  const stand = addGroup(THREE, scene, 'Palace gong', -3.66, 0, .06);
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
  const clock = createStoryClock({ settle, reducedMotion });
  const sky = scene.background.clone(), dusk = new THREE.Color(0x9e8b9e);
  const fog = scene.fog.color.clone(), twilightFog = new THREE.Color(0xbca3a6);

  function update(dt) {
    const t = clock.update(dt);
    courtyard.update(dt);
    const walk = hold(t, [.74, 4.38], .47);
    const arrival = wayIn.progress(smooth(span(t, [.74, 4.83])));
    bandung.object.position.set(...arrival.position);
    bandung.object.rotation.y = Math.PI + 1.58 * smooth(span(t, [4.05, 4.96])) + .76 * smooth(span(t, [10.17, 11.25]));
    bandung.pose(dt, { walk, bow: hold(t, [5.07, 5.89], .54), gesture: .8 * hold(t, [5.39, 6.31], .53),
      field: .38 * hold(t, [9.45, 10.46], .61) });
    rara.object.rotation.y = 1.37 - .52 * hold(t, [7.93, 11.25], .72);
    rara.pose(dt, { gesture: .83 * hold(t, [6.77, 8.1], .67), field: hold(t, [8.05, 10.29], .68) });
    guard.pose(dt, { bow: .46 * hold(t, [2.24, 3.4], .63) });
    attendant.pose(dt);
    villagers.forEach((actor, i) => {
      const acknowledgment = .27 * hold(t, [2.05 + i * .33, 3.08 + i * .33], .5);
      actor.pose(dt, { gesture: acknowledgment, bow: acknowledgment });
    });
    const fade = smooth(span(t, [10.27, 13.38]));
    scene.background.copy(sky).lerp(dusk, fade);
    scene.fog.color.copy(fog).lerp(twilightFog, fade);
    lights.sun.intensity = 1.89 - .77 * fade;
    lights.hemisphere.intensity = 1.73 - .35 * fade;
    const ring = gongTap.update(dt);
    gong.rotation.x = ring < 0 ? 0 : .16 * Math.sin(ring * 12) * hold(ring, [0, .6], 1.5);
    if (clock.active && clock.passed(7.18)) sound('condition');
    if (clock.active && clock.passed(11.14)) sound('dusk');
  }

  function reset() {
    clock.reset();
    gongTap.reset();
    courtyard.reset();
    for (const actor of [rara, bandung, guard, attendant, ...villagers]) actor.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'thousand-temples'), renderScene: scene, ...CONDITION_POSE, intro: CONDITION_INTRO }).complete({
    update, reset,
    tapTargets: [rara, bandung, guard, attendant, ...villagers, ...courtyard.targets,
      { id: 'palace-gong', object: stand, hit: createHitBox(THREE, stand, { y: 1.1, radius: .58 }), onTap() { if (!gongTap.active) { gongTap.start(); sound('gong'); } } },
    ].map(toTapTarget),
  });
}
