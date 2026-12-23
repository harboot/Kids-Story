import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { createHall } from './asgard.js';
import { TAU, arc, createInstances, createReaction, ease, lambert } from './props.js';

// The farmyard of Asgard, behind Thor's hall: a big stable, a well, a washing line with Thor's
// clothes, and everything a hammer could hide in or under: a barrel, hay, shields and a boat.
export const YARD = Object.freeze({
  edge: 23, barrel: Object.freeze([1.95, -1.3]), hay: Object.freeze([-2.2, 1.75]), shields: Object.freeze([4.2, -2.3]),
  boat: Object.freeze({ x: -3.05, z: -1.1, length: 2.8 }), stable: Object.freeze([-.6, -11.2]), well: Object.freeze([5.6, -6.2]), line: Object.freeze([-6.6, -5.2]),
  scarecrow: Object.freeze([-8.2, 3.6]), hive: Object.freeze([8.2, 1.6]),
  halls: Object.freeze([[-15, -11, .8, .5], [15, -10, -.8, .52], [18, 5, -1.8, .4], [-17.5, 6, 1.8, .42], [-7, 18, 2.8, .4], [9, 17, -2.7, .42]].map(Object.freeze)),
});
const GOLD = 0xe8b23c, Y = YARD;

/** What the camera must clear at (x, z). */
export function yardGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (Math.abs(x - Y.stable[0]) < 6 && z < -7.2 && z > -15) return 8;
  if (near(Y.well, 1.7)) return 3; if (near(Y.line, 2.4)) return 2.6; if (near(Y.scarecrow, 1.2)) return 2.6; if (near(Y.hive, 1.1)) return 1.6;
  if (Y.halls.some(([hx, hz]) => near([hx, hz], 5))) return 6;
  if (near(Y.barrel, .8)) return 1.1; if (near(Y.hay, 1.1)) return 1; if (near(Y.shields, 1.4)) return 1.3;
  if (Math.abs(x - Y.boat.x) < 1.6 && Math.abs(z - Y.boat.z) < .9) return .95;
  return 0;
}
const trodden = (x, z) => Math.hypot(x * .8, z + 1) - 5.4 - .8 * waves(x * .9, z * .9);
function groundTint(x, z, h) {
  const r = Math.hypot(x, z);
  if (r > Y.edge - .4) return pickTone([0x9a9088, 0x8a8280, 0xa89c90], h);
  const d = trodden(x, z);
  if (d < 0) return h > .93 ? 0xe8cf7a : pickTone([0xcbb083, 0xd6bd90, 0xc0a478, 0xdfc99e], waves(x * 1.4 + 3, z * 1.4) * .6 + h * .4);
  if (d < .7) return h < .5 ? 0xb4b272 : 0x9fae66;
  if (h < .05) return 0xc4dc84;
  return pickTone([0x679f50, 0x76ae58, 0x84ba5f, 0x95c56b], waves(x * 1.5, z * 1.5) + (h - .5) * .4);
}

/** A round white hen (or a yellow chick) with wings that flap: `flap` 0..1, `peck` 0..1. */
function createHen(THREE, parent, kit, { scale = 1, chick = false, color = 0xfaf2e4 } = {}) {
  const { mesh, round, matte } = kit, hen = addGroup(THREE, parent, chick ? 'Chick' : 'Hen'); hen.scale.setScalar(scale);
  const coat = matte(chick ? 0xffd95a : color), shade = matte(chick ? 0xf2bf3e : 0xe4d3b8), orange = matte(0xf09a3a), red = matte(0xd8483a), black = matte(0x2a2024);
  const legs = [-1, 1].map(s => { const leg = addGroup(THREE, hen, 'Hen leg', s * .07, .16, 0); mesh(new THREE.CylinderGeometry(.016, .016, .16, 5), orange, 0, -.08, 0, 1, 1, 1, leg); mesh(round, orange, 0, -.15, .03, .04, .014, .06, leg); return leg; });
  const body = addGroup(THREE, hen, 'Hen body', 0, .3, 0);
  mesh(round, coat, 0, 0, 0, .17, .16, .22, body); if (!chick) for (const s of [-1, 0, 1]) mesh(new THREE.ConeGeometry(.06, .24, 4), s ? shade : coat, s * .06, .12, -.2, 1, 1, .5, body).rotation.set(-.6, 0, -s * .3);
  const head = addGroup(THREE, body, 'Hen head', 0, .17, .15); mesh(round, coat, 0, .05, 0, .1, .11, .1, head); mesh(new THREE.ConeGeometry(.035, .09, 4).rotateX(Math.PI / 2), orange, 0, .04, .12, 1, 1, 1, head);
  for (const s of [-1, 1]) mesh(round, black, s * .07, .075, .065, .016, .02, .016, head);
  if (!chick) { for (let i = 0; i < 3; i++) mesh(round, red, 0, .165 - Math.abs(i - 1) * .012, .05 - i * .045, .02, .04, .03, head); mesh(round, red, 0, -.035, .09, .022, .04, .02, head); }
  const wings = [-1, 1].map(s => { const wing = addGroup(THREE, body, 'Hen wing', s * .15, .05, 0); mesh(round, shade, s * .02, -.05, -.02, .035, .1, .15, wing); return { wing, s }; });
  return { hen, pose(phase, { walk = 0, flap = 0, peck = 0 } = {}) {
    legs.forEach((leg, i) => { leg.rotation.x = (i ? 1 : -1) * .5 * walk * Math.sin(phase); });
    body.rotation.x = .5 * peck; head.rotation.x = .5 * peck + .1 * walk * Math.sin(phase * 2);
    for (const { wing, s } of wings) wing.rotation.z = s * flap * (1.1 + .6 * Math.sin(phase * 1.1));
  } };
}

export function createYard(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, gold = lambert(THREE, GOLD, { emissive: 0x2a1a00 });
  const wood = matte(0x9a6438), dark = matte(0x6f4426), light = matte(0xb98250), cream = matte(0xf3e4c4), teal = matte(0x2b7d88), red = matte(0xb8485a), stone = matte(0xb4aca2), iron = matte(0x6c7078);
  const drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), disc = (r, h, n = 18) => drum(r, r, h, n).rotateX(Math.PI / 2), ring = (r, tube, n = 20) => new THREE.TorusGeometry(r, tube, 6, n);
  scene.add(createPatternGround(THREE, { size: 62, segments: 140, tint: groundTint, jitter: .22, name: 'Yard ground', smooth: (x, z) => trodden(x, z) < 0,
    height: (x, z) => { const r = Math.hypot(x, z); return r < Y.edge ? 0 : -1.5 * (r - Y.edge) - .8 * hash2(Math.round(x), Math.round(z)); } }));
  for (const [x, z, yaw, scale] of Y.halls) createHall(THREE, scene, { x, z, yaw, scale, detail: false });

  const targets = [], moving = [];
  const prop = (id, name, x, z, yaw, { y, radius }, cue, animate, options) => {
    const object = addGroup(THREE, scene, name, x, 0, z, yaw), react = createReaction(v => sound(cue, v), options), draw = animate(object);
    const entry = { id, object, hit: createHitBox(THREE, object, { y, radius, name: `${name} hit area` }), onTap: react.onTap };
    let time = 0, phase = 0;
    moving.push({ update(dt) { const amount = react.step(dt); time += dt; phase += dt * 6; draw(amount, time, phase, dt); }, reset() { react.reset(); time = phase = 0; draw(0, 0, 0, 0); } });
    targets.push(entry);
    return entry;
  };

  // The stable: log walls, a roof of golden shields, open boxes with hay, dragon gables.
  const stable = addGroup(THREE, scene, 'Stable', Y.stable[0], 0, Y.stable[1]), W = 10, D = 6, H = 2.9, rise = 2.5, half = W / 2 + .5, slope = Math.atan2(rise, half);
  mesh(box, dark, 0, H / 2, -.6, W, H, D - 1.4, stable); mesh(box, stone, 0, .1, 0, W + .5, .2, D + .5, stable);
  for (let i = 0; i < 5; i++) { const x = -W / 2 + i * W / 4; mesh(drum(.2, .24, H, 9), light, x, H / 2, D / 2 - .3, 1, 1, 1, stable); for (const h of [.4, 2.5]) mesh(drum(.26, .26, .13, 9), gold, x, h, D / 2 - .3, 1, 1, 1, stable); }
  for (let i = 0; i < 4; i++) { const x = -W / 2 + (i + .5) * W / 4; mesh(box, matte(0x3e2a20), x, 1.35, 1.72, 2, 2.3, .06, stable); mesh(round, matte(i % 2 ? 0xe2c264 : 0xeed07a), x, .4, 2.05, .85, .5, .35, stable); if (i !== 1) for (const h of [.55, 1.05]) mesh(box, wood, x, h, D / 2 - .3, 2.3, .16, .1, stable); mesh(ring(.27, .05), gold, x, 2.72, D / 2 - .08, 1, 1, 1, stable); }
  const gable = new THREE.Shape([new THREE.Vector2(-half, 0), new THREE.Vector2(half, 0), new THREE.Vector2(0, rise)]);
  mesh(new THREE.ExtrudeGeometry(gable, { depth: D, bevelEnabled: false }).translate(0, 0, -D / 2), wood, 0, H, 0, 1, 1, 1, stable);
  const length = Math.hypot(half, rise), roof = createInstances(THREE, stable, 'Stable roof', drum(.62, .66, .12, 9), lambert(THREE, 0xffffff, { emissive: 0x2a1c04 }), 6 * 8 * 2);
  let n = 0;
  for (const s of [-1, 1]) {
    mesh(box, matte(0xb8842c), s * half / 2, H + rise / 2 + .05, 0, length + .3, .14, D + .8, stable).rotation.z = -s * slope;
    for (let row = 0; row < 6; row++) for (let col = 0; col < 8; col++) { const k = (row + .55) / 6; roof.put(n, [s * half * (1 - k) + s * Math.sin(slope) * .15, H + rise * k + .05 + Math.cos(slope) * .15, (col + .5 + (row % 2 ? .25 : -.25)) / 8 * (D + .5) - (D + .5) / 2], [1, 1, .76], [0, 0, -s * (slope - .1)]); roof.color(n++, pickTone([0xf0c24a, 0xe2ac3a, 0xf6d06a, 0xd39a30], hash2(row + s * 7, col))); }
    mesh(box, dark, s * half / 2, H + rise / 2 + .1, D / 2 + .45, length + .4, .3, .18, stable).rotation.z = -s * slope;
    const head = addGroup(THREE, stable, 'Stable dragon', s * .5, H + rise + .55, D / 2 + .45); head.rotation.z = -s * .6; mesh(box, dark, 0, 0, 0, .26, 1.1, .2, head); mesh(round, gold, s * .16, .62, 0, .36, .22, .18, head);
  }
  mesh(disc(.6, .14), red, 0, H + 1.05, D / 2 + .1, 1, 1, 1, stable); mesh(ring(.6, .07), gold, 0, H + 1.05, D / 2 + .16, 1, 1, 1, stable); mesh(box, gold, 0, H + 1.18, D / 2 + .2, .5, .2, .06, stable); mesh(box, gold, 0, H + .9, D / 2 + .2, .1, .42, .06, stable);

  // The barrel. A hen lives in it: she pops out when someone looks in.
  const barrel = { pop: 0 };
  prop('barrel', 'Big barrel', ...Y.barrel, 0, { y: .7, radius: .9 }, 'hen', object => {
    mesh(drum(.52, .46, 1), wood, 0, .5, 0, 1, 1, 1, object); for (const h of [.18, .8]) mesh(drum(.55, .54, .09), iron, 0, h, 0, 1, 1, 1, object); mesh(ring(.49, .045), light, 0, 1, 0, 1, 1, 1, object).rotation.x = Math.PI / 2; mesh(drum(.46, .46, .02), matte(0x3e2a20), 0, .98, 0, 1, 1, 1, object);
    const bird = createHen(THREE, object, kit, { scale: 1.15 });
    return (amount, time, phase) => { const up = Math.max(amount, barrel.pop); bird.hen.position.set(0, .62 + .16 * Math.sin(time * .5) ** 2 + .85 * up + .06 * up * Math.sin(phase), 0); bird.hen.rotation.y = .5 * Math.sin(time * .6); bird.pose(phase * 1.5, { flap: up }); };
  });

  // The hay: loose tufts fly up when he digs in it.
  const hay = { dig: 0 };
  prop('hay', 'Hay pile', ...Y.hay, 0, { y: .45, radius: 1 }, 'rustle', object => {
    const pile = addGroup(THREE, object, 'Hay heap'), tones = [0xe2c264, 0xeed07a, 0xd6b354].map(matte);
    [[0, .22, 0, .78], [.42, .16, .3, .5], [-.46, .18, .22, .52], [.1, .18, -.4, .55], [-.05, .5, .05, .48]].forEach(([px, py, pz, s], i) => mesh(round, tones[i % 3], px, py, pz, s, s * .6, s, pile));
    const straw = createInstances(THREE, object, 'Straw', new THREE.BoxGeometry(.03, .34, .03), lambert(THREE, 0xffffff), 60);
    for (let i = 0; i < 60; i++) straw.color(i, pickTone([0xf4dc8c, 0xe2c264, 0xcfa94a], hash2(i, 4)));
    let fly = 0;
    return (amount, time, phase, dt) => {
      const dig = Math.max(amount, hay.dig); fly = dt ? fly + dt * .8 : 0;
      pile.scale.set(1 + .04 * dig * Math.sin(phase * 1.4), 1 - .1 * dig + .05 * dig * Math.sin(phase * 1.4 + 1), 1 + .04 * dig * Math.sin(phase * 1.4 + 2));
      for (let i = 0; i < 60; i++) { const a = i * 2.39996, r = .95 * Math.sqrt(hash2(i, 1)), rest = .62 * Math.sqrt(Math.max(0, 1 - r * r)) + .04, k = (fly + hash2(i, 2)) % 1, loose = i % 2 ? dig : 0; straw.put(i, [Math.sin(a) * r * (1 + .5 * loose * k), rest + loose * arc(k, 1), Math.cos(a) * r * (1 + .5 * loose * k)], 1, [a + loose * k * 4, i, 1 + .5 * Math.sin(i)]); }
    };
  });

  // Three great shields leaning on a rail: they swing aside, and there is nothing behind them.
  const shields = { swing: 0 };
  prop('shields', 'Leaning shields', ...Y.shields, -.35, { y: .8, radius: 1.15 }, 'shield', object => {
    for (const s of [-1, 1]) mesh(box, dark, s * 1.35, .7, -.32, .14, 1.4, .14, object); mesh(box, dark, 0, 1.2, -.32, 2.9, .12, .12, object);
    const all = [teal, matte(0xd99a2e), red].map((color, i) => { const shield = addGroup(THREE, object, 'Great shield', (i - 1) * .92, 0, .1 + i * .02); shield.rotation.x = -.22; mesh(disc(.58, .1), color, 0, .6, 0, 1, 1, 1, shield); mesh(ring(.58, .055), gold, 0, .6, .04, 1, 1, 1, shield); mesh(round, gold, 0, .6, .08, .16, .16, .1, shield); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; mesh(round, cream, Math.sin(a) * .38, .6 + Math.cos(a) * .38, .06, .06, .06, .03, shield); } return shield; });
    return (amount, time, phase) => all.forEach((shield, i) => { const k = Math.max(amount, shields.swing); shield.rotation.z = .2 * k * Math.sin(phase * .9 - i * .9); shield.position.y = .1 * k * Math.sin(phase * .9 - i * .9) ** 2; });
  });

  // An upturned boat; `lift` (0..1) tips it up at its right end. A hen and her chicks live under it.
  const boat = { lift: 0, stroll: -1 };
  prop('boat', 'Upturned boat', Y.boat.x - Y.boat.length / 2, Y.boat.z, 0, { y: .5, radius: 1.3 }, 'creak', object => {
    const L = Y.boat.length, tilt = addGroup(THREE, object, 'Boat hull'), ribs = 9;
    object.userData.hull = tilt;
    // Planks in rows round the hull, narrower toward both ends, on a keel with curled stems.
    for (let row = 0; row < 7; row++) for (let i = 0; i < ribs; i++) {
      const k = (i + .5) / ribs, wide = Math.sqrt(Math.max(.08, 1 - (2 * k - 1) ** 2 * .86)), a = (row - 3) / 3 * 1.42;
      const plank = mesh(box, [wood, light, matte(0xa87042)][(row + (i >> 2)) % 3], k * L, .74 * wide * Math.cos(a) + .02, .72 * wide * Math.sin(a), L / ribs * 1.12, .07, .36 * wide + .04, tilt); plank.rotation.x = a;
    }
    mesh(box, dark, L / 2, .82, 0, L * .82, .1, .1, tilt);
    for (const s of [0, 1]) { mesh(drum(.07, .09, .8, 7), dark, s ? L - .06 : .06, .42, 0, 1, 1, 1, tilt); mesh(round, gold, s ? L - .06 : .06, .86, 0, .13, .13, .13, tilt); }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const shield = mesh(drum(.23, .23, .05, 14), [teal, red, matte(0xd99a2e)][i], .75 + i * .65, .42, s * .66, 1, 1, 1, tilt); shield.rotation.x = s * 1.1; const knob = mesh(round, gold, .75 + i * .65, .44, s * .7, .07, .07, .07, tilt); knob.rotation.x = s * 1.1; }
    const family = [createHen(THREE, object, kit, { scale: 1, color: 0xd99a62 }), ...[0, 1, 2].map(() => createHen(THREE, object, kit, { scale: .62, chick: true }))];
    // Their round, relative to the boat: out under the raised side, a loop on the grass, back in.
    const way = [[2.05, 0], [2.15, .9], [1.9, 1.5], [1.45, 1.5], [1.25, .95], [1.45, 0]];
    const at = k => { const f = Math.max(0, Math.min(.9999, k)) * (way.length - 1), i = Math.floor(f), u = f - i, p = j => way[Math.max(0, Math.min(way.length - 1, j))]; return [0, 1].map(c => { const [a, b, d, e] = [p(i - 1)[c], p(i)[c], p(i + 1)[c], p(i + 2)[c]]; return b + .5 * u * (d - a + u * (2 * a - 5 * b + 4 * d - e + u * (3 * (b - d) + e - a))); }); };
    return (amount, time, phase) => {
      tilt.rotation.z = .3 * boat.lift + .035 * amount * Math.sin(phase * 1.5);
      family.forEach(({ hen, pose }, i) => {
        const k = boat.stroll < 0 ? 0 : boat.stroll * 1.3 - i * .1, [x, z] = at(k), [ax, az] = at(k + .03);
        hen.visible = boat.stroll >= 0; hen.position.set(x, 0, z); if (k < .97) hen.rotation.y = Math.atan2(ax - x, az - z);
        pose(phase * 2 + i, { walk: Math.max(0, Math.min(1, k * 9, (1 - k) * 9)), flap: i ? .3 * Math.max(0, Math.sin(phase * .5 + i)) : 0 });
      });
    };
  });

  // The well: the bucket goes down and comes up again.
  prop('well', 'Stone well', ...Y.well, -.5, { y: 1.3, radius: 1.35 }, 'well', object => {
    for (let row = 0; row < 3; row++) for (let i = 0; i < 12; i++) { const a = (i + row % 2 / 2) / 12 * TAU; mesh(box, [stone, matte(0xa39c94), matte(0xc4bcb0)][(i + row) % 3], Math.sin(a) * .92, .16 + row * .3, Math.cos(a) * .92, .47, .28, .3, object).rotation.y = a; }
    mesh(drum(.8, .8, .02), lambert(THREE, 0x4fa8d8, { emissive: 0x0c2c40 }), 0, .7, 0, 1, 1, 1, object);
    for (const s of [-1, 1]) { mesh(box, dark, s * .95, 1.3, 0, .15, 2, .15, object); const slab = mesh(box, red, s * .5, 2.5, 0, 1.3, .1, 1.5, object); slab.rotation.z = -s * .55; } mesh(round, gold, 0, 2.85, 0, .14, .14, .14, object);
    const roll = addGroup(THREE, object, 'Well roll', 0, 1.9, 0); mesh(drum(.1, .1, 1.8, 8).rotateZ(Math.PI / 2), light, 0, 0, 0, 1, 1, 1, roll); mesh(box, iron, 1.1, .12, 0, .06, .3, .06, roll);
    const bucket = addGroup(THREE, object, 'Bucket', 0, 1.3, 0), rope = addGroup(THREE, object, 'Well rope', 0, 1.86, 0); mesh(drum(.2, .16, .3, 10), wood, 0, 0, 0, 1, 1, 1, bucket); mesh(drum(.21, .2, .05, 10), iron, 0, .1, 0, 1, 1, 1, bucket); mesh(box, cream, 0, -.5, 0, .03, 1, .03, rope);
    return (amount, time) => { const y = 1.32 - .5 * amount; bucket.position.y = y; bucket.rotation.z = .05 * Math.sin(time * 1.3); rope.scale.y = 1.86 - y - .12; roll.rotation.x = 2.8 * amount; };
  });

  // Thor's washing: a big tunic, a striped shirt and two enormous socks in the wind.
  prop('washing', 'Washing line', ...Y.line, .65, { y: 1.5, radius: 1.7 }, 'curtain', object => {
    for (const s of [-1, 1]) { mesh(drum(.08, .11, 2.4, 7), dark, s * 1.9, 1.2, 0, 1, 1, 1, object); mesh(round, gold, s * 1.9, 2.44, 0, .12, .12, .12, object); } mesh(box, cream, 0, 2.2, 0, 3.8, .03, .03, object);
    const cloths = [-1.15, .15, 1.05, 1.42].map((x, i) => {
      const cloth = addGroup(THREE, object, 'Washing', x, 2.18, 0), add = (m, ...at) => mesh(box, m, ...at, cloth);
      if (i < 2) { const c = i ? red : teal; add(c, 0, -.55, 0, .8, 1.1, .05); for (const s of [-1, 1]) add(c, s * .52, -.2, 0, .36, .3, .05); add(gold, 0, -1.08, 0, .84, .09, .06); if (i) for (const h of [.35, .65]) add(cream, 0, -h, 0, .82, .1, .06); } else { add(cream, 0, -.32, 0, .2, .64, .06); add(cream, .08, -.62, 0, .36, .18, .07); add(red, 0, -.12, 0, .21, .1, .07); }
      return cloth;
    });
    return (amount, time, phase) => cloths.forEach((cloth, i) => { cloth.rotation.x = .1 * Math.sin(time * 1.6 + i * 1.2) + .5 * amount * Math.sin(phase * .9 - i * .6); });
  });

  // A scarecrow with a bucket helmet, and a beehive with calm bees.
  prop('scarecrow', 'Scarecrow', ...Y.scarecrow, 1.4, { y: 1.3, radius: 1.1 }, 'rustle', object => {
    mesh(drum(.07, .09, 1.9, 7), dark, 0, .95, 0, 1, 1, 1, object); const top = addGroup(THREE, object, 'Scarecrow top', 0, 1.3, 0);
    mesh(box, dark, 0, .2, 0, 1.9, .09, .09, top); mesh(drum(.26, .42, .85, 8), matte(0x5c8a4a), 0, .02, 0, 1, 1, .8, top); for (const s of [-1, 1]) { mesh(drum(.12, .15, .62, 7).rotateZ(Math.PI / 2), matte(0x5c8a4a), s * .5, .2, 0, 1, 1, 1, top); mesh(round, matte(0xeed07a), s * .92, .2, 0, .17, .12, .12, top); mesh(round, matte(0x2a2024), s * .1, .74, .24, .035, .045, .03, top); }
    mesh(round, matte(0xe8cf96), 0, .68, 0, .28, .3, .26, top); mesh(drum(.24, .31, .3, 10), iron, 0, .95, 0, 1, 1, 1, top); mesh(box, red, 0, .56, .24, .18, .03, .03, top);
    return (amount, time, phase) => { top.rotation.z = .03 * Math.sin(time * 1.1) + .2 * amount * Math.sin(phase); top.rotation.y = .5 * amount * Math.sin(phase * .5); };
  });
  prop('beehive', 'Beehive', ...Y.hive, -1.4, { y: .8, radius: 1 }, 'bees', object => {
    for (const s of [-1, 1]) mesh(box, dark, s * .4, .2, 0, .12, .4, .5, object); mesh(box, wood, 0, .43, 0, 1.2, .1, .8, object);
    for (let i = 0; i < 5; i++) mesh(new THREE.TorusGeometry([.42, .44, .4, .3, .14][i], .12, 6, 16).rotateX(Math.PI / 2), matte(i % 2 ? 0xe0b04c : 0xeec466), 0, .58 + i * .17, 0, 1, 1, 1, object); mesh(drum(.42, .44, .6), matte(0xd9a640), 0, .78, 0, 1, 1, 1, object); mesh(round, matte(0x4a3020), 0, .68, .5, .13, .13, .06, object);
    const bees = createInstances(THREE, object, 'Bees', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xffc93c), 9); let fly = 0;
    return (amount, time, phase, dt) => { fly = dt ? fly + dt * (.9 + 1.5 * amount) : 0; for (let i = 0; i < 9; i++) { const a = fly * (1 + i % 3 * .15) + i * 2.4, r = .75 + .25 * Math.sin(i) + .35 * amount; bees.put(i, [Math.sin(a) * r, .95 + .35 * Math.sin(fly * 1.7 + i * 1.9), Math.cos(a) * r], [.05, .045, .07], [0, a + Math.PI / 2, 0]); } };
  });

  // Three hens wander and peck round the yard.
  prop('hens', 'Yard hens', 3.6, 2.6, 0, { y: .4, radius: 1 }, 'hen', object => {
    const hens = [[0, 0, 0xfaf2e4], [.95, -.6, 0xd99a62], [-.7, -.95, 0xf0dcb4]].map(([x, z, color], i) => ({ x, z, i, ...createHen(THREE, object, kit, { scale: 1.1, color }) }));
    return (amount, time, phase) => hens.forEach(({ hen, pose, x, z, i }) => { const a = time * .28 + i * 2, peck = ease((Math.sin(time * 1.1 + i * 2.2) - .3) / .5) * (1 - amount); hen.position.set(x + .4 * Math.sin(a), .35 * amount * Math.sin(phase + i) ** 2, z + .4 * Math.cos(a)); hen.rotation.y = a + Math.PI / 2; pose(phase, { walk: .5, flap: amount, peck }); });
  });

  // A rail fence, orchard and firs on the rim, snowy peaks, flowers and grass (instanced).
  const posts = createInstances(THREE, scene, 'Fence posts', new THREE.CylinderGeometry(.09, .11, 1.1, 6), lambert(THREE, 0x8a5c38), 40), rails = createInstances(THREE, scene, 'Fence rails', new THREE.BoxGeometry(1, .1, .07), lambert(THREE, 0xffffff), 80);
  for (let i = 0; i < 40; i++) { const a = (i + .5) / 40 * TAU, r = 11.6, gap = Math.cos(a) < -.72 || i % 20 === 4; const at = b => [Math.sin(b) * r, Math.cos(b) * r]; const [px, pz] = at(a), [mx, mz] = at(a + Math.PI / 40); posts.put(i, [px, .5, pz], gap && i % 20 !== 4 ? .001 : 1); for (const k of [0, 1]) { rails.put(i * 2 + k, [mx, .42 + k * .4, mz], gap ? .001 : [r * TAU / 40, 1, 1], [0, a + Math.PI / 40, .02 * (k ? 1 : -1)]); rails.color(i * 2 + k, k ? 0xb98250 : 0xa87042); } }
  const peaks = [[-46, -46, 28, 26], [-16, -66, 34, 32], [20, -68, 28, 27], [56, -40, 28, 26], [-68, 4, 24, 20], [-40, 50, 22, 18], [34, 56, 26, 24], [66, 22, 24, 20]];
  const rock = createInstances(THREE, scene, 'Peaks', new THREE.ConeGeometry(.5, 1, 7), lambert(THREE, 0x94a0b8), peaks.length), snow = createInstances(THREE, scene, 'Snow caps', new THREE.ConeGeometry(.5, 1, 7), lambert(THREE, 0xffffff, { emissive: 0x30363c }), peaks.length);
  peaks.forEach(([x, z, w, h], i) => { rock.put(i, [x, h / 2 - 9, z], [w, h, w], [0, i, 0]); snow.put(i, [x, h - 9 - h * .19, z], [w * .42, h * .4, w * .42], [0, i, 0]); });
  const trees = [];
  for (let i = 0; i < 44; i++) { const a = i * 2.39996, r = 14 + 7 * hash2(i, 5), x = Math.sin(a) * r, z = Math.cos(a) * r; if (Y.halls.some(([hx, hz]) => Math.hypot(x - hx, z - hz) < 4.6) || (Math.abs(x) < 7.5 && z < 0)) continue; trees.push([x, z, .85 + .4 * hash2(i, 9), i % 3 === 0]); }
  const trunks = createInstances(THREE, scene, 'Tree trunks', new THREE.CylinderGeometry(.13, .19, 1.2, 6), lambert(THREE, 0x7a5232), trees.length), leaves = createInstances(THREE, scene, 'Tree crowns', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff), trees.length * 3), fruit = createInstances(THREE, scene, 'Orchard apples', new THREE.IcosahedronGeometry(.12, 0), lambert(THREE, 0xffb93c, { emissive: 0x4a2800 }), trees.length * 5);
  trees.forEach(([x, z, s, plain], i) => { trunks.put(i, [x, .55 * s, z], s); [[0, 2, 0, 1], [-.6, 1.55, .25, .75], [.62, 1.6, -.1, .78]].forEach(([dx, dy, dz, k], j) => { leaves.put(i * 3 + j, [x + dx * s, dy * s, z + dz * s], [k * s, k * s * .82, k * s], [0, i + j, 0]); leaves.color(i * 3 + j, pickTone([0x4f8f46, 0x5f9f4a, 0x72b254, 0x88c262], hash2(i, j))); }); for (let j = 0; j < 5; j++) { const a = j * 1.3 + i; fruit.put(i * 5 + j, [x + Math.sin(a) * .95 * s, (1.6 + .16 * (j % 3)) * s, z + Math.cos(a) * .95 * s], plain ? .001 : 1); } });
  const spots = [];
  for (let i = 0; spots.length < 170 && i < 800; i++) { const a = i * 2.39996 + 1, r = 21 * Math.sqrt(hash2(i, 11)), x = Math.sin(a) * r, z = Math.cos(a) * r; if (trodden(x, z) > .5 && yardGround(x, z) === 0) spots.push([x, z, hash2(i, 7)]); }
  const petals = createInstances(THREE, scene, 'Flowers', new THREE.ConeGeometry(.13, .12, 5).rotateX(Math.PI), lambert(THREE, 0xffffff, { emissive: 0x181818 }), spots.length), blades = createInstances(THREE, scene, 'Grass', new THREE.ConeGeometry(.05, .4, 3), lambert(THREE, 0xffffff), spots.length * 2);
  spots.forEach(([x, z, h], i) => { petals.put(i, [x, .34, z], .8 + h * .6, [.2, h * 6, 0]); petals.color(i, pickTone([0xffffff, 0xf7d25a, 0xe87f9a, 0x8fb4ee, 0xf2a45a], h)); for (const k of [0, 1]) { blades.put(i * 2 + k, [x + k * .07, .16, z + k * .05], .8 + h * .5, [k * .25, h * 6, k * .2]); blades.color(i * 2 + k, k ? 0x5c9a48 : 0x74ae56); } });
  // Butterflies over the grass.
  const wings = createInstances(THREE, scene, 'Butterfly wings', new THREE.CircleGeometry(.12, 5).rotateX(-Math.PI / 2).translate(.1, 0, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }), 16);
  for (let i = 0; i < 16; i++) wings.color(i, [0xfff0a0, 0xffb0c8, 0xa8d4ff, 0xffc890][(i >> 1) % 4]);
  let drift = 0;

  const yard = {
    targets, barrel, hay, shields, boat,
    update(dt) {
      const step = dt > 0 ? dt : 0; drift += step;
      for (let i = 0; i < 8; i++) { const a = drift * (.16 + .02 * i) + i * 2.4, r = 6 + i % 4, at = [Math.sin(a) * r, 1.1 + .4 * Math.sin(drift * .9 + i), Math.cos(a) * r - 1], beat = .3 + .7 * Math.sin(drift * 7 + i); wings.put(i * 2, at, 1, [0, a, beat]); wings.put(i * 2 + 1, at, [-1, 1, 1], [0, a, -beat]); }
      for (const thing of moving) thing.update(step);
    },
    reset() { drift = 0; barrel.pop = hay.dig = shields.swing = boat.lift = 0; boat.stroll = -1; for (const thing of moving) thing.reset(); yard.update(0); },
  };
  yard.update(0);
  return yard;
}
