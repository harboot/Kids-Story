import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { createInstances, createReaction, lambert } from './props.js';

// The wind tunnel of 1901: a wooden box six feet long with a fan at one end, a metal grid that
// straightens the wind, a pane of glass, and a balance of hacksaw blades and bicycle
// spokes. The tiny steel wings stand upright on the balance, so their shapes can be seen.
// (Its front is glass here as well, so that the reader can look in.)
export const TUNNEL = Object.freeze({ z: .28, half: 1.5, floor: 1, top: 1.86, deep: .42, stand: Object.freeze([-.25, 1.18]), tray: .92 });
const T = TUNNEL;
/** The tiny wings: `span` and `chord` in the scene, and `lift` 0..1, how well each one does. The long, narrow one is best. */
export const WINGS = Object.freeze([
  { id: 'square', span: .3, chord: .3, tint: 0xd8584a, lift: .3 }, { id: 'round', span: .4, chord: .3, tint: 0x4a86c0, lift: .55 },
  { id: 'long', span: .56, chord: .11, tint: 0xf0b83a, lift: 1 }, { id: 'stubby', span: .18, chord: .4, tint: 0x8a62b0, lift: .15 }, { id: 'pair', span: .4, chord: .13, tint: 0x5aa060, lift: .75 },
].map(Object.freeze));
export const BEST = 2;

export function createWindTunnel(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Wind tunnel', 0, 0, T.z), drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);
  const pine = matte(0xc89a62), oak = matte(0x9a6a3c), dark = matte(0x5a3c28), steel = matte(0xb8c0c8), iron = matte(0x3a3a44), cream = matte(0xfaf2de), red = matte(0xc04a3a), brass = matte(0xe0b044);
  const { half, floor, top, deep } = T, tall = top - floor, middle = (top + floor) / 2;
  // Trestles, a long table and the box; its front and top are framed panes of glass.
  mesh(box, oak, .1, .9, .12, 4.3, .08, 1.5, object); for (const x of [-1.8, 1.9]) for (const z of [-.45, .68]) mesh(box, dark, x, .44, z, .11, .88, .11, object); for (const x of [-1.8, 1.9]) mesh(box, dark, x, .3, .12, .08, .08, 1.1, object);
  mesh(box, pine, 0, floor - .03, 0, half * 2, .06, deep * 2, object); mesh(box, pine, 0, middle, -deep, half * 2, tall, .05, object);
  for (const y of [floor + .02, top]) mesh(box, dark, 0, y, deep, half * 2 + .06, .07, .07, object); for (const x of [-half, -.5, .5, half]) mesh(box, dark, x, middle, deep, .06, tall, .07, object); mesh(box, dark, 0, top, -deep, half * 2 + .06, .07, .07, object);
  const glass = () => new THREE.MeshLambertMaterial({ color: 0xdff2ff, transparent: true, opacity: .16, depthWrite: false }); mesh(box, glass(), 0, middle, deep, half * 2, tall, .015, object);
  const lid = addGroup(THREE, object, 'Glass lid', 0, top + .02, -deep); mesh(box, glass(), 0, 0, deep, 1.2, .02, deep * 2, lid); for (const x of [-.6, .6]) mesh(box, dark, x, 0, deep, .05, .05, deep * 2, lid); mesh(box, dark, 0, 0, deep * 2, 1.25, .05, .05, lid); mesh(round, brass, 0, .05, deep * 2, .05, .05, .05, lid); for (const s of [-1, 1]) mesh(box, pine, s * (half + .6) / 2, top + .01, 0, half - .6, .05, deep * 2, object);
  // The grid behind the fan, and the fan in its hood with a belt up to the shaft under the ceiling.
  for (let i = 0; i < 6; i++) { mesh(box, steel, -half + .06, floor + .08 + i * .145, 0, .06, .012, deep * 1.9, object); mesh(box, steel, -half + .06, middle, -.36 + i * .145, .06, tall, .012, object); }
  mesh(new THREE.CylinderGeometry(.5, .5, .42, 22, 1, true).rotateZ(Math.PI / 2), lambert(THREE, 0xa0705a, { side: THREE.DoubleSide }), -half - .26, middle, 0, 1, 1, 1, object); for (const x of [-.05, -.47]) mesh(new THREE.TorusGeometry(.5, .035, 6, 24).rotateY(Math.PI / 2), brass, -half + x, middle, 0, 1, 1, 1, object); mesh(box, dark, -half - .3, floor - .02, 0, .5, .1, .8, object);
  const blades = mesh(drum(.07, .07, .2).rotateZ(Math.PI / 2), brass, -half - .3, middle, 0, 1, 1, 1, object); blades.name = 'Fan blades'; for (const s of [-1, 1]) mesh(box, red, 0, s * .24, 0, .05, .4, .17, blades).rotation.y = s * .5;
  mesh(drum(.025, .025, .62, 8).rotateZ(Math.PI / 2), steel, -half - .6, middle, 0, 1, 1, 1, object); const pulley = mesh(drum(.16, .16, .1, 16).rotateZ(Math.PI / 2), iron, -half - .82, middle, 0, 1, 1, 1, object); pulley.name = 'Fan pulley'; for (const s of [-1, 1]) mesh(box, brass, .055, s * .08, 0, .02, .1, .05, pulley);
  // The balance: hacksaw blades and spokes, with a needle on a round dial.
  const [bx, by] = T.stand; for (const [x, y, w] of [[bx, floor + .03, .5], [bx, floor + .16, .34]]) mesh(box, steel, x, y, 0, w, .025, .1, object); for (const s of [-1, 1]) mesh(drum(.012, .012, .15, 5), iron, bx + s * .14, floor + .1, 0, 1, 1, 1, object); mesh(box, steel, (bx + .8) / 2, floor + .05, 0, 1, .02, .04, object);
  const dial = addGroup(THREE, object, 'Dial', .82, 1.4, -.1); mesh(drum(.3, .3, .04, 24).rotateX(Math.PI / 2), cream, 0, 0, 0, 1, 1, 1, dial); mesh(new THREE.TorusGeometry(.3, .025, 6, 26), brass, 0, 0, .02, 1, 1, 1, dial); for (let i = 0; i < 9; i++) { const a = -1.5 + i * .375; mesh(box, i > 6 ? matte(0x4a9a50) : i > 3 ? matte(0xe8a83a) : red, .23 * Math.sin(a), .23 * Math.cos(a), .03, .035, .07, .012, dial).rotation.z = -a; } mesh(box, iron, 0, -.34, 0, .05, .12, .05, dial);
  const needle = addGroup(THREE, dial, 'Dial needle', 0, 0, .05); mesh(box, iron, 0, .1, 0, .026, .24, .015, needle); mesh(round, iron, 0, 0, 0, .035, .035, .02, needle);
  // The tray of tiny wings on the front of the table.
  mesh(box, dark, .1, .955, .72, 2.3, .03, .3, object); for (const z of [.56, .87]) mesh(box, dark, .1, .98, z, 2.3, .06, .02, object);
  const wings = WINGS.map((spec, i) => {
    const wing = addGroup(THREE, object, 'Tiny wing'), metal = lambert(THREE, spec.tint, { side: THREE.DoubleSide }), sheet = z => { // a gently curved steel plate, standing up
      const plate = new THREE.CylinderGeometry(spec.chord * 1.1, spec.chord * 1.1, spec.span, 7, 1, true, -.47, .94).translate(0, 0, -spec.chord * 1.06); mesh(plate, metal, 0, .06 + spec.span / 2, z, 1, 1, 1, wing); };
    if (spec.id === 'pair') for (const z of [-.06, .06]) sheet(z); else sheet(0); if (spec.id === 'round') for (const y of [.06, .46]) mesh(drum(.15, .15, .02, 14).rotateX(Math.PI / 2), metal, 0, y, 0, 1, .5, 1, wing);
    mesh(drum(.012, .012, .1, 5), iron, 0, .02, 0, 1, 1, 1, wing); mesh(box, iron, 0, -.02, 0, .07, .03, .07, wing);
    return { wing, spec, home: [-.78 + i * .44, .99, .72], on: 0 };
  });
  // White streaks of wind through the box and out of its far end.
  const streaks = createInstances(THREE, object, 'Wind streaks', new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x88a8b8 }), 34);
  const hit = createHitBox(THREE, object, { y: 1.45, radius: 1.15, name: 'Wind tunnel hit area' }), react = createReaction(() => sound('fan'));
  let turn = 0, flow = 0, dialled = 0, time = 0;
  const tunnel = {
    id: 'tunnel', object, hit, onTap: react.onTap, wind: 0, lid: 0, current: 0,
    get blowing() { return blow; }, get reading() { return dialled; },
    /** Wing `i` on its way: `on` 0 in the tray, 1 on the balance. */
    put(i, on) { wings[i].on = on; },
    update(dt) {
      const tapped = react.step(dt); time += dt; blow = Math.min(1, tunnel.wind + .7 * tapped); turn += dt * (1 + 22 * blow); flow += dt * (.12 + .75 * blow);
      blades.rotation.x = turn; pulley.rotation.x = turn; lid.rotation.x = -1.25 * tunnel.lid;
      for (const { wing, spec, home, on } of wings) { const k = smooth(on), w = blow * k, arc = Math.sin(Math.PI * k); wing.position.set(home[0] + (bx - home[0]) * k, home[1] + (by - home[1]) * k + 1.15 * arc, home[2] * (1 - k)); wing.rotation.set(-1.45 * (1 - k), .15 * k + .1 * w * Math.sin(time * 9), 0); wing.rotation.z = -.16 * spec.lift * w; }
      const want = wings[tunnel.current].on > .98 ? WINGS[tunnel.current].lift * blow : 0; dialled += Math.max(-dt * .9, Math.min(dt * .9, want - dialled)); needle.rotation.z = 1.5 - 3 * dialled - .04 * blow * Math.sin(time * 7);
      for (let i = 0; i < 34; i++) { const u = (flow + i * .381) % 1, lane = (i * .618) % 1, x = -half + .1 + u * 4.1, inside = Math.min(1, u * 8, (1 - u) * 4), y = floor + .16 + .62 * lane + (x > half ? .15 * (x - half) * (lane - .3) : 0); streaks.put(i, [x, y, -.3 + .6 * ((i * .27) % 1) + (x > half ? .1 * Math.sin(i) * (x - half) : 0)], [.16 * inside * blow + .0001, .011 * inside * blow + .0001, .011 * inside * blow + .0001]); }
    },
    reset() { react.reset(); turn = flow = dialled = time = 0; tunnel.wind = tunnel.lid = 0; tunnel.current = 0; wings.forEach((one, i) => { one.on = i ? 0 : 1; }); tunnel.update(0); },
  };
  let blow = 0;
  tunnel.reset();
  return tunnel;
}
