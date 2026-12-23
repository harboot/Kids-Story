import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { createPlacer, createReaction, flat, wingGeometry } from './ambient.js';

// The world above the clouds (scene 4): a sea of cloud that streams past, mountain tops,
// clouds in the shape of animals, a balloon with friends, geese and a paper plane. All of
// it is in one group: `rise` lets it come down past the climbing plane, `turn` swings it
// round the plane when the plane banks. Nothing but the paper plane comes nearer than
// `near`, where the camera travels.
export const HEAVEN = Object.freeze({ near: 15, floor: -6.5, hole: 17, wrap: 62 });
/** azimuth (0 is +z), distance, height */
const place = (azimuth, distance, y) => [Math.sin(azimuth) * distance, y, Math.cos(azimuth) * distance];
export const HEAVEN_SPOTS = Object.freeze({ sheep: place(Math.PI + .02, 18, .6), balloon: place(Math.PI + .95, 18.5, -1), whale: place(Math.PI + 1.55, 22, .4), rabbit: place(Math.PI - .62, 21, .2), snail: place(.1, 24, .4), heart: place(Math.PI + .5, 21, 7.5) });
const chance = n => { const v = Math.sin(n * 91.7 + 4.1) * 43758.5453; return v - Math.floor(v); };

export function createHeaven(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, world = addGroup(THREE, scene, 'Above the clouds'), S = HEAVEN_SPOTS, H = HEAVEN;
  const white = new THREE.MeshLambertMaterial({ color: 0xfffaf4, emissive: 0x7a7078, flatShading: true }), rosy = new THREE.MeshLambertMaterial({ color: 0xffe2d4, emissive: 0x7a5a58, flatShading: true }), dark = matte(0x4a4a5a), pink = matte(0xf7a0b0);
  const puff = new THREE.IcosahedronGeometry(1, 1), matrix = new THREE.Matrix4(), { put, wings } = createPlacer(THREE);

  // The sea of clouds. The inner puffs close the gap the plane came up through.
  const bank = Array.from({ length: 330 }, (_, i) => { const inner = i < 70, a = chance(i) * Math.PI * 2, r = inner ? Math.sqrt(chance(i + 500)) * H.hole : H.hole + 2 + Math.sqrt(chance(i + 500)) * 42; return { x: Math.sin(a) * r, z: Math.cos(a) * r, y: H.floor - 1 + chance(i + 900) * .9, s: 2.6 + chance(i + 1300) * 2.6, inner }; });
  const seas = [white, rosy].map((material, k) => { const list = bank.filter((_, i) => i % 3 === 0 === Boolean(k)), m = new THREE.InstancedMesh(puff, material, list.length); m.name = 'Cloud sea'; m.frustumCulled = false; world.add(m); return { m, list }; });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(100, 40).rotateX(-Math.PI / 2), white); floor.name = 'Cloud floor'; floor.position.y = H.floor - .9; world.add(floor);

  // Mountain tops with snow, like islands.
  for (const [azimuth, r, h, w] of [[3.5, 40, 9, 8], [3.75, 44, 13, 10], [2.5, 46, 10, 9], [4.7, 42, 8, 8], [5.6, 45, 12, 10], [.6, 44, 9, 9], [1.5, 40, 11, 9]]) {
    const [x, , z] = place(azimuth, r, 0), base = H.floor - 1;
    mesh(new THREE.ConeGeometry(w, h, 7), matte(0x8a86b8), x, base + h / 2, z, 1, 1, 1, world); mesh(new THREE.ConeGeometry(w * .42, h * .42, 7), matte(0xffffff), x, base + h * .795, z, 1, 1, 1, world);
  }

  // Clouds in the shape of animals.
  const animal = (id, cue, [x, y, z], puffs, dress) => {
    const object = addGroup(THREE, world, `Cloud ${id}`, x, y, z, Math.atan2(-x, -z)), body = addGroup(THREE, object, `Cloud ${id} body`);
    for (const [px, py, pz, sx, sy = sx, sz = sx] of puffs) mesh(puff, white, px, py, pz, sx, sy, sz, body);
    const move = dress(body), tap = createReaction(() => sound(cue)); let time = x;
    return { id: `cloud-${id}`, object, hit: createHitBox(THREE, object, { radius: 2.4, y: .6, name: `Cloud ${id} hit area` }), onTap: tap.onTap,
      update(dt) { time += dt; const k = tap.step(dt); body.position.y = .18 * Math.sin(time * .7) + .5 * k * Math.sin(time * 4) ** 2; body.scale.set(1 + .06 * k * Math.sin(time * 5), 1 - .06 * k * Math.sin(time * 5), 1); move?.(k, time); },
      reset() { tap.reset(); time = x; this.update(0); } };
  };
  const eyes = (body, x, y, z, gap = .3, s = .11) => { for (const side of [-1, 1]) mesh(round, dark, x + side * gap, y, z, s, s * 1.3, s * .7, body); };
  const animals = [
    animal('sheep', 'baa', S.sheep, [[-1, .2, 0, 1], [0, .5, 0, 1.15], [1, .2, 0, 1], [-.5, -.3, .4, .85], [.6, -.3, .4, .85], [-.4, 1.1, -.2, .7], [.5, 1.1, -.2, .7]], body => {
      const head = addGroup(THREE, body, 'Cloud head', 0, .55, 1.2); mesh(round, matte(0xf6d8c4), 0, 0, 0, .5, .55, .4, head); mesh(puff, white, 0, .5, -.05, .5, .3, .4, head); eyes(head, 0, .08, .36, .19, .07); for (const s of [-1, 1]) mesh(round, matte(0xf6d8c4), s * .55, .15, -.05, .25, .12, .1, head); mesh(round, pink, 0, -.16, .38, .09, .06, .04, head);
      return (k, t) => { head.rotation.z = .2 * k * Math.sin(t * 4); }; }),
    animal('whale', 'whale', S.whale, [[-.4, .2, 0, 1.7, 1.25, 1.25], [1, .1, 0, 1.4, 1.1, 1.1], [-1.9, .1, 0, 1, .8, .8]], body => {
      const tail = addGroup(THREE, body, 'Cloud tail', -2.6, .2, 0); for (const s of [-1, 1]) mesh(puff, white, -.5, .55, s * .5, .6, .22, .6, tail); mesh(puff, white, -.1, .2, 0, .6, .45, .4, tail); for (const s of [-1, 1]) mesh(round, dark, 1.55, .3, s * .98, .12, .15, .08, body);
      const spout = addGroup(THREE, body, 'Cloud spout', .6, 1.2, 0), blue = matte(0xa8dcf8); for (const [x, y, r] of [[0, .3, .13], [0, .65, .15], [-.3, 1, .18], [.3, 1, .18], [-.55, .85, .13], [.55, .85, .13]]) mesh(round, blue, x, y, 0, r, r, r, spout);
      return (k, t) => { tail.rotation.z = .12 * Math.sin(t * 1.4) + .3 * k * Math.sin(t * 4); spout.scale.setScalar(.5 + .7 * k); }; }),
    animal('rabbit', 'boing', S.rabbit, [[0, 0, 0, 1.2, 1.1, 1], [0, 1.4, .2, .85, .8, .75], [-1, -.5, .5, .5], [1, -.5, .5, .5], [0, -.1, -1.1, .5]], body => {
      const ears = [-1, 1].map(s => { const ear = addGroup(THREE, body, 'Cloud ear', s * .4, 2, .1); mesh(puff, white, 0, .75, 0, .28, .85, .24, ear); mesh(round, pink, 0, .75, .2, .13, .55, .08, ear); return { ear, s }; }); eyes(body, 0, 1.55, .92, .3, .1); mesh(round, pink, 0, 1.3, .96, .1, .07, .06, body);
      return (k, t) => { for (const { ear, s } of ears) ear.rotation.z = -s * (.12 + .3 * k * (.5 + .5 * Math.sin(t * 5))); }; }),
    animal('snail', 'bubbles', S.snail, [[0, .5, 0, 1.3, 1.3, .8], [-.2, -.6, 0, 1.9, .45, .7], [1.5, 0, 0, .5, .8, .45]], body => {
      mesh(new THREE.TorusGeometry(.75, .13, 5, 18), pink, 0, .5, .62, 1, 1, .6, body); mesh(new THREE.TorusGeometry(.35, .12, 5, 14), pink, .05, .5, .75, 1, 1, .6, body); const horns = addGroup(THREE, body, 'Cloud horns', 1.6, .7, 0); for (const s of [-1, 1]) { mesh(box, white, s * .16, .3, 0, .08, .6, .08, horns); mesh(round, dark, s * .16, .64, 0, .11, .11, .11, horns); }
      return (k, t) => { horns.rotation.z = .25 * k * Math.sin(t * 5); }; }),
  ];

  // The balloon; the scene puts two friends in its basket.
  const balloon = addGroup(THREE, world, 'Hot-air balloon', ...S.balloon, .4), stripes = [0x4a9ae0, 0xffd23a, 0xf7f3e8, 0xf08aa8], wood = matte(0xb87a4a);
  for (let i = 0; i < 12; i++) mesh(new THREE.SphereGeometry(3.2, 2, 9, i / 12 * Math.PI * 2, Math.PI / 6, 0, Math.PI * .86), matte(stripes[i % 4]), 0, 6.9, 0, 1, 1.1, 1, balloon);
  mesh(box, wood, 0, .05, 0, 2, .12, 1.3, balloon); for (const s of [-1, 1]) { mesh(box, wood, 0, .5, s * .62, 2, .9, .08, balloon); mesh(box, wood, s * .97, .5, 0, .08, .9, 1.3, balloon); mesh(box, matte(0x8a5a34), 0, .97, s * .64, 2.12, .1, .14, balloon); mesh(box, matte(0x8a5a34), s * 1, .97, 0, .14, .1, 1.4, balloon); for (const z of [-1, 1]) { const rope = mesh(box, matte(0x6a4a34), s * .98, 2.4, z * .62, .035, 2.9, .035, balloon); rope.rotation.z = -s * .02; } }
  const flame = mesh(new THREE.ConeGeometry(.22, .9, 7), new THREE.MeshBasicMaterial({ color: 0xffb03a }), 0, 3.3, 0, 1, 1, 1, balloon); flame.name = 'Burner flame';
  const balloonTap = createReaction(() => sound('burner'));

  // Geese in a V and a paper plane.
  const GEESE = 7, geese = addGroup(THREE, world, 'Geese'), feather = matte(0xf6f2ea), flap = new THREE.InstancedMesh(wingGeometry(THREE), flat(THREE, 0xe8e0d4), GEESE * 2), bodies = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1).scale(.14, .13, .36), feather, GEESE), necks = new THREE.InstancedMesh(new THREE.BoxGeometry(.07, .07, .4).translate(0, .08, .48), dark, GEESE);
  flap.name = 'Goose wings'; bodies.name = 'Goose bodies'; necks.name = 'Goose necks'; for (const m of [flap, bodies, necks]) { m.frustumCulled = false; geese.add(m); }
  const geeseTap = createReaction(() => sound('geese'));
  const paper = addGroup(THREE, world, 'Paper plane'), sheet = new THREE.BufferGeometry(); sheet.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .8, -.5, .06, -.5, 0, 0, -.45, 0, 0, .8, 0, 0, -.45, .5, .06, -.5, 0, 0, .8, 0, -.24, -.45, 0, 0, -.45], 3)); sheet.computeVertexNormals();
  mesh(sheet, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x5a5a66, side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, paper); const paperTap = createReaction(() => sound('flutter'));
  let time = 0, beat = 0, scroll = 0;

  const heaven = {
    world, balloon, animals,
    /** Set by the scene: `rise` metres above its place, `near` 0..1 the clouds gather, `closed` 0..1 the gap is filled, `turn` radians, `flow` metres a second. */
    rise: 0, near: 1, closed: 1, turn: 0, flow: 3,
    targets: [...animals, { id: 'balloon', object: balloon, hit: createHitBox(THREE, balloon, { radius: 3.3, y: 6.8, name: 'Balloon hit area' }), onTap: balloonTap.onTap },
      { id: 'geese', object: geese, hit: createHitBox(THREE, geese, { radius: 2.2, name: 'Geese hit area' }), onTap: geeseTap.onTap },
      { id: 'paper-plane', object: paper, hit: createHitBox(THREE, paper, { radius: .9, name: 'Paper plane hit area' }), onTap: paperTap.onTap }],
    update(dt) {
      time += dt; scroll = (scroll + dt * heaven.flow) % (H.wrap * 2);
      world.visible = heaven.near > .01; world.position.y = heaven.rise; world.rotation.y = heaven.turn;
      floor.visible = heaven.closed > .02; floor.scale.setScalar(Math.max(.01, heaven.closed));
      for (const { m, list } of seas) { list.forEach(({ x, y, z, s, inner }, i) => { const at = ((x - scroll + H.wrap) % (H.wrap * 2) + H.wrap * 2) % (H.wrap * 2) - H.wrap, size = Math.max(.01, s * (inner ? heaven.closed : heaven.near) * smooth((H.wrap - Math.abs(at)) / 7)); m.setMatrixAt(i, matrix.makeScale(size, size * .5, size).setPosition(at, y, z)); }); m.instanceMatrix.needsUpdate = true; }
      for (const one of animals) one.update(dt);
      const up = balloonTap.step(dt); balloon.position.y = S.balloon[1] + .35 * Math.sin(time * .5) + 1.6 * up; flame.scale.setScalar(.45 + .8 * up + .05 * Math.sin(time * 9));
      const joy = geeseTap.step(dt); beat += dt * (5 + 3 * joy); geese.position.set(-7 + 2.5 * Math.sin(time * .16), 5.6 + .5 * Math.sin(time * .4) + 1.2 * joy, -17);
      for (let i = 0; i < GEESE; i++) { const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1, x = -row * .95, y = .12 * Math.sin(time * 1.5 + i), z = side * row * .8; put(bodies, i, x, y, z, { yaw: Math.PI / 2, scale: 1.25 }); put(necks, i, x, y, z, { yaw: Math.PI / 2, scale: 1.25 }); wings(flap, i, x, y + .05, z, Math.PI / 2, .1 + .55 * Math.sin(beat - i * .5), .95); }
      const trick = paperTap.step(dt), a = time * .35; paper.position.set(Math.cos(a) * 4.6, 4.9 + .45 * Math.sin(time * .8) + .8 * trick, Math.sin(a) * 3.6); paper.rotation.set(-.1 * Math.cos(time * .8), Math.atan2(-Math.sin(a) * 4.6, Math.cos(a) * 3.6), .25 + .9 * trick * Math.sin(time * 3), 'YXZ');
    },
    reset() { for (const tap of [balloonTap, geeseTap, paperTap]) tap.reset(); for (const one of animals) one.reset(); time = beat = scroll = 0; Object.assign(heaven, { rise: 0, near: 1, closed: 1, turn: 0, flow: 3 }); heaven.update(0); },
  };
  heaven.reset();
  return heaven;
}
