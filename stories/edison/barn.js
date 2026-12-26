import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone } from '../../core/terrain.js';
import { createMilan } from './country.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';

// A barn in Milan, Ohio, on a spring morning about 1853: a doll's house open at the front
// (z = BARN.front). Its wide back door looks out on the canal with its boats.
export const BARN = Object.freeze({
  half: 5.8, back: -4.2, front: 4.6, height: 4.8, door: Object.freeze({ x: .2, width: 3.6, tall: 3.4 }),
  cow: Object.freeze([-4.5, -2.9]), hay: Object.freeze([4.4, -2.8]), rooster: Object.freeze([4.5, .2]), hen: Object.freeze([3.7, 2.4]),
  brown: Object.freeze([-4.2, 1.9]), cat: Object.freeze([-4.6, -.5]), canal: -10,
});
const B = BARN;

/** What the camera must clear at (x, z): the walls and the taller things. */
export function barnGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (z < B.front + .4 && (Math.abs(x) > B.half - .4 || z < B.back + .4)) return 9;
  if (near(B.cow, 1.6)) return 2.6;
  if (near(B.hay, 1.6)) return 2.6;
  if (near(B.rooster, .8)) return 2;
  return near(B.cat, .8) ? 1.4 : 0;
}

/** The morning outside: sky, sun, clouds, fields, the canal with its boat, houses and trees. */
export function createOutside(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, radius = 90, geometry = new THREE.SphereGeometry(radius, 24, 18), at = geometry.attributes.position, colors = [];
  const low = new THREE.Color(0xfbe4c4), high = new THREE.Color(0x6ab4ee), c = new THREE.Color();
  for (let i = 0; i < at.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, at.getY(i) / radius / .4))); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Morning sky'; dome.renderOrder = -2; scene.add(dome);
  const glow = color => new THREE.MeshBasicMaterial({ color, fog: false });
  mesh(new THREE.CircleGeometry(2.4, 28), glow(0xfff0b0), 9, 15, -45);
  const clouds = createInstances(THREE, scene, 'Clouds', round, glow(0xffffff), 24);
  const drift = time => { for (let i = 0; i < 24; i++) { const g = Math.floor(i / 4), x = -34 + ((g * 13 + time * .35) % 68) + (i % 4) * 1.5; clouds.put(i, [x, 11 + (g % 3) * 2 + .3 * (i % 2), -34], [1.6 - .2 * (i % 3), .8 - .1 * (i % 2), .8]); } };
  drift(0);

  scene.add(createPatternGround(THREE, { size: 56, segments: 112, jitter: .3, name: 'Barn floor',
    tint(x, z, h) {
      if (Math.abs(x) < B.half + .3 && z > B.back && z < B.front) return pickTone([0xc89a5a, 0xb88a4c, 0xd2a866, 0xbe9254], h);
      if (z < B.canal + 1.9 && z > B.canal - 1.9) return pickTone([0x4aa4d0, 0x58b0da, 0x3f98c4], h);
      if (z < B.back && Math.abs(x - B.door.x) < 1.4 && z > B.canal + 2) return pickTone([0xc8a878, 0xbc9a6a], h);
      return pickTone([0x6cb04a, 0x78bc52, 0x5ea242, 0x86c45a], h);
    } }));
  createMilan(THREE, scene, kit, B.canal);
  // The canal banks, a bridge rail, houses, trees, a fence and flowers.
  const wood = matte(0x7a5236), stone = matte(0xb4aca0), white = matte(0xf4efe4);
  for (const z of [B.canal - 2, B.canal + 2]) for (let i = 0; i < 34; i++) mesh(box, stone, -20 + i * 1.2, .12, z, 1.1, .26 + .06 * (i % 2), .4);
  for (const [x, z, w, h, tint] of [[-11, -16, 4, 3, 0xc86a52], [-4, -18, 3.6, 3.6, 0xe0b45a], [5, -17, 4.4, 3, 0x6a94b4], [12.5, -15, 3.6, 3.4, 0xd8d0c0]]) {
    mesh(box, matte(tint), x, h / 2, z, w, h, 3); mesh(new THREE.CylinderGeometry(.02, 1, 1, 4).rotateY(Math.PI / 4), matte(0x6a4440), x, h + .75, z, w * .8, 1.5, 2.6).name = 'Far roof';
    for (const s of [-1, 1]) mesh(box, matte(0x4a5a70), x + s * w * .24, h * .5, z + 1.52, .55, .75, .04);
  }
  for (const [x, z, h] of [[-8.5, -7, 4.2], [8.8, -6.5, 4.6], [-10, 1.5, 3.8], [-9, 7, 3], [10, 2, 4.2], [9, 7.4, 3.2], [-14, -13, 4.8], [15, -8, 4.4], [1.5, -15, 3.4]]) {
    mesh(new THREE.CylinderGeometry(.14, .22, h * .5, 7), wood, x, h * .25, z);
    for (const [dx, dy, dz, r] of [[0, .72, 0, .3], [-.2, .56, .1, .23], [.21, .58, -.06, .24], [.04, .88, .04, .2]]) mesh(round, matte(dx > 0 ? 0x4f9a44 : 0x3f8a3c), x + dx * h, dy * h, z + dz * h, r * h, r * h * .85, r * h);
  }
  for (const s of [-1, 1]) { for (let i = 0; i < 12; i++) { const x = s * (1.8 + i * .75); mesh(box, white, x, .5, 9.2, .16, 1, .06); mesh(new THREE.ConeGeometry(.11, .16, 4), white, x, 1.08, 9.2); } for (const y of [.35, .75]) mesh(box, white, s * 5.9, y, 9.24, 8.6, .09, .05); }
  const spots = [];
  for (let i = 0; spots.length < 90 && i < 400; i++) { const x = -12 + 24 * hash2(i, 5), z = -7.5 + 20 * hash2(i, 6); if (Math.abs(x) > B.half + .8 || z > B.front + 1) spots.push([x, z]); }
  const blooms = [0xf8f4f0, 0xf8d040, 0xe87088].map((tint, i) => createInstances(THREE, scene, `Spring flowers ${i}`, new THREE.OctahedronGeometry(1, 0), lambert(THREE, tint), 30));
  spots.forEach(([x, z], i) => blooms[i % 3].put(i / 3 | 0, [x, .14, z], [.1, .08, .1]));

  // A canal boat sails slowly past the open door.
  const props = createPropSet(THREE, scene, sound);
  props.prop('boat', 'Canal boat', [0, B.canal], 0, { y: .9, radius: 1.5 }, 'horn', object => {
    const boat = addGroup(THREE, object, 'Boat'), red = matte(0xb8483c), cream = matte(0xfaf0dc), black = matte(0x2a2228);
    mesh(box, red, 0, .3, 0, 3, .45, 1.2, boat); for (const s of [-1, 1]) mesh(new THREE.ConeGeometry(.6, .8, 4).rotateZ(-s * Math.PI / 2).rotateX(Math.PI / 4), red, s * 1.9, .3, 0, 1, .55, 1.2, boat);
    mesh(box, cream, -.2, .85, 0, 1.7, .66, 1, boat); mesh(box, wood, -.2, 1.22, 0, 1.9, .1, 1.15, boat); for (let i = 0; i < 4; i++) mesh(box, black, -.8 + i * .4, .9, .51, .2, .24, .02, boat);
    mesh(new THREE.CylinderGeometry(.04, .04, 1.3, 6), wood, 1.05, 1.15, 0, 1, 1, 1, boat); const flag = addGroup(THREE, boat, 'Boat flag', 1.05, 1.68, 0); mesh(box, matte(0xf8c83c), .28, 0, 0, .52, .3, .02, flag);
    for (let i = 0; i < 3; i++) mesh(round, matte(0xc89a5a), .6 + i * .26, .68, .2 - .2 * (i % 2), .17, .2, .17, boat);
    return (amount, time) => { boat.position.set(1.6 * Math.sin(time * .16), .06 * Math.sin(time * 1.6) + .22 * amount * Math.abs(Math.sin(time * 5)), 0); flag.rotation.y = .3 * Math.sin(time * 3) + .5 * amount * Math.sin(time * 9); };
  });
  let time = 0;
  return {
    targets: props.targets,
    update(dt) { time += dt; drift(time); props.update(dt); },
    reset() { time = 0; drift(0); props.reset(); },
  };
}

/** The barn itself and the animals in it. */
export function createBarn(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const red = matte(0xa8453a), deep = matte(0x933a32), wood = matte(0x8a5a36), dark = matte(0x5e3a24), white = matte(0xf6f0e4), hay = matte(0xe0b84c), gold = matte(0xc89a34), black = matte(0x2a2228), comb = matte(0xd83830), beak = matte(0xf0a030), iron = matte(0x4a4852);
  shell(THREE, scene, kit);

  // A cow looks over the rail of her stall.
  prop('cow', 'Cow', B.cow, .75, { y: 1.5, radius: 1.1 }, 'moo', object => {
    const coat = matte(0xf4efe4), patch = matte(0x6a4434), pink = matte(0xe8a0a0);
    mesh(round, coat, 0, .95, -.35, .66, .62, .85, object); mesh(round, patch, .42, 1.15, -.4, .3, .32, .42, object); mesh(round, patch, -.46, .86, -.1, .24, .3, .34, object);
    for (const x of [-.34, .34]) for (const z of [-.8, .05]) mesh(new THREE.CylinderGeometry(.12, .1, .6, 8), coat, x, .3, z, 1, 1, 1, object);
    for (const y of [.45, .85]) mesh(box, wood, 0, y, .85, 2.2, .12, .1, object); for (const x of [-1.1, 1.1]) mesh(box, dark, x, .65, .85, .16, 1.3, .16, object);
    const head = addGroup(THREE, object, 'Cow head', 0, 1.35, .35);
    mesh(round, coat, 0, .28, .28, .38, .42, .36, head); mesh(round, pink, 0, .08, .58, .3, .22, .18, head); mesh(round, patch, .2, .42, .5, .14, .17, .08, head);
    for (const s of [-1, 1]) { mesh(round, black, s * .17, .38, .6, .055, .07, .04, head); mesh(round, black, s * .1, .1, .75, .04, .03, .02, head); mesh(round, patch, s * .46, .46, .22, .2, .09, .07, head).rotation.z = s * .35; mesh(new THREE.ConeGeometry(.07, .26, 6), gold, s * .24, .72, .24, 1, 1, 1, head).rotation.z = -s * .45; }
    mesh(round, gold, 0, -.18, .5, .11, .13, .11, head);
    return (amount, time, phase) => { head.rotation.x = .06 * Math.sin(time * .9) - .35 * amount; head.rotation.y = .12 * Math.sin(time * .6) + .2 * amount * Math.sin(phase * .5); };
  });

  // Hay bales with a pitchfork.
  prop('hay', 'Hay bales', B.hay, -.6, { y: .9, radius: 1.2 }, 'straw', object => {
    const stack = addGroup(THREE, object, 'Bales'), top = addGroup(THREE, stack, 'Top bale', 0, 1.1, -.1);
    for (const [x, y, z, turn] of [[-.55, .32, 0, .1], [.6, .32, -.1, -.15]]) { const bale = addGroup(THREE, stack, 'Bale', x, y, z, turn); mesh(box, hay, 0, 0, 0, 1.05, .62, .72, bale); for (const s of [-.25, .25]) mesh(box, dark, s, 0, 0, .04, .64, .74, bale); }
    mesh(box, gold, 0, 0, 0, 1.1, .62, .7, top); for (const s of [-.28, .28]) mesh(box, dark, s, 0, 0, .04, .64, .72, top);
    for (let i = 0; i < 30; i++) mesh(box, i % 2 ? hay : gold, -1.3 + 2.6 * hash2(i, 71), .03, -.4 + 1.3 * hash2(i, 72), .3, .02, .025, stack).rotation.y = TAU * hash2(i, 73);
    const fork = addGroup(THREE, object, 'Pitchfork', 1.35, 0, .25); mesh(new THREE.CylinderGeometry(.035, .035, 2, 7), wood, 0, 1, 0, 1, 1, 1, fork); mesh(box, iron, 0, 2, 0, .38, .05, .05, fork); for (const x of [-.17, 0, .17]) mesh(box, iron, x, 2.2, 0, .035, .4, .035, fork); fork.rotation.z = .18;
    return (amount, time, phase) => { top.position.y = 1.1 + .28 * amount * Math.abs(Math.sin(phase * .7)); top.rotation.z = .1 * amount * Math.sin(phase * .7); };
  });

  // The rooster on a barrel, and two hens pecking.
  const bird = (object, coat, tail, scale) => {
    const all = addGroup(THREE, object, 'Bird'), body = addGroup(THREE, all, 'Bird body', 0, .42, 0), head = addGroup(THREE, body, 'Bird head', 0, .24, .24); all.scale.setScalar(scale);
    mesh(round, coat, 0, 0, 0, .27, .26, .35, body); for (const s of [-1, 1]) { mesh(round, tail, s * .25, .02, -.02, .07, .15, .22, body); mesh(new THREE.CylinderGeometry(.022, .022, .24, 6), beak, s * .09, -.3, .02, 1, 1, 1, body); mesh(round, beak, s * .09, -.41, .07, .06, .02, .09, body); mesh(round, black, s * .11, .2, .09, .022, .028, .022, head); }
    for (let i = 0; i < 4; i++) mesh(round, i % 2 ? coat : tail, .05 * (i - 1.5), .2 + .05 * (i % 2), -.36, .05, .26 - .02 * i, .09, body).rotation.x = -.6;
    mesh(round, coat, 0, .14, .03, .13, .14, .13, head); mesh(new THREE.ConeGeometry(.055, .14, 6), beak, 0, .12, .19, 1, 1, 1, head).rotation.x = Math.PI / 2;
    for (let i = 0; i < 3; i++) mesh(round, comb, 0, .3 - .015 * i * i, .07 - .07 * i, .035, .06, .045, head); mesh(round, comb, 0, .03, .14, .035, .06, .035, head);
    return { all, body, head };
  };
  prop('rooster', 'Rooster', B.rooster, -1.2, { y: 1.5, radius: .75 }, 'crow', object => {
    mesh(new THREE.CylinderGeometry(.46, .4, .9, 14), wood, 0, .45, 0, 1, 1, 1, object); for (const y of [.15, .75]) mesh(new THREE.TorusGeometry(.45, .03, 5, 18).rotateX(Math.PI / 2), iron, 0, y, 0, 1, 1, 1, object);
    const rooster = bird(object, matte(0xe8a040), matte(0x2f6a5a), 1.15); rooster.all.position.y = .9;
    return (amount, time) => { rooster.head.rotation.x = -.7 * amount + .08 * Math.sin(time * 1.9); rooster.body.rotation.x = -.3 * amount; };
  });
  for (const [id, name, spot, yaw, coat, tail] of [['hen', 'White hen', B.hen, -2, 0xfaf6ec, 0xe0d8c8], ['brown-hen', 'Brown hen', B.brown, 1.9, 0xb86a3a, 0x7a4426]]) prop(id, name, spot, yaw, { y: .5, radius: .6 }, 'cluck', object => {
    const hen = bird(object, matte(coat), matte(tail), 1);
    return (amount, time, phase) => { hen.body.rotation.x = .35 * Math.max(0, Math.sin(time * 1.7 + yaw)) ** 4 * (1 - amount) - .15 * amount; hen.all.position.y = .25 * amount * Math.abs(Math.sin(phase)); };
  });

  // The barn cat, curled on a sack.
  prop('cat', 'Barn cat', B.cat, 1.1, { y: .7, radius: .65 }, 'purr', object => {
    const fur = matte(0xd8843c), stripe = matte(0xa85a24);
    mesh(round, matte(0xc4a474), 0, .25, 0, .55, .28, .48, object); const cat = addGroup(THREE, object, 'Cat', 0, .55, 0), head = addGroup(THREE, cat, 'Cat head', 0, .2, .3), tail = addGroup(THREE, cat, 'Cat tail', 0, 0, -.32);
    mesh(round, fur, 0, 0, 0, .27, .24, .38, cat); for (let i = 0; i < 3; i++) mesh(round, stripe, 0, .2, -.15 + i * .14, .2, .06, .04, cat);
    mesh(round, fur, 0, .08, .04, .2, .18, .18, head); for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(.07, .14, 5), fur, s * .12, .27, .03, 1, 1, 1, head); mesh(round, black, s * .075, .11, .21, .022, .03, .014, head); }
    mesh(round, matte(0xe8a0a0), 0, .05, .23, .03, .024, .02, head); for (let i = 0; i < 5; i++) mesh(round, i % 2 ? stripe : fur, 0, .04 + i * .11, -.05 - .02 * i, .065, .085, .065, tail);
    return (amount, time) => { cat.scale.y = 1 + .03 * Math.sin(time * 2) + .15 * amount; head.rotation.y = .5 * amount; tail.rotation.z = .3 * Math.sin(time * 1.3) + .5 * amount * Math.sin(time * 5); };
  });
  return { targets: props.targets, update(dt) { props.update(dt); }, reset() { props.reset(); } };
}

/** Plank walls, the wide back door, the loft, beams and the roof with its gable over the open front. */
function shell(THREE, scene, kit) {
  const { mesh, box, round, matte } = kit, D = B.door, H = B.half, T = B.height, depth = B.front - B.back, mid = (B.front + B.back) / 2;
  const red = matte(0xa8453a), deep = matte(0x933a32), wood = matte(0x8a5a36), dark = matte(0x5e3a24), white = matte(0xf6f0e4), hay = matte(0xe0b84c), iron = matte(0x4a4852);
  const dx0 = D.x - D.width / 2, dx1 = D.x + D.width / 2;
  // Upright planks, two tones; none across the door.
  for (let i = 0; i < 29; i++) { const x = -H + .2 + i * .4, open = x > dx0 - .2 && x < dx1 + .2, low = open ? D.tall : 0; mesh(box, i % 2 ? red : deep, x, (low + T) / 2, B.back - .12, .39, T - low, .24); }
  for (const s of [-1, 1]) { for (let i = 0; i < 22; i++) mesh(box, i % 2 ? red : deep, s * (H + .12), T / 2, B.back + .2 + i * .4, .24, T, .39); mesh(box, white, s * (H + .2), T / 2, B.front + .05, .42, T + .1, .3); mesh(box, dark, s * (H - .05), 1.2, mid, .12, .16, depth); }
  for (const x of [dx0 - .1, dx1 + .1]) mesh(box, white, x, D.tall / 2, B.back + .06, .2, D.tall, .16); mesh(box, white, D.x, D.tall + .1, B.back + .06, D.width + .4, .2, .18);
  // The two big doors stand open against the wall, each with its white cross.
  for (const s of [-1, 1]) {
    const leaf = addGroup(THREE, scene, 'Barn door', D.x + s * (D.width / 2 + .2 + D.width / 4), D.tall / 2, B.back + .14);
    mesh(box, wood, 0, 0, 0, D.width / 2, D.tall, .1, leaf); for (const y of [-D.tall / 2 + .1, 0, D.tall / 2 - .1]) mesh(box, white, 0, y, .07, D.width / 2, .14, .03, leaf);
    for (const y of [-.85, .85]) for (const turn of [-1, 1]) mesh(box, white, 0, y, .08, .1, 2.2, .02, leaf).rotation.z = turn * .79;
    for (const y of [-1, 1]) mesh(box, iron, -s * D.width * .2, y, .11, .4, .09, .03, leaf);
  }
  // The hay loft along the back, with a ladder, tools, a lantern and a cartwheel on the walls.
  mesh(box, wood, 0, 3.75, B.back + .5, H * 2, .16, 1); mesh(box, dark, 0, 3.66, B.back + .98, H * 2, .2, .14);
  for (let i = 0; i < 46; i++) { const x = -H + .3 + (H * 2 - .6) * hash2(i, 81); mesh(round, i % 3 ? hay : matte(0xc89a34), x, 3.95 + .12 * hash2(i, 82), B.back + .3 + .5 * hash2(i, 83), .32, .2, .26); }
  for (const x of [-3.9, -3.2]) mesh(box, wood, x, 1.9, B.back + 1.2, .09, 3.9, .09).rotation.x = -.14; for (let i = 0; i < 8; i++) mesh(box, wood, -3.55, .35 + i * .45, B.back + 1.46 - i * .063, .7, .07, .07);
  for (const x of [-2.6, 2.9]) { mesh(box, dark, x, 2.55, B.back + .06, .7, .09, .08); mesh(new THREE.TorusGeometry(.24, .04, 6, 18), iron, x - .15, 2.3, B.back + .09); mesh(box, wood, x + .22, 1.95, B.back + .08, .07, 1.1, .06); mesh(box, iron, x + .22, 1.35, B.back + .08, .34, .28, .05); }
  const wheel = addGroup(THREE, scene, 'Cartwheel', H - .08, 2.4, 1.6); mesh(new THREE.TorusGeometry(.75, .07, 6, 24).rotateY(Math.PI / 2), wood, 0, 0, 0, 1, 1, 1, wheel); for (let i = 0; i < 6; i++) mesh(box, wood, 0, 0, 0, .06, 1.45, .07, wheel).rotation.x = i * Math.PI / 6;
  mesh(box, iron, -H + .2, 2.9, 1.2, .4, .05, .05); mesh(box, new THREE.MeshBasicMaterial({ color: 0xffd884 }), -H + .38, 2.55, 1.2, .28, .38, .28); mesh(new THREE.ConeGeometry(.26, .22, 4), iron, -H + .38, 2.85, 1.2);
  for (const [x, z] of [[-5.2, 3.4], [5.1, -1.2], [5.2, 3.6]]) { mesh(round, matte(0xc4a474), x, .32, z, .42, .36, .38); mesh(round, matte(0xc4a474), x, .72, z, .16, .14, .16); }
  // Beams and the roof, its gable over the open front.
  for (const z of [B.back + .1, B.front - .05]) mesh(box, dark, 0, T + .02, z, H * 2 + .5, .26, .28);
  for (const s of [-1, 1]) { mesh(box, matte(0x5a4a52), s * 3.3, T + 2.05, mid, 7.5, .24, depth + .9).rotation.z = -s * .5; for (let i = 0; i < 8; i++) mesh(box, matte(i % 2 ? 0x6a5862 : 0x4e4048), s * (.6 + i * .84), T + 3.66 - i * .458, B.front + .52, .82, .16, .1).rotation.z = -s * .5; }
  const gable = new THREE.Shape(); gable.moveTo(-6.1, 0); gable.lineTo(6.1, 0); gable.lineTo(0, 3.2); gable.closePath();
  mesh(new THREE.ShapeGeometry(gable), lambert(THREE, 0xa8453a, { side: THREE.DoubleSide }), 0, T + .15, B.front);
  mesh(new THREE.CircleGeometry(.62, 20), lambert(THREE, 0x5e3a24), 0, T + 1.45, B.front + .03); mesh(new THREE.TorusGeometry(.64, .08, 6, 22), white, 0, T + 1.45, B.front + .06);
  for (const w of [0, 1]) mesh(box, white, 0, T + 1.45, B.front + .07, w ? 1.25 : .08, w ? .08 : 1.25, .04);
}
