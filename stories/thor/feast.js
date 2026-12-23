import { addGroup } from '../../core/geometry.js';
import { TAU, arc, createInstances, ease, lambert } from './props.js';

// The long table in front of Thor. Food flies from the table to his mouth, plates pile up
// into a tower, and one barrel of berry juice goes to his hands and back.
export const TABLE = Object.freeze({ x: 0, z: 2.08, half: 2.15, depth: .56, top: .8, barrel: Object.freeze([-1.78, 1.98]), tower: Object.freeze([1.78, 2.02]) });
const T = TABLE, COLUMNS = 5;
export const FOOD = Object.freeze(Array.from({ length: COLUMNS * 2 }, (_, i) => Object.freeze({ kind: ['fish', 'bread', 'cake', 'cheese', 'fish', 'cake', 'fish', 'bread', 'pie', 'bread'][i], x: -1.16 + (i % COLUMNS) * .58, z: i < COLUMNS ? T.z - .24 : T.z + .26 })));

export function createFeast(THREE, scene, kit) {
  const { mesh, round, box, matte } = kit, object = addGroup(THREE, scene, 'Feast table'), drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);
  const wood = matte(0x8a5a3c), dark = matte(0x5e3c2c), cloth = matte(0xf6f0fa), red = matte(0xc0506a), gold = lambert(THREE, 0xe8b23c, { emissive: 0x2a1a00 }), china = matte(0xffffff), rim = matte(0x7ab0dc);
  for (let i = 0; i < 4; i++) mesh(box, i % 2 ? wood : dark, 0, T.top - .06, T.z - T.depth + (i + .5) * T.depth / 2, T.half * 2, .11, T.depth / 2 - .01, object);
  mesh(box, cloth, 0, T.top + .005, T.z, T.half * 2 - .5, .02, T.depth * 2 + .03, object); mesh(box, cloth, 0, T.top - .13, T.z + T.depth + .02, T.half * 2 - .5, .27, .02, object); mesh(box, red, 0, T.top - .25, T.z + T.depth + .028, T.half * 2 - .5, .05, .02, object);
  for (let i = 0; i < 9; i++) mesh(round, i % 2 ? red : gold, -1.6 + i * .4, T.top - .13, T.z + T.depth + .035, .05, .05, .02, object);
  for (const s of [-1, 1]) for (const f of [-1, 1]) mesh(box, dark, s * (T.half - .2), T.top / 2 - .06, T.z + f * (T.depth - .12), .17, T.top - .1, .17, object);

  const orange = matte(0xf28a5a), pale = matte(0xffd0b0), crust = matte(0xd89a50), light = matte(0xf0c480), pink = matte(0xf6a0bc), cream = matte(0xfff4e4), berry = matte(0xc03a5a), yellow = matte(0xf8d04c), black = matte(0x2a2024);
  const MODELS = {
    fish(g) { mesh(round, orange, 0, .07, 0, .23, .075, .1, g); mesh(round, pale, 0, .05, .02, .19, .05, .095, g); mesh(new THREE.ConeGeometry(.1, .15, 4), orange, -.26, .08, 0, 1, 1, .4, g).rotation.z = -Math.PI / 2; mesh(new THREE.ConeGeometry(.05, .1, 4), orange, 0, .16, 0, 1, 1, .4, g); mesh(round, black, .15, .1, .07, .015, .015, .015, g); },
    bread(g) { mesh(round, crust, 0, .09, 0, .21, .11, .13, g); for (const x of [-.1, 0, .1]) mesh(box, light, x, .185, 0, .03, .02, .13, g).rotation.y = .5; },
    cake(g) { mesh(drum(.17, .18, .13), light, 0, .065, 0, 1, 1, 1, g); mesh(drum(.18, .18, .05), pink, 0, .15, 0, 1, 1, 1, g); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mesh(round, cream, Math.sin(a) * .13, .19, Math.cos(a) * .13, .035, .035, .035, g); } mesh(round, berry, 0, .21, 0, .05, .05, .05, g); },
    cheese(g) { mesh(drum(.19, .19, .15, 14), yellow, 0, .075, 0, 1, 1, 1, g); for (const [x, z] of [[.1, .15], [-.08, .165], [.02, .18]]) mesh(round, crust, x, .08, z, .03, .03, .02, g); },
    pie(g) { mesh(drum(.2, .16, .09), crust, 0, .045, 0, 1, 1, 1, g); mesh(drum(.18, .18, .02), berry, 0, .095, 0, 1, 1, 1, g); for (const r of [0, 1]) for (const x of [-.09, 0, .09]) mesh(box, light, r ? 0 : x, .11, r ? x : 0, r ? .34 : .035, .02, r ? .035 : .34, g); },
  };
  const foods = FOOD.map(({ kind, x, z }, i) => { mesh(drum(.24, .17, .03), china, x, T.top + .03, z, 1, 1, 1, object); mesh(drum(.25, .25, .012), rim, x, T.top + .04, z, 1, 1, 1, object); const group = addGroup(THREE, scene, 'Feast food', x, T.top + .05, z, i * .7 % 1.2 - .5); MODELS[kind](group); return { group, x, z, turn: group.rotation.y, size: 1 }; });
  const PLATES = 22, plates = createInstances(THREE, scene, 'Tower of plates', drum(.24, .15, .04), china, PLATES), rims = createInstances(THREE, scene, 'Plate rims', drum(.248, .248, .014), rim, PLATES);
  const barrel = addGroup(THREE, scene, 'Juice barrel'); for (const [y, r] of [[-.17, .22], [0, .26], [.17, .22]]) mesh(drum(y > 0 ? .19 : .25, y < 0 ? .19 : .25, .2, 12), wood, 0, y, 0, r / .25, 1, r / .25, barrel); for (const y of [-.2, -.07, .07, .2]) mesh(drum(.262, .262, .03, 12), gold, 0, y, 0, Math.abs(y) > .1 ? .93 : 1.06, 1, Math.abs(y) > .1 ? .93 : 1.06, barrel); mesh(drum(.17, .17, .02, 12), berry, 0, .27, 0, 1, 1, 1, barrel);
  const rest = new THREE.Vector3(T.barrel[0], T.top + .28, T.barrel[1]);
  let time = 0, tower = 0;
  const feast = {
    /** Each food's way to his mouth: below 0 on its plate, 0..1 in the air, from 1 eaten. */
    progress: FOOD.map(() => -1),
    /** Where the food goes, and where his hands hold the barrel (`held` 0..1, `tip` 0..1). */
    mouth: new THREE.Vector3(), grip: new THREE.Vector3(), held: 0, tip: 0,
    /** Plates in the tower, and how much it totters (0..1). */
    plates: 0, totter: 0,
    get left() { return foods.filter(({ group }) => group.visible).length; },
    update(dt) {
      const step = dt > 0 ? dt : 0; time += step;
      foods.forEach((food, i) => {
        const p = feast.progress[i], k = Math.max(0, Math.min(1, p)), { group } = food;
        if (p >= 1) food.size = 0; else if (p < 0) food.size = Math.min(1, food.size + step * 1.4);
        group.visible = food.size > .02; group.scale.setScalar(Math.max(.02, ease(food.size) * (1 - .55 * k ** 3)));
        const u = ease(k); group.position.set(food.x + (feast.mouth.x - food.x) * u, T.top + .05 + (feast.mouth.y - .08 - T.top - .05) * u + arc(k, .3), food.z + (feast.mouth.z - food.z) * u); group.rotation.set(0, food.turn + 1.6 * u, .5 * Math.sin(Math.PI * k));
      });
      tower += Math.max(-7 * step, Math.min(9 * step, feast.plates - tower));
      for (let i = 0; i < PLATES; i++) { const s = Math.max(.0001, ease(tower - i)), lean = (.004 + .016 * feast.totter) * i * Math.sin(time * 3.1), at = [T.tower[0] + lean + .012 * Math.sin(i * 2.3), T.top + .025 + i * .043, T.tower[1] + .4 * lean + .012 * Math.cos(i * 3.1)]; plates.put(i, at, s); rims.put(i, [at[0], at[1] + .017, at[2]], s); }
      const h = ease(feast.held); barrel.position.copy(rest).lerp(feast.grip, h); barrel.position.y += arc(h, .3); barrel.rotation.x = -1.75 * ease(feast.tip);
    },
    reset() { time = tower = 0; feast.progress.fill(-1); feast.held = feast.tip = feast.plates = feast.totter = 0; for (const food of foods) food.size = 1; feast.update(0); },
  };
  feast.update(0);
  return feast;
}
