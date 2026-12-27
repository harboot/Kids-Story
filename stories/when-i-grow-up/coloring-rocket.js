// Scene 10's coloring page (user, 2026-12-27: "lanjut ... roket"): a toy rocket of its own,
// big and upright with two boosters and its flame, so that there is plenty to paint. In Play
// it floats in the space of scene 10 beside the astronaut; by itself or when tapped it blasts
// up and comes back, spins round, and brings a shower of shooting stars.
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { addGroup } from '../../core/geometry.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createWorker } from './cast.js';
import { createSpace } from './space.js';
import { starGeometry } from './teddy.js';

export const COLORING_PARTS = Object.freeze(['nose', 'body', 'stripes', 'window-frame', 'window', 'star', 'fins', 'boosters', 'booster-noses', 'nozzles', 'flame', 'inner-flame']);
export const COLORING_FIRST_ACTION = 1.5, COLORING_ACTION_EVERY = 7; // seconds
export const COLORING_SPOT = Object.freeze({ x: .7, y: .3, z: 0 }); // where its flame ends when it floats
const MOVES = Object.freeze({ blast: 4.4, spin: 3.6, stars: 4.4 });
const ORDER = Object.freeze(['blast', 'spin', 'stars']);
const RISE = 2.4; // meters

export function partOf(name, _color, mesh) {
  if (COLORING_PARTS.includes(mesh.userData.part)) return mesh.userData.part;
  throw new RangeError(`Unknown rocket coloring mesh: ${name}`);
}

/** The rocket, its flame's tip at the origin and its front toward +z. */
function buildRocket(THREE, parent) {
  const rocket = addGroup(THREE, parent, 'Toy rocket'), kit = createSceneKit(THREE, rocket, { flatShading: true }), { mesh, box, matte } = kit;
  const piece = (part, geometry, color, x, y, z, into = rocket) => {
    const one = mesh(geometry, matte(color), x, y, z, 1, 1, 1, into);
    one.userData.part = part;
    return one;
  };
  const tube = (part, color, y, top, bottom, height, x = 0, into = rocket) => piece(part, new THREE.CylinderGeometry(top, bottom, height, 24), color, x, y, 0, into);
  const white = 0xfbf8f0, red = 0xe8503c, gold = 0xffd24a, grey = 0x8a94a8;
  tube('body', white, 2, .5, .5, 1.9);
  tube('body', white, .98, .5, .4, .16);
  tube('nose', red, 3.45, 0, .5, 1);
  tube('stripes', gold, 2.93, .52, .52, .12);
  tube('stripes', gold, 1.22, .52, .52, .2);
  piece('window-frame', new THREE.TorusGeometry(.24, .065, 10, 28), 0x3f7fc8, 0, 2.45, .5);
  piece('window', new THREE.CylinderGeometry(.22, .22, .06, 28).rotateX(Math.PI / 2), 0xbfe4f4, 0, 2.45, .49);
  piece('star', starGeometry(THREE, .46, .06), gold, 0, 1.72, .48);
  tube('nozzles', grey, .78, .26, .36, .26);
  for (const s of [-1, 1]) {
    tube('boosters', 0x4a9ae0, 1.35, .2, .2, 1.1, s * .68);
    tube('booster-noses', red, 2.12, 0, .2, .44, s * .68);
    tube('stripes', gold, 1.72, .215, .215, .09, s * .68);
    tube('nozzles', grey, .72, .11, .16, .16, s * .68);
    piece('boosters', box, white, s * .5, 1.45, 0).scale.set(.2, .14, .14);
    const fin = piece('fins', box, red, s * .93, .92, 0);
    fin.scale.set(.3, .62, .1);
    fin.rotation.z = s * .35;
  }
  const front = piece('fins', box, red, 0, 1.02, .56);
  front.scale.set(.13, .6, .2);
  const fire = addGroup(THREE, rocket, 'Toy rocket flame', 0, .66, 0);
  piece('flame', new THREE.ConeGeometry(.34, .66, 20).rotateX(Math.PI), 0xff8a2a, 0, -.33, 0, fire);
  piece('inner-flame', new THREE.ConeGeometry(.17, .42, 16).rotateX(Math.PI), 0xffd84a, 0, -.2, .26, fire);
  for (const s of [-1, 1]) piece('flame', new THREE.ConeGeometry(.13, .34, 12).rotateX(Math.PI), 0xff8a2a, s * .68, -.02, 0, fire);
  return { rocket, fire };
}

export function createRocketColoring({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(), figure = addGroup(THREE, object, 'Coloring rocket figure');
  object.name = 'Coloring Rocket';
  const { rocket, fire } = buildRocket(THREE, figure);
  const hit = createHitBox(THREE, rocket, { radius: 1.1, y: 2.1, name: 'Rocket coloring hit area' });

  let step = 0, move = null, clock = 0, time = 0, untilAction = COLORING_FIRST_ACTION;
  let astronaut = null, float = null, space = null, targets = [];
  /** The next thing it does; a tap while it is busy is left alone. */
  function act() {
    if (move) return;
    move = ORDER[step++ % ORDER.length];
    if (move === 'blast' && reducedMotion()) move = 'stars';
    clock = 0;
    untilAction = COLORING_ACTION_EVERY;
  }
  function poseRocket(dt) {
    time += dt;
    if (move) { clock += dt; if (clock >= MOVES[move]) { move = null; if (astronaut) resetTravel(astronaut.travel); } }
    const calm = reducedMotion(), blast = move === 'blast' ? hold(clock, [.3, 2.8], 1.3) : 0;
    rocket.position.y = RISE * blast + (calm ? 0 : .08 * Math.sin(time * 1.3));
    rocket.rotation.y = move === 'spin' && !calm ? Math.PI * 2 * smooth(clock / (MOVES.spin - .4)) : 0;
    fire.scale.y = 1 + (calm ? 0 : .12 * Math.sin(time * 17)) + .8 * blast;
    const glad = move === 'stars' ? hold(clock, [.2, MOVES.stars - 1], .6) : move === 'blast' ? hold(clock, [.4, 3.4], .6) : 0;
    if (space) { space.shower = move === 'stars' ? glad : 0; space.joy = glad; }
    if (float) float.position.y = .9 + (calm ? 0 : .12 * Math.sin(time * .9));
    if (astronaut) Object.assign(astronaut.travel, { weight: 1, x: 0, z: 0, yaw: .5, wave: glad, sit: .22 });
  }

  return {
    object, figure, parts: COLORING_PARTS, partOf,
    page: { height: 1536 },
    /** The space of scene 10: the Earth, the stars and the astronaut beside the rocket. */
    stage(scene) {
      const place = addGroup(THREE, scene, 'Coloring space'), set = createSceneKit(THREE, place, { flatShading: true });
      setupSceneLighting(THREE, scene, { sky: 0x0e1644, hemisphere: [0xe8f0ff, 0x5a78b8, 1.9], sun: { color: 0xfff4dc, intensity: 2.3, position: [-9, 8, 8] } });
      space = createSpace(THREE, place, set);
      float = addGroup(THREE, scene, 'Coloring floating astronaut', -.75, .9, -.2);
      astronaut = createWorker(THREE, float, createSceneKit(THREE, float, { flatShading: true }), 'astronaut', {});
      object.position.set(COLORING_SPOT.x, COLORING_SPOT.y, COLORING_SPOT.z);
      targets = [astronaut, ...space.targets].map(({ id, hit: area, onTap }) => ({ id, hitArea: area, onTap }));
      poseRocket(0);
      return { target: [COLORING_SPOT.x - .4, 2.2, COLORING_SPOT.z], rise: 0, fov: 42, width: 3.6, height: 4.4, turnLimit: .5 };
    },
    pick(raycaster) { return pickStageTap(raycaster, [{ id: 'rocket', hitArea: hit, onTap: act }, ...targets], act); },
    tap(raycaster) { const picked = this.pick(raycaster); picked.react(); return picked.id; },
    update(dt) {
      untilAction -= dt;
      if (untilAction <= 0) act();
      poseRocket(dt);
      space?.update(dt);
      astronaut?.update(dt);
    },
  };
}
