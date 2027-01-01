// The clearing: Kimci is as small as a flower. Near: huge leaves and flowers; middle: grass and
// flowers in the sun; far: a dim blue-green forest in mist. Everything moves by the song's time only.
import * as THREE from '../../vendor/three.module.min.js';
import { seededRandom } from '../../core/random.js';
import { smooth } from '../../core/story-timeline.js';
import { createMold, sheet, strand } from '../mold.js';
import { bloomSway, heartAt, petalTime } from './dance.js';
import { heartGeometry, petalGeometry } from './model.js';

const MIST = 0x7fa9a0;
/** The ground's height: level where she dances, low mounds further out. */
export function groundAt(x, z) {
  const r = Math.hypot(x, z), rise = smooth((r - 7) / 14);
  return rise * (1.1 + .9 * Math.sin(x * .21 + 1) * Math.cos(z * .17) + r * .035);
}
/** Nothing tall stands between the camera and the dancer. */
export const inView = (x, z, wide = 0) => z > -.9 && Math.abs(x) < 1.55 + Math.max(0, z) * .12 + wide && z < 9;

function leafPaint(light, dark) { return (x, y, z) => (Math.abs(x) < .035 || (Math.round(z * 9) % 3 === 0 && Math.abs(x) > .06) ? light : dark); }
function flowerGeometry({ petal, vein, high, lean = .25, petals = 6 }) {
  const mold = createMold(), top = [lean, high, lean * .6];
  mold.add(strand([[0, 0, 0], [-lean * .35, high * .4, 0], [lean * .1, high * .75, lean * .2], top], u => .055 - .02 * u, u => .055 - .02 * u, [1, 0, 0], { steps: 10 }), 0x8fa851);
  const leaf = sheet(.95, .24, { droop: .5, fold: .35 });
  for (const [y, yaw] of [[.3, .6], [.44, 3.4], [.58, 5.1]]) mold.add(leaf, leafPaint(0xdfe38a, 0xa9bb4a), { p: [-lean * .3, high * y, 0], r: [-.5, yaw, 0], q: new THREE.Quaternion().setFromEuler(new THREE.Euler(-.5, yaw, 0, 'YXZ')) });
  // The head looks up and toward the viewer.
  const tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(.75, 0, -.25)), turn = new THREE.Quaternion(), own = new THREE.Euler();
  const blade = sheet(.78, .27, { droop: .25, fold: .3, belly: .72 });
  for (let i = 0; i < petals; i++) {
    turn.setFromEuler(own.set(-.42, i / petals * Math.PI * 2 + .2, 0, 'YXZ')).premultiply(tilt);
    mold.add(blade, (x, y, z) => (z < .2 ? vein : Math.abs(x) < .025 ? vein : petal), { p: top, q: turn.clone() });
  }
  mold.add(new THREE.CylinderGeometry(.15, .1, .26, 10, 1), 0xf0b63c, { p: [top[0] + .03, top[1] + .1, top[2] + .09], q: tilt });
  mold.add(new THREE.CylinderGeometry(.12, .12, .02, 10), 0xc97c1e, { p: [top[0] + .055, top[1] + .2, top[2] + .185], q: tilt });
  mold.ball(0x8fa851, [top[0] - .02, top[1] - .06, top[2] - .05], [.12, .12, .12]);
  return mold.finish();
}

export function createWorld(scene) {
  const random = seededRandom(20270101), between = (a, b) => a + (b - a) * random();
  const flat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });
  const spot = new THREE.Object3D(), tint = new THREE.Color();
  const many = (name, geometry, list, material = flat, shadow = false) => {
    const mesh = new THREE.InstancedMesh(geometry, material, list.length);
    mesh.name = name;
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    const place = (item, i, tiltX = 0, tiltZ = 0) => {
      spot.position.set(...item.p);
      spot.rotation.set((item.r?.[0] ?? 0) + tiltX, item.yaw ?? 0, (item.r?.[2] ?? 0) + tiltZ, 'YXZ');
      spot.scale.setScalar(item.s ?? 1);
      if (item.tall) spot.scale.y *= item.tall;
      spot.updateMatrix();
      mesh.setMatrixAt(i, spot.matrix);
    };
    list.forEach((item, i) => { place(item, i); if (item.color !== undefined) mesh.setColorAt(i, tint.set(item.color)); });
    scene.add(mesh);
    return { mesh, list, place };
  };

  scene.background = new THREE.Color(MIST);
  scene.fog = new THREE.Fog(MIST, 11, 58);
  scene.add(new THREE.HemisphereLight(0xfff6e6, 0x8aa77a, 1.55));
  const sun = new THREE.DirectionalLight(0xffe7bd, 2.5);
  sun.position.set(-4.5, 9, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 5, bottom: -3, near: 1, far: 22 });
  sun.shadow.camera.updateProjectionMatrix();
  const rim = new THREE.DirectionalLight(0xbfe6ff, 1.1);
  rim.position.set(5, 6, -7);
  scene.add(sun, rim);

  // Ground, in rings so that the far part costs little.
  const rings = [0, 1.5, 3, 4.5, 6, 8, 10.5, 13.5, 17, 22, 28, 36, 46, 62], around = 48, position = [], color = [], index = [];
  rings.forEach((r, i) => { for (let k = 0; k < around; k++) {
    const a = (k + (i % 2) / 2) / around * Math.PI * 2, x = Math.sin(a) * r, z = Math.cos(a) * r;
    position.push(x, groundAt(x, z), z);
    tint.set(0xc3cf63).lerp(new THREE.Color(0x4f8a68), smooth((r - 3) / 16)).multiplyScalar(.93 + .14 * random());
    color.push(tint.r, tint.g, tint.b);
  } });
  for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < around; k++) {
    const a = i * around + k, b = i * around + (k + 1) % around, c = a + around, d = b + around;
    i % 2 ? index.push(a, c, b, b, c, d) : index.push(a, c, d, a, d, b);
  }
  const land = new THREE.BufferGeometry();
  land.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  land.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  land.setIndex(index);
  land.computeVertexNormals();
  const ground = new THREE.Mesh(land, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  ground.name = 'ground';
  ground.receiveShadow = true;
  scene.add(ground);

  // The one giant flower, beside and behind her.
  const giant = new THREE.Mesh(flowerGeometry({ petal: 0xffe3e6, vein: 0xf0a3b6, high: 2.05, lean: -.28 }), flat);
  giant.name = 'giant flower';
  giant.position.set(1.5, 0, -1.5);
  giant.scale.setScalar(1.55);
  giant.castShadow = giant.receiveShadow = true;
  scene.add(giant);

  const kinds = [{ petal: 0xfff0ee, vein: 0xf3a9b8, high: 1.5 }, { petal: 0xf6b3cf, vein: 0xd9689a, high: 1.25, petals: 5 }, { petal: 0xbfd3ff, vein: 0x7f95e0, high: 1.7 }].map(kind => ({ geometry: flowerGeometry(kind), list: [] }));
  for (let i = 0; i < 54; i++) {
    const a = between(0, Math.PI * 2), r = i < 20 ? between(2.2, 5.5) : between(5.5, 17), x = Math.sin(a) * r, z = Math.cos(a) * r - .6;
    if (inView(x, z, .9) || Math.hypot(x - 1.5, z + 1.5) < 1) continue;
    kinds[i % 3].list.push({ p: [x, groundAt(x, z), z], yaw: between(-.9, .9), s: between(.75, 1.45), shift: between(-.5, .5) });
  }
  const flowers = kinds.map((kind, i) => many(`flowers ${i + 1}`, kind.geometry, kind.list, flat, true));

  // Broad leaves with pale veins, low clusters round the clearing and two at the lens.
  const broad = sheet(1.5, .62, { droop: .42, fold: .22, belly: .62 }), leaves = [], drops = [];
  const cluster = (x, z, count, size) => { for (let k = 0; k < count; k++) {
    const leaf = { p: [x, groundAt(x, z) + .02, z], yaw: k / count * Math.PI * 2 + between(-.3, .3), r: [-between(.35, .75), 0, 0], s: size * between(.8, 1.2), color: [0xffffff, 0xe9f2c8, 0xcfe3c0][k % 3], shift: between(-.6, .6) };
    leaves.push(leaf);
    if (k % 2) drops.push({ leaf, u: between(.35, .7), x: between(-.25, .25) });
  } };
  cluster(-1.75, -1.35, 6, .95); cluster(1.55, -1.45, 6, 1.05);
  cluster(-2.55, 3.1, 6, .8); cluster(2.6, 2.9, 6, .8);
  for (let i = 0; i < 44; i++) {
    const a = between(0, Math.PI * 2), r = between(2.9, 15), x = Math.sin(a) * r, z = Math.cos(a) * r - .5;
    if (!inView(x, z, 1.5)) cluster(x, z, 5, between(.6, 1.25));
  }
  const foliage = many('leaves', createMold().add(broad, leafPaint(0xe8ec9c, 0x9db845)).finish(), leaves, flat, true);
  const dew = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.03, 1), new THREE.MeshLambertMaterial({ color: 0xeefaff, emissive: 0x6f9fb5 }), drops.length);
  dew.name = 'dew';
  dew.frustumCulled = false;
  scene.add(dew);
  const sheetHeight = (u, x) => .22 * .62 * (x / .62) ** 2 + (Math.sin(u * Math.PI * .5) * .21 - .42 * u * u) * 1.5 + .02;

  const blades = [];
  for (let i = 0; i < 1500; i++) {
    const a = between(0, Math.PI * 2), r = 1.9 + 15 * random() ** 1.5, x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (inView(x, z, -.3)) continue;
    blades.push({ p: [x, groundAt(x, z), z], yaw: between(0, 6.3), r: [between(-.3, .3), 0, 0], s: between(.25, .6), color: [0x8fb24a, 0x6f9f52, 0xb4c65a][i % 3] });
  }
  many('grass', new THREE.ConeGeometry(.045, 1, 3, 1).translate(0, .5, 0), blades, new THREE.MeshLambertMaterial({ flatShading: true }));

  // The forest: to someone this small, trunks are towers.
  const trunks = [], crowns = [];
  for (let i = 0; i < 96; i++) {
    const a = i / 96 * Math.PI * 2 + between(-.03, .03), r = i % 3 ? between(20, 46) : between(14, 20), x = Math.sin(a) * r, z = Math.cos(a) * r, s = between(.7, 1.3), y = groundAt(x, z);
    trunks.push({ p: [x, y - .3, z], s, yaw: a, color: [0x4d5a4c, 0x5d6350, 0x465852][i % 3] });
    for (let k = 0; k < 4; k++) crowns.push({ p: [x + between(-3, 3) * s, y + (9 + k * 2.1 + between(-.8, .8)) * s, z + between(-3, 3) * s], s: between(2.3, 3.8) * s, tall: .75, yaw: between(0, 6), color: [0x3f7566, 0x4d8a68, 0x6a9f63, 0x35675f][(i + k) % 4] });
    if (i % 2) crowns.push({ p: [x + between(-3, 3), groundAt(x, z) + .5, z + between(-2, 2)], s: between(1, 2), tall: .8, color: 0x48806a });
  }
  const plain = new THREE.MeshLambertMaterial({ flatShading: true });
  many('trunks', new THREE.CylinderGeometry(.45, .85, 13, 7).translate(0, 6.5, 0), trunks, plain);
  many('crowns', new THREE.IcosahedronGeometry(1, 1), crowns, plain);

  // Sunbeams, pollen, petals and the heart.
  const beam = new THREE.MeshBasicMaterial({ color: 0xffedb5, transparent: true, opacity: .1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const beams = [[-6, -7, 1.5], [-2.8, -9, 1], [1.5, -10, 1.7], [5.5, -8, 1.1]].map(([x, z, w], i) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(w * .45, w, 17, 8, 1, true), beam);
    mesh.name = `sunbeam ${i + 1}`;
    mesh.position.set(x, 6.5, z);
    mesh.rotation.z = -.42;
    scene.add(mesh);
    return mesh;
  });
  const specks = Array.from({ length: 70 }, () => ({ p: [between(-5, 5), between(.2, 4.2), between(-6, 3)], a: between(0, 6.3), v: between(.3, .7) }));
  const pollen = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.018), new THREE.MeshBasicMaterial({ color: 0xfff4c4 }), specks.length);
  const thrown = Array.from({ length: 44 }, () => ({ a: between(0, 6.3), out: between(.5, 1.9), up: between(1.2, 3), turn: between(-4, 4), s: between(.07, .13) }));
  const petals = new THREE.InstancedMesh(petalGeometry(), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, flatShading: true }), thrown.length);
  thrown.forEach((_, i) => petals.setColorAt(i, tint.set([0xffd9e0, 0xf7a9c0, 0xfff3ee][i % 3])));
  pollen.name = 'pollen'; petals.name = 'petals';
  pollen.frustumCulled = petals.frustumCulled = false;
  const heart = new THREE.Mesh(heartGeometry(), new THREE.MeshLambertMaterial({ color: 0xff6f8e, emissive: 0x6e1630, flatShading: true }));
  heart.name = 'heart';
  scene.add(pollen, petals, heart);

  const local = new THREE.Matrix4(), drop = new THREE.Matrix4();
  return {
    sun,
    update(t, { calm = false, x = 0 } = {}) {
      const size = calm ? .3 : 1;
      giant.rotation.z = bloomSway(t) * size;
      for (const { mesh, list, place } of flowers) {
        list.forEach((item, i) => place(item, i, 0, bloomSway(t, item.shift) * 1.5 * size));
        mesh.instanceMatrix.needsUpdate = true;
      }
      foliage.list.forEach((item, i) => foliage.place(item, i, bloomSway(t, item.shift + 1) * .8 * size));
      foliage.mesh.instanceMatrix.needsUpdate = true;
      drops.forEach(({ leaf, u, x: across }, i) => {
        foliage.mesh.getMatrixAt(leaves.indexOf(leaf), local);
        dew.setMatrixAt(i, local.multiply(drop.makeTranslation(across, sheetHeight(u, across), u * 1.5)));
      });
      dew.instanceMatrix.needsUpdate = true;
      specks.forEach(({ p, a, v }, i) => {
        spot.position.set(p[0] + Math.sin(t * v + a) * .5, p[1] + Math.sin(t * v * .8 + a * 2) * .3, p[2] + Math.cos(t * v * .7 + a) * .4);
        spot.rotation.set(0, 0, 0);
        spot.scale.setScalar(.7 + .5 * Math.sin(t * 1.3 + a) ** 2);
        spot.updateMatrix();
        pollen.setMatrixAt(i, spot.matrix);
      });
      pollen.instanceMatrix.needsUpdate = true;
      beams.forEach((mesh, i) => { mesh.rotation.y = Math.sin(t * .2 + i) * .1; });
      const age = petalTime(t);
      petals.visible = age > 0 && age < 3.2;
      if (petals.visible) {
        const fly = 1 - Math.exp(-age * 2.6), fade = 1 - smooth((age - 2) / 1.2);
        thrown.forEach(({ a, out, up, turn, s }, i) => {
          spot.position.set(Math.sin(a) * out * fly + Math.sin(age * 2 + a) * .12, Math.max(.05, 1 + up * fly - age * age * .28), Math.cos(a) * out * fly * .8 - .1);
          spot.rotation.set(age * turn + a, a, age * turn * .6);
          spot.scale.setScalar(Math.max(.0001, s * smooth(age / .15) * fade));
          spot.updateMatrix();
          petals.setMatrixAt(i, spot.matrix);
        });
        petals.instanceMatrix.needsUpdate = true;
      }
      const love = heartAt(t);
      heart.visible = love.size > .002;
      heart.position.set(x + love.x, love.y, love.z);
      heart.scale.setScalar(Math.max(.001, love.size * 1.5));
      heart.rotation.y = Math.sin(t * 1.6) * .25 * size;
    },
  };
}
