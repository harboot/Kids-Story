import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { smooth } from '../../core/math.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPainter } from '../../core/painter.js';
import { levelPlaces } from '../../core/puzzle-floor.js';
import { createHideouts } from '../../core/puzzle-hide.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createNightHill } from './night-hill.js';
import { TAU, chance } from './props.js';
import { addSky } from './sky.js';

// The place of the puzzle: the hill above the city of scene 7 on a clear morning, before the
// palace stands there. It is built flat and then lifted onto one gentle slope.

/** What the people hide behind: copies of the things on Mother's stall, in the bazaar and in the garden. */
export const HIDEOUTS = Object.freeze({
  rolls: { at: [-4.75, 1.3], yaw: .1, size: 1.1 }, // Aladdin
  roses: { at: [1.25, 1.05], yaw: 0, size: 1.1 }, // Badra
  jars: { at: [3.95, 1.1], yaw: 0, size: 1.15 }, // the magician
  baskets: { at: [-4.1, -2.95], yaw: .1, size: .95 }, // Mother
  bush: { at: [4.15, -3.95], yaw: .2, size: 1.15 }, // the genie
});
const tools = THREE => ({ paint: createPainter(THREE), pipe: new THREE.CylinderGeometry(1, 1, 1, 14), ball: new THREE.IcosahedronGeometry(1, 1), bead: new THREE.IcosahedronGeometry(1, 0), cube: new THREE.BoxGeometry(1, 1, 1) });
const LEAF = [0x5c9a4c, 0x74ac58, 0x4a8848], ROSE = [0xf0486a, 0xff9ab8, 0xffe07a];
const makers = THREE => ({
  rolls(parent) { // rolls of cloth, piled up as on the stall
    const { paint, pipe } = tools(THREE), lay = (x, y, tint, edge) => { paint.add(pipe, tint, { at: [x, y, 0], turn: [Math.PI / 2, 0, 0], scale: [.2, 1, .2] }); for (const [r, long, color] of [[.15, 1.01, edge], [.1, 1.02, tint], [.05, 1.06, 0xfff4dc]]) paint.add(pipe, color, { at: [x, y, 0], turn: [Math.PI / 2, 0, 0], scale: [r, long, r] }); };
    [[-.42, .2, 0xf0406a, 0xc82a54], [0, .2, 0x22a8b8, 0x1a8a98], [.42, .2, 0xffb52e, 0xe0942a], [-.21, .55, 0x7a5ac8, 0x6246ac], [.21, .55, 0x5ab868, 0x3f9a50]].forEach(roll => lay(...roll));
    paint.mesh('Rolls of cloth', parent, { flatShading: true });
  },
  roses(parent) {
    const { paint, ball, bead } = tools(THREE);
    [[-.4, .28, 0, .36], [.4, .28, .02, .36], [0, .36, -.05, .42], [-.18, .24, .24, .3], [.22, .24, .24, .3]].forEach(([x, y, z, r], i) => paint.add(ball, LEAF[i % 3], { at: [x, y, z], scale: [r, r * .9, r], turn: [0, i, 0] }));
    for (let i = 0; i < 20; i++) { const a = -1.5 + 3 * chance(i), x = -.62 + 1.24 * chance(i + 40), y = .2 + .46 * chance(i + 80) * (1 - .5 * Math.abs(x)); paint.add(bead, ROSE[i % 3], { at: [x, y, .46 - .25 * Math.abs(x) - .14 * y + .02 * a], scale: [.07, .06, .06] }); }
    paint.mesh('Rose bush', parent, { flatShading: true });
  },
  jars(parent) {
    const { paint, ball } = tools(THREE), jar = new THREE.LatheGeometry([[0, 0], [.2, 0], [.36, .3], [.34, .52], [.16, .72], [.22, .84], [0, .84]].map(([r, y]) => new THREE.Vector2(r, y)), 14), band = new THREE.CylinderGeometry(.365, .37, .07, 14);
    [[-.5, 0, .9, 0xd8885c], [.12, -.08, 1.05, 0x2a9a9c], [.66, .1, .72, 0xf0b83c]].forEach(([x, z, s, tint]) => { paint.add(jar, tint, { at: [x, 0, z], scale: [s, s, s] }).add(band, 0xfff0d0, { at: [x, .36 * s, z], scale: [s, s, s] }).add(ball, 0xffc93c, { at: [x, .88 * s, z], scale: [.13 * s, .08 * s, .13 * s] }); });
    paint.mesh('Clay jars', parent, { flatShading: true });
  },
  baskets(parent) { // her yarn, and a basket of carpets
    const { paint, pipe, ball } = tools(THREE), basket = new THREE.CylinderGeometry(.42, .33, .5, 14);
    for (const x of [-.45, .45]) { paint.add(basket, 0xc89050, { at: [x, .25, 0] }); for (const y of [.12, .48]) paint.add(pipe, 0xa8743c, { at: [x, y, 0], scale: [.37 + .18 * (y - .12), .05, .37 + .18 * (y - .12)] }); }
    [[-.6, .05, 0xf0406a], [-.3, .05, 0x22b8c8], [-.45, -.15, 0xffb52e], [-.45, .2, 0x7cc458]].forEach(([x, z, tint]) => paint.add(ball, tint, { at: [x, .56, z], scale: [.17, .17, .17] }));
    [[.3, 0xb8304a], [.48, 0x2a6a8a], [.62, 0xf0b030]].forEach(([x, tint], i) => paint.add(pipe, tint, { at: [x, .62, -.08 + .1 * (i % 2)], turn: [0, 0, .12 * (1 - i)], scale: [.11, .8, .11] }));
    paint.mesh('Yarn and carpets', parent, { flatShading: true });
  },
  bush(parent) { // as on the slope of the hill, with its round stone
    const { paint, ball } = tools(THREE);
    paint.add(ball, 0xb8a4a8, { at: [.55, .14, .12], scale: [.42, .28, .34] });
    [[-.35, .3, 0, .42], [.25, .32, -.06, .44], [-.05, .5, -.04, .4]].forEach(([x, y, z, r], i) => paint.add(ball, LEAF[i], { at: [x, y, z], scale: [r, r * .85, r], turn: [0, i, 0] }));
    paint.mesh('Hill bush', parent, { flatShading: true });
  },
});

const TOP = 1.6, rim = (x, z) => 1 - smooth((Math.hypot(x, z) - 16) / 8);
const slope = (x, z) => TOP * smooth((1.3 - z) / 3.9) * rim(x, z);
export const createPuzzleRise = places => levelPlaces(slope, places);

export function createPuzzleHill({ THREE, scene, sound = () => {}, reducedMotion = () => false }, { height, places }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const lights = setupSceneLighting(THREE, scene, { sky: 0xf8b8a8, fog: [52, 135], fogColor: 0xf8c4ac, hemisphere: [0xfff2ec, 0xb08c78, 2.15], sun: { color: 0xffdcac, intensity: 2.1, position: [-4, 9, 9] } });
  const sky = addSky(THREE, scene, { top: 0x5a9ce8, mid: 0xf4b8c8, horizon: 0xffd090, clouds: { color: 0xf4d8e4, emissive: 0x302840 } });
  const near = [...places, ...Object.values(HIDEOUTS).map(({ at: [x, z] }) => ({ x, z, r: .9 }))];
  const hill = createNightHill(THREE, scene, kit, lights, { sound, court: false, lawn: { rings: 75, step: .4 },
    open: (x, z) => near.every(p => Math.hypot(x - p.x, z - p.z) > p.r + .5) && !(Math.abs(x) < 8 && z > 1.4 && z < 12) });
  hill.day = 1; hill.update(0);

  // Up with the ground goes all that stands on it: point by point, copy by copy, or as a whole.
  const matrix = new THREE.Matrix4(), ground = scene.getObjectByName('Night hill');
  for (const node of ground.children) {
    if (node.isInstancedMesh) {
      for (let i = 0; i < node.count; i++) { node.getMatrixAt(i, matrix); matrix.elements[13] += height(matrix.elements[12], matrix.elements[14]); node.setMatrixAt(i, matrix); }
    } else {
      const at = node.geometry.attributes.position, lift = node.name === 'Lawn' ? .1 : 0; // the lawn lies a little under the feet
      for (let i = 0; i < at.count; i++) { const x = at.getX(i), z = at.getZ(i); at.setY(i, at.getY(i) + height(x, z) + lift * rim(x, z)); }
      node.geometry.computeVertexNormals();
    }
  }
  for (const { object } of hill.targets) object.position.y += height(object.position.x, object.position.z);

  // On the slope their front edge touches the grass, and the back sinks in a little.
  const covers = createHideouts(THREE, scene, { table: HIDEOUTS, make: makers(THREE), height: (x, z) => Math.min(height(x, z), height(x, z + .4)) });
  const soft = (x, z, radius, opacity) => createSoftShadow(THREE, scene, { radius, opacity, x, y: height(x, z) + .025, z, name: 'Puzzle shadow' });
  for (const { at: [x, z], size } of Object.values(HIDEOUTS)) soft(x, z, .8 * size, .28);
  const shadows = Object.fromEntries(places.filter(place => place.id).map(({ id, x, z, r }) => [id, soft(x, z, r * 1.25, .36)]));
  mergeColoredParts(THREE, scene);
  const sparkles = createSparkles(THREE, scene, { count: 120 }), point = new THREE.Vector3(), TINTS = [0xffe07a, 0xd8a0ff, 0xff9ab8, 0xffffff];
  let party = 0, wait = 0, beat = 0;
  return {
    kit, sparkles, covers, shadows,
    update(dt) {
      sky.update(dt); hill.update(dt);
      if (party > 0) { // golden and violet sparks over the whole hill
        party -= dt;
        if ((wait -= dt) <= 0) {
          wait = .15;
          const a = chance(beat) * TAU, r = 4.5 * chance(beat + 50), x = Math.sin(a) * r, z = Math.cos(a) * r * .55 - .4;
          sparkles.emit(point.set(x, height(x, z) + 1.6, z), { amount: reducedMotion() ? 1 : 6, spread: 1, size: .12, speed: .9, tint: TINTS[beat++ % 4] });
        }
      }
      sparkles.update(dt);
    },
    /** The donkey, the sheep, the hedgehogs and all the others on the hill join in. */
    celebrate() { party = 2.6; wait = 0; for (const thing of hill.targets) thing.onTap(); },
    reset() { party = wait = beat = 0; sparkles.clear(); hill.reset(); hill.day = 1; hill.update(0); },
  };
}
