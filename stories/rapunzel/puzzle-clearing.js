import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { smooth } from '../../core/math.js';
import { createHideouts } from '../../core/puzzle-hide.js';
import { levelPlaces } from '../../core/puzzle-floor.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { addClearingHorizon } from './clearing-nature.js';
import { addBush, addRock } from './critters.js';
import { clearingHeight } from './ground.js';
import { addSkyDome } from './sky.js';
import { addSongNotes } from './song-notes.js';
import { createTowerClearing } from './tower.js';
import { addLeafyTree } from './valley-land.js';

// What the items hide behind, things of the forest and the valley: [x, z], the turn and the size.
export const HIDEOUTS = Object.freeze({
  tree: { at: [-5.8, 1.2], size: .95 }, // Dame Gothel
  bush: { at: [-1.9, 1.1], size: 1 }, // Rapunzel
  cottageBush: { at: [-2.5, -2.3], size: 1 }, // the cottage
  rock: { at: [1.2, .95], yaw: .3, size: 1.1 }, // the prince
  horseBush: { at: [4.8, -2.9], size: 1 }, // the horse
  berryBush: { at: [3.7, .95], size: 1.15 }, // the sheep
});

// The place of the puzzle: the forest clearing of scene 2 on a clear morning, without its
// tower, which the child puts back. The grass rises in one gentle slope, so the tower, the
// cottage and the horse stand higher than the people in front, level under each place.
const TOP = 1.5;
const slope = (x, z) => clearingHeight(x, z) + TOP * smooth((1.1 - z) / 3.4);
export const createPuzzleGround = places => levelPlaces(slope, places);

export function createPuzzleClearing({ THREE, scene, sound, reducedMotion }, { height, places }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: 0xeef0e2, fog: [30, 90], fogColor: 0xe4ebe0,
    hemisphere: [0xf6f4ea, 0x748a68, 1.7],
    sun: { color: 0xffe2a8, intensity: 2.3, position: [-6, 12, 9] },
  });
  addSkyDome(THREE, scene, { top: 0x7fb4e2, horizon: 0xf8ecd0, below: 0xe4ebe0 });
  const clouds = addClearingHorizon(THREE, scene, kit, { mountain: 0xb9c8cc, snow: 0xe9eef0, cloud: 0xffffff, glow: 0x8a8478 });
  const sparkles = createSparkles(THREE, scene, { count: 120 });
  const near = (x, z, room) => places.some(place => Math.hypot(x - place.x, z - place.z) < place.r + room);
  const wood = new THREE.Group();
  wood.name = 'Puzzle clearing';
  scene.add(wood);
  const set = createTowerClearing(THREE, wood, kit, { empty: {
    height, low: (x, z) => near(x, z, .5),
    tall: (x, z) => (Math.abs(x) < 5.5 && z > -11) || (Math.abs(x) < 17 && z > 2), // behind the places, and toward the camera
  } });
  set.ring.position.set(-6.3, 0, -1.2);
  set.nestTree.position.set(-7.4, 0, -4.4);
  set.stump.position.set(5.4, 0, 1);

  // The scenery stands on the story's own floor: lift it onto this one.
  const matrix = new THREE.Matrix4(), rise = (x, z) => height(x, z) - clearingHeight(x, z);
  const lift = node => {
    if (node.name === 'Clearing ground') return;
    if (node.isInstancedMesh) {
      for (let i = 0; i < node.count; i++) {
        node.getMatrixAt(i, matrix);
        matrix.elements[13] += rise(matrix.elements[12], matrix.elements[14]);
        node.setMatrixAt(i, matrix);
      }
      node.instanceMatrix.needsUpdate = true;
      node.computeBoundingSphere();
      return;
    }
    const { x, z } = node.position;
    if (x || z) { node.position.y += rise(x, z); return; }
    if (node.isMesh) { // many still things merged into one
      const at = node.geometry.attributes.position;
      for (let i = 0; i < at.count; i++) at.setY(i, at.getY(i) + rise(at.getX(i), at.getZ(i)));
      at.needsUpdate = true;
      node.geometry.computeBoundingSphere();
      return;
    }
    for (const child of node.children) lift(child);
  };
  lift(wood);
  const shadows = Object.fromEntries(places.filter(place => place.id).map(({ id, x, z, r }) => [id, createSoftShadow(THREE, scene, { radius: r * 1.3, opacity: .34, x, y: height(x, z) + .03, z, name: 'Puzzle shadow' })]));

  const covers = createHideouts(THREE, scene, { table: HIDEOUTS, height, make: {
    tree: parent => addLeafyTree(THREE, kit, parent, 0, 0, 0, 4, 'broad'),
    bush: parent => addBush(kit, parent, 0, 0, .55, 0x4f7d48, [0xf2f0e6, 0xf6d0e0]),
    cottageBush: parent => addBush(kit, parent, 0, 0, .5, 0x568a4c, [0xf2d060, 0xffffff]),
    rock: parent => { addRock(kit, parent, 0, 0, 1.2); addRock(kit, parent, .6, -.1, .8, 1, { moss: 0 }); },
    horseBush: parent => addBush(kit, parent, 0, 0, .65, 0x4f7d48, [0x3a5f9a]),
    berryBush: parent => addBush(kit, parent, 0, 0, .5, 0x5f8a4a, [0xd24a4a]),
  } });

  const notes = addSongNotes(THREE, scene, kit, 6), point = new THREE.Vector3();
  for (const note of notes) note.visible = false;
  const hover = set.butterflies.map(fly => fly.position.y);
  let time = 0, party = 0, wait = 0;
  return {
    kit, sparkles, shadows, covers,
    update(dt) {
      time += dt;
      party = Math.max(0, party - dt);
      const joy = smooth(party / .5) * (reducedMotion() ? .3 : 1), hop = phase => .16 * joy * Math.abs(Math.sin(time * 6 + phase));
      clouds.position.x = time * .1;
      set.butterflies.forEach((fly, i) => { fly.position.y = hover[i] + .12 * Math.sin(time * 2.2 + i) + .3 * joy; });
      // The squirrel, the chicks in their nest and the mushrooms join in.
      set.squirrelBody.position.y = hop(0);
      set.squirrelTail.rotation.x = .08 * Math.sin(time * 2) + .35 * joy * Math.sin(time * 9);
      set.chicks.forEach((chick, i) => { chick.position.y = .05 + hop(i); });
      set.caps.forEach((cap, i) => cap.scale.setScalar(1 + .22 * joy * Math.sin(time * 7 + i) ** 2));
      notes.forEach((note, i) => {
        const k = (time * .4 + i / notes.length) % 1;
        note.visible = joy > .02;
        note.position.set(-3.4 + i * 1.36 + .25 * Math.sin(k * 7 + i), 2.2 + 3.2 * k, .2);
        note.scale.setScalar(.9 * joy * Math.sin(Math.PI * k) + .01);
      });
      if (party > 0 && (wait -= dt) <= 0) {
        wait = .16;
        const x = (Math.random() * 2 - 1) * 4, z = Math.random() * 4.5 - 2.5;
        sparkles.emit(point.set(x, height(x, z) + 1.3, z), { amount: reducedMotion() ? 1 : 4, spread: 1, size: .11, speed: .9, tint: 0xfff0a8 });
      }
      sparkles.update(dt);
    },
    celebrate() { party = 2.6; wait = 0; },
    reset() { party = 0; sparkles.clear(); },
  };
}
