import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { smooth } from '../../core/math.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPainter } from '../../core/painter.js';
import { levelPlaces } from '../../core/puzzle-floor.js';
import { createHideouts } from '../../core/puzzle-hide.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { createGreenery, SEASONS } from './greenery.js';
import { CREAM, PINK, RED, createPetalWhirl } from './roses.js';
import { createSky } from './sky.js';
import { createSwallowGate } from './swallow-gate.js';

// The place of the puzzle: the lawn of the rose garden on the morning after the spell, rising in one
// gentle slope to the pine wood, with the Gate of Swallows at the side.
const TAU = Math.PI * 2, GREEN = [0x3c744e, 0x508c5a, 0x74ac6c];

/** What the cast hides behind: copies of the garden's rose bushes, clipped trees, balustrade and the village's hay. */
export const HIDEOUTS = Object.freeze({
  red: { at: [-4.75, 1.3], yaw: .1, size: 1.1 }, // Belle
  cones: { at: [-4.1, -2.95], yaw: .1, size: 1.05 }, // Father
  tubs: { at: [1.35, 1], yaw: 0, size: 1.1 }, // the sky ship
  hay: { at: [4.15, -5.15], yaw: .15, size: 1 }, // the tea table
  rail: { at: [3.9, 1.15], yaw: 0, size: 1.55 }, // the Beast
});
const makers = THREE => {
  const ball = new THREE.IcosahedronGeometry(1, 1), low = new THREE.IcosahedronGeometry(1, 0), cube = new THREE.BoxGeometry(1, 1, 1), pipe = new THREE.CylinderGeometry(1, 1, 1, 10), leafy = (x, y) => GREEN[y > .35 ? 2 : y > -.35 ? 1 : 0];
  const rose = (paint, [x, y, z], r, tones) => { paint.add(low, tones[0], { at: [x, y, z], scale: [r, r * .8, r * .7] }); paint.add(low, tones[1], { at: [x, y + r * .2, z + r * .3], turn: [.5, 1, 0], scale: [r * .72, r * .6, r * .6] }); paint.add(low, tones[2], { at: [x, y + r * .36, z + r * .55], scale: [r * .4, r * .36, r * .4] }); };
  const on = (name, parent, draw) => { const paint = createPainter(THREE); draw(paint); paint.mesh(name, parent, { flatShading: true }); };
  return {
    red: parent => on('Red rose bush', parent, paint => { for (const [x, y, z, r] of [[-.42, .28, 0, .36], [.42, .28, .02, .36], [0, .36, -.05, .42]]) paint.add(ball, leafy, { at: [x, y, z], scale: [r, r * .9, r] }); for (let i = 0; i < 13; i++) { const x = -.68 + 1.36 * (i + .5) / 13; rose(paint, [x, .2 + .44 * hash2(i, 3) * (1 - .6 * Math.abs(x)), .44 - .3 * Math.abs(x)], .12, RED); } }),
    cones: parent => on('Clipped trees in tubs', parent, paint => { for (const x of [-.45, .45]) { paint.add(pipe, 0xc98a62, { at: [x, .16, 0], scale: [.25, .32, .25] }); paint.add(pipe, 0xe0a67c, { at: [x, .32, 0], scale: [.29, .06, .29] }); paint.add(new THREE.ConeGeometry(.32, .72, 9, 3), leafy, { at: [x, .7, 0] }); } paint.add(ball, leafy, { at: [0, .17, .05], scale: [.26, .2, .2] }); for (const x of [-.12, .1]) rose(paint, [x, .28, .2], .09, CREAM); }),
    tubs: parent => on('Roses in tubs', parent, paint => { for (const x of [-.42, .42]) { paint.add(pipe, 0xe7dfd2, { at: [x, .15, 0], scale: [.25, .3, .25] }); paint.add(pipe, 0xf6efe4, { at: [x, .3, 0], scale: [.29, .06, .29] }); paint.add(ball, leafy, { at: [x, .48, 0], scale: [.3, .23, .28] }); for (let i = 0; i < 6; i++) rose(paint, [x + .2 * Math.sin(i * 1.05), .55 + .05 * (i % 2), .15 * Math.cos(i * 1.05) + .06], .09, i % 2 ? PINK : CREAM); } }),
    hay: parent => on('Hay bales', parent, paint => { for (const [x, y, z, r] of [[-.45, .26, 0, .1], [.42, .26, .05, -.12]]) { paint.add(cube, (px, py) => (Math.round(py * 9) % 2 ? 0xe8c766 : 0xd8b04c), { at: [x, y, z], turn: [0, r, 0], scale: [.82, .52, .56] }); for (const k of [-.2, .2]) paint.add(cube, 0xb5573f, { at: [x + k, y, z], turn: [0, r, 0], scale: [.05, .535, .575] }); } for (let i = 0; i < 12; i++) paint.add(cube, 0xf2d987, { at: [-.8 + i * .145, .53 + .03 * (i % 3), .1 * Math.sin(i * 2)], turn: [i, i * 2, .3], scale: [.2, .02, .02] }); }),
    rail: parent => on('Balustrade with roses', parent, paint => { paint.add(cube, 0xe7dfd2, { at: [0, .07, 0], scale: [1.7, .14, .36] }); paint.add(cube, 0xf1eadf, { at: [0, .68, 0], scale: [1.76, .12, .34] }); for (let i = 0; i < 6; i++) paint.add(new THREE.CylinderGeometry(.075, .11, .5, 8), 0xefe8dc, { at: [-.6 + i * .24, .38, 0] }); for (const s of [-1, 1]) { paint.add(cube, 0xf1eadf, { at: [s * .84, .42, 0], scale: [.26, .84, .38] }); paint.add(ball, 0xe7dfd2, { at: [s * .84, .94, 0], scale: [.14, .14, .14] }); } for (let i = 0; i < 9; i++) { const x = -.6 + i * .15; paint.add(ball, leafy, { at: [x, .3 + .16 * Math.sin(i * 1.9), .2], scale: [.16, .13, .1] }); if (i % 2) rose(paint, [x, .36 + .16 * Math.sin(i * 1.9), .29], .09, PINK); } }),
  };
};

const TOP = 1.6, slope = (x, z) => TOP * smooth((1.3 - z) / 3.9) * (1 - smooth((Math.hypot(x, z) - 17) / 8));
export const createPuzzleRise = places => levelPlaces(slope, places);

export function createPuzzleLawn({ THREE, scene, reducedMotion = () => false }, { height, places }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true }), { ground } = SEASONS.morning;
  setupSceneLighting(THREE, scene, { sky: 0xcfe8f0, fog: [46, 125], fogColor: 0xf6ead8, hemisphere: [0xfff6e4, 0xa0ba8c, 2], sun: { color: 0xffe6b8, intensity: 2.1, position: [-6, 11, 8] } });
  const sky = createSky(THREE, scene, { top: 0x62b0e4, horizon: 0xffe9cf, sun: { direction: [-.6, .4, -.55], color: 0xfff3cc, glow: 0xffdf9c, size: 5.5 } });
  scene.add(createPatternGround(THREE, { size: 120, segments: 150, jitter: .28, name: 'Lawn', height: (x, z) => height(x, z) - .01, tint: (x, z, h) => pickTone(ground, Math.max(0, Math.min(.999, waves(x * 1.3, z * 1.3) + (h - .5) * .4))) }));
  const gate = createSwallowGate(THREE, scene, kit, -19); gate.object.position.set(12.5, height(12.5, -19), -19); gate.object.rotation.y = -.35; gate.object.scale.setScalar(.95); gate.open(1);
  const near = [...places, ...Object.values(HIDEOUTS).map(({ at: [x, z] }) => ({ x, z, r: .9 }))], ahead = (x, z) => z > 6 && Math.abs(x) < 16; // where the camera looks from
  createGreenery(THREE, scene, { season: 'morning', from: 21, count: 190, tufts: 1100, reach: 20, pines: .6, poplars: .12, height,
    open: (x, z) => near.every(p => Math.hypot(x - p.x, z - p.z) > p.r + .5) && !(Math.abs(x) < 8 && z > 1.4) && z < 9, trees: (x, z) => !ahead(x, z) && Math.hypot(x - 12.5, z + 19) > 5 });
  // On the slope their front edge touches the grass, and the back sinks in a little.
  const covers = createHideouts(THREE, scene, { table: HIDEOUTS, make: makers(THREE), height: (x, z) => Math.min(height(x, z), height(x, z + .4)) });
  const soft = (x, z, radius, opacity) => createSoftShadow(THREE, scene, { radius, opacity, x, y: height(x, z) + .025, z, name: 'Puzzle shadow' });
  for (const { at: [x, z], size } of Object.values(HIDEOUTS)) soft(x, z, .8 * size, .28);
  const shadows = Object.fromEntries(places.filter(place => place.id).map(({ id, x, z, r }) => [id, soft(x, z, r * 1.25, .34)]));
  mergeColoredParts(THREE, scene);
  const petals = createPetalWhirl(THREE, scene, { count: 130, name: 'Party petals' }), sparkles = createSparkles(THREE, scene, { count: 120 }), point = new THREE.Vector3(), PARTY = 6; petals.show(0, 0, 0, 0);
  let time = 0, party = 0, wait = 0, beat = 0;
  return { kit, sparkles, covers, shadows,
    update(dt) {
      time += dt; sky.update(dt);
      if (party > 0) { // the petals of every rose whirl over the lawn
        party = Math.max(0, party - dt); const t = PARTY - party, k = smooth(t / 1.2) * (1 - smooth((t - 4.6) / 1.4)); petals.show(party ? k * (reducedMotion() ? .5 : 1) : 0, 0, -1, time * (reducedMotion() ? .3 : .7), { wide: 4.2, tall: 5.4 });
        if (t < 2.6 && (wait -= dt) <= 0) { wait = .15; const a = hash2(beat, 1) * TAU, r = 4.5 * hash2(beat, 7), x = Math.sin(a) * r, z = Math.cos(a) * r * .55 - .4; sparkles.emit(point.set(x, height(x, z) + 1.6, z), { amount: reducedMotion() ? 1 : 6, spread: 1, size: .12, speed: .9, tint: [0xffe08a, 0xf8b4c4, 0xfff4cc][beat++ % 3] }); }
      }
      sparkles.update(dt);
    },
    celebrate() { party = PARTY; wait = 0; },
    reset() { party = wait = beat = 0; petals.show(0, 0, 0, 0); sparkles.clear(); } };
}
