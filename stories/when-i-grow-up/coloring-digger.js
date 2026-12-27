// Scene 5's coloring page (user, 2026-12-27: "lanjut eskavator"): the builder's digger, seen
// from its open side with the arm to the right. Its soil heaps are left off the drawing. In
// Play it stands on the building site of scene 5; by itself or when tapped it scoops, the
// builder waves and it drives a little way.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { hold } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createSite } from './building-site.js';
import { createChild, createWorker } from './cast.js';
import { createDigger } from './machines.js';
import { addSky } from './sky.js';

export const COLORING_PARTS = Object.freeze(['deck', 'engine', 'exhaust', 'seat', 'frame', 'roof', 'boom', 'stick', 'piston', 'bucket', 'teeth', 'tracks', 'track-wheels']);
export const COLORING_FIRST_ACTION = 1.5, COLORING_ACTION_EVERY = 7; // seconds
export const COLORING_SPOT = Object.freeze({ x: -9, z: 1 }); // on the earth road, left of the river
export const COLORING_TURN = Math.PI / 2 - .35; // the arm to the right and a little toward the viewer
const MIDDLE = 1.2; // how far in front of the digger's own origin the middle of it and its arm is
const DRIVE = .9; // meters forward and back
const MOVES = Object.freeze({ dig: 5.5, wave: 3.6, drive: 4 });
const ORDER = Object.freeze(['dig', 'wave', 'drive']);

const YELLOW = 0xffc42e, DARK = 0x34404e, GREY = 0xa8b2ba;
/** The digger's meshes have no names: the group they hang on, their color and place say what they are. */
export function partOf(name, _color, mesh) {
  const hex = mesh.material.color.getHex(), group = mesh.parent.name, { x, y, z } = mesh.position;
  switch (group) {
    case 'Digger': return hex === GREY ? 'track-wheels' : 'tracks';
    case 'Digger boom': return 'boom';
    case 'Digger stick': return hex === GREY ? 'piston' : 'stick';
    case 'Digger bucket': return name === 'Soil' ? null : hex === GREY ? 'teeth' : 'bucket';
    case 'Digger cab':
      if (hex === YELLOW) return y > 2 ? 'roof' : y > 1.2 ? 'frame' : z < -.5 && x > 0 ? 'engine' : 'deck';
      if (hex === DARK) return y > 1.2 ? 'exhaust' : y > .5 && z > -.5 ? 'seat' : y > .5 ? 'engine' : 'tracks';
  }
  throw new RangeError(`Unknown digger coloring mesh: ${name} (${group})`);
}

export function createDiggerColoring({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(), figure = addGroup(THREE, object, 'Coloring digger figure');
  object.name = 'Coloring Digger';
  const digger = createDigger(THREE, figure, createSceneKit(THREE, figure, { flatShading: true }), { yaw: COLORING_TURN });
  digger.hit.name = 'Digger coloring hit area';
  const heaps = digger.object.children.filter(child => child.isMesh && child.geometry.type === 'ConeGeometry');
  const soil = digger.object.getObjectByName('Soil');
  for (const thing of [...heaps, soil]) thing.visible = false;

  const ahead = [Math.sin(COLORING_TURN), Math.cos(COLORING_TURN)];
  const place0 = distance => digger.object.position.set(ahead[0] * distance, 0, ahead[1] * distance);
  place0(-MIDDLE);
  let step = 0, move = null, clock = 0, untilAction = COLORING_FIRST_ACTION;
  let builder = null, children = [], shade = null, targets = [], life = [];
  /** The next thing it does; a tap while it is busy is left alone. */
  function act() {
    if (move) return;
    move = ORDER[step++ % ORDER.length];
    if (move === 'drive' && reducedMotion()) move = 'wave';
    clock = 0;
    untilAction = COLORING_ACTION_EVERY;
    if (move === 'dig') digger.onTap();
  }
  function poseDigger(dt) {
    const people = [builder, ...children].filter(Boolean);
    if (move) { clock += dt; if (clock >= MOVES[move]) { move = null; for (const one of people) resetTravel(one.travel); } }
    const along = move === 'drive' ? DRIVE * hold(clock, [.2, 2.2], 1.4) : 0;
    place0(along - MIDDLE);
    digger.update(dt);
    if (shade) shade.position.set(COLORING_SPOT.x + ahead[0] * (along - MIDDLE), 0, COLORING_SPOT.z + ahead[1] * (along - MIDDLE));
    if (move && builder) {
      const glad = hold(clock, [.3, move === 'dig' ? 4.4 : 2.8], .6);
      for (const one of people) Object.assign(one.travel, { weight: 1, x: one.home.x, z: one.home.z, yaw: one.home.yaw, wave: one === builder ? glad : 0, cheer: one === builder ? 0 : glad });
    }
  }

  return {
    object, figure, parts: COLORING_PARTS, partOf,
    page: { height: 1300 },
    /** The building site of scene 5: the bridge, the builder and the children beside the digger. */
    stage(scene) {
      const place = addGroup(THREE, scene, 'Coloring building site'), set = createSceneKit(THREE, place, { flatShading: true });
      setupSceneLighting(THREE, scene, { sky: 0xc4e8f8, fog: [38, 100], fogColor: 0xe0f2f4, hemisphere: [0xffffff, 0xa8a088, 2.2], sun: { color: 0xfff2d4, intensity: 2.3, position: [6, 11, 9] } });
      const sky = addSky(THREE, place, { top: 0x3a92e4, mid: 0x98d4f6, horizon: 0xf0f4e8, sun: { direction: [.55, .5, -.7], color: 0xfff4c0, size: 4 } });
      const site = createSite(THREE, place, set);
      site.built = 1;
      const stand = (maker, id, home, options = {}) => Object.assign(maker(THREE, place, set, id, { ...home, ...options }), { home });
      builder = stand(createWorker, 'builder', { x: -12.4, z: 1.4, yaw: .6 });
      children = [stand(createChild, 'girl', { x: -6.4, z: 2.6, yaw: -.6 }, { hat: 'builder', copies: 'cheer' }),
        stand(createChild, 'boy', { x: -6, z: .4, yaw: -.8 }, { hat: 'builder', copies: 'salute' })];
      mergeRigidParts(THREE, place);
      object.position.set(COLORING_SPOT.x, 0, COLORING_SPOT.z);
      for (const heap of heaps) heap.visible = true;
      soil.visible = true;
      shade = addGroup(THREE, scene, 'Coloring digger shade', COLORING_SPOT.x, 0, COLORING_SPOT.z, COLORING_TURN);
      createSoftShadow(THREE, shade, { radius: [1.5, 1.9], opacity: .65, y: .04, name: 'Coloring digger shadow' });
      const people = [builder, ...children];
      targets = [...people, ...site.targets].map(({ id, hit, onTap }) => ({ id, hitArea: hit, onTap }));
      life = [sky, site, ...people];
      poseDigger(0);
      return { target: [COLORING_SPOT.x, 1.4, COLORING_SPOT.z], rise: 1.6, fov: 42, width: 5.6, height: 3.6, turnLimit: .5 };
    },
    pick(raycaster) { return pickStageTap(raycaster, [{ id: 'digger', hitArea: digger.hit, onTap: act }, ...targets], act); },
    tap(raycaster) { const picked = this.pick(raycaster); picked.react(); return picked.id; },
    update(dt) {
      untilAction -= dt;
      if (untilAction <= 0) act();
      poseDigger(dt);
      for (const one of life) one.update(dt);
    },
  };
}
