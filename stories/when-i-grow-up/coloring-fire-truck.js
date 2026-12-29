// Scene 1's coloring page (user, 2026-12-27): the fire truck, turned a little toward the
// viewer with its ladder up, so that the drawing is tall enough for a phone. In Play it
// stands on the street of scene 1; by itself or when tapped it sounds its siren, works the
// ladder and drives a little way.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { hold } from '../../core/story-timeline.js';
import { createChild, createWorker } from './cast.js';
import { STOWED, createFireTruck } from './fire-truck.js';
import { createPet } from './pets.js';
import { addSky } from './sky.js';
import { createStreetLife } from './street-life.js';
import { FLOWER_TUBS, TOWN, createTown } from './town.js';

export const COLORING_PARTS = Object.freeze(['cab', 'body', 'stripe', 'shutters', 'bumper', 'tires', 'hubs', 'ladder', 'basket', 'beacons']); // at most ten
export const COLORING_FIRST_ACTION = 1.5, COLORING_ACTION_EVERY = 7; // seconds
export const COLORING_SPOT = Object.freeze({ x: 1.4, z: -.4 }); // on the street before the station
export const COLORING_TURN = -.7; // its door side and a bit of its front face the viewer
export const COLORING_LADDER = Object.freeze({ yaw: STOWED.yaw, pitch: .72, length: 4.3 });
const DRIVE = 1.2; // meters forward and back
const MOVES = Object.freeze({ siren: 3.4, ladder: 5, drive: 4 });
const ORDER = Object.freeze(['siren', 'ladder', 'drive']);

const RED = new Set([0xd8362c, 0xa82620]), WHITE = 0xf4f2ec, SILVER = 0xc4ccd4, DARK = 0x2a2e38, YELLOW = 0xffd23a, TAIL_LAMP = 0xff6a5a, SEAT = 0x4a5060;
/** The truck's boxes have no names: the group they hang on, their color and their place say what they are. */
export function partOf(name, _color, mesh) {
  if (name === 'Headlight') return null; // small lamps keep their color
  if (name === 'Beacon') return 'beacons';
  const hex = mesh.material.color.getHex(), group = mesh.parent.name;
  switch (group) {
    case 'Wheel': return mesh.geometry.type === 'BoxGeometry' ? null : hex === DARK ? 'tires' : 'hubs';
    case 'Cab door': return RED.has(hex) ? 'cab' : hex === WHITE ? 'stripe' : 'shutters';
    case 'Ladder': return 'ladder';
    case 'Upper ladder': return 'ladder';
    case 'Rescue basket': return hex === DARK ? null : 'basket';
    case 'Ladder turntable': return 'ladder';
    case 'Beacon mirror': return 'beacons';
    case 'Fire truck':
      if (RED.has(hex)) return mesh.position.z > 0 ? 'cab' : 'body';
      if (hex === WHITE || hex === YELLOW) return 'stripe';
      if (hex === SILVER) return mesh.position.y < .9 ? 'bumper' : mesh.position.y > 1.6 ? 'ladder' : 'shutters';
      if (hex === TAIL_LAMP) return null;
      if (hex === DARK || hex === SEAT) return null;
  }
  throw new RangeError(`Unknown fire truck coloring mesh: ${name} (${group})`);
}

export function createFireTruckColoring({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(), figure = addGroup(THREE, object, 'Coloring fire truck figure');
  object.name = 'Coloring Fire Truck';
  const kit = createSceneKit(THREE, figure, { flatShading: true });
  const truck = createFireTruck(THREE, figure, kit);
  truck.hit.name = 'Fire truck coloring hit area';
  truck.object.rotation.y = COLORING_TURN;
  Object.assign(truck.ladder, COLORING_LADDER);
  truck.update(0);

  let step = 0, move = null, clock = 0, untilAction = COLORING_FIRST_ACTION, driven = 0;
  let shade = null, shadow = null, glows = [], targets = [], life = [];
  /** The next thing it does; a tap while it is busy is left alone. */
  function act() {
    if (move) return;
    move = ORDER[step++ % ORDER.length];
    if (move === 'drive' && reducedMotion()) move = 'siren';
    clock = 0;
    untilAction = COLORING_ACTION_EVERY;
    if (move === 'siren') truck.onTap();
  }
  function poseTruck(dt) {
    if (move) { clock += dt; if (clock >= MOVES[move]) move = null; }
    const calm = reducedMotion();
    // The ladder rests folded; its turn lifts it, swings it aside and brings it back.
    const up = move === 'ladder' ? hold(clock, [.2, MOVES.ladder - 1.2], 1.2) : 0;
    truck.ladder.pitch = COLORING_LADDER.pitch * up;
    truck.ladder.yaw = STOWED.yaw + (calm ? 0 : .7) * up * up;
    truck.ladder.length = STOWED.length + (COLORING_LADDER.length - STOWED.length) * up;
    const along = move === 'drive' ? DRIVE * hold(clock, [.2, 2.2], 1.4) : 0;
    truck.speed = dt > 0 ? (along - driven) / dt : 0;
    driven = along;
    truck.object.position.set(Math.sin(COLORING_TURN) * along, 0, Math.cos(COLORING_TURN) * along);
    truck.alarm = move === 'siren' ? 1 : 0;
    truck.door = move === 'siren' ? hold(clock, [.6, 2.4], .6) : 0;
    truck.update(dt);
    // Its own lamps are painted now, so a soft light flashes over each beacon.
    const lit = move === 'siren' ? hold(clock, [0, MOVES.siren - .6], .5) : 0;
    glows.forEach((glow, i) => { glow.visible = lit > .02; glow.material.opacity = lit * (calm ? .4 : .35 + .3 * Math.sin(clock * 6 + i * Math.PI)); });
    if (shade) shade.position.set(truck.object.position.x + COLORING_SPOT.x, 0, truck.object.position.z + COLORING_SPOT.z);
  }

  return {
    object, figure, parts: COLORING_PARTS, partOf,
    page: { height: 1400 },
    /** The street of scene 1: the fire station, the town, the firefighter, the children and their pets. */
    stage(scene) {
      const place = addGroup(THREE, scene, 'Coloring fire station street'), set = createSceneKit(THREE, place, { flatShading: true });
      setupSceneLighting(THREE, scene, { sky: 0xffd2a0, fog: [34, 95], fogColor: 0xffe6c8, hemisphere: [0xffeedd, 0x9a9078, 2.1], sun: { color: 0xffdca8, intensity: 2.3, position: [-7, 9, 9] } });
      const sky = addSky(THREE, place, { top: 0x3f9ae8, mid: 0xa8dcf8, horizon: 0xffe2bc, sun: { direction: [-.75, .28, -.6], color: 0xffeab0, size: 5 } });
      const town = createTown(THREE, place, set), street = createStreetLife(THREE, place, set, { tree: TOWN.tree, flowers: FLOWER_TUBS });
      const hero = createWorker(THREE, place, set, 'firefighter', { x: -3.4, z: 1.4, yaw: .6 });
      const children = [createChild(THREE, place, set, 'girl', { x: 4.4, z: .2, yaw: -.7, hat: 'fire', copies: 'salute' }),
        createChild(THREE, place, set, 'boy', { x: 5.2, z: 1.6, yaw: -.9, hat: 'fire', copies: 'cheer' })];
      const pets = [createPet(THREE, place, set, 'cat', { x: -3.6, z: 3.4, yaw: .7 }), createPet(THREE, place, set, 'dog', { x: 3.6, z: 3.2, yaw: -.6 })];
      mergeRigidParts(THREE, place);
      object.position.set(COLORING_SPOT.x, 0, COLORING_SPOT.z);
      glows = [-.6, .6].map(x => {
        const glow = new THREE.Mesh(new THREE.IcosahedronGeometry(.3, 1), new THREE.MeshBasicMaterial({ color: 0x6ab4ff, transparent: true, opacity: 0, depthWrite: false }));
        glow.name = 'Coloring beacon glow';
        glow.position.set(x, 2.84, 1.6);
        truck.object.add(glow);
        return glow;
      });
      shade = addGroup(THREE, scene, 'Coloring fire truck shade', COLORING_SPOT.x, 0, COLORING_SPOT.z, COLORING_TURN);
      shadow = createSoftShadow(THREE, shade, { radius: [1.7, 3.3], opacity: .65, y: .03, name: 'Coloring fire truck shadow' });
      // The shadow's group only turns the oval the same way as the truck.
      shade.rotation.y = COLORING_TURN;
      const things = Object.values(town);
      targets = [hero, ...children, ...pets, ...things].map(({ id, hit, onTap }) => ({ id, hitArea: hit, onTap }));
      life = [sky, ...things, street, hero, ...children, ...pets];
      poseTruck(0);
      return { target: [COLORING_SPOT.x, 1.7, COLORING_SPOT.z], rise: 1.3, fov: 42, width: 5.6, height: 4.8, turnLimit: .5 };
    },
    pick(raycaster) { return pickStageTap(raycaster, [{ id: 'fire-truck', hitArea: truck.hit, onTap: act }, ...targets], act); },
    tap(raycaster) { const picked = this.pick(raycaster); picked.react(); return picked.id; },
    update(dt) {
      untilAction -= dt;
      if (untilAction <= 0) act();
      poseTruck(dt);
      for (const one of life) one.update(dt);
      shadow.setHeight(0);
    },
  };
}
