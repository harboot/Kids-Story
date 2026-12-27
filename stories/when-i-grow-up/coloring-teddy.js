// Scene 2's coloring page (user, 2026-12-27: "lanjut boneka beruang"): Teddy, the doctor's
// patient, sitting with his arms spread. In Play he sits on the bed of scene 2's clinic with
// the doctor and the children; by himself or when tapped he waves, gets a beating heart and
// hops on the bed.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { hold } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createChild, createWorker } from './cast.js';
import { CLINIC, createClinic } from './clinic.js';
import { addSky } from './sky.js';
import { createTeddy, heartGeometry } from './teddy.js';

export const COLORING_PARTS = Object.freeze(['ears', 'inner-ears', 'head', 'muzzle', 'nose', 'bow', 'body', 'tummy', 'bandage', 'arms', 'paws', 'legs', 'soles']);
export const COLORING_FIRST_ACTION = 1.5, COLORING_ACTION_EVERY = 6; // seconds
export const COLORING_SPOT = Object.freeze({ x: 1.6, y: CLINIC.bed.height + .015, z: .05 }); // on the examination bed
export const COLORING_TURN = -.35; // a little aside, so that his legs show
const MOVES = Object.freeze({ wave: 2.6, heart: 3.6, hop: 2.4 });
const ORDER = Object.freeze(['wave', 'heart', 'hop']);

const FUR = 0xc08a52, LIGHT = 0xecd0a0, DARK = 0x33241c, BLUE = 0x4a90d8;
/** Teddy's meshes have no names: the group they hang on, their color and their place say what they are. */
export function partOf(name, _color, mesh) {
  if (name === 'Star bandage') return 'bandage';
  const hex = mesh.material.color.getHex(), light = hex === LIGHT;
  if (hex === BLUE) return 'bow';
  switch (mesh.parent.name) {
    case 'Teddy body': return light ? 'tummy' : 'body';
    case 'Teddy knee': case 'Teddy leg': return light ? 'soles' : 'legs';
    case 'Teddy arm': return light ? 'paws' : 'arms';
    case 'Teddy head':
      if (hex === DARK) return mesh.position.y < .22 ? 'nose' : null; // his eyes stay his own
      if (mesh.position.y > .35) return light ? 'inner-ears' : 'ears';
      return light ? 'muzzle' : hex === FUR ? 'head' : null;
    case 'Teddy mouth': return null;
  }
  throw new RangeError(`Unknown Teddy coloring mesh: ${name} (${mesh.parent.name})`);
}

export function createTeddyColoring({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(), figure = addGroup(THREE, object, 'Coloring teddy figure');
  object.name = 'Coloring Teddy';
  const teddy = createTeddy(THREE, figure, createSceneKit(THREE, figure, { flatShading: true }), { yaw: COLORING_TURN });
  teddy.hit.name = 'Teddy coloring hit area';

  let step = 0, move = null, clock = 0, pulse = 0, untilAction = COLORING_FIRST_ACTION;
  let doctor = null, children = [], heart = null, shadow = null, targets = [], life = [];
  /** The next thing he does; a tap while he is busy is left alone. */
  function act() {
    if (move) return;
    move = ORDER[step++ % ORDER.length];
    clock = 0;
    untilAction = COLORING_ACTION_EVERY;
    if (move === 'wave') teddy.onTap();
  }
  function poseTeddy(dt) {
    if (move) {
      clock += dt;
      if (clock >= MOVES[move]) { move = null; for (const one of [doctor, ...children]) if (one) resetTravel(one.travel); }
    }
    const loved = move === 'heart' ? hold(clock, [.2, MOVES.heart - .8], .6) : 0;
    const hopping = move === 'hop' ? hold(clock, [.1, MOVES.hop - .5], .4) : 0;
    const hop = reducedMotion() ? 0 : .28 * hopping * Math.abs(Math.sin(clock * 4.5));
    teddy.object.position.y = hop;
    teddy.glad = Math.max(loved, hopping);
    teddy.update(dt);
    pulse += dt;
    if (heart) {
      heart.visible = loved > .02;
      heart.scale.setScalar(Math.max(.01, loved * (reducedMotion() ? 1 : 1 + .14 * Math.sin(pulse * 8))));
    }
    if (move && doctor) {
      Object.assign(doctor.travel, { weight: 1, x: doctor.home.x, z: doctor.home.z, yaw: doctor.home.yaw, wave: loved });
      for (const child of children) Object.assign(child.travel, { weight: 1, x: child.home.x, z: child.home.z, yaw: child.home.yaw, cheer: hopping });
    }
    shadow?.setHeight(hop);
  }

  return {
    object, figure, parts: COLORING_PARTS, partOf,
    page: { height: 1400 },
    /** The clinic of scene 2: Teddy on the bed, the doctor beside him and the children in front. */
    stage(scene) {
      const place = addGroup(THREE, scene, 'Coloring clinic'), kit = createSceneKit(THREE, place, { flatShading: true });
      setupSceneLighting(THREE, scene, { sky: 0xd8f0fa, fog: [34, 95], fogColor: 0xe6f4f4, hemisphere: [0xffffff, 0xb8b0a0, 2.3], sun: { color: 0xfff2d8, intensity: 1.9, position: [-5, 9, 8] } });
      const sky = addSky(THREE, place, { top: 0x7cc4f0, horizon: 0xe4f6fc, sun: { direction: [-.8, .5, -.4], color: 0xfff2b0, size: 4 } });
      const clinic = createClinic(THREE, place, kit);
      const stand = (maker, id, home, options = {}) => Object.assign(maker(THREE, place, kit, id, { ...home, ...options }), { home });
      doctor = stand(createWorker, 'doctor', { x: .35, z: -.6, yaw: .7 });
      children = [stand(createChild, 'girl', { x: -.15, z: 1.15, yaw: .7 }, { hat: 'doctor', copies: 'cheer' }),
        stand(createChild, 'boy', { x: 3.55, z: .95, yaw: -.7 }, { hat: 'doctor', copies: 'cheer' })];
      mergeRigidParts(THREE, place);
      object.position.set(COLORING_SPOT.x, COLORING_SPOT.y, COLORING_SPOT.z);
      heart = new THREE.Mesh(heartGeometry(THREE, .46), new THREE.MeshLambertMaterial({ color: 0xf0506a, emissive: 0x801a30, flatShading: true }));
      heart.name = 'Coloring heart';
      heart.position.set(COLORING_SPOT.x, COLORING_SPOT.y + 1.6, COLORING_SPOT.z);
      heart.visible = false;
      scene.add(heart);
      const bed = addGroup(THREE, scene, 'Coloring teddy shade', COLORING_SPOT.x, COLORING_SPOT.y, COLORING_SPOT.z);
      shadow = createSoftShadow(THREE, bed, { radius: [.7, .55], opacity: .55, y: .012, name: 'Coloring teddy shadow' });
      const things = Object.values(clinic), people = [doctor, ...children];
      targets = [...people, ...things].map(({ id, hit, onTap }) => ({ id, hitArea: hit, onTap }));
      life = [sky, ...things, ...people];
      poseTeddy(0);
      return { target: [COLORING_SPOT.x, 1.65, COLORING_SPOT.z], rise: .9, fov: 42, width: 3.2, height: 2.6, turnLimit: .5 };
    },
    pick(raycaster) { return pickStageTap(raycaster, [{ id: 'teddy', hitArea: teddy.hit, onTap: act }, ...targets], act); },
    tap(raycaster) { const picked = this.pick(raycaster); picked.react(); return picked.id; },
    update(dt) {
      untilAction -= dt;
      if (untilAction <= 0) act();
      poseTeddy(dt);
      for (const one of life) one.update(dt);
    },
  };
}
