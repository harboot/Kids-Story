// Scene 8's coloring page (user, 2026-12-27: "lanjut traktor"): the farm's tractor without
// its trailer, turned so that its side and front both show. In Play it stands on the farm of
// scene 8; by itself or when tapped it drives a little way with its smoke puffing, the farmer
// waves and its engine rumbles.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { hold } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createChild, createWorker } from './cast.js';
import { createTractor } from './farm-life.js';
import { createFarm } from './farm.js';
import { addSky } from './sky.js';

export const COLORING_PARTS = Object.freeze(['hood', 'hood-top', 'stripe', 'fenders', 'grille', 'lamps', 'frame', 'seat', 'exhaust', 'tires', 'hubs', 'spokes']);
export const COLORING_FIRST_ACTION = 1.5, COLORING_ACTION_EVERY = 7; // seconds
export const COLORING_SPOT = Object.freeze({ x: -1.5, z: 3.6 }); // on the grass before the field
export const COLORING_TURN = Math.PI / 2 - .55; // the nose to the right and toward the viewer
const MOVES = Object.freeze({ drive: 3.4, wave: 3.6, rumble: 3 });
const ORDER = Object.freeze(['drive', 'wave', 'rumble']);

const GREEN = 0x3f9a4a, LIGHT = 0x4fb05a, SUN = 0xffd23a, DARK = 0x343038, GREY = 0xb8c0c8, LAMP = 0xfff4c0;
/** The tractor's boxes have no names: their color and place say what they are. */
export function partOf(name, _color, mesh) {
  if (name === 'Tyre') return 'tires';
  if (name === 'Hub') return 'hubs';
  if (name === 'Spokes') return 'spokes';
  const hex = mesh.material.color.getHex(), { x, y, z } = mesh.position;
  if (hex === LAMP) return 'lamps';
  if (hex === LIGHT) return 'hood-top';
  if (hex === GREEN) return Math.abs(x) > .5 ? 'fenders' : 'hood';
  if (hex === SUN) return 'stripe';
  if (hex === GREY) return 'exhaust';
  if (hex === DARK) return z > 1.4 ? 'grille' : y > 1 && z < -.3 ? 'seat' : 'frame';
  if (mesh.geometry.type === 'TorusGeometry') return 'frame';
  throw new RangeError(`Unknown tractor coloring mesh: ${name} ${hex.toString(16)}`);
}

export function createTractorColoring({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(), figure = addGroup(THREE, object, 'Coloring tractor figure');
  object.name = 'Coloring Tractor';
  // The tractor itself drives along x: its carrier turns that way toward the viewer.
  const carrier = addGroup(THREE, figure, 'Coloring tractor carrier');
  carrier.rotation.y = COLORING_TURN - Math.PI / 2;
  const tractor = createTractor(THREE, carrier, createSceneKit(THREE, carrier, { flatShading: true }));
  tractor.hit.name = 'Tractor coloring hit area';
  const trailer = tractor.object.getObjectByName('Trailer');
  trailer.visible = false;

  let step = 0, move = null, clock = 0, untilAction = COLORING_FIRST_ACTION;
  let farmer = null, children = [], shade = null, targets = [], life = [];
  /** The next thing it does; a tap while it is busy is left alone. */
  function act() {
    if (move) return;
    move = ORDER[step++ % ORDER.length];
    if (move === 'drive' && reducedMotion()) move = 'wave';
    clock = 0;
    untilAction = COLORING_ACTION_EVERY;
    if (move === 'drive') tractor.onTap();
  }
  function poseTractor(dt) {
    const people = [farmer, ...children].filter(Boolean);
    if (move) { clock += dt; if (clock >= MOVES[move]) { move = null; for (const one of people) resetTravel(one.travel); } }
    tractor.run = move === 'rumble' ? hold(clock, [.1, 2.2], .5) : 0;
    tractor.update(dt);
    if (shade) {
      const along = tractor.object.position.x;
      shade.position.set(COLORING_SPOT.x + Math.cos(carrier.rotation.y) * along, 0, COLORING_SPOT.z - Math.sin(carrier.rotation.y) * along);
    }
    if (move && farmer) {
      const glad = hold(clock, [.3, MOVES[move] - 1], .6);
      for (const one of people) Object.assign(one.travel, { weight: 1, x: one.home.x, z: one.home.z, yaw: one.home.yaw, wave: one === farmer ? glad : 0, cheer: one === farmer ? 0 : glad });
    }
  }

  return {
    object, figure, parts: COLORING_PARTS, partOf,
    page: { height: 1300 },
    /** The farm of scene 8: the field, the barn, the farmer and the children. */
    stage(scene) {
      const place = addGroup(THREE, scene, 'Coloring farm'), set = createSceneKit(THREE, place, { flatShading: true });
      setupSceneLighting(THREE, scene, { sky: 0xd4ecf4, fog: [40, 100], fogColor: 0xf0eed8, hemisphere: [0xffffff, 0xa8a07c, 2.1], sun: { color: 0xffecc0, intensity: 2.3, position: [-6, 10, 9] } });
      const sky = addSky(THREE, place, { top: 0x3f9ae8, mid: 0xa4d8f4, horizon: 0xffe4b4, sun: { direction: [-.42, .3, -.8], color: 0xfff0a0, size: 6 } });
      const farm = createFarm(THREE, place, set);
      const stand = (maker, id, home, options = {}) => Object.assign(maker(THREE, place, set, id, { ...home, ...options }), { home });
      farmer = stand(createWorker, 'farmer', { x: -4.4, z: 3.4, yaw: .7 });
      children = [stand(createChild, 'girl', { x: 1.6, z: 3, yaw: -.6 }, { hat: 'farmer', copies: 'cheer' }),
        stand(createChild, 'boy', { x: 2.2, z: 4.8, yaw: -.9 }, { hat: 'farmer', copies: 'clap' })];
      mergeRigidParts(THREE, place);
      object.position.set(COLORING_SPOT.x, 0, COLORING_SPOT.z);
      shade = addGroup(THREE, scene, 'Coloring tractor shade', COLORING_SPOT.x, 0, COLORING_SPOT.z, COLORING_TURN);
      createSoftShadow(THREE, shade, { radius: [1.2, 1.8], opacity: .65, y: .04, name: 'Coloring tractor shadow' });
      const people = [farmer, ...children];
      targets = [...people, ...farm.targets].map(({ id, hit, onTap }) => ({ id, hitArea: hit, onTap }));
      life = [sky, farm, ...people];
      poseTractor(0);
      return { target: [COLORING_SPOT.x, 1.2, COLORING_SPOT.z], rise: 1.5, fov: 42, width: 4, height: 3.2, turnLimit: .5 };
    },
    pick(raycaster) { return pickStageTap(raycaster, [{ id: 'tractor', hitArea: tractor.hit, onTap: act }, ...targets], act); },
    tap(raycaster) { const picked = this.pick(raycaster); picked.react(); return picked.id; },
    update(dt) {
      untilAction -= dt;
      if (untilAction <= 0) act();
      poseTractor(dt);
      for (const one of life) one.update(dt);
    },
  };
}
