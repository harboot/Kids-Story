import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createGreenery } from '../../core/greenery.js';
import { smooth } from '../../core/math.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createDome } from '../../core/outside.js';
import { createPainter } from '../../core/painter.js';
import { levelPlaces } from '../../core/puzzle-floor.js';
import { createHideouts } from '../../core/puzzle-hide.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { createButterflies } from './animals.js';
import { createRoyalCastle } from './castle.js';

// The place of the puzzle: a glade between the dwarfs' wood and the royal castle on its hill far
// away. The meadow rises in one gentle slope, so what stands behind is higher than what is in front.
const TAU = Math.PI * 2, GREEN = [0x4f8a4e, 0x689f55, 0x8cba66], BARK = 0x7a5a42;

/** What the cast hides behind: the forest's log and ferns, the mine's crates, the garden's roses and fence. */
export const HIDEOUTS = Object.freeze({
  roses: { at: [-4.75, 1.3], yaw: .1, size: 1.1 }, // Snow White
  log: { at: [1.3, .95], yaw: 0, size: 1.15 }, // the mirror
  fence: { at: [3.85, 1.15], yaw: 0, size: 1.4 }, // the prince
  crates: { at: [-4.1, -2.95], yaw: .1, size: 1 }, // Oak
  ferns: { at: [4.2, -3.9], yaw: .1, size: 1.1 }, // the fawn
});
const makers = THREE => {
  const ball = new THREE.IcosahedronGeometry(1, 1), low = new THREE.IcosahedronGeometry(1, 0), cube = new THREE.BoxGeometry(1, 1, 1), pipe = new THREE.CylinderGeometry(1, 1, 1, 12), gem = new THREE.OctahedronGeometry(1, 0), leafy = (x, y) => GREEN[y > .35 ? 2 : y > -.35 ? 1 : 0];
  const on = (name, parent, draw) => { const paint = createPainter(THREE); draw(paint); paint.mesh(name, parent, { flatShading: true }); };
  const rose = (paint, x, y, z, r, tone) => { paint.add(low, tone, { at: [x, y, z], scale: [r, r * .8, r * .7] }); paint.add(low, 0xfff0e4, { at: [x, y + r * .25, z + r * .45], scale: [r * .5, r * .42, r * .42] }); };
  const shroom = (paint, x, z, s) => { paint.add(pipe, 0xf0e2c8, { at: [x, .13 * s, z], scale: [.05 * s, .26 * s, .05 * s] }); paint.add(ball, (px, py) => (py > 0 ? 0xc8553f : 0xf0e2c8), { at: [x, .27 * s, z], scale: [.16 * s, .11 * s, .16 * s] }); };
  return {
    roses: parent => on('Rose bush', parent, paint => { for (const [x, y, z, r] of [[-.42, .28, 0, .36], [.42, .28, .02, .36], [0, .36, -.05, .42]]) paint.add(ball, leafy, { at: [x, y, z], scale: [r, r * .9, r] }); for (let i = 0; i < 15; i++) { const x = -.68 + 1.36 * (i + .5) / 15; rose(paint, x, .2 + .44 * hash2(i, 3) * (1 - .6 * Math.abs(x)), .44 - .3 * Math.abs(x), .12, [0xe06a84, 0xc2344a, 0xf4a8b8][i % 3]); } }),
    log: parent => on('Mossy log', parent, paint => { paint.add(pipe, BARK, { at: [0, .26, 0], turn: [0, 0, Math.PI / 2], scale: [.25, 1.5, .25] }); for (const s of [-1, 1]) { paint.add(pipe, 0xd8b98c, { at: [s * .755, .26, 0], turn: [0, 0, Math.PI / 2], scale: [.2, .02, .2] }); paint.add(pipe, BARK, { at: [s * .3, .5, 0], turn: [0, 0, -s * .5], scale: [.05, .24, .05] }); } for (let i = 0; i < 7; i++) paint.add(ball, leafy, { at: [-.6 + i * .2, .46, .04 * (i % 2)], scale: [.17, .07, .17] }); shroom(paint, -.45, .33, 1); shroom(paint, -.22, .38, .75); shroom(paint, .5, .34, .9); }),
    fence: parent => on('Garden fence with roses', parent, paint => { for (let i = 0; i < 6; i++) { const x = -.68 + i * .272; paint.add(cube, 0xb08d62, { at: [x, .38, 0], scale: [.1, .76, .08] }); paint.add(new THREE.ConeGeometry(.075, .13, 4), 0x8d6c4b, { at: [x, .82, 0], turn: [0, Math.PI / 4, 0] }); } for (const y of [.26, .58]) paint.add(cube, 0x9c7a54, { at: [0, y, -.03], scale: [1.6, .09, .05] }); for (let i = 0; i < 10; i++) { const x = -.68 + i * .15, y = .3 + .2 * Math.sin(i * 1.7); paint.add(ball, leafy, { at: [x, y, .07], scale: [.14, .12, .08] }); if (i % 2) rose(paint, x, y + .05, .15, .085, 0xf0c060); } }),
    crates: parent => on('Crystal crates', parent, paint => { for (const [x, y, z, r] of [[-.4, .27, 0, .08], [.38, .27, .04, -.12]]) { paint.add(cube, 0xa47b54, { at: [x, y, z], turn: [0, r, 0], scale: [.66, .5, .56] }); for (const k of [-.19, .19]) paint.add(cube, 0x7c5a3e, { at: [x, y + k, z], turn: [0, r, 0], scale: [.7, .07, .6] }); for (let i = 0; i < 6; i++) paint.add(gem, [0x88d5dc, 0xbf9be2, 0xf2c56b][i % 3], { at: [x - .22 + (i % 3) * .22, .58 + .05 * (i % 2), z - .1 + .2 * Math.floor(i / 3)], turn: [.3 * i, i, .2], scale: [.09, .17, .09] }); } }),
    ferns: parent => on('Ferns and mossy stones', parent, paint => { for (const [x, z, r] of [[-.5, 0, .32], [.1, -.05, .4], [.58, .04, .28]]) { paint.add(low, 0x9ba79c, { at: [x, r * .6, z], turn: [0, x * 4, 0], scale: [r, r * .75, r * .85] }); paint.add(ball, leafy, { at: [x, r * 1.15, z], scale: [r * .75, r * .25, r * .6] }); } for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) { const a = -1.3 + i * .43; paint.add(low, GREEN[(i + j) % 3], { at: [-.62 + j * .42 + .18 * Math.sin(a), .22 + .16 * Math.cos(a), .3], turn: [.3, 0, -a], scale: [.055, .25, .03] }); } }),
  };
};

const TOP = 1.6, slope = (x, z) => TOP * smooth((1.3 - z) / 3.9) * (1 - smooth((Math.hypot(x, z) - 17) / 8));
export const createPuzzleRise = places => levelPlaces(slope, places);

export function createPuzzleGlade({ THREE, scene, reducedMotion = () => false }, { height, places }) {
  const kit = createSceneKit(THREE, scene), rough = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xc6e2ea, fog: [46, 130], fogColor: 0xdcebe0, hemisphere: [0xfff6e4, 0x8ba078, 2], sun: { color: 0xffe6b8, intensity: 2.1, position: [-6, 11, 8] } });
  createDome(THREE, scene, { above: 0x6fb4dc, horizon: 0xf2f0da, below: 0xa8c49a });
  scene.add(createPatternGround(THREE, { size: 120, segments: 150, jitter: .28, name: 'Glade ground', height: (x, z) => height(x, z) - .01, tint: (x, z, h) => pickTone([0x6f9f50, 0x7aaa58, 0x86b560, 0x93bf6a], Math.max(0, Math.min(.999, waves(x * 1.3, z * 1.3) + (h - .5) * .4))) }));
  const castle = createRoyalCastle(THREE, scene, rough); castle.position.set(20, -2.6, -62); castle.rotation.y = -.25;
  const near = [...places, ...Object.values(HIDEOUTS).map(({ at: [x, z] }) => ({ x, z, r: .9 }))], ahead = (x, z) => z > 6 && Math.abs(x) < 16; // where the camera looks from
  createGreenery(THREE, scene, { season: 'day', from: 21, count: 190, tufts: 1100, reach: 20, pines: .4, poplars: .08, height,
    open: (x, z) => near.every(p => Math.hypot(x - p.x, z - p.z) > p.r + .5) && !(Math.abs(x) < 8 && z > 1.4) && z < 9, trees: (x, z) => !ahead(x, z) && Math.abs(x + .32 * z) > 5.5 });
  // On the slope their front edge touches the grass, and the back sinks in a little.
  const covers = createHideouts(THREE, scene, { table: HIDEOUTS, make: makers(THREE), height: (x, z) => Math.min(height(x, z), height(x, z + .4)) });
  const soft = (x, z, radius, opacity) => createSoftShadow(THREE, scene, { radius, opacity, x, y: height(x, z) + .025, z, name: 'Puzzle shadow' });
  for (const { at: [x, z], size } of Object.values(HIDEOUTS)) soft(x, z, .8 * size, .28);
  const shadows = Object.fromEntries(places.filter(place => place.id).map(({ id, x, z, r }) => [id, soft(x, z, r * 1.25, .34)]));
  castle.removeFromParent(); mergeColoredParts(THREE, scene); scene.add(castle);
  const swarm = createButterflies(THREE, scene, [[-6.5, 2.4, -3], [6.6, 2.5, -2.4], [-2, 3.6, -6], [3, 3.8, -8]], { name: 'Glade butterflies' }), sparkles = createSparkles(THREE, scene, { count: 170, fog: false }), point = new THREE.Vector3(), PARTY = 6;
  let party = 0, wait = 0, beat = 0;
  return { kit, rough, sparkles, covers, shadows,
    update(dt) {
      swarm.update(dt);
      if (party > 0) { // petals fall like snow over the glade, and fireworks rise over the castle
        party = Math.max(0, party - dt); const t = PARTY - party;
        if (t < 4 && (wait -= dt) <= 0) {
          wait = .16; const a = hash2(beat, 1) * TAU, r = 5 * hash2(beat, 7), x = Math.sin(a) * r, z = Math.cos(a) * r * .55 - .6;
          sparkles.emit(point.set(x, height(x, z) + 3.6, z), { amount: reducedMotion() ? 1 : 5, spread: 1.4, size: .11, speed: -.9, life: 2, tint: [0xf6a6b8, 0xfff0f2, 0xffe08a][beat % 3] });
          if (beat % 5 === 0 && !reducedMotion()) sparkles.emit(point.set(14 + 12 * hash2(beat, 4), 20 + 5 * hash2(beat, 5), -58), { amount: 20, sphere: 5, size: .7, life: 1.7, tint: [0xffd86b, 0xff8fb4, 0x8fd8ff][beat / 5 % 3] });
          beat++;
        }
      }
      sparkles.update(dt);
    },
    celebrate() { party = PARTY; wait = 0; },
    reset() { party = wait = beat = 0; sparkles.clear(); } };
}
