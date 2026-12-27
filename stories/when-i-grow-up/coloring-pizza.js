// Scene 7's coloring page (user, 2026-12-27: "lanjut ... pizza"): the chef's pizza on its
// wooden board, seen from above. The scene's toppings are one instanced mesh (which a drawing
// cannot show), so here they are laid out as pieces of their own. In Play it leans on the
// chef's table of scene 7; by itself or when tapped it spins, is tossed into the air and is
// cheered.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { hold, smooth } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createChild, createWorker } from './cast.js';
import { KITCHEN, createKitchen } from './kitchen.js';
import { createPizza } from './pizza.js';
import { addSky } from './sky.js';
import { heartGeometry } from './teddy.js';

export const COLORING_PARTS = Object.freeze(['board', 'crust', 'sauce', 'cheese', 'tomato', 'mushroom', 'paprika', 'olives', 'corn']);
export const COLORING_FIRST_ACTION = 1.5, COLORING_ACTION_EVERY = 7; // seconds
const [TABLE_X, TABLE_Z, , , TABLE_TOP] = KITCHEN.table;
export const COLORING_SPOT = Object.freeze({ x: TABLE_X, y: TABLE_TOP, z: TABLE_Z + .1 });
export const COLORING_LEAN = .95; // how far it leans up toward the viewer in Play (the drawing looks straight down on it)
const BOARD = .76; // meters, the board's radius
const MOVES = Object.freeze({ spin: 3.4, toss: 3, cheer: 3.6 });
const ORDER = Object.freeze(['spin', 'toss', 'cheer']);

export function partOf(name, _color, mesh) {
  if (name === 'Pizza base' || name === 'Pizza rim') return 'crust';
  if (name === 'Sauce') return 'sauce';
  if (name === 'Cheese') return 'cheese';
  if (COLORING_PARTS.includes(mesh.userData.part)) return mesh.userData.part;
  throw new RangeError(`Unknown pizza coloring mesh: ${name}`);
}

const around = (count, radius, turn) => Array.from({ length: count }, (_, i) => { const a = i / count * Math.PI * 2 + turn; return [Math.sin(a) * radius, Math.cos(a) * radius, a]; });

export function createPizzaColoring({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(), figure = addGroup(THREE, object, 'Coloring pizza figure');
  object.name = 'Coloring Pizza';
  const lean = addGroup(THREE, figure, 'Coloring pizza lean'), disc = addGroup(THREE, lean, 'Coloring pizza disc');
  lean.rotation.x = Math.PI / 2; // its top toward the viewer
  const kit = createSceneKit(THREE, disc, { flatShading: true }), { mesh, box, matte } = kit;
  const piece = (part, geometry, color, x, y, z, parent = disc) => {
    const one = mesh(geometry, matte(color), x, y, z, 1, 1, 1, parent);
    one.userData.part = part;
    return one;
  };
  const pizza = createPizza(THREE, disc, kit, { x: 0, y: 0, z: 0 });
  pizza.object.getObjectByName('Toppings').visible = false;
  pizza.object.getObjectByName('Cheese').scale.set(.92, 1, .92); // a ring of sauce shows round it
  piece('board', new THREE.CylinderGeometry(BOARD, BOARD, .06, 36), 0xc8935a, 0, -.035, 0);
  piece('board', box, 0xc8935a, 0, -.035, BOARD + .16).scale.set(.2, .06, .4);
  const top = .095;
  for (const [x, z] of around(6, .27, 0)) {
    piece('tomato', new THREE.CylinderGeometry(.1, .1, .025, 16), 0xf0483a, x, top, z);
    piece('tomato', new THREE.TorusGeometry(.045, .012, 5, 12).rotateX(Math.PI / 2), 0xffb0a0, x, top + .016, z);
  }
  for (const [x, z, a] of around(5, .43, .2)) {
    const cap = piece('mushroom', new THREE.CylinderGeometry(.085, .085, .025, 14, 1, false, -Math.PI / 2, Math.PI), 0xf2e2c4, x, top, z);
    cap.rotation.y = a;
    const stem = piece('mushroom', box, 0xf2e2c4, x - Math.sin(a) * .035, top, z - Math.cos(a) * .035);
    stem.scale.set(.06, .025, .08);
    stem.rotation.y = a;
  }
  for (const [x, z, a] of around(5, .43, .2 + Math.PI / 5)) piece('paprika', new THREE.TorusGeometry(.065, .022, 6, 14, Math.PI * 1.5).rotateX(Math.PI / 2), 0x4aa84a, x, top, z).rotation.y = a;
  for (const [x, z] of [...around(3, .1, .3), ...around(5, .46, .2 + Math.PI / 10).filter((_, i) => i % 2 === 0)]) piece('olives', new THREE.TorusGeometry(.04, .022, 6, 12).rotateX(Math.PI / 2), 0x4a3a58, x, top, z);
  for (const [x, z] of [...around(3, .13, .3 + Math.PI / 3), ...around(6, .34, Math.PI / 6)]) for (const [dx, dz] of [[-.032, -.012], [.032, -.012], [0, .038]]) piece('corn', new THREE.IcosahedronGeometry(.03, 1), 0xffd84a, x + dx, top, z + dz);
  // Stands on its board's lowest point, so that it turns and leans about its middle.
  lean.position.y = BOARD;

  let step = 0, move = null, clock = 0, pulse = 0, untilAction = COLORING_FIRST_ACTION;
  let chef = null, children = [], heart = null, shadow = null, hit = null, targets = [], life = [];
  /** The next thing it does; a tap while it is busy is left alone. */
  function act() {
    if (move) return;
    move = ORDER[step++ % ORDER.length];
    if (move === 'toss' && reducedMotion()) move = 'cheer';
    clock = 0;
    untilAction = COLORING_ACTION_EVERY;
  }
  function posePizza(dt) {
    const people = [chef, ...children].filter(Boolean);
    if (move) { clock += dt; if (clock >= MOVES[move]) { move = null; for (const one of people) resetTravel(one.travel); } }
    const up = move === 'toss' ? Math.sin(Math.PI * Math.max(0, Math.min(1, (clock - .4) / 1.8))) : 0;
    disc.position.y = .9 * up;
    disc.rotation.y = move === 'spin' && !reducedMotion() ? Math.PI * 2 * smooth(clock / (MOVES.spin - .4)) : move === 'toss' ? Math.PI * 4 * smooth((clock - .4) / 1.8) : 0;
    const loved = move === 'cheer' ? hold(clock, [.2, MOVES.cheer - .8], .6) : 0;
    pulse += dt;
    if (heart) { heart.visible = loved > .02; heart.scale.setScalar(Math.max(.01, loved * (reducedMotion() ? 1 : 1 + .14 * Math.sin(pulse * 8)))); }
    if (move && chef) {
      const glad = hold(clock, [.3, MOVES[move] - 1], .6);
      for (const one of people) Object.assign(one.travel, { weight: 1, x: one.home.x, z: one.home.z, yaw: one.home.yaw, wave: one === chef ? glad : 0, cheer: one === chef ? 0 : glad });
    }
    shadow?.setHeight(.9 * up);
  }

  return {
    object, figure, parts: COLORING_PARTS, partOf,
    page: { height: 1400 },
    /** The kitchen of scene 7: the chef behind the table and the children beside it. */
    stage(scene) {
      const place = addGroup(THREE, scene, 'Coloring kitchen'), set = createSceneKit(THREE, place, { flatShading: true });
      setupSceneLighting(THREE, scene, { sky: 0xf4e4cc, fog: [36, 98], fogColor: 0xf6e8d0, hemisphere: [0xfffaf0, 0xc0a488, 2.2], sun: { color: 0xffe6b8, intensity: 2, position: [-5, 9, 9] } });
      const sky = addSky(THREE, place, { top: 0x4a9ee8, mid: 0xa8d8f4, horizon: 0xffe6c0, sun: { direction: [-.6, .4, -.7], color: 0xfff0b0, size: 5 } });
      const kitchen = createKitchen(THREE, place, set);
      const stand = (maker, id, home, options = {}) => Object.assign(maker(THREE, place, set, id, { ...home, ...options }), { home });
      chef = stand(createWorker, 'chef', { x: TABLE_X - .9, z: -.6, yaw: .4 });
      children = [stand(createChild, 'girl', { x: -1.7, z: .9, yaw: .9 }, { hat: 'chef', copies: 'cheer' }),
        stand(createChild, 'boy', { x: 2.3, z: .9, yaw: -.9 }, { hat: 'chef', copies: 'clap' })];
      mergeRigidParts(THREE, place);
      lean.rotation.x = COLORING_LEAN;
      lean.position.y = BOARD * Math.sin(COLORING_LEAN);
      object.position.set(COLORING_SPOT.x, COLORING_SPOT.y, COLORING_SPOT.z);
      hit = new THREE.Mesh(new THREE.SphereGeometry(BOARD, 10, 8), new THREE.MeshBasicMaterial({ visible: false }));
      hit.name = 'Pizza coloring hit area';
      disc.add(hit);
      heart = new THREE.Mesh(heartGeometry(THREE, .46), new THREE.MeshLambertMaterial({ color: 0xf0506a, emissive: 0x801a30, flatShading: true }));
      heart.name = 'Coloring heart';
      heart.position.set(COLORING_SPOT.x, COLORING_SPOT.y + 1.55, COLORING_SPOT.z);
      heart.visible = false;
      scene.add(heart);
      const shade = addGroup(THREE, scene, 'Coloring pizza shade', COLORING_SPOT.x, COLORING_SPOT.y, COLORING_SPOT.z);
      shadow = createSoftShadow(THREE, shade, { radius: [.8, .5], opacity: .55, y: .012, name: 'Coloring pizza shadow' });
      const people = [chef, ...children];
      targets = [...people, ...kitchen.targets].map(({ id, hit: area, onTap }) => ({ id, hitArea: area, onTap }));
      life = [sky, kitchen, ...people];
      posePizza(0);
      return { target: [COLORING_SPOT.x, 1.7, COLORING_SPOT.z], rise: 1.3, fov: 42, width: 2.6, height: 2.6, turnLimit: .5 };
    },
    pick(raycaster) { return pickStageTap(raycaster, [{ id: 'pizza', hitArea: hit, onTap: act }, ...targets], act); },
    tap(raycaster) { const picked = this.pick(raycaster); picked.react(); return picked.id; },
    update(dt) {
      untilAction -= dt;
      if (untilAction <= 0) act();
      posePizza(dt);
      for (const one of life) one.update(dt);
    },
  };
}
