import { getLanguage } from '../../core/i18n.js';
import { addGroup, paintCanvasTexture } from '../../core/geometry.js';
import { seededRandom } from '../../core/random.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { addMarketClutter } from './market-clutter.js';
import { createGroundMesh } from '../../core/terrain.js';

const roadCenter = z => .47 + .63 * Math.sin(z * .24);
const homeTrack = z => .42 - .52 * z;
const roadEdge = (x, z) => Math.min(
  Math.abs(x - roadCenter(z)) - (.9 + .14 * Math.sin(z)),
  Math.abs(x - homeTrack(z)) - .58 + Math.max(0, -z * .7),
);

export function createMarketRoad({ THREE, scene, kit, sound }, layout) {
  const { mesh, matte, box, facet, round } = kit;
  const random = seededRandom(44);
  const grass = new THREE.Color(0x92b666), shade = new THREE.Color(0x69974f);
  const mud = new THREE.Color(0x7f6d4c);
  const dust = new THREE.Color(0xcaa777), verge = new THREE.Color(0xafb36b);
  scene.add(createGroundMesh(THREE, {
    name: 'Road to market', size: [74, 74], segments: [124, 124],
    tint(x, z, color) {
      const texture = .35 + .31 * Math.sin(x * 1.4) * Math.cos(z * .5);
      const plaza = Math.hypot(x * .77, (z + 2.36) * .73) - 3.28;
      const edge = Math.min(roadEdge(x, z), plaza);
      const grime = Math.max(0, Math.sin(x * 1.91 + z * 1.17) * Math.cos(z * 1.9 - x * .72));
      if (edge < 0) return color.copy(dust).lerp(verge, texture * .13).lerp(mud, .13 + grime ** 2 * .51);
      return color.copy(grass).lerp(shade, texture).lerp(verge, Math.max(0, 1 - edge * 1.65));
    },
  }));
  addMarketClutter(THREE, scene, kit);
  const landscape = addGroup(THREE, scene, 'Roadside countryside');
  const foliage = [0x63934d, 0x7da64b, 0xa3bb64].map(matte);
  const wood = matte(0x764735), boards = matte(0xb37a4e);
  const rock = matte(0xa9a290), moss = matte(0x899453);
  const trunk = new THREE.CylinderGeometry(.11, .23, 2.2, 7);
  for (const [x, z, size] of [[-8, .2, 1], [-8.0, -5.9, 1.13], [8.7, -6.2, 1], [6.9, 4.1, .84], [-7.4, 6, .9], [8.5, -9, 1.25], [-4.9, -9.5, 1]]) {
    const tree = addGroup(THREE, landscape, 'Roadside tree', x, 0, z);
    tree.scale.setScalar(size);
    mesh(trunk, wood, 0, 1.1, 0, 1, 1, 1, tree);
    for (let i = 0; i < 5; i++) {
      const angle = i * 2.4;
      mesh(round, foliage[i % 3], Math.sin(angle) * .57, 2.12 + i * .16, Math.cos(angle) * .45, .76, 1.04, .81, tree);
    }
  }
  for (let i = 0; i < 14; i++) {
    const a = i * Math.PI / 7, distance = 19 + random() * 6;
    mesh(round, foliage[i % 3], Math.sin(a) * distance, -1, Math.cos(a) * distance, 5 + random() * 5, 2.8 + random() * 3.2, 7.5, landscape);
  }
  const flower = [0xe8a3a2, 0xf3d36e, 0xe8e0b5].map(matte);
  for (let i = 0; i < 91; i++) {
    const z = (random() - .5) * 22, x = (random() - .5) * 20;
    if (roadEdge(x, z) < .45 || (z > -8 && z < 2.8 && Math.abs(x) < 6.8)) {
      if (i % 3 === 0) mesh(facet, rock, x, .01, z, .07 + random() * .08, .033, .085, landscape);
      continue;
    }
    const height = .12 + random() * .14;
    mesh(facet, foliage[i % 3], x, height * .42, z, .08, height, .07, landscape).rotation.z = .37;
    if (i % 4 === 0) mesh(facet, flower[i % 3], x, height, z, .095, .065, .09, landscape);
  }
  for (const [x, z] of [[-3.9, 2.8], [-3.55, 1.9], [-3.8, 1.12], [-4.15, .33], [3.3, -4.3], [3.9, -4.55], [4.5, -4.62]]) {
    const boulder = mesh(round, rock, x, .23, z, .55, .34, .48, landscape);
    boulder.rotation.y = random() * 5;
    mesh(facet, moss, x + .12, .47, z, .31, .07, .21, landscape);
  }
  const cloud = matte(0xfff0dd);
  for (const [x, y, z] of [[-9, 7.3, -19], [9, 8.7, -21], [23, 9, -6], [-23, 8, 7], [8, 9, 22]]) {
    for (let i = -1; i <= 1; i++) mesh(round, cloud, x + 1.5 * i, y + .4 * (1 - Math.abs(i)), z, 1.86, .77, 1.3, landscape);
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

  const trade = createTapReaction({
    duration: 2.15,
    apply(t) { bed.rotation.z = Math.sin(t * Math.PI * 4) * pulse(t) ** 2 * .055; },
    rest() { bed.rotation.z = 0; },
  });
  return {
    id: 'cart', object: cart, hit: createHitBox(THREE, cart, { radius: 1.12, y: 1.15 }),
    onTap() { trade.trigger(); sound('cart'); },
    update: trade.update, reset: trade.reset,
  };
}
