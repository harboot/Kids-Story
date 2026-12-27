// Scene 4's coloring page (user, 2026-12-27: "lanjut pesawat"): the pilot's plane, seen from
// its side and a little from above so that the wings show. The plane's own propeller is one
// instanced mesh (which a drawing cannot show), so here it gets blades of its own; the clear
// windscreen is left off. In Play it stands level on the airport of scene 4; by itself or
// when tapped it starts its engine, the pilot waves and it makes a little hop into the air.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { hold } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createAirport } from './airport.js';
import { createChild, createWorker } from './cast.js';
import { createPlane } from './plane.js';
import { addSky } from './sky.js';

export const COLORING_PARTS = Object.freeze(['body', 'belly', 'stripe', 'nose', 'engine', 'spinner', 'propeller', 'wings', 'wingtips', 'wing-stripes', 'tail', 'seats', 'spats', 'wheels']);
export const COLORING_FIRST_ACTION = 1.5, COLORING_ACTION_EVERY = 7; // seconds
export const COLORING_TURN = Math.PI / 2 - .35; // the nose to the right and a little toward the viewer
export const COLORING_LEAN = .42; // tipped toward the viewer in the drawing only
const MOVES = Object.freeze({ engine: 3.6, wave: 3.6, hop: 4.6 });
const ORDER = Object.freeze(['engine', 'wave', 'hop']);
const HOP = 1.3; // meters

const RED = 0xe8503c, WHITE = 0xfbf8f0, GOLD = 0xffd24a, DARK = 0x34404e, LEATHER = 0xb87a4a, FLAP = 0xdcd6c8;
/** The plane's meshes have no names: their color and place in the cabin say what they are. */
export function partOf(name, _color, mesh) {
  if (name === 'Blade') return 'propeller';
  if (name === 'Dashboard lamp' || mesh.parent.name === 'Steering wheel') return null;
  if (mesh.parent.name === 'Propeller hub') return 'spinner';
  const hex = mesh.material.color.getHex(), { x, y, z } = mesh.position, side = Math.abs(x);
  if (side > 1 && side < 1.3 && y < .7) return hex === WHITE ? 'spats' : 'wheels';
  if (z < -4.5) return hex === DARK && y < 1 ? 'wheels' : 'tail';
  if (y < .9 && y > .8 && z > -.3 && side > 2.5) return hex === RED ? 'wingtips' : hex === GOLD ? 'wing-stripes' : hex === FLAP ? 'wings' : 'wingtips';
  if (hex === LEATHER) return y > 1 ? 'seats' : 'belly';
  if (z > 1.9 && z < 2.2) return null; // the dashboard and its dials
  if (z > 4.1) return 'spinner';
  if (z > 2.2) return hex === RED ? 'nose' : 'engine';
  if (hex === WHITE && side < .1) return z > .5 ? 'wings' : 'belly';
  if (hex === WHITE || hex === GOLD) return 'stripe';
  if (hex === RED) return 'body';
  throw new RangeError(`Unknown plane coloring mesh: ${name} ${hex.toString(16)}`);
}

export function createPlaneColoring({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(), figure = addGroup(THREE, object, 'Coloring plane figure');
  object.name = 'Coloring Plane';
  const lean = addGroup(THREE, figure, 'Coloring plane lean');
  lean.rotation.x = COLORING_LEAN;
  const kit = createSceneKit(THREE, lean, { flatShading: true }), { mesh, box, matte } = kit;
  const plane = createPlane(THREE, lean, kit);
  plane.object.rotation.y = COLORING_TURN;
  plane.cabin.getObjectByName('Windscreen').visible = false;
  const blades = plane.cabin.getObjectByName('Propeller');
  blades.visible = false;
  const rotor = addGroup(THREE, plane.cabin, 'Coloring propeller', 0, 1.2, 4.1);
  for (let i = 0; i < 3; i++) {
    const arm = addGroup(THREE, rotor, 'Blade arm');
    arm.rotation.z = i * Math.PI * 2 / 3 + .35;
    mesh(box, matte(0xfbf8f0), 0, .66, 0, .3, 1.2, .08, arm).name = 'Blade';
  }
  const hit = plane.propeller.hit; // the nose; the whole plane answers through `pick`
  hit.name = 'Plane coloring hit area';

  let step = 0, move = null, clock = 0, untilAction = COLORING_FIRST_ACTION, spin = 0;
  let hero = null, marshaller = null, children = [], shadow = null, targets = [], life = [];
  /** The next thing it does; a tap while it is busy is left alone. */
  function act() {
    if (move) return;
    move = ORDER[step++ % ORDER.length];
    if (move === 'hop' && reducedMotion()) move = 'wave';
    clock = 0;
    untilAction = COLORING_ACTION_EVERY;
    if (move === 'engine') plane.propeller.onTap();
  }
  function posePlane(dt) {
    const people = [hero, marshaller, ...children].filter(Boolean);
    if (move) { clock += dt; if (clock >= MOVES[move]) { move = null; for (const one of people) resetTravel(one.travel); } }
    const running = move === 'engine' || move === 'hop' ? hold(clock, [.1, MOVES[move] - .8], .7) : 0;
    const up = move === 'hop' ? HOP * hold(clock, [.6, 2.8], 1.4) : 0;
    plane.power = running;
    plane.pitch = move === 'hop' ? .09 * hold(clock, [.5, 1.8], .6) - .05 * hold(clock, [2.6, 3.8], .6) : 0;
    spin += dt * 13 * running;
    rotor.rotation.z = spin;
    plane.object.position.y = up;
    plane.update(dt);
    blades.visible = false;
    plane.cabin.getObjectByName('Propeller blur').visible = false; // our own blades turn instead
    if (move && hero) {
      const glad = move === 'wave' ? hold(clock, [.2, 2.8], .6) : move === 'hop' ? hold(clock, [.8, 3.4], .6) : 0;
      for (const one of people) Object.assign(one.travel, { weight: 1, x: one.home.x, z: one.home.z, yaw: one.home.yaw, wave: one === hero ? glad : 0, cheer: one === hero ? 0 : glad });
    }
    shadow?.setHeight(up);
  }

  return {
    object, figure, parts: COLORING_PARTS, partOf,
    page: { height: 1300 },
    /** The airport of scene 4: the pilot, the marshaller and the children beside the plane. */
    stage(scene) {
      const place = addGroup(THREE, scene, 'Coloring airport'), set = createSceneKit(THREE, place, { flatShading: true });
      setupSceneLighting(THREE, scene, { sky: 0xffd8b0, fog: [40, 100], fogColor: 0xffe0c8, hemisphere: [0xfff0e4, 0xa898a8, 2.2], sun: { color: 0xffd8a0, intensity: 2.2, position: [7, 7, 9] } });
      const sky = addSky(THREE, place, { top: 0x4a86dc, mid: 0xf8c8b0, horizon: 0xffd89a, sun: { direction: [-.55, .16, -.8], color: 0xfff0b8, size: 7 } });
      const airport = createAirport(THREE, place, set);
      const stand = (maker, id, home, options = {}) => Object.assign(maker(THREE, place, set, id, { ...home, ...options }), { home });
      hero = stand(createWorker, 'pilot', { x: 4.8, z: 2.2, yaw: -.5 });
      marshaller = stand(createWorker, 'marshaller', { x: 6.2, z: -2.4, yaw: -.5 });
      children = [stand(createChild, 'girl', { x: -5.4, z: 2.4, yaw: .7 }, { hat: 'pilot', copies: 'cheer' }),
        stand(createChild, 'boy', { x: -6.5, z: 1.6, yaw: .8 }, { hat: 'pilot', copies: 'cheer' })];
      mergeRigidParts(THREE, place);
      lean.rotation.x = 0; // level on the ground
      const shade = addGroup(THREE, scene, 'Coloring plane shade', 0, 0, 0, COLORING_TURN);
      shadow = createSoftShadow(THREE, shade, { radius: [3.2, 4.6], opacity: .55, y: .04, name: 'Coloring plane shadow' });
      const people = [hero, marshaller, ...children];
      targets = people.map(({ id, hit: area, onTap }) => ({ id, hitArea: area, onTap }));
      life = [sky, airport, ...people];
      posePlane(0);
      return { target: [0, 1.7, 0], rise: 2.4, fov: 42, width: 8.5, height: 4.4, turnLimit: .5 };
    },
    pick(raycaster) {
      // Anywhere on the plane counts, not just its nose.
      const onPlane = raycaster.intersectObject(plane.object, true).some(({ object: found }) => found.isMesh && found.visible && found.material.visible);
      const picked = pickStageTap(raycaster, [...targets, { id: 'plane', hitArea: hit, onTap: act }], act);
      return onPlane ? { id: 'plane', react: act } : picked;
    },
    tap(raycaster) { const picked = this.pick(raycaster); picked.react(); return picked.id; },
    update(dt) {
      untilAction -= dt;
      if (untilAction <= 0) act();
      posePlane(dt);
      for (const one of life) one.update(dt);
    },
  };
}
