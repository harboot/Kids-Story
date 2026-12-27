// Scene 6's coloring page (user, 2026-12-27: "lanjut robot"): the helper robot, turned a
// little so that its wheels and ears show. Its eyes and mouth stay its own. In Play it
// stands in the robot lab of scene 6; by itself or when tapped it dances, spins and is
// cheered by the engineer and the children.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { hold } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createChild, createWorker } from './cast.js';
import { createLab } from './lab.js';
import { DANCES, createRobot } from './robot.js';
import { addSky } from './sky.js';

export const COLORING_PARTS = Object.freeze(['lamps', 'helmet', 'face', 'screen', 'ears', 'neck', 'body', 'belt', 'shoulders', 'arms', 'hands', 'base', 'wheels', 'hubs']);
export const COLORING_FIRST_ACTION = 1.5, COLORING_ACTION_EVERY = 7; // seconds
export const COLORING_SPOT = Object.freeze({ x: 1.7, z: 1.2 });
export const COLORING_TURN = -.45;
const MOVES = Object.freeze({ dance: 3.2, spin: 3.4, cheer: 3.6 });
const ORDER = Object.freeze(['dance', 'spin', 'cheer']);

const BLUE = 0x5ab8f8, DARK = 0x24305e, SUN = 0xffd24a, VIOLET = 0x7a68d0;
/** Most of the robot's meshes have no names: the group they hang on, their color and place say what they are. */
export function partOf(name, _color, mesh) {
  if (name === 'Robot lamp' || name === 'Robot chest lamp') return 'lamps';
  if (name === 'Robot eye' || name === 'Robot mouth') return null;
  const hex = mesh.material.color.getHex(), { y } = mesh.position;
  switch (mesh.parent.name) {
    case 'Robot body':
      if (hex === DARK) return 'wheels';
      if (hex === SUN) return 'hubs';
      if (hex === VIOLET) return y > 1 ? 'neck' : 'base';
      return hex === BLUE ? 'belt' : 'body';
    case 'Robot head':
      if (hex === DARK) return y > .5 ? null : 'screen'; // (the thin stalk of its antenna)
      return hex === SUN ? 'ears' : hex === BLUE ? 'helmet' : 'face';
    case 'Robot arm': return hex === SUN ? 'shoulders' : hex === VIOLET ? 'hands' : 'arms';
  }
  throw new RangeError(`Unknown robot coloring mesh: ${name} (${mesh.parent.name})`);
}

export function createRobotColoring({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(), figure = addGroup(THREE, object, 'Coloring robot figure');
  object.name = 'Coloring Robot';
  const robot = createRobot(THREE, figure, createSceneKit(THREE, figure, { flatShading: true }), { yaw: COLORING_TURN });
  robot.hit.name = 'Robot coloring hit area';

  let step = 0, move = null, clock = 0, untilAction = COLORING_FIRST_ACTION;
  let engineer = null, children = [], targets = [], life = [];
  /** The next thing it does; a tap while it is busy is left alone. */
  function act() {
    if (move) return;
    move = ORDER[step++ % ORDER.length];
    clock = 0;
    untilAction = COLORING_ACTION_EVERY;
    if (move === 'dance') robot.onTap();
  }
  function poseRobot(dt) {
    const people = [engineer, ...children].filter(Boolean);
    if (move) { clock += dt; if (clock >= MOVES[move]) { move = null; for (const one of people) resetTravel(one.travel); } }
    robot.twirl = move === 'spin' && !reducedMotion() ? DANCES[0](Math.min(1, clock / (MOVES.spin - .4))) : 0;
    robot.dance = move === 'spin' ? .5 * hold(clock, [.2, 2.4], .5) : 0;
    robot.update(dt);
    if (move && engineer) {
      const glad = hold(clock, [.3, MOVES[move] - 1], .6);
      for (const one of people) Object.assign(one.travel, { weight: 1, x: one.home.x, z: one.home.z, yaw: one.home.yaw, wave: one === engineer ? glad : 0, cheer: one === engineer ? 0 : glad });
    }
  }

  return {
    object, figure, parts: COLORING_PARTS, partOf,
    page: { height: 1536 },
    /** The lab of scene 6: the engineer and the children round the robot. */
    stage(scene) {
      const place = addGroup(THREE, scene, 'Coloring robot lab'), set = createSceneKit(THREE, place, { flatShading: true });
      setupSceneLighting(THREE, scene, { sky: 0x3a4a8c, fog: [26, 90], fogColor: 0x4a4a8a, hemisphere: [0xf4f4ff, 0x9a90c0, 2.1], sun: { color: 0xffeed8, intensity: 1.5, position: [-4, 9, 9] } });
      const sky = addSky(THREE, place, { top: 0x101c4c, mid: 0x2c3c80, horizon: 0x7a64a8, sun: { direction: [-.45, .62, -.6], color: 0xfff6d8, size: 5 }, clouds: { color: 0x7a80b8, emissive: 0x2a3060 } });
      const lab = createLab(THREE, place, set);
      const stand = (maker, id, home, options = {}) => Object.assign(maker(THREE, place, set, id, { ...home, ...options }), { home });
      engineer = stand(createWorker, 'it-engineer', { x: .35, z: -.3, yaw: .5 });
      children = [stand(createChild, 'girl', { x: .05, z: 1.6, yaw: .7 }, { hat: 'robot', copies: 'cheer' }),
        stand(createChild, 'boy', { x: 3.6, z: 1.1, yaw: -.7 }, { hat: 'robot', copies: 'clap' })];
      mergeRigidParts(THREE, place);
      object.position.set(COLORING_SPOT.x, 0, COLORING_SPOT.z);
      const shade = addGroup(THREE, scene, 'Coloring robot shade', COLORING_SPOT.x, 0, COLORING_SPOT.z);
      createSoftShadow(THREE, shade, { radius: [.6, .55], opacity: .65, y: .03, name: 'Coloring robot shadow' });
      const people = [engineer, ...children];
      targets = [...people, ...lab.targets].map(({ id, hit, onTap }) => ({ id, hitArea: hit, onTap }));
      life = [sky, lab, ...people];
      poseRobot(0);
      return { target: [COLORING_SPOT.x, 1.1, COLORING_SPOT.z], rise: 1, fov: 42, width: 2.8, height: 2.6, turnLimit: .5 };
    },
    pick(raycaster) { return pickStageTap(raycaster, [{ id: 'robot', hitArea: robot.hit, onTap: act }, ...targets], act); },
    tap(raycaster) { const picked = this.pick(raycaster); picked.react(); return picked.id; },
    update(dt) {
      untilAction -= dt;
      if (untilAction <= 0) act();
      poseRobot(dt);
      for (const one of life) one.update(dt);
    },
  };
}
