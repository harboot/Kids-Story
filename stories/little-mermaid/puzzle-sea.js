import { createBubbles } from '../../core/effects/bubbles.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createHideouts } from '../../core/puzzle-hide.js';
import { levelPlaces } from '../../core/puzzle-floor.js';
import { createSeaFloor, seaFloorHeight } from './sea-floor.js';
import { createFishSchool, createJellyfish } from './swimmers.js';
import { createClam, createCrab, createStarfish } from './seabed-creatures.js';
import { createMermaid, MERMAIDS } from './mermaids.js';
import { createOctopus } from './octopus.js';
import { createShipwreck } from './treasures.js';

// What the items hide behind, all from the sea floor of scene 1: [x, z], the turn and the size.
export const HIDEOUTS = Object.freeze({
  rock: { at: [3.9, .9], yaw: .4, size: 1 }, // the crab
  corals: { at: [-4.5, 1.5], yaw: .2, size: .8 }, // the music box
  chestCorals: { at: [-3.2, -2.7], yaw: 1, size: .55 }, // the chest
  mirrorKelp: { at: [3.6, -3.1], size: 1 }, // the mirror
  boulder: { at: [.8, -3.1], yaw: -.3, size: 1.5 }, // the mermaid
  starKelp: { at: [.8, 2.2], size: .65 }, // the starfish
});

// The place of the puzzle: the sea floor of scenes 1 and 2 with everything that lives
// there, arranged round the seven places. The sand rises in one gentle slope, so the
// back row stands higher, and lies level under each place.
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };

/** The sand without the level spots: soft dunes, a slope up to the back, a low rise far away. */
function slope(x, z) {
  const r = Math.hypot(x, z), dunes = seaFloorHeight(x * Math.min(1, 9 / (r || 1)), z * Math.min(1, 9 / (r || 1)));
  return dunes * .7 + 1.2 * smooth((1.6 - z + .04 * Math.min(x * x, 40)) / 4.4) + 1.1 * smooth((r - 11) / 11);
}

/** The floor for `places` ([{ x, z, r }]): level within `r` of each, then back to the slope. */
export const createPuzzleFloor = places => levelPlaces(slope, places);

// Where the scenery of createSeaFloor stands here: beside and behind the places (in the
// story it stands all round). Kelp and corals in the order they are built.
const KELP = [[-6.4, -1.4], [-7.3, -3.2], [-4.6, -5.2], [-6.6, -5.8], [-10.2, -2.6], [-8.6, -1], [-1.5, -9.5], [2.2, -10], [6.2, -2.2], [7.4, -.6], [8, -3.8], [10.4, -5.4], [-9.2, -4.6], [9.4, -1.8], [-5.9, 2.4], [6.6, 2.9]];
const CORALS = [[-5.1, .4], [-4.7, -4.4], [5.6, -3.4], [-8, -2], [9, -3], [6.4, .3]];

export function createPuzzleSea({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { height, places }) {
  const sea = createSeaFloor({ THREE, scene, kit, sound, reducedMotion }, { seed: 21, clear: [{ x: 0, z: -.5, r: 4.4 }], height, segments: 120 });
  let kelp = 0, coral = 0;
  for (const node of scene.children) {
    const spot = node.name === 'Kelp' ? KELP[kelp++] : node.name === 'Coral garden' ? CORALS[coral++] : null;
    if (!spot) continue;
    const before = node.position.y ? 0 : height(node.position.x, node.position.z); // a coral garden stands at 0, its corals on the sand
    node.position.set(spot[0], height(...spot) - before, spot[1]);
  }
  // Nearer and lower than in the story, so both are in the picture of this low camera.
  const palace = scene.getObjectByName('Sea palace'), cliffs = scene.getObjectByName('Rock cliffs');
  palace.position.set(-7.5, height(-7.5, -21) - .3, -21);
  palace.rotation.y = .25;
  palace.scale.setScalar(.58);
  cliffs.scale.y = .5;
  scene.getObjectByName('Pebbles').scale.set(1.4, 1, 1.4); // out of the way of the places
  // The stones that the spoon and the starfish lean on.
  for (const [x, z, w, h] of [[-1.9, .5, .75, .5], [.55, .55, .65, .5]])
    kit.mesh(kit.facet, kit.matte(0x6e7c93), x, height(x, z) + h * .25, z, w, h, .45).rotation.y = x;
  const shadows = Object.fromEntries(places.filter(place => place.id).map(({ id, x, z, r }) => [id, createSoftShadow(THREE, scene, { radius: r * 1.15, opacity: .3, x, y: height(x, z) + .025, z, name: 'Puzzle shadow' })]));

  // Kelp like that of createSeaFloor, and a copy of its coral gardens, on a floor of height 0.
  const segment = new THREE.ConeGeometry(.17, 1, 5).translate(0, .5, 0);
  const kelpTuft = parent => {
    for (let k = 0; k < 3; k++) for (let s = 0; s < 4; s++)
      kit.mesh(segment, kit.matte(k % 2 ? 0x3fa25f : 0x2c8650), (k - 1) * .2 + .06 * Math.sin(s + k), s * .62, (k % 2) * .12, 1 - s * .12, .75, 1 - s * .12, parent).rotation.z = .1 * Math.sin(s * 1.5 + k);
  };
  const gardens = scene.children.filter(node => node.name === 'Coral garden');
  const coralPatch = index => parent => {
    const patch = gardens[index].clone(true), box = new THREE.Box3();
    patch.position.set(0, 0, 0); patch.rotation.set(0, 0, 0);
    for (const hit of patch.children.filter(node => node.material?.visible === false)) hit.removeFromParent();
    box.setFromObject(patch, true);
    patch.position.set(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);
    parent.add(patch);
  };
  const rocks = parent => {
    kit.mesh(kit.facet, kit.matte(0x6e7c93), 0, .3, 0, .9, .6, .6, parent);
    kit.mesh(kit.facet, kit.matte(0x7a6f92), .65, .2, .15, .5, .4, .45, parent).rotation.y = 1;
  };
  const covers = createHideouts(THREE, scene, { table: HIDEOUTS, height, make: {
    rock: rocks, boulder: rocks, corals: coralPatch(0), chestCorals: coralPatch(1), mirrorKelp: kelpTuft, starKelp: kelpTuft,
  } });

  const bubbles = createBubbles(THREE, scene, { count: 110, ceiling: 9.5 }), sparkles = createSparkles(THREE, scene, { count: 96 });
  const context = { THREE, scene, kit, sea, bubbles, sparkles, sound, reducedMotion };
  // Scene 2's wreck, then the animals and the two sisters of scene 1.
  const around = (x, y, z, make) => { const group = new THREE.Group(); group.position.set(x, y, z); scene.add(group); return make({ ...context, scene: group }); };
  const sister = (look, x, y, z, yaw) => createMermaid(context, { ...look, x, y, z, yaw }, { reaction: 'flip' });
  const life = [
    createShipwreck(context, { x: 8.5, z: -11, yaw: -.3 }),
    createOctopus(context, { x: -5.9, z: -2.9, yaw: .5 }),
    createClam(context, { id: 'puzzle-clam', x: 5, z: 1, yaw: -.6, scale: 1.5 }),
    createCrab(context, { id: 'puzzle-crab', x: -5.4, z: 2.6, yaw: .6, color: 0xf06a3a, scale: 1 }),
    createStarfish(context, { id: 'puzzle-star', x: 4.6, z: 2.5, color: 0x9b6cff, scale: 1 }),
    createJellyfish(context, { id: 'puzzle-jelly-1', x: 3.9, y: 4.3, z: -4.4 }),
    createJellyfish(context, { id: 'puzzle-jelly-2', x: -2.6, y: 4.9, z: -5.4, color: 0xb9a4ff }),
    sister(MERMAIDS[1], -6, 3.6, -5.8, .5), sister(MERMAIDS[2], 6, 3.9, -5.6, -.5),
    around(-1, 0, -6.2, ctx => createFishSchool(ctx, { id: 'puzzle-clown', kind: 'clown', count: 3, radius: 2.9, height: 3.7, speed: .6, phase: 0, scale: 1.1 })),
    around(1, 0, -6.8, ctx => createFishSchool(ctx, { id: 'puzzle-tang', kind: 'tang', count: 2, radius: 3.4, height: 4.7, speed: -.55, phase: 2, scale: 1.1 })),
    around(0, 0, -9, ctx => createFishSchool(ctx, { id: 'puzzle-yellow', kind: 'yellow', count: 1, radius: 4.5, height: 3.4, speed: .5, phase: 4, scale: 1.3 })),
  ];
  let time = 0, rising = 0, wait = 0;
  const update = dt => {
    time += dt;
    sea.update(dt);
    for (const one of life) one.update(dt, time);
    if (rising > 0) { // bubbles rise everywhere
      rising -= dt; wait -= dt;
      if (wait <= 0) {
        wait = .09;
        const x = (Math.random() * 2 - 1) * 4.2, z = Math.random() * 3.4 - 1;
        bubbles.emit({ x, y: height(x, z) + .1, z }, { amount: reducedMotion() ? 1 : 3, speed: 2.2, spread: .6, size: .1 });
      }
    }
    bubbles.update(dt); sparkles.update(dt);
  };
  return {
    bubbles, sparkles, shadows, covers, update,
    /** Everybody in the background joins in, and bubbles rise. */
    celebrate() { rising = 2.6; wait = 0; for (const one of life) one.onTap(); },
    reset() { rising = 0; sea.reset(); bubbles.clear(); sparkles.clear(); for (const one of life) one.reset(); },
  };
}
