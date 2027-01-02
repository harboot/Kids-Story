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

/** [x, z] at `bearing` degrees (0 ahead, to the right) and `distance` from the camera. */
export const ring = (bearing, distance) => [distance * Math.sin(bearing * Math.PI / 180), -distance * Math.cos(bearing * Math.PI / 180)];

// What the items hide behind, things of the forest and the valley: the spot, the turn and the size.
export const HIDEOUTS = Object.freeze({
  tree: { at: ring(44.5, 5.6), size: .9 }, // Dame Gothel
  horseBush: { at: ring(108, 6.6), size: 1.22 }, // the horse
  bush: { at: ring(148.5, 5.3), size: 1 }, // Rapunzel
  cottageBush: { at: ring(199, 7.2), size: 1.2 }, // the cottage
  rock: { at: ring(252, 5.5), yaw: 1.4, size: 1 }, // the prince
  berryBush: { at: ring(303, 4.6), size: .9 }, // the sheep
});

// The place of the puzzle: the forest clearing of scene 2 on a clear morning, without its
// tower, which the child puts back. The camera stands in the middle and the places lie
// round it, so the floor is flat, level under each place.
export const createPuzzleGround = places => levelPlaces(clearingHeight, places);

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
    tall: (x, z) => Math.hypot(x, z) < 13, // nothing tall round the places
  } });
  // Behind the places, between two of them.
  for (const [thing, bearing] of [[set.ring, 26], [set.stump, 128], [set.nestTree, 232]]) {
    const [x, z] = ring(bearing, 12.5);
    thing.position.set(x, 0, z);
  }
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
        const [x, z] = ring(i / notes.length * 360 + 30, 8);
        note.position.set(x + .25 * Math.sin(k * 7 + i), 1.6 + 2.6 * k, z);
        note.scale.setScalar(.9 * joy * Math.sin(Math.PI * k) + .01);
      });
      if (party > 0 && (wait -= dt) <= 0) {
        wait = .16;
        const [x, z] = ring(Math.random() * 360, 4 + Math.random() * 3);
        sparkles.emit(point.set(x, height(x, z) + 1.3, z), { amount: reducedMotion() ? 1 : 4, spread: 1, size: .11, speed: .9, tint: 0xfff0a8 });
      }
      sparkles.update(dt);
    },
    celebrate() { party = 2.6; wait = 0; },
    reset() { party = 0; sparkles.clear(); },
  };
}
