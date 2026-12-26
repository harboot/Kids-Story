import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';
import { createSky } from './sky.js';
import { createVolcanoGeometry, volcanoMaterial } from './volcano.js';

// The sand sea of the Tengger caldera in East Java before and after sunrise: the smoking crater
// of Bromo, ridged Mount Batok beside it, Semeru far off, the caldera wall all round, the little
// temple of Poten, jeeps, edelweiss and mist that turns to gold.
export const BROMO = Object.freeze({
  bromo: Object.freeze([-9, -25]), batok: Object.freeze([9, -26]), semeru: Object.freeze([-30, -62]), sun: Object.freeze([20, -70]),
  temple: Object.freeze([14, -13]), jeeps: Object.freeze([Object.freeze([10.5, 1.5]), Object.freeze([-11.5, 3.5]), Object.freeze([-10.5, -10]), Object.freeze([10.6, -8])]), edelweiss: Object.freeze([5.6, 3.4]),
  // The jeep that drives round behind the riders, and horses waiting for them: [x, z, turned].
  track: Object.freeze({ x: 2.5, z: -13.6, rx: 7, rz: 1.8 }),
  herd: Object.freeze([[-8.4, -5.2, .9], [8.4, -4.2, -.9], [-7.4, -8.4, .4], [7.2, -7.2, -.3], [-12.4, -1.8, 1.4], [12, -2.6, -1.4]].map(spot => Object.freeze(spot))),
});
export const CRATER = 7.6;
export function bromoGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (near(BROMO.bromo, 11) || near(BROMO.batok, 9)) return 12;
  if (near(BROMO.temple, 4)) return 5;
  if (BROMO.herd.some(spot => near(spot, 1.3))) return 2.4;
  const { track } = BROMO;
  if (Math.abs(Math.hypot((x - track.x) / track.rx, (z - track.z) / track.rz) - 1) < .35) return 2.2;
  if (BROMO.jeeps.some(spot => near(spot, 1.8))) return 2.2;
  return near(BROMO.edelweiss, 1) ? 1.2 : 0;
}

export function createBromo(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const drum = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
  const dark = matte(0x2a262e), cream = matte(0xfff2dc), gold = matte(0xf2c03a), red = matte(0xd8402e), stone = matte(0x8a8078);
  const sky = createSky(THREE, scene, kit, { low: 0xffc890, high: 0x6a90c8, sun: [20, -200, -70], glow: 0xffe890, rise: .5, cloud: 0xffe8d8, shade: 0x8a7a80, height: 30, banks: 8 });
  const dome = scene.getObjectByName('Sky');
  scene.add(createPatternGround(THREE, { size: 150, segments: 118, jitter: .3, name: 'Sand sea',
    tint(x, z, h) { const ripple = waves(x * .5, z * 2.6, 1.1); return pickTone([0xb89a74, 0xcaac82, 0xa88a68, 0xdabc90, 0xbea07a], ripple * .7 + h * .3); } }));
  // Low dunes and long ripples of sand.
  const dunes = createInstances(THREE, scene, 'Dunes', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xc4a67c), 34), ridges = createInstances(THREE, scene, 'Sand ripples', new THREE.BoxGeometry(1, 1, 1), lambert(THREE, 0xe2c89c), 110);
  for (let i = 0; i < 34; i++) { const a = i / 34 * TAU + .2 * hash2(i, 61), r = 20 + 16 * hash2(i, 62), x = Math.sin(a) * r, z = Math.cos(a) * r, clear = Math.hypot(x - BROMO.temple[0], z - BROMO.temple[1]) > 8; dunes.put(i, [x, -.15, z], clear ? [2.6 + 2.4 * hash2(i, 63), .45 + .5 * hash2(i, 64), 1.5 + hash2(i, 65)] : .001, [0, a, 0]); }
  for (let i = 0; i < 110; i++) { const a = hash2(i, 66) * TAU, r = 3 + 19 * Math.sqrt(hash2(i, 67)); ridges.put(i, [Math.sin(a) * r, .012, Math.cos(a) * r], [.5 + 1.1 * hash2(i, 68), .014, .06], [0, .25 * Math.sin(i), 0]); }
  // Bromo: a broad ash cone cut by gullies, with a wide crater to look into.
  const cone = (x, z, top, base, height, tints, ridges) => {
    const geometry = new THREE.CylinderGeometry(top, base, height, ridges * 2, 4, true), at = geometry.attributes.position, colors = [], c = new THREE.Color();
    for (let i = 0; i < at.count; i++) { const a = Math.atan2(at.getX(i), at.getZ(i)), fold = Math.round(a / TAU * ridges * 2) % 2 ? .86 : 1; at.setXYZ(i, at.getX(i) * fold, at.getY(i), at.getZ(i) * fold); c.setHex(tints[fold < 1 ? 1 : 0]); colors.push(c.r, c.g, c.b); }
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geometry.computeVertexNormals();
    const object = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide })); object.name = 'Mountain'; object.position.set(x, height / 2, z); scene.add(object);
  };
  const [bx, bz] = BROMO.bromo, [tx, tz] = BROMO.batok, [sx, sz] = BROMO.semeru;
  const ash = volcanoMaterial(THREE), volcano = (x, z, options) => { const object = new THREE.Mesh(createVolcanoGeometry(THREE, options), ash); object.name = 'Mountain'; object.position.set(x, 0, z); scene.add(object); };
  volcano(bx, bz, { base: 10.6, top: 4.1, height: CRATER, depth: 2.4, ridges: 20, tints: [0xbcac9c, 0x7c6a60, 0xd8c8b0] });
  volcano(tx, tz, { base: 9, top: 1.3, height: 9.5, depth: .5, ridges: 22, seed: 4, floor: 0x7a8a5a, tints: [0x7a9a5c, 0x42603e, 0x9aa878] }); // Batok, green and very regular
  cone(sx, sz, 1.6, 20, 21, [0x8a88a8, 0x76749a], 9);
  // The wall of the caldera, far all round, its rim green.
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, r = 52 + 5 * hash2(i, 3), x = Math.sin(a) * r, z = Math.cos(a) * r, h = 6 + 3.5 * hash2(i, 4); if (Math.hypot(x - sx, z - sz) < 12) continue; mesh(drum(3.5, 7, h, 6), matte(i % 2 ? 0x6a7a68 : 0x5a6c60), x, h / 2 - .5, z); mesh(round, matte(0x6a9460), x, h - .4, z, 3.8, 1.1, 3.4); }
  // Mist on the sand, turning to gold as the sun comes up.
  const mistMaterial = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x6a6a7a, flatShading: true }), mist = createInstances(THREE, scene, 'Mist', new THREE.IcosahedronGeometry(1, 1), mistMaterial, 60);
  const sun = addGroup(THREE, scene, 'Sun', BROMO.sun[0], -6, BROMO.sun[1]), flame = color => new THREE.MeshBasicMaterial({ color, fog: false });
  mesh(new THREE.IcosahedronGeometry(4, 2), flame(0xffdc60), 0, 0, 0, 1, 1, 1, sun);
  const rays = addGroup(THREE, sun, 'Sun rays'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mesh(new THREE.ConeGeometry(.55, 2.6, 4), flame(0xffb840), Math.sin(a) * 6, Math.cos(a) * 6, 0, 1, 1, .3, rays).rotation.z = -a; }
  const stars = createInstances(THREE, scene, 'Stars', new THREE.IcosahedronGeometry(1, 0), flame(0xfffbe8), 60);
  // Stones, dry grass and edelweiss.
  const PEBBLES = 120, pebbles = createInstances(THREE, scene, 'Pebbles', new THREE.DodecahedronGeometry(1, 0), lambert(THREE, 0x6a5c54), PEBBLES), tufts = createInstances(THREE, scene, 'Dry grass', new THREE.ConeGeometry(.09, .55, 4).translate(0, .27, 0), lambert(THREE, 0xc8b46a), 150);
  for (let i = 0; i < PEBBLES; i++) { const a = hash2(i, 11) * TAU, r = 6 + 24 * hash2(i, 12); pebbles.put(i, [Math.sin(a) * r, .02, Math.cos(a) * r], .08 + .2 * hash2(i, 13), [i, i * 2, 0]); }
  const bloom = (x, z, i) => { mesh(round, matte(0x8aa078), x, .18, z, .42, .28, .42); for (let j = 0; j < 7; j++) mesh(round, j % 3 ? cream : gold, x + Math.sin(j * 2.3 + i) * .3, .45 + .06 * (j % 3), z + Math.cos(j * 2.3 + i) * .3, .075, .05, .075); };
  for (let i = 0; i < 22; i++) { const a = hash2(i, 21) * TAU, r = 9 + 8 * hash2(i, 22), x = Math.sin(a) * r, z = Math.cos(a) * r; if (bromoGround(x, z) === 0 && z > -12) bloom(x, z, i); }
  const sway = time => { for (let i = 0; i < 150; i++) { const a = hash2(i, 31) * TAU, r = 7 + 14 * hash2(i, 32), lean = .2 * Math.sin(time * 2 + i); tufts.put(i, [Math.sin(a) * r, 0, Math.cos(a) * r], .6 + .7 * hash2(i, 33), [lean, i, lean * .4]); } };
  // Birds that wake with the sun.
  const wings = createInstances(THREE, scene, 'Birds', new THREE.CircleGeometry(.32, 3).scale(1, .45, 1).rotateX(-Math.PI / 2).translate(.24, 0, 0), new THREE.MeshLambertMaterial({ color: 0x3a3448, side: THREE.DoubleSide }), 12);

  prop('edelweiss', 'Edelweiss bush', BROMO.edelweiss, 0, { y: .5, radius: .9 }, 'leaves', object => {
    const bush = addGroup(THREE, object, 'Edelweiss crown'); mesh(round, matte(0x8aa078), 0, .3, 0, .7, .45, .7, bush); for (let j = 0; j < 16; j++) { const a = j * 2.4, r = .15 + .5 * hash2(j, 9); mesh(round, j % 4 ? cream : gold, Math.sin(a) * r, .72 - r * .35, Math.cos(a) * r, .1, .07, .1, bush); }
    return (amount, time, phase) => { bush.rotation.z = .03 * Math.sin(time * 1.6) + .12 * amount * Math.sin(phase); };
  });
  BROMO.jeeps.forEach((spot, i) => prop(`jeep-${i + 1}`, `Jeep ${i + 1}`, spot, [-2, 2.2, .9, -1][i], { y: 1, radius: 1.6 }, 'honk', object => buildJeep(object, [0xd8502e, 0x3a7ac0, 0x4a8a4a, 0xf2b83a][i])));
  /** A hardtop jeep of the sand sea, facing +z; returns its tap drawing. */
  function buildJeep(object, color) {
    const paint = matte(color), body = addGroup(THREE, object, 'Jeep body'); mesh(box, paint, 0, .72, 0, 1.4, .55, 2.3, body); mesh(box, paint, 0, 1.18, -.45, 1.36, .45, 1.1, body); mesh(box, matte(0xb8e0f0), 0, 1.22, .12, 1.2, .34, .04, body); mesh(box, cream, 0, 1.46, -.45, 1.46, .08, 1.2, body);
    for (const s of [-1, 1]) { mesh(box, matte(0xb8e0f0), s * .69, 1.2, -.45, .03, .3, .8, body); mesh(round, flame(0xfff0b0), s * .45, .76, 1.17, .13, .13, .06, body); for (const z of [-.75, .75]) { mesh(drum(.36, .36, .26, 14).rotateZ(Math.PI / 2), dark, s * .74, .36, z, 1, 1, 1, object); mesh(drum(.15, .15, .28, 8).rotateZ(Math.PI / 2), stone, s * .75, .36, z, 1, 1, 1, object); } }
    return (amount, time, phase) => { body.position.y = .012 * Math.sin(time * 9) + .14 * amount * Math.abs(Math.sin(phase * 1.4)); };
  }
  // One more drives round behind, throwing up sand.
  const driving = addGroup(THREE, scene, 'Driving jeep'), engine = buildJeep(driving, 0xf4f0e8);
  // The temple of Poten at the foot of the mountain: a split gate and tiered roofs.
  prop('temple', 'Poten temple', BROMO.temple, -.75, { y: 2.2, radius: 3 }, 'canang', object => {
    mesh(box, stone, 0, .25, 0, 6, .5, 4.6, object); for (let x = -2.8; x <= 2.8; x += .8) mesh(box, matte(0x6a625c), x, .72, 2.2, .26, .5, .26, object);
    for (const s of [-1, 1]) for (let j = 0; j < 4; j++) mesh(box, matte(j % 2 ? 0x8a8078 : 0x746a64), s * (.85 + j * .06), .8 + j * .55, 1.9, .9 - j * .18, .56, .5 - j * .06, object);
    const roofs = [[-1.6, 3], [0, 4], [1.6, 2]].map(([x, n]) => { const tower = addGroup(THREE, object, 'Meru', x, .5, -.6); mesh(box, stone, 0, .5, 0, .8, 1, .8, tower); for (let j = 0; j < n; j++) { mesh(new THREE.ConeGeometry(.8 - j * .1, .34, 4).rotateY(Math.PI / 4), dark, 0, 1.2 + j * .5, 0, 1, 1, 1, tower); mesh(box, red, 0, 1.0 + j * .5, 0, .34, .14, .34, tower); } return tower; });
    const flags = [-2.6, 2.6].map(x => { mesh(drum(.04, .05, 3, 6), matte(0x9a6a3a), x, 1.9, 1.6, 1, 1, 1, object); const flag = addGroup(THREE, object, 'Temple flag', x, 3.3, 1.6); mesh(box, x < 0 ? gold : cream, .34, -.35, 0, .62, .7, .03, flag); return flag; });
    return (amount, time, phase) => { flags.forEach((flag, i) => { flag.rotation.y = .5 * Math.sin(time * 1.7 + i); }); roofs.forEach((tower, i) => { tower.scale.y = 1 + .08 * amount * Math.sin(phase + i); }); };
  });

  const puff = (name, count, opacity) => createInstances(THREE, scene, name, new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xe4c99c, emissive: 0x3a2c18, transparent: true, opacity, depthWrite: false }), count);
  const trail = puff('Jeep dust', 40, .55), wisps = puff('Sand wisps', 46, .38);
  const drive = () => {
    const { track } = BROMO, a = time * .32, at = s => [track.x + track.rx * Math.cos(s), track.z + track.rz * Math.sin(s)], [x, z] = at(a);
    driving.position.set(x, 0, z); driving.rotation.y = Math.atan2(-track.rx * Math.sin(a), track.rz * Math.cos(a));
    engine(0, time, time * 6);
    for (let i = 0; i < 40; i++) { const u = (time * .9 + i / 40) % 1, [px, pz] = at(a - .16 - u * .9); trail.put(i, [px + .7 * u * Math.sin(i * 2.4), .2 + 1.3 * u, pz + .7 * u * Math.cos(i * 1.7)], Math.max(.001, Math.sin(Math.PI * u) * (.3 + .55 * u))); }
    for (let i = 0; i < 46; i++) { const u = (time * (.07 + .04 * hash2(i, 71)) + hash2(i, 72)) % 1, x0 = -20 + 40 * u, z0 = -17 + 25 * hash2(i, 73), k = Math.sin(Math.PI * u); wisps.put(i, [x0, .08 + .25 * hash2(i, 74) * k, z0 + .6 * Math.sin(time + i)], [Math.max(.001, k * (.5 + .5 * hash2(i, 75))), Math.max(.001, k * .12), Math.max(.001, k * .22)]); }
  };

  const night = new THREE.Color(0x3a4a78), day = new THREE.Color(0xffffff), tint = new THREE.Color();
  let time = 0;
  /** `light` 0 (dark before dawn) .. 1 (the sun is up). */
  const draw = light => {
    sky.draw(time); sway(time); drive();
    dome.material.color.copy(tint.copy(night).lerp(day, light));
    mistMaterial.color.setHex(0xffffff).lerp(tint.setHex(0xffd060), light); mistMaterial.emissive.setHex(0x1a2038).lerp(tint.setHex(0x9a6a20), light);
    sun.position.y = -6 + 20 * light; sun.visible = light > .03; rays.rotation.z = time * .15; rays.scale.setScalar(.6 + .4 * light);
    for (let i = 0; i < 60; i++) { const group = i % 6, a = group * TAU / 6 + .25 * Math.sin(time * .04 + i), r = 17 + 11 * hash2(i, 41), y = .25 + .5 * hash2(i, 42) + .15 * Math.sin(time * .5 + i); let x = Math.sin(a) * r + (i % 5) - 2, z = Math.cos(a) * r; mist.put(i, [x, y, z], [2.2 + hash2(i, 43), .4 + .3 * hash2(i, 44), 1.6]); }
    for (let i = 0; i < 60; i++) { const a = hash2(i, 51) * TAU, r = 70, k = Math.max(0, 1 - light * 2) * (.18 + .14 * hash2(i, 53)) * (1 + .4 * Math.sin(time * 3 + i)); stars.put(i, [Math.sin(a) * r, 22 + 40 * hash2(i, 52), Math.cos(a) * r], Math.max(.001, k)); }
    for (let i = 0; i < 6; i++) { const a = time * (.2 + .03 * i) + i * 1.1, r = 9 + i, x = Math.sin(a) * r, z = Math.cos(a) * r - 6, y = 8 + i * .5 + .4 * Math.sin(time + i), beat = .6 * Math.sin(time * 6 + i), k = Math.max(.001, light); wings.put(i * 2, [x, y, z], k, [0, a + Math.PI / 2, beat]); wings.put(i * 2 + 1, [x, y, z], [-k, k, k], [0, a + Math.PI / 2, -beat]); }
  };
  draw(0);
  return { targets: props.targets, light: 0, update(dt) { time += Math.max(0, dt); props.update(dt); draw(this.light); }, reset() { time = 0; this.light = 0; props.reset(); draw(0); } };
}
