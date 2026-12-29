// Scene 3's coloring page (user, 2026-12-27: "lanjut mobil polisi"): the police car, turned
// so that its side and front both show. The town's car is very simple and its wheels are one
// instanced mesh (which a drawing cannot show), so here it gets wheels of its own, mirrors,
// bumpers and a grille. In Play it stands on the south street of scene 3's crossroads; by
// itself or when tapped it sounds its siren, the officer stops the traffic and it drives a
// little way.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { hold } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createChild, createWorker } from './cast.js';
import { CROSSROADS, createCrossroads, createDucks, createTraffic } from './crossroads.js';
import { addSky } from './sky.js';
import { createVehicle } from './vehicles.js';

export const COLORING_PARTS = Object.freeze(['body', 'roof', 'hood', 'stripe', 'badge', 'windows', 'bumper', 'beacon', 'tires', 'hubs']); // at most ten
export const COLORING_FIRST_ACTION = 1.5, COLORING_ACTION_EVERY = 7; // seconds
export const COLORING_SPOT = Object.freeze({ x: 0, z: 6.6 }); // the south street, which has no traffic
export const COLORING_TURN = -.65;
const DRIVE = 1.1; // meters forward and back
const MOVES = Object.freeze({ siren: 3.4, signal: 5, drive: 4 });
const ORDER = Object.freeze(['siren', 'signal', 'drive']);

const PAINT = 0xf6f8fa, GLASS = 0xbfe4f4, BLUE = 0x2a5ab8, GOLD = 0xffd23a, DARK = 0x2a2e38, SILVER = 0xc4ccd4, LAMPS = new Set([0xfff2b8, 0xe8503c]);
/** Most of the car's boxes have no names: their color and place say what they are. */
export function partOf(name, _color, mesh) {
  if (name === 'Beacon') return 'beacon';
  if (name === 'Mirror') return 'body';
  if (name === 'Grille') return 'bumper';
  if (name === 'Tire') return 'tires';
  if (name === 'Hub') return 'hubs';
  const hex = mesh.material.color.getHex();
  if (hex === PAINT) return mesh.position.y > 1.2 ? 'roof' : 'body';
  if (hex === GLASS) return 'windows';
  if (hex === BLUE) return mesh.position.y > .8 ? 'hood' : 'stripe';
  if (hex === GOLD) return 'badge';
  if (hex === DARK || hex === SILVER) return 'bumper';
  if (LAMPS.has(hex)) return null; // small lamps keep their color
  throw new RangeError(`Unknown police car coloring mesh: ${name} ${hex.toString(16)}`);
}

export function createPoliceCarColoring({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(), figure = addGroup(THREE, object, 'Coloring police car figure');
  object.name = 'Coloring Police Car';
  const kit = createSceneKit(THREE, figure, { flatShading: true }), { mesh, box, matte } = kit;
  const car = createVehicle(THREE, figure, kit, 'police', { yaw: COLORING_TURN, cue: 'siren' });
  car.hit.name = 'Police car coloring hit area';
  car.object.getObjectByName('Wheels').visible = false;
  for (const s of [-1, 1]) {
    mesh(box, matte(PAINT), s * .74, .92, .62, .2, .14, .12, car.body).name = 'Mirror';
    mesh(box, matte(SILVER), 0, .4, s * 1.4, 1.34, .14, .1, car.body);
  }
  mesh(box, matte(SILVER), 0, .6, 1.36, .44, .18, .04, car.body).name = 'Grille';
  const tire = new THREE.CylinderGeometry(.31, .31, .26, 16).rotateZ(Math.PI / 2), hub = new THREE.CylinderGeometry(.15, .15, .05, 12).rotateZ(Math.PI / 2);
  const wheels = [-1, 1].flatMap(sx => [-1, 1].map(sz => {
    const wheel = addGroup(THREE, car.object, 'Police wheel', sx * .62, .31, sz * .85);
    mesh(tire, matte(0x33363f), 0, 0, 0, 1, 1, 1, wheel).name = 'Tire';
    mesh(hub, matte(SILVER), sx * .14, 0, 0, 1, 1, 1, wheel).name = 'Hub';
    mesh(box, matte(0x8a94a0), sx * .17, 0, 0, .012, .24, .05, wheel).name = 'Hub';
    return wheel;
  }));

  let step = 0, move = null, clock = 0, untilAction = COLORING_FIRST_ACTION, driven = 0, rolled = 0;
  let officer = null, children = [], traffic = null, town = null, shade = null, glow = null, targets = [], life = [];
  /** The next thing it does; a tap while it is busy is left alone. */
  function act() {
    if (move) return;
    move = ORDER[step++ % ORDER.length];
    if (move === 'drive' && reducedMotion()) move = 'siren';
    clock = 0;
    untilAction = COLORING_ACTION_EVERY;
    if (move === 'siren') car.onTap();
  }
  function poseCar(dt) {
    if (move) {
      clock += dt;
      if (clock >= MOVES[move]) { move = null; for (const one of [officer, ...children]) if (one) resetTravel(one.travel); }
    }
    const along = move === 'drive' ? DRIVE * hold(clock, [.2, 2.2], 1.4) : 0;
    rolled += along - driven;
    driven = along;
    car.object.position.set(Math.sin(COLORING_TURN) * along, 0, Math.cos(COLORING_TURN) * along);
    for (const wheel of wheels) wheel.rotation.x = rolled / .31;
    car.update(dt);
    const lit = move === 'siren' ? hold(clock, [0, MOVES.siren - .6], .5) : 0;
    if (glow) { glow.visible = lit > .02; glow.material.opacity = lit * (reducedMotion() ? .4 : .35 + .3 * Math.sin(clock * 6)); }
    shade?.position.set(COLORING_SPOT.x + car.object.position.x, 0, COLORING_SPOT.z + car.object.position.z);
    // The officer's turn: the whistle, both arms out, and the traffic waits.
    const signalling = move === 'signal';
    if (traffic) { traffic.hold = signalling && clock > .6 && clock < MOVES.signal - .6; town.stop = traffic.hold ? 1 : 0; }
    if (move && officer) {
      Object.assign(officer.travel, { weight: 1, x: 0, z: 0, yaw: officer.home.yaw, whistle: signalling ? hold(clock, [.1, 1.2], .4) : 0, stop: signalling ? hold(clock, [.9, MOVES.signal - .8], .6) : 0 });
      for (const child of children) Object.assign(child.travel, { weight: 1, x: child.home.x, z: child.home.z, yaw: child.home.yaw, salute: move === 'drive' ? 0 : hold(clock, [.3, 2.8], .6), wave: move === 'drive' ? hold(clock, [.3, 3.4], .6) : 0 });
    }
  }

  return {
    object, figure, parts: COLORING_PARTS, partOf,
    page: { height: 1100 },
    /** The crossroads of scene 3: the officer on his stand, the traffic, the ducks and the children. */
    stage(scene) {
      const place = addGroup(THREE, scene, 'Coloring crossroads'), set = createSceneKit(THREE, place, { flatShading: true });
      setupSceneLighting(THREE, scene, { sky: 0xbfe6fa, fog: [36, 98], fogColor: 0xdcf0f6, hemisphere: [0xffffff, 0x9aa890, 2.2], sun: { color: 0xfff6e0, intensity: 2.3, position: [5, 11, 8] } });
      const sky = addSky(THREE, place, { top: 0x2f8ae6, mid: 0x86ccf6, horizon: 0xe2f5fb, sun: { direction: [.6, .75, -.6], color: 0xfff6c0, size: 4 } });
      town = createCrossroads(THREE, place, set);
      const ducks = createDucks(THREE, place, set);
      const [taxi, van] = ['taxi', 'van'].map(kind => createVehicle(THREE, place, set, kind));
      traffic = createTraffic([{ vehicle: taxi, lane: 1, start: -9 }, { vehicle: van, lane: -1, start: -14 }]);
      const stand = (maker, id, home, options = {}) => Object.assign(maker(THREE, place, set, id, { ...home, ...options }), { home });
      officer = stand(createWorker, 'police', { x: 0, z: 0, yaw: .12 });
      officer.object.position.y = CROSSROADS.stand;
      children = [stand(createChild, 'girl', { x: -2.6, z: 5.6, yaw: .6 }, { hat: 'police', copies: 'stop' }),
        stand(createChild, 'boy', { x: 2.7, z: 5.9, yaw: -.6 }, { hat: 'police', copies: 'salute' })];
      mergeRigidParts(THREE, place);
      object.position.set(COLORING_SPOT.x, 0, COLORING_SPOT.z);
      glow = new THREE.Mesh(new THREE.IcosahedronGeometry(.34, 1), new THREE.MeshBasicMaterial({ color: 0x6ab4ff, transparent: true, opacity: 0, depthWrite: false }));
      glow.name = 'Coloring beacon glow';
      glow.position.set(0, 1.45, -.15);
      car.object.add(glow);
      shade = addGroup(THREE, scene, 'Coloring police car shade', COLORING_SPOT.x, 0, COLORING_SPOT.z, COLORING_TURN);
      createSoftShadow(THREE, shade, { radius: [1.15, 1.9], opacity: .65, y: .03, name: 'Coloring police car shadow' });
      const people = [officer, ...children];
      targets = [...people, taxi, van, ...town.targets].map(({ id, hit, onTap }) => ({ id, hitArea: hit, onTap }));
      targets.push({ id: ducks.id, hitArea: ducks.hit, onTap: ducks.onTap });
      // (the traffic updates its own cars)
      life = [sky, town, ducks, traffic, ...people];
      poseCar(0);
      return { target: [COLORING_SPOT.x, 1.1, COLORING_SPOT.z], rise: 1.3, fov: 42, width: 3.6, height: 3, turnLimit: .5 };
    },
    pick(raycaster) { return pickStageTap(raycaster, [{ id: 'police-car', hitArea: car.hit, onTap: act }, ...targets], act); },
    tap(raycaster) { const picked = this.pick(raycaster); picked.react(); return picked.id; },
    update(dt) {
      untilAction -= dt;
      if (untilAction <= 0) act();
      poseCar(dt);
      for (const one of life) one.update(dt);
    },
  };
}
