import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { ROOM } from './cottage.js';

// What moves in the old woman's cottage (scene 5): the fire and its sparks, the rocking
// chair, her knitting, the wool, the cuckoo clock, the rain and the dream on the window.

const TAU = Math.PI * 2;

/** The fire: layered tongues, glowing embers and rising sparks. update(time, flare) with flare 0 to 1. */
export function createFire(THREE, scene, { x, y, z }) {
  const group = addGroup(THREE, scene, 'Fire', x, y, z), at = new THREE.Matrix4();
  // A tongue of flame: round below, drawn out to a point that leans.
  const shape = new THREE.LatheGeometry([[0, 0], [.6, .05], [.95, .2], [1, .34], [.72, .58], [.34, .82], [0, 1]].map(([r, h]) => new THREE.Vector2(r, h)), 8);
  const paint = color => new THREE.MeshBasicMaterial({ color });
  const outer = paint(0xff7a2a), middle = paint(0xffab3a), core = paint(0xffe28a);
  const tongues = [[outer, .25, .78, -.24, 0], [outer, .28, .95, .06, -.06], [outer, .22, .68, .33, 0], [middle, .18, .6, -.2, .08], [middle, .2, .72, .08, .06], [middle, .15, .5, .3, .07], [core, .11, .42, -.08, .15], [core, .1, .36, .16, .14]].map(([material, r, h, dx, dz], i) => {
    const flame = new THREE.Mesh(shape, material);
    flame.name = 'Flame';
    flame.position.set(dx, 0, dz);
    group.add(flame);
    return { flame, r, h, phase: i * 1.7 };
  });
  const embers = createPainter(THREE), lump = new THREE.IcosahedronGeometry(1, 0);
  for (let i = 0; i < 16; i++) embers.add(lump, [0xff6a2a, 0xc8401e, 0x6a2a20, 0xffa04a][i % 4], { at: [-.48 + (i % 8) * .137, -.03 + (i % 3) * .012, i > 7 ? .2 : .02], scale: [.085, .05, .075] });
  const bed = new THREE.Mesh(embers.geometry(), new THREE.MeshBasicMaterial({ vertexColors: true }));
  bed.name = 'Embers';
  group.add(bed);
  const sparks = new THREE.InstancedMesh(lump, paint(0xffc060), 10);
  sparks.name = 'Sparks';
  sparks.frustumCulled = false;
  group.add(sparks);
  return { object: group,
    update(time, flare = 0) {
      for (const { flame, r, h, phase } of tongues) {
        const lick = .5 + .5 * Math.sin(time * 9 + phase * 2);
        flame.scale.set(r * (1.06 - .12 * lick), h * (.84 + .2 * lick + .5 * flare), r * (1.06 - .12 * lick));
        flame.rotation.set(0, time * .7 + phase, .09 * Math.sin(time * 5.3 + phase));
      }
      for (let i = 0; i < 10; i++) {
        const k = (time * (.35 + .03 * i) + i * .37) % 1, s = (.008 + .012 * flare) * Math.sin(Math.PI * k);
        at.makeScale(s, s, s).setPosition(.3 * Math.sin(i * 2.4) + .07 * Math.sin(time * 3 + i), .3 + 1.15 * k, .12 + .1 * Math.cos(i * 1.9));
        sparks.setMatrixAt(i, at);
      }
      sparks.instanceMatrix.needsUpdate = true;
    } };
}

/** A rocking chair of turned wood with a cushion; its seat is .5 high. `rocker` tips about the floor. */
export function createRockingChair(THREE, scene, { x, z, yaw }) {
  const chair = addGroup(THREE, scene, 'Rocking chair', x, 0, z, yaw), rocker = addGroup(THREE, chair, 'Rocker');
  const wood = createPainter(THREE), box = new THREE.BoxGeometry(1, 1, 1), pole = new THREE.CylinderGeometry(1, 1.15, 1, 7), ball = new THREE.IcosahedronGeometry(1, 1);
  const DARK = 0x6e4a2e, LIGHT = 0x855c3a, put = (shape, color, at, scale, turn) => wood.add(shape, color, { at, scale, turn });
  const runner = new THREE.TorusGeometry(2.1, .045, 5, 12, .84);
  for (const side of [-1, 1]) {
    put(runner, DARK, [side * .5, 2.13, 0], [1, 1, 1], [0, Math.PI / 2, -Math.PI / 2 - .42]);
    put(pole, LIGHT, [side * .5, .28, .38], [.045, .46, .045], [0, 0, 0]);
    put(pole, LIGHT, [side * .5, .28, -.38], [.045, .46, .045], [0, 0, 0]);
    put(pole, LIGHT, [side * .53, .68, .36], [.035, .36, .035]);
    put(box, DARK, [side * .54, .87, .02], [.11, .05, .95]);
    put(ball, DARK, [side * .54, .87, .5], [.075, .05, .075]);
    put(pole, DARK, [side * .48, 1.12, -.56], [.045, 1.32, .045], [-.2, 0, 0]);
    put(ball, DARK, [side * .48, 1.79, -.695], [.065, .07, .065]);
  }
  put(box, DARK, [0, .46, 0], [1.1, .07, .98]);
  for (const [y, z, h] of [[1.62, -.66, .2], [.72, -.48, .09]]) put(box, LIGHT, [0, y, z], [.94, h, .05], [-.2, 0, 0]);
  for (let i = 0; i < 5; i++) put(pole, LIGHT, [-.3 + i * .15, 1.14, -.565], [.02, .8, .02], [-.2, 0, 0]);
  put(box, LIGHT, [0, .2, .38], [.95, .05, .05]);
  put(ball, 0xb8604a, [0, .5, 0], [.5, .06, .46]);
  put(ball, 0xe8c070, [0, 1.12, -.5], [.36, .34, .06], [-.2, 0, 0]);
  wood.mesh('Chair wood', rocker);
  return { chair, rocker };
}

/** Two needles and a striped scarf that hangs from them over her lap, between her hands. */
export function createKnitting(THREE, kit, parent) {
  const group = addGroup(THREE, parent, 'Knitting'), needle = new THREE.CylinderGeometry(.007, .009, .44, 6), points = [], colors = [], index = [], tone = new THREE.Color();
  const needles = [-1, 1].map(side => {
    const stick = addGroup(THREE, group, 'Needle', side * .07, .03, .02);
    kit.mesh(needle, kit.matte(0xd8c8a0), 0, 0, 0, 1, 1, 1, stick).rotation.set(.5, 0, side * 1.05);
    kit.mesh(kit.round, kit.matte(0xa84a3a), side * .17, .09, .05, .016, .016, .016, stick);
    return stick;
  });
  // It falls from the needles, lies on her knees and hangs over them.
  const line = [[0, 0], [-.08, .01], [-.15, .03], [-.19, .06], [-.25, .12], [-.34, .18], [-.42, .2], [-.5, .215], [-.58, .22]];
  line.forEach(([y, z], row) => { for (let i = 0; i < 7; i++) {
    points.push((i - 3) * .05, y + .008 * Math.cos(i * 2.1 + row), z + .01 * Math.cos(i * 2));
    tone.set([0x5a8aa0, 0xf0dfc0, 0xe8a04a][row % 3]); colors.push(tone.r, tone.g, tone.b);
  } });
  for (let row = 0; row < line.length - 1; row++) for (let i = 0; i < 6; i++) { const a = row * 7 + i; index.push(a, a + 7, a + 1, a + 1, a + 7, a + 8); }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(index); geometry.computeVertexNormals();
  const scarf = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  scarf.name = 'Scarf';
  group.add(scarf);
  return { group, click(k) { needles.forEach((stick, i) => { stick.rotation.z = .1 * k * (i ? 1 : -1); stick.rotation.x = .08 * k; }); } };
}

/** A basket of wool; `ball` is the blue one that rolls. */
export function createWool(THREE, scene, kit, x, z) {
  const object = addGroup(THREE, scene, 'Ball of wool', x, 0, z), { mesh, matte, round } = kit;
  const wicker = createPainter(THREE), tube = new THREE.CylinderGeometry(1, .85, 1, 12);
  for (let i = 0; i < 4; i++) wicker.add(tube, i % 2 ? 0xa98652 : 0x8d6e40, { at: [0, .045 + i * .08, 0], scale: [.3 + .012 * i, .085, .3 + .012 * i] });
  wicker.mesh('Wool basket', object);
  const strand = new THREE.TorusGeometry(1, .09, 5, 16);
  const skein = (parent, dx, dy, dz, r, color, light) => {
    mesh(round, matte(color), dx, dy, dz, r, r, r, parent);
    for (let i = 0; i < 4; i++) mesh(strand, matte(light), dx, dy, dz, r * .985, r * .985, r * .985, parent).rotation.set(i * .8, i * 1.1 + .4, 0);
  };
  skein(object, -.1, .36, -.08, .15, 0xe8706a, 0xf08a80);
  skein(object, .12, .37, -.1, .13, 0xe8c070, 0xf2d490);
  const ball = addGroup(THREE, object, 'Wool ball', .02, .41, .12);
  skein(ball, 0, 0, 0, .17, 0x5a8aa0, 0x76a4b8);
  return { object, ball };
}

/** The cuckoo clock: a little house with a pendulum; update(time, k) opens the door and the bird bobs out (k 0 to 1). */
export function createCuckoo(THREE, scene, kit, { x, y, z }) {
  const object = addGroup(THREE, scene, 'Cuckoo clock', x, y, z), { mesh, matte, round, box } = kit;
  const house = createPainter(THREE), disc = new THREE.CylinderGeometry(1, 1, 1, 18), cone = new THREE.ConeGeometry(1, 1, 7);
  house.add(box, 0x7a5032, { at: [0, 0, 0], scale: [.56, .6, .26] }).add(box, 0x2e211b, { at: [0, .2, .125], scale: [.17, .2, .02] });
  for (const side of [-1, 1]) {
    house.add(box, 0x54361f, { at: [side * .19, .42, .03], scale: [.5, .07, .4], turn: [0, 0, side * -.72] });
    for (let i = 0; i < 3; i++) house.add(round, 0x5d8a42, { at: [side * (.1 + i * .09), .5 - i * .09, .23], scale: [.06, .035, .03], turn: [0, 0, side * -.7] });
    house.add(cone, 0x8a6a44, { at: [side * .13, -.72, .02], scale: [.05, .17, .05] }).add(box, 0xb8a070, { at: [side * .13, -.48, .02], scale: [.008, .36, .008] });
  }
  house.add(box, 0x7a5032, { at: [0, .36, 0], scale: [.3, .2, .24] }).add(round, 0xd8504a, { at: [0, .53, .23], scale: [.05, .05, .03] });
  house.add(disc, 0xf8f0dc, { at: [0, -.1, .14], turn: [Math.PI / 2, 0, 0], scale: [.17, .03, .17] });
  for (let i = 0; i < 12; i++) house.add(box, 0x4a3628, { at: [Math.sin(i * TAU / 12) * .14, -.1 + Math.cos(i * TAU / 12) * .14, .158], scale: [.014, i % 3 ? .02 : .035, .006], turn: [0, 0, -i * TAU / 12] });
  for (const [l, a] of [[.08, -1.1], [.115, .5]]) house.add(box, 0x2a2420, { at: [Math.sin(a) * l / 2, -.1 + Math.cos(a) * l / 2, .165], scale: [.016, l, .006], turn: [0, 0, -a] });
  house.mesh('Clock house', object);
  const pendulum = addGroup(THREE, object, 'Pendulum', 0, -.28, .03);
  mesh(box, matte(0xb8a070), 0, -.17, 0, .014, .34, .014, pendulum);
  mesh(disc, matte(0xd8b060), 0, -.36, 0, .07, .02, .07, pendulum).rotation.x = Math.PI / 2;
  const flap = addGroup(THREE, object, 'Clock door', -.085, .2, .14);
  mesh(box, matte(0xc8604a), .085, 0, 0, .17, .2, .015, flap);
  const bird = addGroup(THREE, object, 'Cuckoo', 0, .18, .02);
  mesh(round, matte(0x5a8aa0), 0, 0, 0, .05, .055, .08, bird);
  mesh(round, matte(0x6a9ab0), 0, .06, .05, .042, .042, .042, bird);
  mesh(cone, matte(0xf2a13a), 0, .058, .105, .016, .05, .016, bird).rotation.x = Math.PI / 2;
  for (const side of [-1, 1]) mesh(round, matte(0x1f1b20), side * .03, .07, .075, .009, .01, .009, bird);
  return { object,
    update(time, k = 0, call = 0) {
      pendulum.rotation.z = .24 * Math.sin(time * 3.1);
      flap.rotation.y = -1.8 * k;
      bird.visible = k > .02;
      bird.position.z = .02 + .25 * k;
      bird.rotation.x = .35 * call;
    } };
}

/** Rain past the window and the door, one instanced mesh. update(time, strength 0 to 1). */
export function createRain(THREE, scene, count = 48) {
  const drops = new THREE.InstancedMesh(new THREE.BoxGeometry(.012, .34, .012), new THREE.MeshBasicMaterial({ color: 0x9ab0d4 }), count), at = new THREE.Matrix4();
  drops.name = 'Rain';
  drops.frustumCulled = false;
  scene.add(drops);
  const V = ROOM.window, O = ROOM.door, rows = Array.from({ length: count }, (_, i) => {
    const spot = (i * .618) % 1, deep = (i * .37) % 1;
    return i % 2 ? [V.x + (spot - .5) * 3.4, V.z - .5 - deep * 1.6, .2] : [O.x - .5 - deep * 1.8, O.z + (spot - .5) * 3, 0];
  });
  return { object: drops,
    update(time, strength = 1) {
      rows.forEach(([x, z, low], i) => {
        const k = (time * (1.5 + .2 * (i % 3)) + i * .37) % 1, s = (i * .731) % 1 < strength ? 1 : 0;
        at.makeScale(s, s, s).setPosition(x + .1 * k, low + 3.5 * (1 - k), z);
        drops.setMatrixAt(i, at);
      });
      drops.instanceMatrix.needsUpdate = true;
    } };
}

/** His dream on the window glass: a sunny pond with a duckling gliding over it. show(k, time). */
export function createDream(THREE, scene, kit) {
  const V = ROOM.window, group = addGroup(THREE, scene, 'Dream pond', V.x, V.sill + V.h * .5, V.z + .13);
  const clear = (color, opacity = .8) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
  const disc = new THREE.CircleGeometry(1, 30), paints = [];
  const flat = (shape, color, x, y, z, sx, sy, opacity, parent = group) => {
    const material = clear(color, opacity);
    paints.push([material, opacity]);
    const mesh = kit.mesh(shape, material, x, y, z, sx, sy, 1, parent);
    mesh.name = 'Dream';
    mesh.renderOrder = Math.round(z * 1000);
    return mesh;
  };
  [[1.02, .84, .16], [.97, .79, .25], [.92, .74, .85]].forEach(([w, h, o], i) => flat(disc, i < 2 ? 0xfff0c0 : 0xbfe6f6, 0, 0, i * .001, w, h, o));
  flat(disc, 0xfff2b0, .45, .4, .004, .15, .15, .95);
  flat(disc, 0xffffff, -.35, .42, .004, .2, .06, .8); flat(disc, 0xffffff, -.22, .46, .005, .13, .07, .8);
  flat(disc, 0x8cc47a, -.42, .02, .006, .42, .13, .9); flat(disc, 0x7ab56c, .4, .0, .007, .46, .15, .9);
  flat(disc, 0x62b4d8, 0, -.3, .008, .8, .36, .95); flat(disc, 0x8ccbe6, .1, -.22, .009, .55, .16, .7);
  for (const [x, h] of [[-.72, .34], [-.66, .44], [-.6, .3], [.67, .4], [.73, .3]]) { flat(kit.box, 0x5a9a58, x, -.22 + h / 2, .012, .018, h, .95); flat(disc, 0x8a5a3a, x, -.2 + h, .013, .022, .055, .95); }
  for (const [x, y, r] of [[-.4, -.42, .1], [.38, -.47, .09]]) { flat(disc, 0x6fb86a, x, y, .012, r, r * .4, .95); flat(disc, 0xf6a8c0, x + .02, y + .03, .013, .035, .028, .95); }
  const ring = new THREE.RingGeometry(.92, 1, 26), ripples = [0, 1, 2].map(() => flat(ring, 0xffffff, 0, -.27, .014, .2, .07, .6));
  const duck = addGroup(THREE, group, 'Dream duckling', 0, -.2, .016);
  flat(disc, 0xa9a49c, 0, 0, 0, .15, .095, 1, duck); flat(disc, 0x8f8a84, -.03, .015, .001, .085, .05, 1, duck);
  flat(disc, 0xb9b4ac, .11, .12, .002, .075, .07, 1, duck); flat(disc, 0xf2a13a, .195, .11, .001, .042, .018, 1, duck);
  flat(disc, 0x2a2426, .13, .135, .003, .013, .015, 1, duck);
  return { group,
    show(k, time) {
      group.visible = k > .02;
      if (!group.visible) return;
      group.scale.setScalar(.75 + .25 * k);
      for (const [material, opacity] of paints) material.opacity = opacity * k;
      const x = .36 * Math.sin(time * .5), way = Math.cos(time * .5);
      duck.position.set(x, -.2 + .012 * Math.sin(time * 2.4), .016);
      duck.scale.x = Math.sign(way) * Math.min(1, .25 + Math.abs(way) * 3);
      ripples.forEach((one, i) => { const u = (time * .4 + i / 3) % 1; one.position.x = x; one.scale.set(.14 + .3 * u, .04 + .1 * u, 1); one.material.opacity = .6 * k * (1 - u); });
    } };
}

/** The hen's nest: a wicker basket with straw spilling over its rim. */
export function createNest(THREE, scene, kit, { x, z }) {
  const nest = addGroup(THREE, scene, 'Hen’s basket', x, 0, z), paint = createPainter(THREE);
  const tube = new THREE.CylinderGeometry(1, .92, 1, 16), straw = new THREE.BoxGeometry(1, 1, 1);
  for (let i = 0; i < 5; i++) paint.add(tube, i % 2 ? 0xb8945a : 0x9a7844, { at: [0, .05 + i * .09, 0], scale: [.6 + i * .035, .095, .6 + i * .035] });
  paint.add(new THREE.TorusGeometry(.74, .05, 6, 20), 0xa98650, { at: [0, .47, 0], turn: [Math.PI / 2, 0, 0] });
  paint.add(tube, 0xe0c46a, { at: [0, .43, 0], scale: [.7, .06, .7] });
  for (let i = 0; i < 54; i++) {
    const a = i * 2.4, r = .32 + .42 * ((i * .37) % 1);
    paint.add(straw, [0xe8d080, 0xd8b85a, 0xf0dc98][i % 3], { at: [Math.sin(a) * r, .48 + .03 * (i % 3), Math.cos(a) * r], turn: [.25 * Math.sin(i), a + 1.2 + .5 * Math.sin(i * 1.7), 0], scale: [.025, .018, .3 + .1 * (i % 3)] });
  }
  paint.mesh('Nest', nest);
  return nest;
}
