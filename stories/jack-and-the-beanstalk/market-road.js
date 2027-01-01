import { getLanguage } from '../../core/i18n.js';
import { addGroup, paintCanvasTexture } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { addMarketClutter } from './market-clutter.js';
import { hash2, pickTone } from '../../core/terrain.js';
import { createCountryside, leafBall } from './farm-land.js';
import { marketFairGround } from './market-fair.js';

const roadCenter = z => -.5 + .5 * Math.sin(z * .2);
const homeTrack = z => .42 - .52 * z;
const PLAZA = { x: .4, z: -2.5, rx: 5.6, rz: 4.9 };
//   the houses of the little town: x, z, yaw, width, depth, storey height, wall, roof
const HOUSES = [[-17.5, 1.5, 1.45, 3.4, 3, 2, 0xf1dcb4, 0xa9563f], [-17, -5.2, 1.2, 3, 3.2, 2.3, 0xe9c9a2, 0x8c5a4c], [-14.6, -11, .9, 3.6, 3, 2, 0xf6e9cf, 0xb8654a], [-10.2, -15, .55, 3.1, 3.2, 2.4, 0xdfc3a0, 0x7d6a66],
  [-5.2, -17.4, .25, 3.5, 3, 2.1, 0xf3d8a6, 0xa9563f], [-.4, -18.2, .05, 2.9, 3.2, 2.5, 0xe7d9c2, 0x9a5b48], [4.3, -17.9, -.2, 3.6, 3, 2, 0xefcaa0, 0xb8654a], [9.3, -15.6, -.5, 3.2, 3.2, 2.3, 0xf6e9cf, 0x7d6a66],
  [13.6, -11.9, -.85, 3.4, 3, 2.1, 0xf1dcb4, 0xa9563f], [16.8, -6.4, -1.15, 3.1, 3.1, 2.4, 0xe3c6a6, 0x8c5a4c], [18, .2, -1.45, 3.5, 3, 2, 0xf3d8a6, 0xb8654a]];

/** The town round the square: houses of stone and timber whose upper floors lean out, each a little different. */
function addTown(THREE, parent) {
  const town = createPainter(THREE), box = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.IcosahedronGeometry(1, 0), leaf = leafBall(THREE, 0), OAK = 0x6b4938;
  const roof = new THREE.CylinderGeometry(1, 1, 1, 3).rotateX(-Math.PI / 2).translate(0, .5, 0).scale(1 / Math.sqrt(3), 1 / 1.5, 1); // one wide, one high, one deep, standing on y 0
  for (const [n, [x, z, yaw, w, d, storey, wall, tiles]] of HOUSES.entries()) {
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    const part = (shape, color, [dx, dy, dz], scale, roll = 0, spin = 0) => town.add(shape, color, { at: [x + dx * cos + dz * sin, dy, z + dz * cos - dx * sin], turn: [0, yaw + spin, roll], scale });
    const front = d / 2, top = storey + 1.9, ledge = front + .22;
    part(box, 0xa79c88, [0, storey / 2, 0], [w, storey, d]);
    for (let k = 0; k < 14; k++) { const h = hash2(k, n); part(box, pickTone([0x978c79, 0xb7ac97, 0x8a806f], h), [-w / 2 + .2 + (k % 7) * (w - .4) / 6, .2 + Math.floor(k / 7) * .3 + .3 * h * (storey > 2.2), front + .015], [.38, .17, .04]); }
    part(box, wall, [0, storey + .95, .1], [w + .3, 1.9, d + .24]);
    for (let k = 0; k <= 4; k++) part(box, OAK, [-w / 2 - .09 + k * (w + .18) / 4, storey + .95, ledge + .01], [.11, 1.9, .05]);
    for (const y of [storey + .05, storey + .98, top - .05]) part(box, OAK, [0, y, ledge + .015], [w + .32, .12, .06]);
    for (const side of [-1, 1]) part(box, OAK, [side * (w * .375 + .03), storey + .5, ledge + .012], [.08, 1.1, .05], side * .75);
    part(roof, tiles, [0, top, .1], [w + .8, 1.5 + .3 * (n % 3), d + .7]);
    part(roof, wall, [0, top, .1], [w + .2, (1.5 + .3 * (n % 3)) * .74, d + .74]);
    part(box, OAK, [0, top + .5, d / 2 + .5], [.1, 1, .04]);
    part(box, 0x8f7264, [(n % 2 ? 1 : -1) * w * .27, top + 1.15, -d * .2], [.42, 1.3, .42]);
    part(box, 0x4f3a30, [n % 2 ? -.5 : .5, .82, front + .03], [.85, 1.64, .07]);
    part(box, pickTone([0x4f7f76, 0x9a4a40, 0x5a6d96, 0xa8793c], hash2(n, 4)), [n % 2 ? -.5 : .5, .78, front + .07], [.7, 1.5, .05]);
    const glass = (px, y, pz, size) => { part(box, 0xf3e6c8, [px, y, pz], [size + .12, size * 1.25 + .12, .05]); part(box, 0x86b4bd, [px, y, pz + .02], [size, size * 1.25, .05]); part(box, 0xf3e6c8, [px, y, pz + .05], [.04, size * 1.25, .03]); part(box, 0xf3e6c8, [px, y, pz + .05], [size, .04, .03]); };
    glass(n % 2 ? .75 : -.75, 1.15, front + .03, .62);
    for (const px of [-w * .26, w * .26]) {
      glass(px, storey + 1.42, ledge + .03, .5);
      part(box, 0x8d5c40, [px, storey + 1.02, ledge + .12], [.72, .13, .2]);
      for (let k = 0; k < 5; k++) { part(leaf, 0x6f9f4c, [px - .28 + k * .14, storey + 1.12, ledge + .14], [.1, .09, .09]); part(ball, [0xe86a6a, 0xf6c658, 0xf2a0b6][(k + n) % 3], [px - .24 + k * .12, storey + 1.18, ledge + .19], [.05, .05, .05]); }
    }
    part(box, 0xc98d4a, [n % 2 ? .6 : -.6, storey - .25, front + .5], [.5, .4, .05], 0, Math.PI / 2); // a shop sign on its arm
    part(box, 0x4a4544, [n % 2 ? .6 : -.6, storey - .02, front + .36], [.04, .04, .7]);
  }
  town.mesh('Town houses', addGroup(THREE, parent, 'Market town'), { flatShading: true });
}

export function createMarketRoad({ THREE, scene, kit, sound }, layout) {
  const { mesh, matte, box, facet, round } = kit;
  const inPlaza = (x, z) => Math.hypot((x - PLAZA.x) / PLAZA.rx, (z - PLAZA.z) / PLAZA.rz);
  const onRoad = (x, z) => (z > -2 ? Math.abs(x - roadCenter(z)) - (1.25 + .12 * Math.sin(z)) : 9), onTrack = (x, z) => (z > 0 && z < 17 ? Math.abs(x - homeTrack(z)) - .62 : 9);
  const { clouds } = createCountryside(THREE, scene, {
    name: 'Road to market ground', road: roadCenter, church: [7, -27], tufts: 1500,
    dirt(x, z, grain) {
      const edge = .16 * (grain - .5), way = Math.min(1, Math.max(0, (edge - Math.min(onRoad(x, z), onTrack(x, z))) * 2.6 + .5)), square = Math.min(1, Math.max(0, (1.06 + edge - inPlaza(x, z)) * 7));
      const ring = Math.min(1, Math.max(0, 1.2 - Math.abs(Math.hypot(x, z) - 14.4) / 1.3)) * (z < 2 ? 1 : 0); // the lane before the houses
      return [Math.max(way, square, ring * .85), Math.max(way * .5 * Math.max(0, 1 - Math.abs(Math.abs(x - roadCenter(z)) - .6) * 5), square * (grain > .68 ? .35 : 0))];
    },
    open: (x, z, h) => Math.min(onRoad(x, z), onTrack(x, z)) > .2 + .3 * h && inPlaza(x, z) > 1.1 && !marketFairGround(x, z) && Math.hypot(x - layout.cart.x, z - layout.cart.z) > 1.4 && Math.hypot(x - layout.pouch.x, z - layout.pouch.z) > .6 && !(z < 2 && Math.abs(Math.hypot(x, z) - 14.4) < 1.2) && (z > 1 || Math.hypot(x, z) < 14),
    orchard: [[-9.4, 3.6, 4.6], [-10.6, -8.4, 4.8], [10.4, -9.4, 4.7], [10.2, 4.3, 4.4], [-8.6, 9.2, 4.5], [8.4, 10.6, 4.2], [-14, 7.6, 5], [14.4, 7.2, 4.8], [-4.6, 14.5, 4.4], [5.8, 16, 4.6]],
    fences: [[[-5.2, 7.4], [-9.6, 7], [-12.4, 4.6]], [[4.4, 7.6], [9.2, 7.2], [12.6, 4.4]]],
  });
  addTown(THREE, scene);
  addMarketClutter(THREE, scene, kit);
  const landscape = addGroup(THREE, scene, 'Roadside countryside');
  const wood = matte(0x764735), boards = matte(0xb37a4e), rock = [0xa9a290, 0xb9b3a2, 0x97907f].map(matte), moss = matte(0x899453);
  for (const [n, [x, z]] of [[-3.9, 2.8], [-3.55, 3.2], [-4.15, .33], [3.3, 4.9], [-2.9, 7.4], [2.9, 8.6]].entries()) {
    mesh(round, rock[n % 3], x, .16, z, .42, .28, .36, landscape).rotation.y = n * 1.7;
    mesh(facet, rock[(n + 1) % 3], x + .42, .08, z + .16, .18, .13, .17, landscape);
    mesh(facet, moss, x + .08, .38, z, .24, .06, .17, landscape);
  }

  const { x: sx, z: sz } = layout.sign;
  const sign = addGroup(THREE, landscape, 'Market sign', sx, 0, sz, .12);
  mesh(box, wood, 0, .81, 0, .18, 1.62, .17, sign);
  mesh(box, boards, .04, 1.51, .06, 1.3, .31, .11, sign);
  mesh(facet, boards, .76, 1.51, .06, .3, .23, .112, sign);
  const label = paintCanvasTexture(THREE, globalThis.document, 256, 64, (ink, width, height) => {
    ink.fillStyle = '#fff0be';
    ink.font = 'bold 42px sans-serif';
    ink.textAlign = 'center';
    ink.textBaseline = 'middle';
    ink.fillText(getLanguage() === 'id' ? 'PASAR' : 'MARKET', width / 2, height / 2 + 1);
  });
  if (label) {
    const lettering = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .3), new THREE.MeshBasicMaterial({
      map: label, alphaTest: .5, side: THREE.DoubleSide,
    }));
    lettering.position.set(.04, 1.51, .123);
    sign.add(lettering);
  }

  const { x, z } = layout.cart;
  const cart = addGroup(THREE, scene, 'Trader’s cart', x, 0, z, -.36);
  const bed = addGroup(THREE, cart, 'Cart platform', 0, .63, 0);
  const iron = matte(0x57464b);
  const canvas = [matte(0xf4d396), matte(0xad6256)];
  mesh(box, wood, 0, 0, 0, 1.53, .18, 1.99, bed);
  for (const side of [-1, 1]) {
    mesh(box, boards, .73 * side, .2, 0, .11, .38, 1.98, bed);
    mesh(box, wood, .48 * side, -.09, 1.17, .105, .12, .64, bed).rotation.x = -.16;
    for (const end of [-1, 1]) {
      mesh(box, wood, .7 * side, .86, .83 * end, .091, 1.56, .091, bed);
    }
    const wheel = addGroup(THREE, cart, 'Cart wheel', .81 * side, .5, .15);
    wheel.rotation.y = Math.PI / 2;
    mesh(new THREE.TorusGeometry(.445, .055, 6, 16), iron, 0, 0, 0, 1, 1, 1, wheel);
    mesh(round, boards, 0, 0, 0, .14, .14, .11, wheel);
    for (let i = 0; i < 4; i++) mesh(box, boards, 0, 0, 0, .055, .84, .075, wheel).rotation.z = i * Math.PI / 4;
  }
  for (let i = 0; i < 7; i++) {
    const stripe = mesh(box, canvas[i % 2], (i - 3) * .235, 1.63, 0, .24, .10, 2.13, bed);
    stripe.rotation.x = -.12;
    mesh(box, canvas[i % 2], (i - 3) * .235, 1.46, 1.04, .238, .20, .045, bed);
  }
  for (const [x, z, height] of [[-.38, -.4, .34], [.28, -.45, .45], [.21, .43, .31]]) {
    mesh(box, boards, x, .09 + height / 2, z, .47, height, .48, bed);
    for (const direction of [-1, 1]) mesh(box, wood, x + direction * .17, .09 + height / 2, z + .25, .055, height, .035, bed);
  }

  // His wonders: a lantern, rolled carpets, a kettle and bottles that hang from the roof.
  const gold = matte(0xe2b348), glass = [0x79b0a8, 0xb585b4, 0xd98a5a].map(matte);
  for (const [k, px] of [-.48, -.22, .2, .46].entries()) {
    mesh(box, wood, px, 1.36, .92, .014, .2, .014, bed);
    mesh(round, glass[k % 3], px, 1.2, .92, .055, .075, .055, bed);
    mesh(box, gold, px, 1.28, .92, .03, .05, .03, bed);
  }
  for (const [k, color] of [0xb04a44, 0x4f7f8c, 0xd0973f].entries()) {
    const roll = mesh(new THREE.CylinderGeometry(.085, .085, 1.5, 10), matte(color), -.5 + k * .17, .2 + .1 * (k % 2), .1, 1, 1, 1, bed);
    roll.rotation.x = Math.PI / 2;
    mesh(new THREE.CylinderGeometry(.088, .088, .06, 10), gold, -.5 + k * .17, .2 + .1 * (k % 2), .78, 1, 1, 1, bed).rotation.x = Math.PI / 2;
  }
  mesh(round, matte(0xb5713f), .5, .42, .62, .13, .12, .13, bed);
  mesh(box, matte(0xb5713f), .5, .55, .62, .05, .05, .05, bed);

  const trade = createTapReaction({
    duration: 2.15,
    apply(t) { bed.rotation.z = Math.sin(t * Math.PI * 4) * pulse(t) ** 2 * .055; },
    rest() { bed.rotation.z = 0; },
  });
  let time = 0;
  return {
    id: 'cart', object: cart, hit: createHitBox(THREE, cart, { radius: 1.12, y: 1.15 }),
    onTap() { trade.trigger(); sound('cart'); },
    update(dt) { trade.update(dt); time += dt; clouds.rotation.y = time * .0012; },
    reset() { trade.reset(); time = clouds.rotation.y = 0; },
  };
}
