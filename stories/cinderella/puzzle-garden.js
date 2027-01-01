import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { smooth } from '../../core/math.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { levelPlaces } from '../../core/puzzle-floor.js';
import { createHideouts } from '../../core/puzzle-hide.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { createFlock, createGardenRound, createRosePainter } from './bower.js';
import { createGreenery } from './greenery.js';
import { createFarPalace } from './palace.js';
import { TAU } from './props.js';
import { addSky } from './sky.js';

// The place of the puzzle: the palace garden of the wedding scene, without its guests. The
// lawn rises in one gentle slope, so what stands behind is higher than the people in front.

/** What the cast hides behind: copies of the garden's rose bushes, rose trees, gifts and pumpkins. */
export const HIDEOUTS = Object.freeze({
  hedge: { at: [-4.75, 1.3], yaw: .1, size: 1.1 }, // Cinderella
  tubs: { at: [1.3, .95], yaw: 0, size: 1.15 }, // the mouse
  gifts: { at: [3.85, 1.15], yaw: 0, size: 1.4 }, // the prince
  roses: { at: [-4.1, -2.95], yaw: .1, size: 1 }, // the godmother
  patch: { at: [4.2, -3.9], yaw: .2, size: 1.05 }, // the pumpkin
});
const ROSE = [0xf49ab4, 0xfff0ec, 0xe0607c], GREEN = [0x62a45a, 0x7cbc68, 0x98cc7c], GOLD = 0xf0c050;
const leafy = (x, y) => GREEN[y > .3 ? 2 : y > -.35 ? 1 : 0];
const makers = THREE => {
  const bush = (parent, name, balls, tints) => {
    const paint = createRosePainter(THREE);
    for (const [x, y, z, r] of balls) paint.add(paint.bead, leafy, { at: [x, y, z], scale: [r, r * .9, r] });
    for (let i = 0; i < 15; i++) { const x = -.68 + 1.36 * (i + .5) / 15; paint.rose([x, .2 + .44 * hash2(i, 3) * (1 - .6 * Math.abs(x)), .44 - .3 * Math.abs(x)], .12, tints[i % tints.length], i); }
    paint.mesh(name, parent, { flatShading: true });
  };
  return {
    hedge: parent => bush(parent, 'Rose bush', [[-.42, .28, 0, .36], [.42, .28, .02, .36], [0, .36, -.05, .42]], ROSE),
    roses: parent => bush(parent, 'White rose bush', [[-.4, .27, 0, .34], [.38, .3, .02, .36], [0, .34, -.05, .4]], [0xfff0ec, 0xf8cc7c]),
    tubs(parent) {
      const paint = createRosePainter(THREE);
      for (const x of [-.42, .42]) { paint.add(paint.rod, 0xc87a5a, { at: [x, .15, 0], scale: [.25, .3, .25] }).add(paint.rod, 0xe09a74, { at: [x, .31, 0], scale: [.29, .06, .29] }).add(paint.bead, leafy, { at: [x, .5, 0], scale: [.3, .24, .28] }); for (let i = 0; i < 6; i++) paint.rose([x + .2 * Math.sin(i * 1.05), .56 + .06 * (i % 2), .17 * Math.cos(i * 1.05) + .05], .1, ROSE[i % 3], i); }
      paint.mesh('Roses in tubs', parent, { flatShading: true });
    },
    gifts(parent) {
      const paint = createRosePainter(THREE);
      for (const [x, z, w, h, tint, band, yaw] of [[-.45, 0, .62, .6, 0x7ab8e0, 0xe0607c, .12], [.3, .04, .7, .46, 0xf8cc7c, 0xfdf6ea, -.1], [.2, .02, .42, .3, 0xb49ae0, GOLD, .2]]) {
        const y = tint === 0xb49ae0 ? .48 : 0, at = dy => [x, y + dy, z];
        paint.add(paint.cube, tint, { at: at(h / 2), turn: [0, yaw, 0], scale: [w, h, w] }).add(paint.cube, band, { at: at(h / 2), turn: [0, yaw, 0], scale: [w * .2, h + .01, w + .02] }).add(paint.cube, tint, { at: at(h), turn: [0, yaw, 0], scale: [w + .06, .08, w + .06] });
        for (const s of [-1, 1]) paint.add(paint.bead, band, { at: [x + s * .09, y + h + .08, z], turn: [0, yaw, s * .5], scale: [.1, .06, .05] });
      }
      paint.mesh('Gifts', parent, { flatShading: true });
    },
    patch(parent) { // little pumpkins under their big leaves
      const paint = createRosePainter(THREE);
      for (const [x, z, r] of [[-.42, 0, .3], [.3, .06, .34]]) { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; paint.add(paint.bead, i % 2 ? 0xf0862e : 0xe2742a, { at: [x + Math.sin(a) * r * .5, r * .75, z + Math.cos(a) * r * .5], scale: [r * .5, r * .75, r * .5] }); } paint.add(paint.rod, 0x7ab858, { at: [x, r * 1.55, z], turn: [.2, 0, .2], scale: [.045, .18, .045] }); }
      for (let i = 0; i < 9; i++) { const a = i * 2.39996; paint.add(paint.bead, GREEN[i % 3], { at: [.8 * Math.sin(a), .16 + .1 * (i % 3), .3 * Math.cos(a)], turn: [.4, a, 0], scale: [.2, .035, .17] }); }
      paint.mesh('Pumpkin patch', parent, { flatShading: true });
    },
  };
};

const TOP = 1.6, slope = (x, z) => TOP * smooth((1.3 - z) / 3.9) * (1 - smooth((Math.hypot(x, z) - 17) / 8));
export const createPuzzleRise = places => levelPlaces(slope, places);

export function createPuzzleGarden({ THREE, scene, reducedMotion = () => false }, { height, places }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xffdca8, fog: [46, 125], fogColor: 0xffe0b4, hemisphere: [0xfff0d4, 0xa88a5c, 2.1], sun: { color: 0xffd890, intensity: 1.9, position: [-5, 10, 9] } });
  const sky = addSky(THREE, scene, { top: 0x5fa4dc, mid: 0xffd49c, horizon: 0xfff0c4, sun: { direction: [-.62, .24, -.7], color: 0xfff6cc, size: 7 }, cloud: 0xffeedc, shade: 0xa8826c });
  scene.add(createPatternGround(THREE, { size: 120, segments: 150, jitter: .28, name: 'Garden ground', height: (x, z) => height(x, z) - .01,
    tint: (x, z, h) => pickTone([0x62a04a, 0x6cab50, 0x77b558, 0x82be60], waves(x * 1.3, z * 1.3) + (h - .5) * .4) }));
  createFarPalace(THREE, scene, kit, { x: 11, z: -56, yaw: -.12 });
  const near = [...places, ...Object.values(HIDEOUTS).map(({ at: [x, z] }) => ({ x, z, r: .9 }))], ahead = (x, z) => z > 6 && Math.abs(x) < 16; // where the camera looks from
  createGreenery(THREE, scene, { season: 'day', from: 21, count: 170, tufts: 1100, reach: 20, pines: .12, poplars: .3, height,
    open: (x, z) => near.every(p => Math.hypot(x - p.x, z - p.z) > p.r + .5) && !(Math.abs(x) < 8 && z > 1.4) && z < 9, trees: (x, z) => !ahead(x, z) && Math.abs(x - 11 - .1 * z) > 5 });
  const deco = createRosePainter(THREE); createGardenRound(THREE, scene, deco, { height, skip: ahead }); deco.mesh('Garden flags', scene);

  // On the slope their front edge touches the grass, and the back sinks in a little.
  const covers = createHideouts(THREE, scene, { table: HIDEOUTS, make: makers(THREE), height: (x, z) => Math.min(height(x, z), height(x, z + .4)) });
  const soft = (x, z, radius, opacity) => createSoftShadow(THREE, scene, { radius, opacity, x, y: height(x, z) + .025, z, name: 'Puzzle shadow' });
  for (const { at: [x, z], size } of Object.values(HIDEOUTS)) soft(x, z, .8 * size, .28);
  const shadows = Object.fromEntries(places.filter(place => place.id).map(({ id, x, z, r }) => [id, soft(x, z, r * 1.25, .34)]));
  mergeColoredParts(THREE, scene);
  const flock = createFlock(THREE, scene, [0, 6.4, -9]), sparkles = createSparkles(THREE, scene, { count: 120 }), point = new THREE.Vector3(), TINTS = [0xffe08a, 0xf8b4d4, 0xc8f0ff, 0xffffff], PARTY = 6;
  flock.show(0, 0, 0);
  let time = 0, party = 0, wait = 0, beat = 0;
  return {
    kit, sparkles, covers, shadows,
    update(dt) {
      time += dt; sky.update(dt);
      if (party > 0) { // the doves make a heart, and stars rise over the lawn
        party = Math.max(0, party - dt); const t = PARTY - party;
        flock.show(party ? Math.min(1, t / 1.8) : 0, Math.max(0, (t - 4) / 2), time);
        if (t < 2.6 && (wait -= dt) <= 0) {
          wait = .15;
          const a = hash2(beat, 1) * TAU, r = 4.5 * hash2(beat, 7), x = Math.sin(a) * r, z = Math.cos(a) * r * .55 - .4;
          sparkles.emit(point.set(x, height(x, z) + 1.6, z), { amount: reducedMotion() ? 1 : 6, spread: 1, size: .12, speed: .9, tint: TINTS[beat++ % 4] });
        }
      }
      sparkles.update(dt);
    },
    celebrate() { party = PARTY; wait = 0; },
    reset() { party = wait = beat = 0; flock.show(0, 0, 0); sparkles.clear(); },
  };
}
