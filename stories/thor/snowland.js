import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, arc, createInstances, createPropSet, ease, lambert } from './props.js';

// Jotunheim, the snowy land of the giants, at dusk: Thrym's mound and his huge stone house, a
// frozen lake, firs under snow, ice crystals, northern lights and softly falling snow.
export const SNOW = Object.freeze({
  mound: Object.freeze([0, -9.5]), house: Object.freeze([-1, -19]), lake: Object.freeze([6.4, -1.6, 4.4]), hole: Object.freeze([4.3, -2.6]),
  crystals: Object.freeze([5.6, -7]), cauldron: Object.freeze([-4.9, -6]), snowman: Object.freeze([-6.2, -1]), hound: Object.freeze([-3, -2.9]), fir: Object.freeze([-7.6, -3.4]), mug: Object.freeze([3.2, -6.3]), foxes: Object.freeze([3.9, 2.9]),
});
const A = SNOW, onLake = (x, z) => Math.hypot((x - A.lake[0]) / 1.15, z - A.lake[1]) + .35 * Math.sin(Math.atan2(x - A.lake[0], z - A.lake[1]) * 3) < A.lake[2];

/** What the camera must clear at (x, z). */
export function snowGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (Math.abs(x) < 2.6 && z < -6.9 && z > -12.4) return 5.2;
  if (Math.abs(x - A.house[0]) < 9 && z < -13) return 12;
  if (near(A.crystals, 1.7)) return 3; if (near(A.cauldron, 1.4)) return 2.2; if (near(A.fir, 1.6)) return 4.4; if (near(A.snowman, .9)) return 1.9; if (near(A.hound, 1)) return 1.6; if (near(A.mug, .8)) return 1.3;
  return Math.max(0, hills(x, z));
}
/** Soft drifts that rise toward the rim (flat where people walk). */
function hills(x, z) { const r = Math.hypot(x, z); return r < 11 || onLake(x, z) ? 0 : Math.min(1, (r - 11) / 9) * (1.1 + 1.1 * waves(x * .32, z * .32)); }

export function createSnowland(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, facet, matte } = kit, gold = lambert(THREE, 0xe8b23c, { emissive: 0x2a1a00 }), snow = lambert(THREE, 0xf6faff, { emissive: 0x182238 }), blue = lambert(THREE, 0xd4e4f8, { emissive: 0x101a30 });
  const rock = [matte(0x7c86a0), matte(0x8c96b0), matte(0x6c7690)], wood = matte(0x7a5238), dark = matte(0x5a3c30), iron = matte(0x4a5060), black = matte(0x2a2838), ice = lambert(THREE, 0x8fd8f4, { emissive: 0x1c4c68 }), iceDeep = lambert(THREE, 0x6cb4ee, { emissive: 0x183c68 });
  const drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);
  scene.add(createPatternGround(THREE, { size: 96, segments: 150, jitter: .2, name: 'Snow ground', smooth: onLake, height: hills,
    tint(x, z, h) {
      if (onLake(x, z)) { const vein = Math.abs(Math.sin(x * 1.3 + 2 * Math.sin(z * .9)) + Math.sin(z * 1.7 - x * .6)); return vein < .13 ? 0xf0faff : pickTone([0x8cc8ec, 0x9cd4f2, 0x7cbce6, 0xaadcf6], waves(x * 1.2, z * 1.2) * .7 + h * .3); }
      if (onLake(x * .95 + .3, z * .95 - .1)) return h < .5 ? 0xd8ecfa : 0xc8e2f6;
      if (Math.abs(x - .25 * Math.sin(z)) < 1.1 && z > -6 && h < .55) return h < .25 ? 0xc8d4ee : 0xd6e0f4; // a trodden path
      return pickTone([0xe2eafa, 0xf0f5ff, 0xd6e0f6, 0xfbfdff, 0xe8e2f8], waves(x * .9, z * .9) * .75 + h * .25);
    } }));

  // The mound he sits on: rocks under snow. Behind it his house, big enough for him.
  const mound = addGroup(THREE, scene, 'Giant mound', A.mound[0], 0, A.mound[1]);
  for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, r = 1.7; mesh(facet, rock[i % 3], Math.sin(a) * r * 1.15, .3, -.5 + Math.cos(a) * r * .8, .75, .62, .7, mound); }
  mesh(round, snow, 0, .28, -.5, 2.1, .82, 1.5, mound); mesh(round, blue, .3, .6, -1.3, 1.5, .9, .9, mound);
  const house = addGroup(THREE, scene, 'House of the giants', A.house[0], 0, A.house[1]);
  for (let row = 0; row < 7; row++) for (let i = 0; i < 9; i++) { const x = (i - 4 + row % 2 * .5) * 1.75; if (row < 5 && Math.abs(x) < 2.2) continue; mesh(box, rock[(i * 2 + row) % 3], x, .6 + row * 1.15, 0, 1.68, 1.1, 1.6 + .3 * hash2(i, row), house); }
  mesh(box, matte(0x3a4058), 0, 4, -2, 15, 8, 3, house); mesh(box, dark, 0, 2.8, .35, 4.2, 5.6, .3, house); for (const s of [-1, 1]) { mesh(box, wood, s * 2.15, 2.9, .75, .5, 5.8, .5, house); mesh(round, gold, s * .4, 2.6, .6, .2, .2, .12, house); }
  mesh(box, wood, 0, 5.95, .75, 5.2, .55, .6, house); mesh(new THREE.ConeGeometry(11.2, 4.6, 4).rotateY(Math.PI / 4), snow, 0, 10.4, -1.4, 1, 1, .42, house); mesh(box, blue, 0, 8.1, -.8, 16.6, .5, 4.6, house);
  for (const s of [-1, 1]) { mesh(box, lambert(THREE, 0xffd27a, { emissive: 0xa86a18 }), s * 4.9, 4.4, .95, 1.5, 1.7, .16, house); mesh(box, dark, s * 4.9, 4.4, 1.05, .14, 1.8, .1, house); mesh(box, dark, s * 4.9, 4.4, 1.05, 1.6, .14, .1, house); }
  for (let i = 0; i < 15; i++) mesh(new THREE.ConeGeometry(.14, .7 + .6 * hash2(i, 3), 5).rotateX(Math.PI), ice, -7.4 + i * 1.06, 7.45, 1.45, 1, 1, 1, house);

  const set = createPropSet(THREE, scene, sound), { prop } = set;
  prop('crystals', 'Ice crystals', A.crystals, -.4, { y: 1.3, radius: 1.5 }, 'ice', object => {
    const all = [[0, 0, 2.8, .1], [-.7, .25, 1.9, .35], [.75, .1, 2.1, -.3], [-.3, .7, 1.3, .2], [.5, .7, 1.1, -.35], [1.2, .5, .9, -.5], [-1.2, .6, .9, .5]].map(([x, z, h, tilt], i) => { const crystal = addGroup(THREE, object, 'Ice crystal', x, 0, z), glow = lambert(THREE, i % 2 ? 0x8fd8f4 : 0x86a8f0, { emissive: 0x1c4c68 }); crystal.rotation.z = tilt; mesh(drum(.26, .34, h * .75, 6), glow, 0, h * .37, 0, 1, 1, 1, crystal); mesh(new THREE.ConeGeometry(.26, h * .28, 6), glow, 0, h * .89, 0, 1, 1, 1, crystal); return { crystal, glow, i }; });
    mesh(round, snow, 0, 0, .3, 1.7, .32, 1.1, object); const light = new THREE.Color(0x4ab8f0);
    return (amount, time, phase) => { for (const { crystal, glow, i } of all) { const k = .22 + .08 * Math.sin(time * 1.3 + i) + amount * (.4 + .35 * Math.sin(phase * .8 - i)); glow.emissive.copy(light).multiplyScalar(k); crystal.scale.setScalar(1 + .06 * amount * Math.sin(phase * .8 - i)); } };
  });
  // The hole in the ice: a fish leaps over the fishing rod.
  prop('ice-hole', 'Fishing hole', A.hole, 0, { y: .6, radius: 1 }, 'splash', object => {
    mesh(drum(.62, .62, .03, 16), lambert(THREE, 0x2c6cb0, { emissive: 0x0a1c38 }), 0, .02, 0, 1, 1, 1, object); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; mesh(facet, i % 2 ? snow : ice, Math.sin(a) * .7, .06, Math.cos(a) * .7, .2, .13, .17, object); }
    mesh(box, wood, 1.05, .2, .1, .5, .4, .4, object); mesh(drum(.025, .035, 1.5, 6), wood, .72, .85, .1, 1, 1, 1, object).rotation.z = .7; mesh(box, snow, .22, .75, .1, .012, 1.4, .012, object);
    const fish = addGroup(THREE, object, 'Leaping fish'), scales = lambert(THREE, 0xf2925a, { emissive: 0x30140a }); mesh(round, scales, 0, 0, 0, .3, .15, .11, fish); mesh(new THREE.ConeGeometry(.15, .24, 4).rotateZ(-Math.PI / 2), scales, -.36, 0, 0, 1, 1, .4, fish); for (const s of [-1, 1]) mesh(round, black, .18, .04, s * .09, .025, .03, .015, fish);
    let leap = 0;
    return (amount, time, phase, dt) => { leap = amount > .02 ? Math.min(1, leap + dt * .62) : 0; fish.visible = leap > 0 && leap < 1; fish.position.set(-.35 + .7 * leap, -.25 + arc(leap, 1.75), 0); fish.rotation.z = 1.2 - 2.4 * leap; };
  });
  // Thrym's enormous soup pot over a small blue fire.
  prop('cauldron', 'Soup cauldron', A.cauldron, .5, { y: 1.1, radius: 1.35 }, 'bubbles', object => {
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; mesh(facet, rock[i % 3], Math.sin(a) * 1.05, .12, Math.cos(a) * 1.05, .28, .22, .26, object); }
    for (const [x, z] of [[-.5, .4], [.5, .4], [0, -.6]]) mesh(drum(.06, .08, .7, 6), iron, x, .3, z, 1, 1, 1, object);
    const pot = addGroup(THREE, object, 'Soup pot', 0, 1.1, 0); mesh(new THREE.SphereGeometry(.9, 14, 8, 0, TAU, Math.PI * .28, Math.PI * .72), iron, 0, 0, 0, 1, .85, 1, pot); mesh(new THREE.TorusGeometry(.69, .09, 6, 18).rotateX(Math.PI / 2), matte(0x5c6478), 0, .48, 0, 1, 1, 1, pot); mesh(drum(.66, .66, .04, 16), lambert(THREE, 0x8ac46a, { emissive: 0x1c3010 }), 0, .45, 0, 1, 1, 1, pot);
    const ladle = addGroup(THREE, pot, 'Ladle', .1, .5, 0); mesh(drum(.04, .05, 1.3, 6), wood, .25, .45, 0, 1, 1, 1, ladle).rotation.z = -.5;
    const flame = addGroup(THREE, object, 'Blue flame', 0, .08, 0), fire = lambert(THREE, 0x7cc8ff, { emissive: 0x2a68c0 }); for (const [x, z, h] of [[0, 0, .6], [-.25, .15, .42], [.25, .1, .46], [0, .3, .36]]) mesh(new THREE.ConeGeometry(.15, h, 6), fire, x, h / 2, z, 1, 1, 1, flame);
    const steam = createInstances(THREE, object, 'Soup bubbles', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xc4eca4, { emissive: 0x24401a }), 10); let rise = 0;
    return (amount, time, phase, dt) => { rise = dt ? rise + dt * (.28 + .5 * amount) : 0; for (let i = 0; i < 10; i++) { const k = (rise + i / 10) % 1; steam.put(i, [.42 * Math.sin(i * 2.4), 1.55 + (.5 + 1.1 * amount) * k, .42 * Math.cos(i * 2.4)], Math.max(.0001, (.06 + .07 * amount) * Math.sin(Math.PI * k))); } ladle.rotation.y = time * .5 + .4 * amount * Math.sin(phase * .5); pot.rotation.z = .05 * amount * Math.sin(phase); flame.scale.set(1, 1 + .15 * Math.sin(time * 5) + .4 * amount, 1); };
  });
  prop('snowman', 'Snowman', A.snowman, 1.2, { y: .9, radius: .95 }, 'giggle', object => {
    mesh(round, snow, 0, .42, 0, .58, .5, .55, object); const top = addGroup(THREE, object, 'Snowman top', 0, .8, 0); mesh(round, snow, 0, .18, 0, .42, .38, .4, top); mesh(round, snow, 0, .68, 0, .3, .29, .29, top); mesh(new THREE.ConeGeometry(.06, .3, 6).rotateX(Math.PI / 2), matte(0xf0943a), 0, .68, .38, 1, 1, 1, top);
    for (const s of [-1, 1]) { mesh(round, black, s * .11, .77, .25, .035, .04, .03, top); mesh(drum(.025, .035, .7, 5), dark, s * .58, .3, 0, 1, 1, 1, top).rotation.z = -s * 1; mesh(new THREE.ConeGeometry(.09, .32, 6), matte(0xf0e2c4), s * .27, 1, 0, 1, 1, 1, top).rotation.z = -s * .5; }
    mesh(drum(.24, .29, .2, 12), iron, 0, .94, 0, 1, 1, 1, top); for (let i = 0; i < 3; i++) mesh(round, black, 0, .34 - i * .16, .38, .035, .035, .03, top); mesh(new THREE.TorusGeometry(.26, .07, 6, 14).rotateX(Math.PI / 2), matte(0xb8485a), 0, .47, 0, 1, 1, 1, top);
    return (amount, time, phase) => { top.rotation.z = .02 * Math.sin(time) + .2 * amount * Math.sin(phase); top.position.y = .8 + .15 * amount * Math.sin(phase) ** 2; };
  });
  // A big fir: a tap shakes the snow from its branches.
  prop('snowy-fir', 'Snowy fir', A.fir, 0, { y: 2, radius: 1.6 }, 'snowfall', object => {
    mesh(drum(.22, .32, 1, 8), dark, 0, .5, 0, 1, 1, 1, object); const tree = addGroup(THREE, object, 'Fir branches', 0, .8, 0), caps = [];
    for (let i = 0; i < 4; i++) { const r = 1.5 - i * .32; mesh(new THREE.ConeGeometry(r, 1.35, 9), matte([0x3a6c70, 0x427878, 0x4a8480, 0x529088][i]), 0, .6 + i * .75, 0, 1, 1, 1, tree); const cap = addGroup(THREE, tree, 'Snow on a branch', 0, .86 + i * .75, 0); mesh(new THREE.ConeGeometry(r * .72, .92, 9), snow, 0, 0, 0, 1, 1, 1, cap); caps.push(cap); }
    const fall = createInstances(THREE, object, 'Falling lumps', new THREE.IcosahedronGeometry(1, 0), snow, 16);
    return (amount, time, phase) => { tree.rotation.z = .012 * Math.sin(time * .8) + .06 * amount * Math.sin(phase * 1.2); caps.forEach((cap, i) => cap.scale.setScalar(1 - .1 * amount * (1 + Math.sin(phase + i)))); for (let i = 0; i < 16; i++) { const k = (phase * .11 + i / 16) % 1, a = i * 2.4; fall.put(i, [Math.sin(a) * (1 + .5 * k), 3 * (1 - k * k), Math.cos(a) * (1 + .5 * k)], Math.max(.0001, .17 * amount * Math.sin(Math.PI * k))); } };
  });
  prop('giant-mug', 'Giant mug', A.mug, -.5, { y: .7, radius: .9 }, 'mug', object => {
    const mug = addGroup(THREE, object, 'Mug of cocoa'); mesh(drum(.55, .48, 1.1, 14), wood, 0, .56, 0, 1, 1, 1, mug); for (const h of [.2, .9]) mesh(drum(.58, .57, .11, 14), gold, 0, h, 0, 1, 1, 1, mug); mesh(new THREE.TorusGeometry(.3, .08, 6, 14), wood, .62, .58, 0, 1, 1, 1, mug); for (const [x, z, s] of [[0, 0, .36], [-.25, .15, .27], [.25, .1, .28], [0, -.25, .25]]) mesh(round, matte(0xfff4e0), x, 1.12, z, s, s * .6, s, mug);
    return (amount, time, phase) => { mug.rotation.z = .13 * amount * Math.sin(phase); mug.position.y = .3 * amount * Math.sin(phase * .5) ** 2; };
  });
  // Two white foxes who play in the snow (one target).
  prop('foxes', 'Snow foxes', A.foxes, -.8, { y: .5, radius: 1 }, 'yip', object => {
    const foxes = [[-.5, 0, .3], [.55, -.25, -.5]].map(([x, z, yaw], i) => {
      const fox = addGroup(THREE, object, 'Snow fox', x, 0, z, yaw), body = addGroup(THREE, fox, 'Fox body', 0, .38, 0); fox.scale.setScalar(1.3); mesh(round, snow, 0, 0, 0, .17, .17, .32, body); for (const s of [-1, 1]) for (const f of [-1, 1]) mesh(drum(.04, .035, .3, 6), blue, s * .09, -.22, f * .17, 1, 1, 1, body);
      const head = addGroup(THREE, body, 'Fox head', 0, .18, .3); mesh(round, snow, 0, 0, 0, .15, .14, .14, head); mesh(new THREE.ConeGeometry(.075, .2, 6).rotateX(Math.PI / 2), snow, 0, -.03, .16, 1, 1, 1, head); mesh(round, black, 0, -.03, .26, .025, .02, .02, head); for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(.06, .16, 4), blue, s * .09, .15, -.02, 1, 1, 1, head); mesh(round, black, s * .07, .03, .115, .017, .022, .015, head); }
      const tail = addGroup(THREE, body, 'Fox tail', 0, .05, -.28); mesh(round, snow, 0, .05, -.18, .1, .11, .24, tail); return { body, head, tail, i };
    });
    return (amount, time, phase) => { for (const { body, head, tail, i } of foxes) { const hop = Math.sin(phase * .9 + i * 1.5) ** 2 * amount; body.position.y = .38 + .45 * hop; body.rotation.x = -.25 * amount * Math.sin(phase * .9 + i * 1.5); head.rotation.y = .4 * Math.sin(time * .8 + i * 2); head.rotation.z = .1 * Math.sin(time * 1.1 + i); tail.rotation.y = .4 * Math.sin(time * 2.4 + i) + .3 * amount * Math.sin(phase); } };
  });
  // Thrym's dog: big, fluffy and friendly, with a golden collar.
  prop('hound', 'Frost hound', A.hound, .9, { y: .8, radius: 1 }, 'woof', object => {
    const coat = lambert(THREE, 0xb4c8e6), light = lambert(THREE, 0xe4eefa), body = addGroup(THREE, object, 'Hound body', 0, .62, 0);
    mesh(round, coat, 0, 0, -.12, .34, .42, .4, body).rotation.x = -.5; mesh(round, light, 0, .1, .18, .27, .36, .22, body); for (const s of [-1, 1]) { mesh(round, coat, s * .26, -.36, -.12, .17, .2, .3, body); mesh(drum(.09, .08, .68, 7), light, s * .16, -.28, .26, 1, 1, 1, body); mesh(round, light, s * .16, -.56, .32, .11, .07, .15, body); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; mesh(round, i % 2 ? coat : light, Math.sin(a) * .22, .4, .1 + Math.cos(a) * .2, .12, .14, .12, body); } mesh(new THREE.TorusGeometry(.25, .04, 6, 16).rotateX(Math.PI / 2), gold, 0, .47, .1, 1, 1, 1, body);
    const head = addGroup(THREE, body, 'Hound head', 0, .72, .16); mesh(round, coat, 0, 0, 0, .27, .25, .26, head); mesh(round, light, 0, -.08, .23, .15, .12, .16, head); mesh(round, black, 0, -.02, .38, .06, .045, .04, head); for (const s of [-1, 1]) { mesh(round, black, s * .11, .06, .215, .03, .04, .02, head); mesh(round, light, s * .11, .14, .2, .05, .025, .03, head); const ear = mesh(new THREE.ConeGeometry(.1, .26, 5), coat, s * .18, .24, -.02, 1, 1, .6, head); ear.rotation.z = -s * .3; }
    const jaw = addGroup(THREE, head, 'Hound jaw', 0, -.15, .16); mesh(round, light, 0, 0, .08, .1, .035, .11, jaw); mesh(round, matte(0xf08a98), 0, .012, .13, .06, .03, .1, jaw); const tail = addGroup(THREE, body, 'Hound tail', 0, -.18, -.45); mesh(round, light, 0, .14, -.12, .11, .26, .12, tail);
    return (amount, time, phase) => { body.position.y = .62 + .28 * amount * Math.sin(phase * .9) ** 2; head.rotation.x = -.3 * amount + .04 * Math.sin(time * 1.4); head.rotation.y = .3 * Math.sin(time * .5) * (1 - amount); head.rotation.z = .1 * Math.sin(time * .7); jaw.rotation.x = .15 + .1 * Math.sin(time * 5) + .3 * amount * Math.abs(Math.sin(phase * .9)); tail.rotation.z = .5 * Math.sin(phase * .9) * (.5 + .4 * amount); };
  });

  // Peaks, firs under snow, boulders and stars; northern lights; snow in the air (instanced).
  const cone = new THREE.ConeGeometry(.5, 1, 7), peaks = [[-40, -52, 34, 34], [-12, -64, 40, 42], [24, -60, 36, 36], [52, -36, 30, 28], [-62, -14, 30, 30], [-54, 30, 26, 22], [20, 62, 30, 24], [60, 16, 28, 26], [-18, 60, 26, 20]];
  const stone = createInstances(THREE, scene, 'Peaks', cone, lambert(THREE, 0x7488b8), peaks.length), caps = createInstances(THREE, scene, 'Snow caps', cone, lambert(THREE, 0xf4f8ff, { emissive: 0x283048 }), peaks.length);
  peaks.forEach(([x, z, w, h], i) => { stone.put(i, [x, h / 2 - 4, z], [w, h, w], [0, i, 0]); caps.put(i, [x, h - 4 - h * .23, z], [w * .5, h * .48, w * .5], [0, i, 0]); });
  const firs = []; for (let i = 0; i < 80 && firs.length < 46; i++) { const a = i * 2.39996, r = 11 + 17 * hash2(i, 5), x = Math.sin(a) * r, z = Math.cos(a) * r; if (onLake(x, z) || (Math.abs(x) < 10 && z < -8) || Math.hypot(x - A.fir[0], z - A.fir[1]) < 3) continue; firs.push([x, z, 1 + .8 * hash2(i, 9)]); }
  const needles = createInstances(THREE, scene, 'Fir trees', cone, lambert(THREE, 0xffffff), firs.length * 3), white = createInstances(THREE, scene, 'Fir snow', cone, snow, firs.length * 3), trunks = createInstances(THREE, scene, 'Fir trunks', drum(.13, .18, .8, 6), dark, firs.length);
  firs.forEach(([x, z, s], i) => { const y = hills(x, z); trunks.put(i, [x, y + .35 * s, z], s); for (let k = 0; k < 3; k++) { const w = (2 - k * .5) * s; needles.put(i * 3 + k, [x, y + (1.05 + k * .72) * s, z], [w, 1.3 * s, w], [0, i + k, 0]); needles.color(i * 3 + k, pickTone([0x35646c, 0x3f7478, 0x4a8484], (k + hash2(i, 2)) / 3)); white.put(i * 3 + k, [x, y + (1.3 + k * .72) * s, z], [w * .72, .88 * s, w * .72], [0, i + k, 0]); } });
  const boulders = createInstances(THREE, scene, 'Boulders', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xffffff), 44);
  for (let i = 0; i < 44; i++) { const a = i * 2.39996 + 2, r = 7.6 + 12 * hash2(i, 13), x = Math.sin(a) * r, z = Math.cos(a) * r, clear = !onLake(x, z) && snowGround(x, z) < 1.2 && !(Math.abs(x) < 3 && z < 0), s = .22 + .4 * hash2(i, 4); boulders.put(i, [x, hills(x, z) + s * .3, z], clear ? [s, s * .7, s] : .0001, [0, i, 0]); boulders.color(i, i % 3 ? 0xeaf1ff : 0x8c98b8); }
  const stars = createInstances(THREE, scene, 'First stars', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), 60);
  for (let i = 0; i < 60; i++) { const a = i * 2.39996, h = .42 + .5 * hash2(i, 8), r = 88 * Math.sqrt(1 - h * h); stars.put(i, [Math.sin(a) * r, 88 * h, Math.cos(a) * r], .16 + .2 * hash2(i, 6)); }
  const lights = [[0x7cf0c0, 58, 21, -.5], [0x9c9cf8, 64, 27, .35], [0xf0a0dc, 61, 24, 1.5]].map(([color, r, y, turn], n) => {
    const N = 40, at = [], tints = [], index = [], c = new THREE.Color(color);
    for (let i = 0; i <= N; i++) { const a = Math.PI - .85 + i / N * 1.7, rr = r + 3 * Math.sin(i * .55 + n), rise = 1.8 * Math.sin(i * .4 + n), fade = Math.sin(Math.PI * i / N); for (const top of [0, 1]) { at.push(Math.sin(a) * rr, y + rise + top * 13, Math.cos(a) * rr); tints.push(c.r, c.g, c.b, top ? 0 : .5 * fade); } if (i < N) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); geometry.setAttribute('color', new THREE.Float32BufferAttribute(tints, 4)); geometry.setIndex(index);
    const ribbon = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, fog: false, depthWrite: false })); ribbon.name = 'Northern light'; scene.add(ribbon);
    return { ribbon, turn, n };
  });
  const flakes = createInstances(THREE, scene, 'Falling snow', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), 190);
  let time = 0;
  const land = {
    targets: set.targets,
    update(dt) {
      const step = dt > 0 ? dt : 0; time += step; set.update(step);
      for (const { ribbon, turn, n } of lights) { ribbon.rotation.y = turn * .4 + .12 * Math.sin(time * .11 + n * 2); ribbon.scale.y = 1 + .06 * Math.sin(time * .35 + n); ribbon.material.opacity = .75 + .25 * Math.sin(time * .4 + n * 2); }
      for (let i = 0; i < 190; i++) { const k = (time * (.055 + .03 * hash2(i, 1)) + hash2(i, 2)) % 1; flakes.put(i, [-13 + 26 * hash2(i, 3) + .5 * Math.sin(time * .7 + i), 9 * (1 - k), -13 + 26 * hash2(i, 4) + .4 * Math.cos(time * .6 + i)], (.022 + .025 * hash2(i, 5)) * ease(Math.min(1, k * 8))); }
    },
    reset() { time = 0; set.reset(); land.update(0); },
  };
  land.update(0);
  return land;
}

/** Thor as a snowman: lumps that cover him from neck to feet and a cap of snow; `cover` 0..1. */
export function createSnowCoat(THREE, parent, kit) {
  const { mesh, round } = kit, snow = lambert(THREE, 0xf8fbff, { emissive: 0x202a40 }), black = kit.matte(0x2a2838), coat = addGroup(THREE, parent, 'Coat of snow');
  mesh(round, snow, 0, .5, 0, .62, .56, .58, coat); mesh(round, snow, 0, 1.12, .02, .5, .42, .46, coat); for (const s of [-1, 1]) mesh(round, snow, s * .33, 1.42, 0, .2, .15, .2, coat);
  mesh(round, snow, 0, 2.06, -.02, .27, .15, .25, coat); mesh(round, snow, .1, 2.17, 0, .15, .1, .14, coat); for (let i = 0; i < 3; i++) mesh(round, black, 0, 1.24 - i * .2, .47 - .02 * Math.abs(i - 1), .045, .045, .04, coat);
  return { coat, cover(amount) { coat.visible = amount > .02; coat.scale.setScalar(Math.max(.02, amount)); } };
}

/** A gust (snow from a sneeze, petals) from `from` to `to` ([x, y, z]); `play(k)` with k 0..1. */
export function createGust(THREE, scene, { color = 0xffffff } = {}) {
  const gust = createInstances(THREE, scene, 'Gust', new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color }), 70);
  return { play(k, from, to) {
    for (let i = 0; i < 70; i++) { const u = k * 1.7 - .7 * hash2(i, 1), live = k > 0 && k < 1 && u > 0 && u < 1, wide = .3 + 1.5 * u, a = i * 2.39996; const at = live ? [0, 1, 2].map(c => from[c] + (to[c] - from[c]) * u) : [0, -5, 0]; gust.put(i, [at[0] + Math.sin(a + u * 4) * wide * hash2(i, 2), at[1] + Math.cos(a + u * 4) * wide * .6 * hash2(i, 2), at[2]], live ? (.05 + .13 * hash2(i, 3)) * Math.sin(Math.PI * u) : .0001, [i, u * 5, 0]); }
  } };
}
