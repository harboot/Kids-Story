import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { EYE, around, place } from './layout.js';
import { metadata } from './metadata.js';
import { createMoonBase } from './base-buildings.js';
import { createMoonSurface, createSkyBodies, createStarDome, moonGround } from './moon-base.js';

// Scene 1, "Letters in Space": the child stands on a landing deck on the Moon and
// turns all the way round in place (rotateInPlace), looking for A, B, C, D and E.
const LOOK_DOWN = 5 * Math.PI / 180;
export const SPACE_POSE = Object.freeze({
  position: [0, EYE, 0],
  target: [0, EYE - Math.tan(LOOK_DOWN) * 10, -10],
  framing: { verticalFov: 60, maxDistanceScale: 1 },
  rotateInPlace: true,
  lookUpLimit: 60,
  lookDownLimit: 25,
});
export const SPACE_LAYOUT = Object.freeze({
  rocket: around(0, 8),
});
export const spaceGround = moonGround;
// From high above the base down to the child's eye on the deck.
export const SPACE_INTRO = Object.freeze({
  duration: 10, absolute: true,
  keys: [
    { t: 0, look: [0, 1, -6], angle: .2, distance: 22, height: 18 },
    { t: 4.5, look: [0, 2, -8], angle: -.15, distance: 13, height: 6 },
    { t: 7.8, look: [0, 1.2, -9], angle: 0, distance: 10.3, height: 1.4 },
  ],
});

function createRocket(THREE, kit, parent) {
  const { mesh, matte, round } = kit;
  const rocket = addGroup(THREE, parent, 'Landing rocket');
  const white = matte(0xeef0f6), orange = matte(0xf07a2e), glass = matte(0x6fc6ff);
  const body = addGroup(THREE, rocket, 'Rocket body');
  mesh(new THREE.CylinderGeometry(.62, .7, 2.6, 12), white, 0, 1.9, 0, 1, 1, 1, body);
  mesh(new THREE.ConeGeometry(.62, 1.2, 12), orange, 0, 3.8, 0, 1, 1, 1, body);
  mesh(round, glass, 0, 2.5, .58, .26, .26, .1, body);
  for (let i = 0; i < 3; i++) {
    const fin = addGroup(THREE, body, `Fin ${i + 1}`, 0, 0, 0, i * Math.PI * 2 / 3);
    mesh(kit.box, orange, 0, .9, .78, .1, 1, .55, fin);
  }
  const puff = new THREE.MeshLambertMaterial({ color: 0xdfe3ee, transparent: true, opacity: 0 });
  const cloud = addGroup(THREE, rocket, 'Rocket puff');
  for (let i = 0; i < 5; i++) mesh(round, puff, Math.cos(i * 1.3) * .6, .35, Math.sin(i * 1.3) * .6, .45, .3, .45, cloud).name = `Puff ${i + 1}`;
  return { rocket, body, cloud, puff };
}

export function createSpaceScene({ THREE, scene, audio }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const sound = createStorySound(audio);
  createMoonSurface(THREE, scene, kit);
  createStarDome(THREE, scene);
  createSkyBodies(THREE, scene, kit);
  createMoonBase(THREE, scene, kit);

  const rocket = createRocket(THREE, kit, scene);
  place(rocket.rocket, SPACE_LAYOUT.rocket);
  const puffing = createActionClock(2.2);

  function update(dt) {
    const t = puffing.update(dt);
    const k = t < 0 ? 0 : Math.sin(Math.PI * smooth(span(t, [0, 2.2])));
    rocket.puff.opacity = .8 * k;
    rocket.cloud.scale.setScalar(.6 + .8 * smooth(span(t < 0 ? 0 : t, [0, 2.2])));
    rocket.body.position.y = .05 * k;
  }
  function reset() { puffing.reset(); update(0); }
  reset();
  mergeRigidParts(THREE, scene);
  return createStoryScene({ ...metadata.scenes[0], ...SPACE_POSE, renderScene: scene, intro: SPACE_INTRO }).complete({
    update, reset,
    tapTargets: [
      { id: 'rocket', object: rocket.rocket, hit: createHitBox(THREE, rocket.rocket, { y: 2.2, radius: 1.6 }),
        onTap() { puffing.start(); sound('rocketPuff'); } },
    ].map(toTapTarget),
  });
}
