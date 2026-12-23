import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createPatternGround, hash2, pickTone } from '../../core/terrain.js';
import { TAU, arc, createInstances, createReaction, ease, lambert } from './props.js';

// Thor's bedroom in his golden hall: a high log room with a closed ceiling, open only at the
// front (z = CHAMBER.front) like a doll's house, where carved posts and a dragon gable frame
// it. The floor runs on as a terrace toward the camera.
export const CHAMBER = Object.freeze({
  half: 7, back: -6, front: 5.4, height: 7,
  bed: Object.freeze({ x: -2.95, z: -1.55, top: .74, front: -.62 }), stand: Object.freeze([-3.5, -.12]),
  window: Object.freeze([.6, 3.7]), chest: Object.freeze([2.9, -4.6]), hearth: Object.freeze([6.35, -3.2]), barrel: Object.freeze([-1.2, -4.3]),
  table: Object.freeze([4.3, -1.3]), lamp: Object.freeze([0, 5.5, -1.2]),
});
const GOLD = 0xe8b23c, C = CHAMBER;

/** What the camera must clear: everything but the open middle is too tall to fly over. */
export function chamberGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (z < C.front + .6 && (Math.abs(x) > C.half - .6 || z < C.back + .6)) return 9;
  if (Math.abs(x - C.bed.x) < 2 && Math.abs(z - C.bed.z) < 1.3) return x < -4.2 ? 2.2 : 1.1;
  if (near(C.stand, .5)) return 1.1;
  if (near(C.hearth, 1.4)) return 4;
  if (near(C.barrel, 1) || near(C.table, 1.2) || near(C.chest, 1.2)) return 1.5;
  return 0;
}

export function createChamber(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, gold = lambert(THREE, GOLD, { emissive: 0x2a1a00 });
  const wood = matte(0x9a6438), dark = matte(0x6f4426), light = matte(0xb98250), cream = matte(0xf3e4c4), teal = matte(0x2b7d88), red = matte(0xb8485a);
  const ring = (r, tube, n = 18) => new THREE.TorusGeometry(r, tube, 6, n), drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), disc = (r, h, n = 18) => new THREE.CylinderGeometry(r, r, h, n).rotateX(Math.PI / 2);
  const depth = C.front - C.back, mid = (C.front + C.back) / 2;

  // Floor: planks of many browns inside, a stone terrace in front, then grass.
  scene.add(createPatternGround(THREE, { size: 44, segments: 110, jitter: .12, name: 'Chamber floor', smooth: (x, z) => z < 9,
    tint(x, z, h) {
      if (z < C.front) { const plank = Math.floor(x / .8), joint = hash2(plank, Math.floor((z + plank * 1.7) / 3.2)); return pickTone([0xa9713f, 0xb67d49, 0x9c6638, 0xc08a54], joint * .85 + h * .15); }
      if (z < 9.4) return pickTone([0xcfc4ae, 0xc2b7a2, 0xd8cdb8, 0xb8ad9a], hash2(Math.floor(x / .8), Math.floor(z / .8)));
      return pickTone([0x6aa352, 0x78b05a, 0x86bb60, 0x97c76c], hash2(Math.floor(x / 1.6), Math.floor(z / 1.6)) * .6 + h * .4);
    } }));

  // Log walls with golden bands; the back wall leaves a round window open to the sky.
  const [wx, wy] = C.window, hole = 1.35, logs = 14, step = C.height / logs, log = new THREE.CylinderGeometry(step * .56, step * .56, 1, 8).rotateZ(Math.PI / 2);
  const tones = [wood, light, matte(0xa46c3e)];
  for (let i = 0; i < logs; i++) {
    const y = (i + .5) * step, tone = tones[(i * 2 + (i >> 2)) % 3], gap = Math.sqrt(Math.max(0, hole ** 2 - (y - wy) ** 2));
    for (const [from, to] of gap ? [[-C.half, wx - gap], [wx + gap, C.half]] : [[-C.half, C.half]]) mesh(log, tone, (from + to) / 2, y, C.back, to - from, 1, 1);
    for (const s of [-1, 1]) mesh(log, tones[(i + 1) % 3], s * C.half, y, mid, depth, 1, 1).rotation.y = Math.PI / 2;
  }
  mesh(ring(hole + .06, .16, 26), gold, wx, wy, C.back + .22, 1, 1, 1);
  for (const s of [-1, 1]) for (const z of [C.back + .4, -2, 2]) { mesh(drum(.24, .28, C.height, 10), dark, s * (C.half - .3), C.height / 2, z, 1, 1, 1); for (const h of [.5, 3.4, 6.2]) mesh(drum(.31, .31, .14, 10), gold, s * (C.half - .3), h, z, 1, 1, 1); }
  // The closed ceiling: planks, cross beams and small golden shields.
  mesh(box, wood, 0, C.height + .12, mid, C.half * 2 + .6, .24, depth + .6);
  for (const z of [-4.4, -1.2, 2, 4.9]) mesh(box, dark, 0, C.height - .2, z, C.half * 2, .4, .36);
  for (const x of [-4.6, 0, 4.6]) for (const z of [-2.8, .4, 3.4]) { mesh(drum(.55, .5, .1, 12), gold, x, C.height - .06, z, 1, 1, 1); mesh(round, x ? teal : red, x, C.height - .14, z, .22, .1, .22); }
  // The facade: carved posts, a gable with shields and crossed dragon heads.
  for (const s of [-1, 1]) {
    mesh(drum(.42, .5, C.height + .2, 10), dark, s * (C.half + .1), C.height / 2, C.front, 1, 1, 1);
    for (const h of [.4, 1.6, 4.6, 6.7]) mesh(drum(.54, .54, .2, 10), gold, s * (C.half + .1), h, C.front, 1, 1, 1);
    for (let i = 0; i < 5; i++) mesh(ring(.2, .05, 12), gold, s * (C.half + .1), 2.1 + i * .5, C.front + .44, 1, 1, 1);
    const board = mesh(box, dark, s * 3.75, C.height + 2.35, C.front + .1, 8.9, .5, .3); board.rotation.z = -s * .53;
    for (let i = 0; i < 6; i++) { const k = (i + .5) / 6; mesh(disc(.4, .12, 12), i % 2 ? gold : i % 4 ? teal : red, s * 7.3 * (1 - k), C.height + .4 + 4 * k, C.front + .3, 1, 1, 1); }
    const head = addGroup(THREE, scene, 'Gable dragon', s * .6, C.height + 5, C.front + .1); head.rotation.z = -s * .6;
    mesh(box, dark, 0, 0, 0, .32, 1.5, .26, head); mesh(round, gold, s * .2, .85, 0, .46, .28, .22, head); mesh(new THREE.ConeGeometry(.1, .45, 5), gold, -s * .14, 1.15, 0, 1, 1, 1, head).rotation.z = s * .5;
  }
  mesh(box, dark, 0, C.height + .25, C.front + .1, C.half * 2 + 1, .5, .4); mesh(box, gold, 0, C.height + .02, C.front + .3, C.half * 2 + .6, .1, .1);
  mesh(new THREE.ConeGeometry(7.6, 4.2, 3, 1), wood, 0, C.height + 2.4, C.front - .5, 1, 1, .02).rotation.y = Math.PI;

  // A woven round rug: rings of colour on one another, each clearly higher than the last.
  [[2.3, 0xb8485a], [2, 0xe8c878], [1.65, 0x2b7d88], [1.1, 0xe8c878], [.8, 0xb8485a]].forEach(([r, color], i) => mesh(drum(r, r, .02, 28), matte(color), 0, .02 + i * .014, .7, 1, 1, 1));
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mesh(box, cream, Math.sin(a) * 1.38, .062, .7 + Math.cos(a) * 1.38, .17, .02, .17).rotation.y = a + Math.PI / 4; }

  const targets = [], moving = [];
  const prop = (id, name, x, z, yaw, { y, radius }, cue, animate, options) => {
    const object = addGroup(THREE, scene, name, x, 0, z, yaw), react = createReaction(v => sound(cue, v), options);
    const entry = { id, object, hit: createHitBox(THREE, object, { y, radius, name: `${name} hit area` }), onTap: react.onTap };
    let time = 0, phase = 0;
    const draw = animate(object);
    moving.push({ update(dt) { const amount = react.step(dt); time += dt; phase += dt * 6; draw(amount, time, phase, react.variation); }, reset() { react.reset(); time = phase = 0; draw(0, 0, 0, -1); } });
    targets.push(entry);
    return entry;
  };

  // The bed: carved dragon posts, a thick mattress and furs. Two eyes blink under it.
  const bed = { sleep: 1, snore: 0 };
  prop('bed', 'Carved bed', C.bed.x, C.bed.z, 0, { y: .5, radius: 1.35 }, 'creak', object => {
    const { top } = C.bed, furs = [matte(0x9a7450), matte(0xb8926a), matte(0xd2b088)];
    mesh(box, wood, 0, .47, 0, 3.6, .2, 1.96, object); mesh(box, cream, .05, .64, 0, 3.4, .2, 1.8, object);
    for (const s of [-1, 1]) { mesh(box, dark, 0, .5, s * .97, 3.6, .3, .08, object); for (let i = 0; i < 7; i++) mesh(round, gold, -1.5 + i * .5, .5, s * 1.02, .07, .07, .04, object); }
    for (const [x, h] of [[-1.78, 1.9], [1.78, 1.05]]) {
      for (const s of [-1, 1]) { mesh(drum(.1, .13, h, 8), dark, x, h / 2, s * .95, 1, 1, 1, object); mesh(round, gold, x, h + .08, s * .95, .15, .15, .15, object); }
      mesh(box, light, x, h * .68, 0, .1, h * .5, 1.8, object);
    }
    mesh(new THREE.CylinderGeometry(.62, .62, .08, 18).rotateZ(Math.PI / 2), gold, -1.71, 1.32, 0, 1, 1, 1, object); mesh(new THREE.CylinderGeometry(.44, .44, .1, 18).rotateZ(Math.PI / 2), teal, -1.68, 1.32, 0, 1, 1, 1, object);
    const pillow = addGroup(THREE, object, 'Pillow', -1.2, top + .02, 0); mesh(round, matte(0xe9f0f4), 0, .04, 0, .36, .13, .66, pillow);
    const blanket = addGroup(THREE, object, 'Fur blanket', .72, top, 0);
    mesh(round, furs[0], 0, .2, 0, .98, .34, .98, blanket);
    for (let i = 0; i < 26; i++) { const a = i * 2.39996, r = Math.sqrt((i + .5) / 26) * .9; mesh(round, furs[1 + i % 2], Math.sin(a) * r, .2 + .32 * Math.sqrt(Math.max(0, 1 - r * r)), Math.cos(a) * r, .2, .09, .2, blanket); }
    const eyes = [-1, 1].map(s => { const eye = addGroup(THREE, object, 'Eye under the bed', .95 + s * .1, .2, .8); mesh(round, new THREE.MeshBasicMaterial({ color: 0xffe06a }), 0, 0, 0, .06, .07, .03, eye); mesh(round, new THREE.MeshBasicMaterial({ color: 0x2a2024 }), 0, 0, .025, .02, .05, .015, eye); return eye; });
    return (amount, time) => {
      const { sleep, snore } = bed;
      blanket.position.x = .72 + .42 * (1 - sleep); blanket.scale.set(.52 + .48 * sleep, .8 + .2 * sleep + .1 * snore + .14 * amount, 1);
      pillow.scale.setScalar(1 + .12 * amount); pillow.rotation.x = .12 * amount * Math.sin(time * 5);
      const peep = Math.max(amount, bed.peep ?? 0), shut = time % 2.6 < .16 ? .15 : 1;
      for (const eye of eyes) { eye.visible = peep > .05; eye.scale.set(Math.max(.05, peep), Math.max(.05, peep * shut), 1); }
    };
  });

  // The stone stand where the hammer sleeps: a cushion with an empty hammer-shaped hollow.
  const stand = { glow: 0 };
  prop('hammer-stand', 'Hammer stand', ...C.stand, 0, { y: .8, radius: .85 }, 'empty', object => {
    const stone = matte(0xb0a89e), hollow = lambert(THREE, 0x4a2230, { emissive: 0x000000 }), shine = new THREE.Color(0x9fd4ff);
    mesh(drum(.3, .36, .72, 8), stone, 0, .36, 0, 1, 1, 1, object); mesh(drum(.42, .34, .12, 8), gold, 0, .78, 0, 1, 1, 1, object); mesh(drum(.4, .44, .1, 8), matte(0x9c9690), 0, .05, 0, 1, 1, 1, object);
    mesh(round, red, 0, .86, 0, .37, .1, .3, object); for (const [x, z] of [[-.3, .2], [.3, .2], [-.3, -.2], [.3, -.2]]) mesh(round, gold, x, .85, z, .04, .04, .04, object);
    mesh(box, hollow, 0, .955, -.07, .34, .014, .15, object); mesh(box, hollow, 0, .955, .1, .055, .014, .2, object);
    const ghost = addGroup(THREE, object, 'Hammer of light', 0, 1.25, 0), ray = new THREE.MeshBasicMaterial({ color: 0xcfeaff });
    for (let i = 0; i < 16; i++) { const [x, y] = i < 10 ? [[-.2, .1], [-.1, .1], [0, .1], [.1, .1], [.2, .1], [.2, .3], [.1, .32], [0, .36], [-.1, .32], [-.2, .3]][i] : i < 12 ? [i === 10 ? -.23 : .23, .2] : [0, .02 - (i - 12) * .08]; mesh(new THREE.OctahedronGeometry(.028, 0), ray, x, y, 0, 1, 1, 1, ghost); }
    return (amount, time) => {
      const glow = Math.max(amount, stand.glow); ghost.visible = glow > .02; ghost.scale.setScalar(Math.max(.02, glow)); ghost.position.y = 1.22 + .05 * Math.sin(time * 2); ghost.rotation.y = .5 * Math.sin(time * 1.1);
      hollow.emissive.copy(shine).multiplyScalar(.5 * glow);
    };
  });

  // The window's curtains sway; a tap draws them aside and the sun comes in wider.
  prop('window', 'Round window', wx, C.back + .5, 0, { y: wy, radius: 1.7 }, 'curtain', object => {
    mesh(new THREE.CylinderGeometry(.06, .06, 4.6, 8).rotateZ(Math.PI / 2), gold, 0, wy + 1.75, .05, 1, 1, 1, object); for (const s of [-1, 1]) mesh(round, gold, s * 2.3, wy + 1.75, .05, .13, .13, .13, object);
    mesh(box, dark, 0, wy - 1.55, .1, 2.8, .14, .5, object); mesh(drum(.18, .13, .3, 8), red, .7, wy - 1.33, .15, 1, 1, 1, object); for (let i = 0; i < 5; i++) mesh(round, i % 2 ? cream : gold, .7 + .14 * Math.sin(i * 1.3), wy - 1.05 + .06 * (i % 3), .15 + .1 * Math.cos(i * 1.3), .09, .09, .09, object);
    const curtains = [-1, 1].map(s => { const curtain = addGroup(THREE, object, 'Curtain', s * 2.15, wy + 1.7, .05); for (let i = 0; i < 5; i++) mesh(drum(.13, .16, 3.1, 7), i % 2 ? teal : matte(0x3a929c), -s * i * .19, -1.55, 0, 1, 1, .7, curtain); mesh(box, gold, -s * .38, -3.02, 0, .95, .12, .24, curtain); return { curtain, s }; });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 2.1, 7.4, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xffedb0, transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    beam.name = 'Sunbeam'; beam.position.set(wx - .55, 1.95, C.back + 3.6); beam.rotation.set(-1.05, 0, -.12); beam.renderOrder = 2; scene.add(beam); // not in the window: a tap on Thor goes through the light
    return (amount, time) => { for (const { curtain, s } of curtains) { curtain.scale.x = 1.05 - .4 * amount; curtain.rotation.x = .03 * Math.sin(time * .9 + s); curtain.rotation.z = s * .02 * Math.sin(time * 1.1); } beam.scale.set(1 + .18 * amount, 1, 1 + .18 * amount); beam.material.opacity = .1 + .07 * amount + .012 * Math.sin(time * .8); };
  });

  // A woven banner with a golden hammer on the back wall.
  mesh(box, red, 4.7, 4, C.back + .36, 1.5, 2.7, .06); mesh(new THREE.CylinderGeometry(.06, .06, 1.9, 8).rotateZ(Math.PI / 2), gold, 4.7, 5.4, C.back + .4, 1, 1, 1);
  mesh(box, gold, 4.7, 4.5, C.back + .42, .8, .36, .06); mesh(box, gold, 4.7, 3.95, C.back + .42, .14, .8, .06); mesh(box, cream, 4.7, 2.85, C.back + .42, 1.5, .1, .06); mesh(box, cream, 4.7, 5.15, C.back + .42, 1.5, .1, .06);

  // A treasure chest: the lid opens and a golden cup and boots peep out.
  const chest = { search: 0 };
  prop('chest', 'Treasure chest', ...C.chest, -.45, { y: .7, radius: 1.05 }, 'chest', object => {
    mesh(box, wood, 0, .42, 0, 1.7, .84, 1, object); for (const x of [-.62, .62]) mesh(box, gold, x, .42, 0, .14, .87, 1.04, object); mesh(box, dark, 0, .86, 0, 1.5, .02, .82, object);
    const lid = addGroup(THREE, object, 'Chest lid', 0, .86, -.5); mesh(new THREE.CylinderGeometry(.5, .5, 1.7, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), light, 0, 0, .5, 1, .8, 1, lid); mesh(box, gold, 0, .02, 1.02, .24, .24, .06, lid);
    const loot = addGroup(THREE, object, 'Treasure', 0, .5, .05); mesh(drum(.2, .1, .3, 10), gold, -.35, .2, 0, 1, 1, 1, loot); mesh(ring(.16, .05, 14), gold, .1, .2, .1, 1, 1, 1, loot); mesh(box, matte(0x6a4428), .5, .2, 0, .2, .42, .24, loot); for (let i = 0; i < 6; i++) mesh(round, i % 2 ? gold : lambert(THREE, 0x58c0d8), -.5 + i * .2, .06, .22, .1, .1, .1, loot);
    return (amount, time) => { const open = Math.max(amount, chest.search); lid.rotation.x = -1.15 * open; loot.position.y = .5 + .42 * open; loot.rotation.y = .1 * open * Math.sin(time * 2); };
  });

  // The hearth on the right wall, with a kettle over calm flames.
  prop('hearth', 'Hearth', ...C.hearth, -Math.PI / 2, { y: 1.2, radius: 1.3 }, 'fire', object => {
    const stone = [matte(0xa39c94), matte(0xb4aca2), matte(0x928b86)];
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) mesh(box, stone[(i + (s > 0 ? 1 : 0)) % 3], s * .98, .32 + i * .5, 0, .52, .48, .9, object);
    mesh(box, stone[1], 0, 2.2, 0, 2.7, .36, 1.1, object); mesh(new THREE.CylinderGeometry(.6, 1.2, C.height - 2.4, 4).rotateY(Math.PI / 4), stone[0], 0, 2.3 + (C.height - 2.4) / 2, -.1, 1, 1, .6, object); mesh(box, matte(0x3c3230), 0, 1, -.3, 1.5, 2, .2, object); mesh(box, stone[2], 0, .08, .35, 2.5, .16, 1.3, object);
    for (const [x, z, r] of [[-.2, .1, .3], [.2, .15, -.3], [0, -.05, 1.5]]) mesh(new THREE.CylinderGeometry(.09, .09, .95, 7).rotateZ(Math.PI / 2), dark, x, .26, z, 1, 1, 1, object).rotation.y = r;
    mesh(round, matte(0x4a4e58), 0, 1.36, .1, .32, .28, .32, object); mesh(ring(.3, .025, 14), gold, 0, 1.45, .1, 1, 1, 1, object).rotation.x = Math.PI / 2; mesh(box, matte(0x4a4e58), 0, 1.86, .1, .03, .7, .03, object);
    const flame = addGroup(THREE, object, 'Hearth flame', 0, .3, .08), fire = lambert(THREE, 0xffa43a, { emissive: 0xb84a00 }), core = lambert(THREE, 0xffe07a, { emissive: 0xc88a10 });
    for (const [x, z, h] of [[0, 0, .8], [-.3, .05, .5], [.3, .02, .56], [.12, .2, .42]]) mesh(new THREE.ConeGeometry(.2, h, 6), fire, x, h / 2, z, 1, 1, 1, flame); mesh(new THREE.ConeGeometry(.12, .5, 6), core, 0, .28, .2, 1, 1, 1, flame);
    return (amount, time) => flame.scale.set(1 + .06 * Math.sin(time * 4.6) + .25 * amount, 1 + .13 * Math.sin(time * 5.7) + .4 * amount, 1 + .06 * Math.sin(time * 4));
  });

  // Three round shields on the back wall: they swing one after another.
  const rattle = { amount: 0 };
  prop('shields', 'Wall shields', -3.9, C.back + .35, 0, { y: 3.4, radius: 1.7 }, 'shield', object => {
    const shields = [[-1.35, 3.1, teal], [0, 3.85, red], [1.35, 3.1, matte(0xd99a2e)]].map(([x, y, color]) => { const shield = addGroup(THREE, object, 'Wall shield', x, y + .5, .1); mesh(disc(.62, .12), color, 0, -.5, 0, 1, 1, 1, shield); mesh(ring(.62, .06, 20), gold, 0, -.5, .05, 1, 1, 1, shield); mesh(round, gold, 0, -.5, .1, .17, .17, .1, shield); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; mesh(ring(.13, .03, 10), cream, Math.sin(a) * .36, -.5 + Math.cos(a) * .36, .07, 1, 1, 1, shield); } return shield; });
    return (amount, time, phase) => shields.forEach((shield, i) => { shield.rotation.z = .3 * Math.max(amount, rattle.amount) * Math.sin(phase - i * .8); });
  });

  // A barrel of apples, a table with his breakfast, and a wheel of candles under the ceiling.
  prop('barrel', 'Apple barrel', ...C.barrel, 0, { y: .7, radius: .95 }, 'apple', object => {
    mesh(drum(.56, .5, 1.1), wood, 0, .56, 0, 1, 1, 1, object); for (const h of [.22, .86]) mesh(drum(.59, .57, .09), gold, 0, h, 0, 1, 1, 1, object); mesh(drum(.5, .5, .04), dark, 0, 1.1, 0, 1, 1, 1, object);
    const apples = [[0, 0], [.27, .1], [-.26, .12], [.05, -.28], [-.1, .32]].map(([x, z], i) => { const apple = addGroup(THREE, object, 'Apple', x, 1.2, z); mesh(round, matte(i % 2 ? 0xd8483a : 0xe8663e), 0, 0, 0, .17, .16, .17, apple); mesh(box, matte(0x6a9a42), .03, .17, 0, .1, .02, .05, apple); return apple; });
    return (amount, time, phase) => apples.forEach((apple, i) => { apple.position.y = 1.2 + .5 * amount * Math.sin(phase * .9 + i * 1.1) ** 2; apple.rotation.z = .5 * amount * Math.sin(phase + i); });
  });
  prop('breakfast', 'Breakfast table', ...C.table, -.5, { y: .9, radius: 1.05 }, 'mug', object => {
    mesh(drum(.95, .95, .1, 16), light, 0, .92, 0, 1, 1, 1, object); mesh(drum(.14, .2, .9, 8), dark, 0, .45, 0, 1, 1, 1, object); mesh(drum(.5, .55, .1, 8), dark, 0, .05, 0, 1, 1, 1, object); mesh(drum(.97, .97, .03, 16), gold, 0, .9, 0, 1, 1, 1, object);
    const mug = addGroup(THREE, object, 'Mug', -.4, .97, .25), bread = addGroup(THREE, object, 'Bread', .32, .97, .2), cheese = addGroup(THREE, object, 'Cheese', 0, .97, -.4);
    mesh(drum(.17, .15, .36, 10), wood, 0, .18, 0, 1, 1, 1, mug); mesh(drum(.18, .18, .04, 10), gold, 0, .3, 0, 1, 1, 1, mug); mesh(ring(.11, .03, 12), wood, -.19, .18, 0, 1, 1, 1, mug); mesh(round, cream, 0, .37, 0, .15, .06, .15, mug);
    mesh(round, matte(0xd49a54), 0, .13, 0, .36, .19, .22, bread); for (const x of [-.14, 0, .14]) mesh(box, cream, x, .3, 0, .03, .03, .22, bread).rotation.y = .4;
    mesh(new THREE.CylinderGeometry(.26, .26, .2, 14, 1, false, 0, TAU * .8), matte(0xf5cf5a), 0, .1, 0, 1, 1, 1, cheese);
    return (amount, time, phase) => [mug, bread, cheese].forEach((thing, i) => { thing.position.y = .97 + .3 * amount * Math.sin(phase * .8 + i * 1.1) ** 2; thing.rotation.z = .16 * amount * Math.sin(phase + i); });
  });
  prop('candles', 'Candle wheel', C.lamp[0], C.lamp[2], 0, { y: C.lamp[1], radius: 1.4 }, 'candles', object => {
    const hang = addGroup(THREE, object, 'Candle wheel hang', 0, C.height - .3, 0), y = C.lamp[1] - C.height + .3;
    mesh(ring(1.05, .08, 24), dark, 0, y, 0, 1, 1, 1, hang).rotation.x = Math.PI / 2; for (const a of [0, Math.PI / 2]) mesh(box, dark, 0, y, 0, 2.1, .08, .1, hang).rotation.y = a; mesh(round, gold, 0, y, 0, .2, .15, .2, hang);
    mesh(new THREE.CylinderGeometry(.03, .03, -y, 6), gold, 0, y / 2, 0, 1, 1, 1, hang);
    const glow = new THREE.MeshBasicMaterial({ color: 0xffdf8a }), flames = [];
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, x = Math.sin(a) * 1.05, z = Math.cos(a) * 1.05; mesh(drum(.1, .06, .07, 8), gold, x, y + .1, z, 1, 1, 1, hang); mesh(drum(.05, .05, .24, 7), cream, x, y + .23, z, 1, 1, 1, hang); const flame = addGroup(THREE, hang, 'Candle flame', x, y + .36, z); mesh(new THREE.OctahedronGeometry(1, 0), glow, 0, .06, 0, .04, .09, .04, flame); flames.push(flame); }
    return (amount, time, phase) => { hang.rotation.z = .012 * Math.sin(time * .9) + .13 * amount * Math.sin(phase * .55); hang.rotation.y = .2 * amount * Math.sin(phase * .3); flames.forEach((flame, i) => flame.scale.setScalar(1 + .12 * Math.sin(time * 5 + i * 2) + .6 * amount)); };
  });

  // Dust that drifts in the sunbeam; pine trees and flowers at the terrace.
  const motes = createInstances(THREE, scene, 'Sun dust', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff0b8 }), 34);
  const pots = createInstances(THREE, scene, 'Terrace trees', new THREE.ConeGeometry(.6, 1, 7), lambert(THREE, 0xffffff), 12);
  [[-8.6, 7.6], [8.6, 7.6], [-10, 11], [10, 11]].forEach(([x, z], i) => { for (let k = 0; k < 3; k++) { pots.put(i * 3 + k, [x, .9 + k * .72, z], [1.7 - k * .45, 1.3, 1.7 - k * .45], [0, i + k, 0]); pots.color(i * 3 + k, [0x3f7a52, 0x4c8a5a, 0x5a9a62][k]); } });
  let drift = 0;
  const chamber = {
    targets, bed, stand, chest, rattle,
    update(dt) {
      const step = dt > 0 ? dt : 0; drift += step;
      for (let i = 0; i < 34; i++) { const h = hash2(i, 3), k = (h + drift * (.012 + .01 * hash2(i, 5))) % 1; motes.put(i, [wx - .8 * k - .6 + 1.4 * hash2(i, 7) + .2 * Math.sin(drift * .4 + i), 4.3 - 3.9 * k, C.back + 1 + 5.4 * k + .6 * Math.sin(i * 1.7)], .018 + .014 * Math.sin(drift * 1.4 + i)); }
      for (const thing of moving) thing.update(step);
    },
    reset() { drift = 0; bed.sleep = 1; bed.snore = bed.peep = stand.glow = chest.search = rattle.amount = 0; for (const thing of moving) thing.reset(); chamber.update(0); },
  };
  chamber.update(0);
  return chamber;
}

/**
 * What hides in Thor's beard: an apple, a spoon and a small bird. `play(t)` shows them `t`
 * seconds after he starts to shake it (negative: hidden); `from` is his chin in the scene.
 */
export const BEARD_FINDS = Object.freeze([Object.freeze({ at: 1.2, x: .75, z: .75 }), Object.freeze({ at: 1.9, x: -.8, z: .7 }), Object.freeze({ at: 2.6, x: 0, z: 0 })]);
export function createBeardFinds(THREE, scene, kit) {
  const { mesh, round, box, matte } = kit, gold = lambert(THREE, GOLD, { emissive: 0x2a1a00 });
  const apple = addGroup(THREE, scene, 'Beard apple'), spoon = addGroup(THREE, scene, 'Beard spoon'), bird = addGroup(THREE, scene, 'Beard bird');
  mesh(round, matte(0xd8483a), 0, 0, 0, .13, .125, .13, apple); mesh(box, matte(0x6a9a42), .03, .14, 0, .09, .02, .05, apple);
  mesh(round, gold, 0, 0, .17, .08, .03, .1, spoon); mesh(box, gold, 0, 0, -.06, .035, .025, .34, spoon);
  const blue = matte(0x5aa8e8); mesh(round, blue, 0, 0, 0, .12, .11, .15, bird); mesh(round, blue, 0, .11, .09, .09, .09, .09, bird); mesh(round, cream(kit), 0, -.03, .05, .09, .08, .11, bird); mesh(new THREE.ConeGeometry(.03, .08, 5).rotateX(Math.PI / 2), gold, 0, .1, .2, 1, 1, 1, bird);
  for (const s of [-1, 1]) mesh(round, matte(0x22222a), s * .05, .14, .155, .014, .02, .012, bird);
  const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Beard bird wing', s * .09, .04, 0); mesh(round, matte(0x3f86c8), s * .11, 0, -.02, .13, .02, .09, wing); return { wing, s }; });
  const things = [apple, spoon, bird];
  return {
    /** Seconds after which everything is gone again. */
    end: 5.4,
    play(t, from) {
      things.forEach((thing, i) => {
        const { at, x, z } = BEARD_FINDS[i], u = t - at, size = ease(u / .25) * (1 - ease((t - (i === 2 ? 4.7 : 4.4)) / .6));
        thing.visible = t >= 0 && size > .02; thing.scale.setScalar(Math.max(.02, size));
        if (!thing.visible) return;
        if (i < 2) { // they tumble to the floor and hop once
          const fall = Math.min(1, u / .7), hop = (u - .7) / .45, floor = i ? .08 : .2;
          thing.position.set(from.x + x * Math.min(1, u / 1.15), from.y + (floor - from.y) * fall * fall + arc(hop, .22), from.z + .15 + z * Math.min(1, u / 1.15));
          thing.rotation.set(0, 2.2 * Math.min(1, u / 1.15), i ? 0 : -1.6 * Math.min(1, u / 1.15));
        } else { // the bird flies once round his head and away to the light
          const a = ease(u / 1.9) * TAU, r = .75 * ease(u / .5), up = .62 * ease(u / .7) + 1 * ease((u - 1.5) / .8);
          thing.position.set(from.x + r * Math.sin(a), from.y + up, from.z + .25 + r * Math.cos(a) - .25 * ease(u / .7));
          thing.rotation.set(-.1, a + Math.PI / 2, 0);
          for (const { wing, s } of wings) wing.rotation.z = s * (.2 + .62 * Math.sin(u * 7));
        }
      });
    },
  };
}
const cream = kit => kit.matte(0xf6ead2);
