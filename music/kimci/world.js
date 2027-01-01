// The clearing: Kimci is as small as a flower. Near: huge leaves and flowers; middle: grass and
// flowers in the sun; far: a dim blue-green forest in mist. Every spot and every line of sight of shots.js
// stays free of tall things. Everything moves by the song's time only.
import * as THREE from '../../vendor/three.module.min.js';
import { seededRandom } from '../../core/random.js';
import { smooth } from '../../core/story-timeline.js';
import { blade, createMold, sheet, strand } from '../mold.js';
import { AIR, bloomSway, dusk } from './dance.js';
import { GIANT, SPOTS, inTheWay } from './shots.js';

const MIST = 0x7fa9a0, DAY = new THREE.Color(MIST), EVENING = new THREE.Color(0x6f6fa6), SUNNY = new THREE.Color(0xffe7bd), ROSY = new THREE.Color(0xffc3a8);
/** The ground's height: level where she dances, low mounds further out. */
export function groundAt(x, z) {
  const r = Math.hypot(x, z), rise = smooth((r - 7) / 14);
  return rise * (1.1 + .9 * Math.sin(x * .21 + 1) * Math.cos(z * .17) + r * .035);
}
function leafPaint(light, dark) { return (x, y, z) => (Math.abs(x) < .035 || (Math.round(z * 9) % 3 === 0 && Math.abs(x) > .06) ? light : dark); }
function flowerGeometry({ petal, vein, high, lean = .25, petals = 6 }) {
  const mold = createMold(), top = [lean, high, lean * .6];
  mold.add(strand([[0, 0, 0], [-lean * .35, high * .4, 0], [lean * .1, high * .75, lean * .2], top], u => .055 - .02 * u, u => .055 - .02 * u, [1, 0, 0], { steps: 10 }), 0x8fa851);
  const leaf = sheet(.95, .24, { droop: .5, fold: .35 });
  for (const [y, yaw] of [[.3, .6], [.44, 3.4], [.58, 5.1]]) mold.add(leaf, leafPaint(0xdfe38a, 0xa9bb4a), { p: [-lean * .3, high * y, 0], r: [-.5, yaw, 0], q: new THREE.Quaternion().setFromEuler(new THREE.Euler(-.5, yaw, 0, 'YXZ')) });
  // The head looks up and toward the viewer.
  const tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(.75, 0, -.25)), turn = new THREE.Quaternion(), own = new THREE.Euler();
  const leafOf = sheet(.78, .27, { droop: .25, fold: .3, belly: .72 });
  for (let i = 0; i < petals; i++) {
    turn.setFromEuler(own.set(-.42, i / petals * Math.PI * 2 + .2, 0, 'YXZ')).premultiply(tilt);
    mold.add(leafOf, (x, y, z) => (z < .2 ? vein : Math.abs(x) < .025 ? vein : petal), { p: top, q: turn.clone() });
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
  const heaven = new THREE.HemisphereLight(0xfff6e6, 0xc2b48c, 1.6);
  const sun = new THREE.DirectionalLight(0xffe7bd, 2.5), fill = new THREE.DirectionalLight(0xffe9dc, .75), rim = new THREE.DirectionalLight(0xbfe6ff, 1.1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 5, bottom: -3, near: 1, far: 24 });
  sun.shadow.camera.updateProjectionMatrix();
  scene.add(heaven, sun, sun.target, fill, fill.target, rim, rim.target);

  // Ground, in rings so that the far part costs little.
  const rings = [0, .7, 1.4, 2.1, 2.8, 3.5, 4.3, 5.1, 6, 7, 8.2, 9.6, 11.2, 13.5, 17, 22, 28, 36, 46, 62], around = 72, position = [], color = [], index = [];
  rings.forEach((r, i) => { for (let k = 0; k < around; k++) {
    const a = (k + (i % 2) / 2) / around * Math.PI * 2, x = Math.sin(a) * r, z = Math.cos(a) * r;
    position.push(x, groundAt(x, z), z);
    tint.set(0xc3cf63).lerp(new THREE.Color(0x4f8a68), smooth((r - 5) / 16)).multiplyScalar(.88 + .1 * Math.sin(x * 1.7 + Math.cos(z * 1.3) * 2) * Math.cos(z * 1.9) + .12 * random());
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
  giant.position.set(GIANT[0], 0, GIANT[1]);
  giant.scale.setScalar(1.55);
  giant.castShadow = giant.receiveShadow = true;
  scene.add(giant);

  const kinds = [{ petal: 0xfff0ee, vein: 0xf3a9b8, high: 1.5 }, { petal: 0xf6b3cf, vein: 0xd9689a, high: 1.25, petals: 5 }, { petal: 0xbfd3ff, vein: 0x7f95e0, high: 1.7 }].map(kind => ({ geometry: flowerGeometry(kind), list: [] }));
  for (let i = 0, placed = 0; i < 900 && placed < 66; i++) {
    const a = between(0, Math.PI * 2), r = between(1, 1 + 17 * Math.min(1, .35 + i / 300)), x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (inTheWay(x, z, .62) || kinds.some(kind => kind.list.some(({ p }) => Math.hypot(p[0] - x, p[2] - z) < 1.05))) continue;
    kinds[placed++ % 3].list.push({ p: [x, groundAt(x, z), z], yaw: between(0, Math.PI * 2), s: between(.75, 1.45), shift: between(-.5, .5) });
  }
  const flowers = kinds.map((kind, i) => many(`flowers ${i + 1}`, kind.geometry, kind.list, flat, true));

  // Broad leaves with pale veins, low clusters round the clearing and two at the lens.
  const broad = sheet(1.5, .62, { droop: .42, fold: .22, belly: .62 }), leaves = [], drops = [];
  const cluster = (x, z, count, size) => { for (let k = 0; k < count; k++) {
    const leaf = { p: [x, groundAt(x, z) + .02, z], yaw: k / count * Math.PI * 2 + between(-.3, .3), r: [-between(.35, .75), 0, 0], s: size * between(.8, 1.2), color: [0xffffff, 0xe9f2c8, 0xcfe3c0][k % 3], shift: between(-.6, .6) };
    leaves.push(leaf);
    if (k % 2) drops.push({ leaf, u: between(.35, .7), x: between(-.25, .25) });
  } };
  // The leaves she hides behind at the start, lower than her ears.
  const [hx, hz, hide] = SPOTS.hide, hx2 = hx + Math.sin(hide) * .75, hz2 = hz + Math.cos(hide) * .75;
  for (const [off, size] of [[-.62, .8], [.62, .8], [0, .72]]) cluster(hx2 + Math.cos(hide) * off, hz2 - Math.sin(hide) * off, 7, size);
  for (const [x, z] of [[GIANT[0], GIANT[1]]]) cluster(x, z, 7, .62);
  for (let i = 0, placed = 0; i < 1500 && placed < 62; i++) {
    const a = between(0, Math.PI * 2), r = between(1, 16), x = Math.sin(a) * r, z = Math.cos(a) * r, size = between(.6, 1.25);
    if (!inTheWay(x, z, size * 1.05)) { cluster(x, z, 5, size); placed++; }
  }
  const foliage = many('leaves', createMold().add(broad, leafPaint(0xe8ec9c, 0x9db845)).finish(), leaves, flat, true);
  const dew = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.03, 1), new THREE.MeshLambertMaterial({ color: 0xeefaff, emissive: 0x6f9fb5 }), drops.length);
  dew.name = 'dew';
  dew.frustumCulled = false;
  scene.add(dew);
  const sheetHeight = (u, x) => .22 * .62 * (x / .62) ** 2 + (Math.sin(u * Math.PI * .5) * .21 - .42 * u * u) * 1.5 + .02;

  // Grass: tufts of curved blades, dark at the root and bright at the tip, short where she dances, with
  // clover and daisies between them. The wind is in the shader.
  const wind = { value: 0 }, blow = material => { material.onBeforeCompile = shader => {
    shader.uniforms.wind = wind;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float wind;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat gust = sin(wind * 1.7 + instanceMatrix[3].x * .9 + instanceMatrix[3].z * .6) + .4 * sin(wind * 3.9 + instanceMatrix[3].x * 2.3);\ntransformed.x += gust * .11 * position.y * position.y;\ntransformed.z += gust * .05 * position.y * position.y;');
  }; return material; };
  const tuft = createMold();
  for (let k = 0; k < 7; k++) {
    const a = k * 2.4, lean = .1 + .2 * ((k * .37) % 1), high = .62 + .38 * ((k * .61) % 1), ox = Math.sin(a) * .07, oz = Math.cos(a) * .07;
    tuft.add(blade([ox, 0, oz], [ox + Math.sin(a) * lean * .35, high * .6, oz + Math.cos(a) * lean * .35], [ox + Math.sin(a) * lean * 1.3, high, oz + Math.cos(a) * lean * 1.3], .03, [Math.cos(a), 0, -Math.sin(a)]),
      (x, y) => (y > high * .8 ? 0xf0f2a6 : y > high * .4 ? 0xb5cd62 : 0x6a9440));
  }
  const near = (x, z) => Math.min(...Object.values(SPOTS).map(([sx, sz]) => Math.hypot(x - sx, z - sz)), Math.abs(Math.hypot(x - GIANT[0], z - GIANT[1]) - 1.95) + .25);
  const blades = [], clover = [], daisies = [];
  for (let i = 0; i < 3400; i++) {
    const a = between(0, Math.PI * 2), r = 15 * random() ** .72, x = Math.sin(a) * r, z = Math.cos(a) * r, free = near(x, z), low = inTheWay(x, z, .1);
    blades.push({ p: [x, groundAt(x, z), z], yaw: between(0, 6.3), s: (low ? .13 + .17 * smooth((free - .3) / 1.4) : .42) * between(.75, 1.35), color: [0xffffff, 0xdfeecb, 0xfff2c8, 0xcfe6c4][i % 4] });
    if (i % 8 === 0 && free > .55) clover.push({ p: [x + .1, groundAt(x, z) + .012, z], yaw: a, s: between(.7, 1.3), color: [0xffffff, 0xd8efd0][i % 16 ? 1 : 0] });
    if (i % 9 === 0 && free > .7) daisies.push({ p: [x - .1, groundAt(x, z), z], yaw: a, s: between(.75, 1.2), color: [0xffffff, 0xffc9dc, 0xfff0a8, 0xcfd6ff][(i / 9) % 4] });
  }
  many('grass', tuft.finish(), blades, blow(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true })));
  const leaflet = createMold(), daisy = createMold().add(new THREE.CylinderGeometry(.008, .01, .16, 4).translate(0, .08, 0), 0x7fa84a);
  for (const a of [0, 2.1, 4.2]) leaflet.add(new THREE.CircleGeometry(.055, 7).rotateX(-Math.PI / 2), (x, y, z) => (Math.hypot(x, z) < .02 ? 0xbfe08a : 0x5f9e48), { p: [Math.sin(a) * .055, 0, Math.cos(a) * .055], r: [.15, a, 0] });
  for (let k = 0; k < 8; k++) daisy.add(blade([0, 0, .01], [0, .012, .05], [0, .004, .078], .017), 0xffffff, { p: [0, .16, 0], r: [0, k * Math.PI / 4, 0] });
  many('clover', leaflet.finish(), clover);
  many('daisies', daisy.add(new THREE.OctahedronGeometry(1), 0xf2b93b, { p: [0, .168, 0], s: [.024, .014, .024] }).finish(), daisies, blow(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true })));
  // Mushrooms at the feet of the flowers.
  const mushroom = createMold().loft(0xfbeedd, [[0, .06, .06], [.16, .045, .045], [.24, .05, .05]], 8).loft(0xe8685f, [[.2, .17, .17], [.25, .18, .18], [.33, .12, .12], [.37, .03, .03]], 10);
  for (const [x, y, z] of [[.1, .31, .1], [-.11, .31, .07], [.02, .36, -.06], [-.05, .29, -.14], [.15, .27, -.04]]) mushroom.add(new THREE.OctahedronGeometry(1), 0xfff6ec, { p: [x, y, z], s: [.028, .02, .028] });
  many('mushrooms', mushroom.finish(), flowers.flatMap(({ list }) => list.filter((_, i) => i % 2 === 0).flatMap(({ p, yaw }, i) => [[.42, .9], [.55, .6]].map(([d, s], k) => ({ p: [p[0] + Math.sin(yaw + k) * d, groundAt(p[0], p[2]), p[2] + Math.cos(yaw + k) * d], s: s * (1 + .2 * (i % 3)), yaw })))), flat, true);

  // The forest: to someone this small, trunks are towers.
  const trunks = [], crowns = [];
  for (let i = 0; i < 96; i++) {
    const a = i / 96 * Math.PI * 2 + between(-.03, .03), r = i % 3 ? between(20, 46) : between(14, 20), x = Math.sin(a) * r, z = Math.cos(a) * r, s = between(.7, 1.3), y = groundAt(x, z);
    trunks.push({ p: [x, y - .3, z], s, yaw: a, color: [0x5b6656, 0x6d7059, 0x536659][i % 3] });
    for (let k = 0; k < 4; k++) crowns.push({ p: [x + between(-3, 3) * s, y + (9 + k * 2.1 + between(-.8, .8)) * s, z + between(-3, 3) * s], s: between(2.3, 3.8) * s, tall: .75, yaw: between(0, 6), color: [0x3f7566, 0x4d8a68, 0x6a9f63, 0x35675f][(i + k) % 4] });
    if (i % 2) crowns.push({ p: [x + between(-3, 3), groundAt(x, z) + .5, z + between(-2, 2)], s: between(1, 2), tall: .8, color: 0x48806a });
  }
  const plain = new THREE.MeshLambertMaterial({ flatShading: true });
  many('trunks', new THREE.CylinderGeometry(.45, .85, 13, 7).translate(0, 6.5, 0), trunks, plain);
  many('crowns', new THREE.IcosahedronGeometry(1, 1), crowns, plain);

  const local = new THREE.Matrix4(), drop = new THREE.Matrix4();
  return {
    update(t, { calm = false, spot: [sx, sz, turn] }) {
      const size = calm ? .3 : 1, night = dusk(t);
      // Each shot has its own light, as on a film set: the sun high over the viewer's left shoulder, a blue rim behind.
      for (const [light, x, y, z] of [[sun, -4.5, 9, 6], [fill, 1.5, 2.2, 7], [rim, 5, 6, -7]]) {
        light.position.set(sx + x * Math.cos(turn) + z * Math.sin(turn), y, sz - x * Math.sin(turn) + z * Math.cos(turn));
        light.target.position.set(sx, 0, sz);
      }
      scene.background.copy(DAY).lerp(EVENING, night);
      scene.fog.color.copy(scene.background);
      sun.color.copy(SUNNY).lerp(ROSY, night);
      sun.intensity = 2.5 - night * .9;
      heaven.intensity = 1.6 - night * .55;
      wind.value = t * (calm ? .3 : 1);
      giant.rotation.z = bloomSway(t) * size;
      for (const { mesh, list, place } of flowers) {
        list.forEach((item, i) => place(item, i, 0, bloomSway(t, item.shift) * 1.5 * size));
        mesh.instanceMatrix.needsUpdate = true;
      }
      // The leaves she hides behind rustle when she goes in and when she comes out.
      const rustle = [AIR.hide, 1.7].reduce((sum, at) => sum + (t > at ? Math.sin((t - at) * 21) * Math.exp(-(t - at) * 3.2) * .2 : 0), 0) * size;
      foliage.list.forEach((item, i) => foliage.place(item, i, bloomSway(t, item.shift + 1) * .8 * size + (i < 21 ? rustle * (i % 2 ? 1 : -.8) : 0)));
      foliage.mesh.instanceMatrix.needsUpdate = true;
      drops.forEach(({ leaf, u, x: across }, i) => {
        foliage.mesh.getMatrixAt(leaves.indexOf(leaf), local);
        dew.setMatrixAt(i, local.multiply(drop.makeTranslation(across, sheetHeight(u, across), u * 1.5)));
      });
      dew.instanceMatrix.needsUpdate = true;
    },
  };
}
