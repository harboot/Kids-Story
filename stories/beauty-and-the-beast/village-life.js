import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth } from '../../core/story-timeline.js';

// What makes the village look lived in: flower boxes under the windows, bunting over the square,
// lamp posts, a hay cart, barrels and crates, chimney smoke, a windmill on its hill and a cat.
const TAU = Math.PI * 2, WOOD = 0x8a6040, DARK = 0x5f4434;
const at = (b, x, y, z) => { const c = Math.cos(b.yaw), s = Math.sin(b.yaw); return [b.x + x * c + z * s, y, b.z - x * s + z * c]; };

export const LIFE = Object.freeze({ cart: Object.freeze({ x: 6.6, z: 5.2, yaw: -.7 }), cat: Object.freeze({ x: -5.35, z: -3.9, yaw: .7 }), mill: Object.freeze({ x: -17, z: -33, yaw: .45 }) });

export function createVillageLife(THREE, scene, kit, sound, { buildings, batch }) {
  const { mesh, box, round, matte } = kit, life = addGroup(THREE, scene, 'Village life'), targets = [];
  // Flower boxes under the lower windows: one mesh.
  const boxes = createPainter(THREE), ball = new THREE.IcosahedronGeometry(1, 0), cube = new THREE.BoxGeometry(1, 1, 1);
  for (const b of buildings) for (const wx of [-1.19, 1.19]) {
    boxes.add(cube, WOOD, { at: at(b, wx, .99, 2.05), turn: [0, b.yaw, 0], scale: [.92, .17, .24] });
    for (let i = 0; i < 7; i++) { const x = wx - .36 + i * .12, p = at(b, x, 1.12 + .03 * (i % 2), 2.06 + .05 * (i % 3 - 1)); boxes.add(ball, 0x5f9850, { at: [p[0], p[1] - .03, p[2]], scale: [.085, .07, .085] }); boxes.add(ball, [0xe4687c, 0xf7d069, 0xfff3ea, 0xb98ad4][(i + Math.round(b.x)) & 3], { at: [p[0], p[1] + .05, p[2]], scale: [.06, .05, .06] }); }
  }
  boxes.mesh('Window flower boxes', life, { flatShading: true });
  // Lamp posts at the corners of the square, and bunting from post to post.
  const posts = [[-5.6, -5.2], [5.5, -5.2], [6.3, 6.1], [-6, 6.1]], iron = createPainter(THREE), pole = new THREE.CylinderGeometry(.05, .075, 1, 8), cone = new THREE.ConeGeometry(.2, .2, 6);
  for (const [x, z] of posts) { iron.add(pole, 0x4b4f52, { at: [x, 1.75, z], scale: [1, 3.5, 1] }); iron.add(cube, 0xffe0a0, { at: [x, 3.62, z], scale: [.2, .3, .2] }); iron.add(cone, 0x3e4245, { at: [x, 3.87, z] }); iron.add(cube, 0x3e4245, { at: [x, 3.45, z], scale: [.27, .05, .27] }); iron.add(ball, 0x6b6f70, { at: [x, .1, z], scale: [.16, .12, .16] }); }
  const flags = [], line = createPainter(THREE), from = new THREE.Vector3(), to = new THREE.Vector3(), up = new THREE.Vector3(0, 0, 1), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0]]) {
    const way = u => [posts[a][0] + (posts[b][0] - posts[a][0]) * u, 3.4 - 1.5 * (u - u * u) * 1.15, posts[a][1] + (posts[b][1] - posts[a][1]) * u], yaw = Math.atan2(posts[b][0] - posts[a][0], posts[b][1] - posts[a][1]);
    for (let i = 0; i < 20; i++) {
      from.set(...way(i / 20)); to.set(...way((i + 1) / 20)); q.setFromUnitVectors(up, to.clone().sub(from).normalize()); e.setFromQuaternion(q, 'YXZ');
      line.add(cube, 0xe9dcc0, { at: from.clone().add(to).multiplyScalar(.5).toArray(), turn: [e.x, e.y, 0], scale: [.016, .016, from.distanceTo(to)] });
      const p = way((i + .5) / 20); flags.push({ p: [p[0], p[1] - .17, p[2]], r: [0, yaw + Math.PI / 2, Math.PI], s: [.15, .32, .02], c: [0xe4687c, 0xf7d069, 0x6fb0a8, 0xfaf0dc][i % 4] });
    }
  }
  iron.mesh('Lamp posts', life, { flatShading: true }); line.mesh('Bunting line', life); batch(THREE, life, new THREE.ConeGeometry(1, 1, 4), 'Bunting', flags);
  // A hay cart, with barrels and crates beside it.
  const { cart: C } = LIFE, cart = addGroup(THREE, life, 'Hay cart', C.x, 0, C.z, C.yaw), load = createPainter(THREE), wheel = new THREE.TorusGeometry(.42, .05, 6, 18);
  load.add(cube, WOOD, { at: [0, .62, 0], scale: [1.25, .1, 1.9] });
  for (const s of [-1, 1]) { load.add(cube, 0x9c7049, { at: [s * .62, .86, 0], turn: [0, 0, -s * .14], scale: [.07, .44, 1.9] }); load.add(wheel, DARK, { at: [s * .74, .45, -.15], turn: [0, Math.PI / 2, 0] }); for (let i = 0; i < 4; i++) load.add(cube, WOOD, { at: [s * .74, .45, -.15], turn: [i * Math.PI / 4, 0, 0], scale: [.05, .8, .045] }); load.add(cube, WOOD, { at: [s * .36, .5, 1.5], turn: [.16, 0, 0], scale: [.07, .07, 1.5] }); }
  load.mesh('Cart frame', cart, { flatShading: true });
  const hay = addGroup(THREE, cart, 'Hay', 0, .68, 0), straw = createPainter(THREE); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .5 * Math.sqrt(i / 26); straw.add(ball, [0xe8c766, 0xd8b04c, 0xf2d987][i % 3], { at: [Math.sin(a) * r, .2 + .36 * (1 - i / 26), Math.cos(a) * r * 1.5], turn: [a, a, 0], scale: [.27, .2, .3] }); } straw.mesh('Straw', hay, { flatShading: true });
  const goods = createPainter(THREE), barrel = new THREE.CylinderGeometry(.27, .27, .36, 12), belly = new THREE.CylinderGeometry(.27, .33, .18, 12);
  for (const [x, z] of [[-5.9, -4.3], [5.5, -3.9], [-5.9, 1.1]]) { goods.add(belly, WOOD, { at: [x, .5, z] }); goods.add(belly, 0x9c7049, { at: [x, .32, z], turn: [Math.PI, 0, 0] }); goods.add(barrel, 0x7b5638, { at: [x, .41, z], scale: [.99, 2, .99] }); for (const y of [.14, .41, .68]) goods.add(barrel, 0x5a5c5c, { at: [x, y, z], scale: [y === .41 ? 1.24 : 1.06, .1, y === .41 ? 1.24 : 1.06] }); }
  for (const [x, z, t] of [[5.9, -3.1, .3], [-5.2, 4.2, -.2], [-5.7, 3.7, .5]]) { goods.add(cube, 0xb58a5a, { at: [x, .25, z], turn: [0, t, 0], scale: [.6, .5, .5] }); for (const y of [.1, .25, .4]) goods.add(cube, 0x8f6a42, { at: [x, y, z], turn: [0, t, 0], scale: [.63, .04, .53] }); for (let i = 0; i < 6; i++) goods.add(ball, [0xd9553f, 0xe98f3c, 0x8fb04a][(i + Math.round(x)) % 3 & 3] ?? 0xd9553f, { at: [x + Math.sin(i) * .17, .53, z + Math.cos(i * 1.7) * .13], scale: [.1, .09, .1] }); }
  goods.mesh('Barrels and crates', life, { flatShading: true });
  // Smoke from four chimneys: one pool.
  const smoke = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: .55, depthWrite: false }), 24), dummy = new THREE.Object3D(), flues = buildings.slice(0, 4).map(b => at(b, 1.12, 5.2, -.65)); smoke.name = 'Chimney smoke'; smoke.frustumCulled = false; life.add(smoke);
  // The windmill on its hill, far away, turning slowly.
  const { mill: M } = LIFE, mill = addGroup(THREE, life, 'Windmill', M.x, 0, M.z, M.yaw), tower = createPainter(THREE); mill.scale.setScalar(1.5);
  tower.add(new THREE.SphereGeometry(7, 14, 8), 0x93bd78, { at: [0, -4.2, 0], scale: [1.3, .8, 1.3] }); tower.add(new THREE.CylinderGeometry(1, 1.5, 4.6, 8), 0xf1e2c4, { at: [0, 3.4, 0] }); tower.add(new THREE.ConeGeometry(1.25, 1.4, 8), 0xa65a48, { at: [0, 6.4, 0] }); tower.add(cube, DARK, { at: [0, 2.1, 1.32], scale: [.7, 1.4, .2] }); tower.add(cube, 0x739aa7, { at: [0, 4.1, 1.14], scale: [.45, .5, .2] });
  tower.mesh('Windmill tower', mill, { flatShading: true });
  const sails = addGroup(THREE, mill, 'Windmill sails', 0, 5.6, 1.35), cloth = createPainter(THREE); for (let i = 0; i < 4; i++) { const a = i * TAU / 4, s = Math.sin(a), c = Math.cos(a); cloth.add(cube, DARK, { at: [s * 1.5, c * 1.5, 0], turn: [0, 0, -a], scale: [.1, 3, .1] }); cloth.add(cube, 0xfaf0dc, { at: [s * 1.75 + c * .3, c * 1.75 - s * .3, .02], turn: [0, 0, -a], scale: [.52, 2.2, .04] }); } cloth.mesh('Sail cloth', sails, { flatShading: true });
  // A ginger cat on a barrel by the bookshop.
  const { cat: K } = LIFE, cat = addGroup(THREE, life, 'Village cat', K.x, .05, K.z, K.yaw), fur = matte(0xd98a48), pale = matte(0xfbeedb), ink = matte(0x3b302c);
  mesh(box, matte(0x8f6a42), 0, .3, 0, .62, .6, .5, cat);
  const body = addGroup(THREE, cat, 'Cat body', 0, .6, 0); mesh(round, fur, 0, .15, -.06, .15, .16, .24, body); mesh(round, pale, 0, .14, .1, .1, .12, .1, body); for (const s of [-1, 1]) mesh(round, pale, s * .07, .035, .17, .045, .035, .075, body);
  const head = addGroup(THREE, body, 'Cat head', 0, .36, .15); mesh(round, fur, 0, 0, 0, .125, .11, .11, head); mesh(round, pale, 0, -.035, .09, .055, .04, .04, head); mesh(round, matte(0xd97b78), 0, -.012, .13, .014, .01, .01, head); for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(.045, .09, 4), fur, s * .075, .11, 0, 1, 1, .6, head); mesh(round, ink, s * .048, .018, .098, .016, .02, .01, head); }
  const tail = addGroup(THREE, body, 'Cat tail', 0, .08, -.26); for (let i = 0; i < 5; i++) mesh(round, i > 3 ? pale : fur, .03 * i, .02 + .035 * i * i * .35, -.05 * i, .045, .045, .05, tail);

  const clocks = { cart: 9, cat: 9, mill: 9 }; let time = 0, spin = 0;
  targets.push({ id: 'hay-cart', object: cart, hit: createHitBox(THREE, cart, { radius: 1.1, y: .9 }), onTap() { clocks.cart = 0; sound('hay'); } }, { id: 'cat', object: cat, hit: createHitBox(THREE, cat, { radius: .6, y: .8 }), onTap() { clocks.cat = 0; sound('meow'); } }, { id: 'windmill', object: mill, hit: createHitBox(THREE, mill, { radius: 3.4, y: 4.4 }), onTap() { clocks.mill = 0; sound('breeze'); } });
  const puff = () => { for (let i = 0; i < 24; i++) { const [x, y, z] = flues[i % 4], u = (time * .16 + Math.floor(i / 4) / 6 + (i % 4) * .07) % 1, s = (.12 + .34 * u) * smooth(u * 6) * (1 - smooth((u - .7) / .3)); dummy.position.set(x + .9 * u + .1 * Math.sin(time + i), y + .3 + 2.3 * u, z + .2 * u); dummy.scale.setScalar(Math.max(.001, s)); dummy.updateMatrix(); smoke.setMatrixAt(i, dummy.matrix); } smoke.instanceMatrix.needsUpdate = true; };
  return { targets,
    update(dt) {
      time += dt; for (const name in clocks) clocks[name] += dt;
      const jump = hold(clocks.cart, [0, 1.5], .6), purr = hold(clocks.cat, [0, 2.2], .7), wind = hold(clocks.mill, [0, 3], 1);
      hay.position.y = .68 + .13 * jump * Math.abs(Math.sin(clocks.cart * 4.5)); cart.rotation.z = .025 * jump * Math.sin(clocks.cart * 7);
      tail.rotation.y = .35 * Math.sin(time * 1.1); tail.rotation.z = .5 * purr * Math.sin(time * 4); body.scale.y = 1 + .12 * purr + .015 * Math.sin(time * 1.8); head.rotation.y = .5 * Math.sin(time * .5) * (1 - purr); head.rotation.z = .25 * purr * Math.sin(time * 2.4);
      spin += dt * (.35 + 1.6 * wind); sails.rotation.z = -spin; puff();
    },
    reset() { time = spin = 0; for (const name in clocks) clocks[name] = 9; this.update(0); } };
}
