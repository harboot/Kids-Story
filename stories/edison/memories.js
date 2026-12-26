import { addGroup } from '../../core/geometry.js';
import { hash2 } from '../../core/terrain.js';
import { createInstances, createReaction, lambert } from './props.js';

// The night of 21 October 1929: the memories floating in the room, the lamps strung overhead
// and the lit houses and puddles outside, after the rain.
const SPOTS = Object.freeze([[-3.4, 3.2], [-1.15, 3.75], [1.15, 3.75], [3.4, 3.2]]);

/** `show` 0..1 brings the boy, the train, the phonograph and the egg nest out one after another. */
export function createMemories(THREE, scene, kit, { z, sound = () => {} }) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Memories', 0, 0, z);
  const bubble = new THREE.MeshBasicMaterial({ color: 0xffe9b0, transparent: true, opacity: .34, depthWrite: false });
  const white = matte(0xfaf4e4), brown = matte(0x8a5a36), red = matte(0xc2463a), iron = matte(0x3c3a44), skin = matte(0xf4c8a6), hair = matte(0xa8682e), blue = matte(0x4a6a8a), brass = lambert(THREE, 0xe6b440, { emissive: 0x2a1a00 }), straw = matte(0xd8b050);
  const builds = [
    ['Memory boy', one => { mesh(round, skin, 0, .08, 0, .24, .24, .2, one); mesh(round, hair, 0, .24, -.03, .27, .15, .23, one); for (const s of [-1, 1]) mesh(round, iron, s * .08, .1, .19, .025, .035, .015, one); mesh(box, blue, 0, -.25, 0, .34, .26, .16, one); mesh(round, white, .24, -.2, .12, .08, .11, .08, one); }],
    ['Memory train', one => { mesh(new THREE.CylinderGeometry(.18, .18, .46, 12).rotateZ(Math.PI / 2), red, -.08, 0, 0, 1, 1, 1, one); mesh(box, iron, .24, .08, 0, .24, .42, .34, one); mesh(new THREE.CylinderGeometry(.08, .05, .2, 8), iron, -.22, .24, 0, 1, 1, 1, one); for (const x of [-.22, .03, .25]) mesh(new THREE.TorusGeometry(.09, .03, 6, 14), iron, x, -.2, .16, 1, 1, 1, one); }],
    ['Memory phonograph', one => { mesh(box, brown, 0, -.22, 0, .5, .16, .3, one); mesh(new THREE.CylinderGeometry(.1, .1, .34, 12).rotateZ(Math.PI / 2), white, 0, -.05, 0, 1, 1, 1, one); mesh(new THREE.ConeGeometry(.24, .42, 16, 1, true).rotateX(-Math.PI / 2), lambert(THREE, 0xe6b440, { emissive: 0x2a1a00, side: THREE.DoubleSide }), .04, .14, .14, 1, 1, 1, one).rotation.x = -.3; }],
    ['Memory nest', one => { mesh(new THREE.TorusGeometry(.24, .09, 7, 16).rotateX(Math.PI / 2), straw, 0, -.14, 0, 1, 1, 1, one); for (const [x, y] of [[-.11, -.06], [.11, -.06], [0, -.02]]) mesh(round, white, x, y, 0, .09, .12, .09, one); mesh(round, brass, 0, .2, 0, .05, .05, .05, one); }],
  ];
  const items = builds.map(([name, build], i) => { const one = addGroup(THREE, object, name, SPOTS[i][0], SPOTS[i][1], 0); mesh(new THREE.SphereGeometry(.56, 18, 12), bubble, 0, 0, 0, 1, 1, 1, one); build(one); return one; });
  const react = createReaction(() => sound('chime'));
  const hit = new THREE.Mesh(new THREE.SphereGeometry(.8, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  hit.name = 'Memories hit area'; hit.position.set(SPOTS[0][0], SPOTS[0][1], .1); object.add(hit);
  let time = 0, phase = 0;
  const memories = {
    id: 'memories', object, hit, onTap: react.onTap, show: 0, boy: 0,
    update(dt) {
      const amount = react.step(dt); time += dt; phase += dt * 6;
      items.forEach((one, i) => {
        const k = Math.max(0, Math.min(1, memories.show * 5 - i)), pop = .12 * amount * Math.abs(Math.sin(phase * .6 + i)) + (i ? 0 : .3 * memories.boy);
        one.visible = k > .01; one.scale.setScalar(.2 + .8 * k + pop); one.position.y = SPOTS[i][1] + .1 * Math.sin(time * 1.4 + i * 1.7);
      });
    },
    reset() { react.reset(); time = phase = 0; memories.show = memories.boy = 0; memories.update(0); },
  };
  memories.update(0);
  return memories;
}

/** Small lamps under the roof beam and the houses outside: `lit` 0..1 lights them in turn. */
export function createFestival(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Festival lamps', 0, 0, 0);
  const wall = matte(0x8a6a7a), roof = matte(0x3a3040), pane = matte(0x2e3a58), cord = matte(0x2a2228), puddle = lambert(THREE, 0x6a8ac8, { emissive: 0x101c40 });
  const lamps = [], panes = [];
  for (let i = 0; i < 13; i++) { const x = -5.4 + i * .9, y = 4.46 - .22 * Math.abs(Math.sin(i * Math.PI / 4)); lamps.push([x, y, 4.3]); mesh(box, cord, x, y + .16, 4.3, .02, .2, .02, object); }
  for (const s of [-1, 1]) for (let h = 0; h < 2; h++) {
    const x = s * (8.4 + h * 2.9), z = -2 - h * 2.4, tall = 2.6 + 1.1 * hash2(h, s + 3);
    mesh(box, wall, x, tall / 2, z, 2.4, tall, 1.6, object); mesh(new THREE.ConeGeometry(1.9, 1, 4).rotateY(Math.PI / 4), roof, x, tall + .5, z, 1, 1, .8, object);
    for (const dx of [-.55, .55]) for (let row = 0; row < 2; row++) { const spot = [x + dx, .8 + row * 1.1, z + .83]; mesh(box, pane, ...spot, .5, .6, .04, object); panes.push(spot); }
    mesh(new THREE.CircleGeometry(.7, 18).rotateX(-Math.PI / 2), puddle, s * (7.6 + h * 1.8), .03, 2.4 - h * 1.5, 1, 1, .6, object);
  }
  const bulbs = createInstances(THREE, object, 'Festival bulbs', round, new THREE.MeshBasicMaterial({ color: 0xffe070 }), lamps.length);
  const dim = createInstances(THREE, object, 'Festival glass', round, matte(0x8a90a8), lamps.length);
  const windows = createInstances(THREE, object, 'Festival windows', box, new THREE.MeshBasicMaterial({ color: 0xffd860 }), panes.length);
  const react = createReaction(() => sound('glow'));
  const hit = new THREE.Mesh(new THREE.SphereGeometry(.8, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  hit.name = 'Festival lamps hit area'; hit.position.set(0, 4.3, 4.3); object.add(hit);
  let phase = 0;
  const festival = {
    id: 'lamps', object, hit, onTap: react.onTap, lit: 0,
    update(dt) {
      const amount = react.step(dt); phase += dt * 6;
      lamps.forEach((spot, i) => { const on = festival.lit * (lamps.length + 1) > i + .5; bulbs.put(i, spot, on ? .1 + .04 * amount * Math.abs(Math.sin(phase + i)) : .0001); dim.put(i, spot, on ? .0001 : .08); });
      panes.forEach(([x, y, z], i) => { const on = festival.lit * (panes.length + 1) > i + .5; windows.put(i, [x, y, z + .03], on ? [.5, .6, .02] : .0001); });
    },
    reset() { react.reset(); phase = 0; festival.lit = 0; festival.update(0); },
  };
  festival.update(0);
  return festival;
}
