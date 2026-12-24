import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { CHILD } from './kitchen.js';
import { TAU, arc, chance, createInstances, createPropSet, lambert, lerp, shapesOf } from './props.js';
import { createVillager } from './villagers.js';

// What waits for Plip at the sea in the evening (scene 10), next to the animals of scene 1.
// Tall things stand more than 10.2 m from Plip; the shell family lies low inside the ring.
export const EVENING_PLACES = Object.freeze({ child: Object.freeze([-6.6, -10.4]), shells: Object.freeze([3.3, 1.2]), lanterns: Object.freeze([2.6, -13]), seahorse: Object.freeze([11.6, -2.4]), sandcastle: Object.freeze([6.4, 16.8]), starfish: Object.freeze([-11.6, 2.4]) });
const INK = 0x1c2333, WHITE = 0xffffff, P = EVENING_PLACES, inward = ([x, z]) => Math.atan2(-x, -z);

export function createEveningFriends(THREE, world, kit, sea, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), set = createPropSet(THREE, world, sound), state = { home: 1 };
  const prop = (id, name, hit, cue, build, options) => set.prop(id, name, P[id], inward(P[id]), hit, cue, build, options), smile = (parent, y, z, r) => mesh(new THREE.TorusGeometry(r, r * .22, 5, 14, Math.PI).rotateZ(Math.PI), matte(INK), 0, y, z, 1, 1, 1, parent);

  // The child from the kitchen came to the sea: a jetty, a lantern, and a happy jump.
  prop('child', 'Child on the jetty', { y: 2.6, radius: 2 }, 'greet', object => {
    const o = own(object); for (let i = 0; i < 9; i++) o.box(i % 2 ? 0xb88050 : 0xa87048, 0, .95, 1.4 - i * .72, 2.8, .18, .64); for (const s of [-1, 1]) for (const z of [1.2, -1.6, -4]) { o.pipe(0x84583c, s * 1.3, .3, z, .16, .18, 2.8, 8); o.ball(0xf4e4c8, s * 1.3, 1.72, z, .2, .1, .2); } o.pipe(0x6c4a34, 1.15, 2.2, -.2, .07, .07, 2.4, 7); o.box(0xffd870, 1.15, 3.5, -.2, .5, .6, .5); o.cone(0xe8604c, 1.15, 3.95, -.2, .5, .35, 4);
    const { body, head, arms: [left, right] } = createVillager(THREE, addGroup(THREE, object, 'Jetty stand', -.2, 1.05, .3), kit, 'Child', { ...CHILD, size: 1.05 }), hair = own(head); for (const s of [-1, 1]) { hair.ball(CHILD.hair, s * .32, .27, -.06, .16); hair.ball(CHILD.trim, s * .26, .21, -.04, .08); }
    return (k, t, phase) => { body.position.y = .55 * k * Math.sin(phase * .6) ** 2; right.rotation.set(0, 0, 2.4 + .3 * Math.sin(t * 3.4)); left.rotation.set(-.2 * (1 - k), 0, -.2 - 2.2 * k - .25 * k * Math.sin(phase)); head.rotation.z = .07 * Math.sin(t * 1.3); body.rotation.z = .03 * Math.sin(t * 1.7); };
  });

  // The shell family on its flat stone. `state.home` (0..1) brings the little one from Plip's tip to its place.
  const shell = (parent, name, tint, light, size, y) => { const one = addGroup(THREE, parent, name), s = own(one); for (let i = 0; i < 7; i++) { const a = (i - 3) * .33, rib = s.ball(i % 2 ? light : tint, Math.sin(a) * .42 * size, y + Math.cos(a) * .42 * size, 0, .15 * size, .42 * size, .13 * size); rib.rotation.z = -a; } s.ball(0xfff0d8, 0, y, .08 * size, .17 * size, .15 * size, .14 * size); for (const e of [-1, 1]) { s.ball(WHITE, e * .15 * size, y + .38 * size, .14 * size, .1 * size, .12 * size, .05 * size); s.ball(INK, e * .15 * size, y + .37 * size, .185 * size, .055 * size, .075 * size, .03 * size); } const grin = smile(one, y + .22 * size, .19 * size, .08 * size); grin.name = 'Shell smile'; return one; };
  prop('shells', 'Shell family', { y: .7, radius: 1.45 }, 'shells', object => {
    const o = own(object); o.ball(0x9c90a8, 0, -.18, -.1, 1.45, .42, .85); o.ball(0xb0a4b8, -.5, -.08, .2, .7, .36, .5); o.ball(0x70b890, .9, .12, .1, .35, .1, .25); const big = shell(object, 'Mother shell', 0xff8cb4, 0xffc4dc, .95, 0), dad = shell(object, 'Father shell', 0xf0986c, 0xffd0a8, .95, 0), small = shell(object, 'Little shell', 0xff9ec4, 0xffc4dc, .6, 0), yaw = inward(P.shells), c = Math.cos(yaw), s = Math.sin(yaw), dx = .1 - P.shells[0], dz = .5 - P.shells[1], start = [dx * c - dz * s, 1.55, dx * s + dz * c];
    return (k, t, phase) => { const u = state.home, e = smooth(u); small.visible = u > 0; small.position.set(lerp(start[0], 0, e), lerp(start[1], .24, e) + arc(u, 1.3) + .3 * k * Math.sin(phase * .7 + 1) ** 2, lerp(start[2], .32, e)); small.scale.setScalar(lerp(.45, 1, e)); small.rotation.z = .5 * Math.sin(Math.PI * u) + .1 * Math.sin(t * 1.6) + .15 * k * Math.sin(phase * .8); big.position.set(-.68, .22 + .3 * k * Math.sin(phase * .7) ** 2, -.05); dad.position.set(.68, .22 + .3 * k * Math.sin(phase * .7 + 2) ** 2, -.05); big.rotation.z = .07 * Math.sin(t * 1.2) + .14 * k * Math.sin(phase * .8); dad.rotation.z = -.07 * Math.sin(t * 1.2 + 1) - .14 * k * Math.sin(phase * .8); };
  }, { duration: 3 });

  // Paper lanterns that float on the water and light up.
  prop('lanterns', 'Water lanterns', { y: 1, radius: 2.2 }, 'lanterns', object => {
    const lamps = [[-1.5, .3, 0xff8c5c], [0, -.7, 0xffd05c], [1.5, .4, 0xff78a0], [.3, 1, 0x9cdc78]].map(([x, z, tint], i) => { const lamp = addGroup(THREE, object, 'Water lantern', x, 0, z), l = own(lamp), glow = new THREE.MeshLambertMaterial({ color: tint, emissive: tint, emissiveIntensity: .5 }); for (let n = 0; n < 6; n++) l.ball(0xffb0c8, Math.sin(n * TAU / 6) * .5, .06, Math.cos(n * TAU / 6) * .5, .32, .08, .32); mesh(new THREE.CylinderGeometry(.42, .36, .8, 6), glow, 0, .55, 0, 1, 1, 1, lamp).name = 'Lantern light'; l.pipe(0xa86c40, 0, .98, 0, .44, .44, .08, 6); return { lamp, glow, i, x, z }; });
    return (k, t, phase) => { for (const { lamp, glow, i, x, z } of lamps) { lamp.position.set(x + .2 * Math.sin(t * .5 + i), sea.wave(P.lanterns[0], P.lanterns[1]) + .05 * Math.sin(t * 1.5 + i) + .8 * k * Math.max(0, Math.sin(phase * .5 - i * .8)) ** 2, z); lamp.rotation.y = t * .3 + i; glow.emissiveIntensity = .5 + .12 * Math.sin(t * 2.3 + i) + .7 * k; } };
  });

  // A seahorse bobs up and blows a little trumpet of bubbles.
  prop('seahorse', 'Seahorse', { y: 1.5, radius: 1.7 }, 'seahorse', object => {
    const body = addGroup(THREE, object, 'Seahorse body'), b = own(body), gold = 0xffa050, light = 0xffd898; for (let i = 0; i < 6; i++) b.ball(i % 2 ? light : gold, .1 * Math.sin(i), .1 + i * .3, .28 * Math.sin(i * .6), .5 + .1 * Math.sin(i * .7), .27, .5); b.ball(gold, 0, 2.25, .3, .5, .5, .55); b.pipe(gold, 0, 2.12, .98, .13, .17, .8, 10).rotation.x = Math.PI / 2; b.ball(light, 0, 2.12, 1.4, .2, .2, .08); for (let i = 0; i < 5; i++) b.cone(0xff6c84, 0, 2.75 - i * .4, .1 - .16 * i, .16, .4, 5).rotation.x = -.5 - i * .25; for (const s of [-1, 1]) { b.ball(WHITE, s * .36, 2.4, .58, .16, .19, .12); b.ball(INK, s * .39, 2.4, .67, .09, .12, .06); b.ball(0xff8c8c, s * .4, 2.12, .55, .1, .07, .06); }
    const fins = [-1, 1].map(s => { const fin = addGroup(THREE, body, 'Seahorse fin', s * .45, 1.35, -.05); own(fin).ball(0xff8ca0, s * .3, 0, 0, .34, .26, .06); return { fin, s }; }), puffs = createInstances(THREE, object, 'Seahorse bubbles', new THREE.IcosahedronGeometry(.17, 1), new THREE.MeshPhongMaterial({ color: 0xe8f8ff, specular: WHITE, shininess: 100, transparent: true, opacity: .7 }), 14);
    return (k, t, phase) => { body.position.y = sea.wave(...P.seahorse) - .3 + .5 * k * Math.sin(phase * .5) ** 2; body.rotation.set(.06 * Math.sin(t * 1.2) - .16 * k, .2 * Math.sin(t * .6), 0); for (const { fin, s } of fins) fin.rotation.y = s * (.3 * Math.sin(t * 5) + .3 * k * Math.sin(phase)); for (let i = 0; i < 14; i++) { const u = (t * .5 + i / 14) % 1; puffs.put(i, [.6 * Math.sin(i * 2.4) * u, 2.1 + 1.8 * u, 1.5 + 1.4 * u], Math.max(.0001, k * Math.min(1, 5 * Math.sin(Math.PI * u)) * (.6 + chance(i)))); } };
  });

  // A sandcastle on the beach raises its flags.
  prop('sandcastle', 'Sandcastle', { y: 1.8, radius: 2.4 }, 'sandcastle', object => {
    const o = own(object), sand = 0xf0c880, dark = 0xdcb068; object.position.y = -.35; o.ball(sand, 0, .2, 0, 3.2, .7, 2.6); o.box(sand, 0, 1.3, 0, 2.6, 1.5, 2.2); for (let i = 0; i < 5; i++) o.box(dark, -1.04 + i * .52, 2.2, 1, .3, .32, .24); o.ball(0x8c6444, 0, 1, 1.08, .42, .62, .1); for (const [x, z] of [[-1.3, 1], [1.3, 1], [-1.3, -1], [1.3, -1]]) { o.pipe(sand, x, 1.4, z, .55, .65, 2.2, 12); o.pipe(dark, x, 2.55, z, .64, .6, .3, 12); o.ball(WHITE, x, 1.9, z + (z > 0 ? .56 : -.56), .16, .16, .08); } o.pipe(sand, 0, 2.6, -.2, .7, .8, 1.6, 12); o.cone(dark, 0, 3.8, -.2, .85, .9, 12); o.pipe(0x58b4e8, 2.6, .9, 1.5, .5, .38, .8, 14); o.box(0xf07060, -2.4, .9, 1.6, .3, 1, .1);
    const flags = [[0, 4.2, -.2], [-1.3, 2.7, 1], [1.3, 2.7, 1]].map(([x, y, z], i) => { const flag = addGroup(THREE, object, 'Castle flag', x, y, z), f = own(flag); f.pipe(0x8c5c3c, 0, .45, 0, .04, .04, .95, 6); f.box([0xff6078, 0x50b0f0, 0xffd040][i], .32, .72, 0, .6, .4, .05); return { flag, y, i }; }); return (k, t, phase) => { for (const { flag, y, i } of flags) { flag.position.y = y + .5 * k * Math.sin(phase * .5 + i) ** 2; flag.rotation.y = .35 * Math.sin(t * 1.8 + i) + .5 * k * Math.sin(phase * .7 + i); } };
  });

  // Two starfish dance on a rock.
  prop('starfish', 'Starfish', { y: 1.6, radius: 1.7 }, 'starfish', object => {
    const o = own(object); o.ball(0x8a8298, 0, .1, 0, 1.8, .85, 1.3); o.ball(0x9c94a8, -.8, .3, .4, .8, .5, .7); o.ball(0x6cc48a, .9, .6, .4, .4, .12, .3); const stars = [[-.75, 0xff7868, 1], [.8, 0xffb048, .8]].map(([x, tint, size], i) => { const star = addGroup(THREE, object, 'Star', x, 1.7, .2), s = own(star); star.scale.setScalar(size); for (let n = 0; n < 5; n++) { const a = n * TAU / 5, arm = s.ball(tint, Math.sin(a) * .42, Math.cos(a) * .42, 0, .23, .5, .17); arm.rotation.z = -a; s.ball(0xffe0c0, Math.sin(a) * .6, Math.cos(a) * .6, .15, .06); } s.ball(tint, 0, 0, 0, .36, .36, .22); for (const e of [-1, 1]) { s.ball(WHITE, e * .13, .08, .2, .1, .12, .05); s.ball(INK, e * .13, .08, .25, .055, .075, .03); } smile(star, -.06, .22, .09); return { star, i, size }; });
    return (k, t, phase) => { for (const { star, i, size } of stars) { const s = i ? -1 : 1; star.position.y = .85 + .78 * size + .7 * k * Math.sin(phase * .6 + i) ** 2; star.rotation.z = s * (.1 * Math.sin(t * 1.1 + i) + .4 * k * Math.sin(phase * .45)); } };
  });
  return { state, targets: set.targets, update: set.update, reset() { state.home = 0; set.reset(); } };
}

/** The dolphin that carries Plip. `put(x, y, z, yaw, pitch, beat)` (`beat` -1..1 moves its tail); `hide()`. */
export function createRideDolphin(THREE, scene, kit) {
  const one = addGroup(THREE, scene, 'Ride dolphin'), { ball } = shapesOf(THREE, kit)(one), blue = 0x6c9cdc; one.rotation.order = 'YXZ'; ball(blue, 0, 0, 0, .52, .5, 1.3); ball(0xf4f0fa, 0, -.17, .1, .42, .36, 1.1); ball(blue, 0, .07, 1, .38, .38, .46); ball(blue, 0, -.04, 1.5, .15, .11, .34); for (const s of [-1, 1]) { ball(WHITE, s * .3, .14, 1.16, .09, .11, .08); ball(INK, s * .33, .14, 1.2, .055, .075, .06); ball(0xff9cb0, s * .33, -.02, 1.08, .06, .05, .08); ball(blue, s * .55, -.22, .35, .4, .07, .2).rotation.z = -s * .5; }
  const tail = addGroup(THREE, one, 'Ride dolphin tail', 0, 0, -1.1), t = shapesOf(THREE, kit)(tail); t.ball(blue, 0, .02, -.25, .2, .2, .55); for (const s of [-1, 1]) t.ball(blue, s * .32, .02, -.8, .38, .06, .2).rotation.y = -s * .5;
  return { hide() { one.visible = false; one.rotation.set(0, Math.PI / 2 + .1, 0); tail.rotation.x = 0; }, put(x, y, z, yaw, pitch, beat) { one.visible = true; one.position.set(x, y, z); one.rotation.set(pitch, yaw, 0); tail.rotation.x = .3 * beat; } };
}

/** A small cloud with a face that rains: `grow`, `rain` and `gloom` (grey) 0..1, its middle at height `y`. */
export function createLittleCloud(THREE, scene, kit) {
  const cloud = addGroup(THREE, scene, 'Little cloud'), white = new THREE.MeshLambertMaterial({ color: WHITE, emissive: 0x705c68 }), puff = new THREE.IcosahedronGeometry(1, 2), c = shapesOf(THREE, kit)(cloud); for (const [x, y, z, r] of [[0, .35, 0, 1.15], [-1.1, .05, .1, .85], [1.1, .05, .1, .9], [-1.9, -.12, 0, .55], [1.95, -.1, 0, .6], [.2, -.05, .5, .85], [-.2, 0, -.6, .9]]) kit.mesh(puff, white, x, y, z, r, r * .8, r, cloud);
  for (const s of [-1, 1]) { c.ball(INK, s * .34, .22, 1.26, .1, .14, .06); c.ball(0xffa8b8, s * .66, .02, 1.2, .16, .09, .07); } kit.mesh(new THREE.TorusGeometry(.15, .035, 6, 14, Math.PI).rotateZ(Math.PI), kit.matte(INK), 0, .1, 1.33, 1, 1, 1, cloud);
  const drops = createInstances(THREE, scene, 'Little rain', new THREE.IcosahedronGeometry(.09, 0).scale(.7, 2, .7), new THREE.MeshLambertMaterial({ color: 0x8cdcff, emissive: 0x204860 }), 40); let time = 0;
  const pale = new THREE.Color(WHITE), grey = new THREE.Color(0x9098b0), glow = white.emissive.clone(), state = { grow: 0, rain: 0, gloom: 0, y: 5.2, update(dt) { time += dt; white.color.copy(pale).lerp(grey, state.gloom); white.emissive.copy(glow).multiplyScalar(1 - .6 * state.gloom); cloud.visible = state.grow > .01; cloud.scale.setScalar(Math.max(.001, state.grow)); cloud.position.y = state.y + .08 * Math.sin(time * 2); drops.mesh.visible = state.rain > .01; if (drops.mesh.visible) for (let i = 0; i < 40; i++) { const u = (time * 1.1 + chance(i)) % 1, a = i * 2.39996, r = 1.9 * Math.sqrt((i + .5) / 40); drops.put(i, [Math.sin(a) * r, lerp(state.y - .5, 0, u * (.4 + .6 * u)), Math.cos(a) * r * .7], Math.max(.0001, state.rain * Math.min(1, 6 * Math.sin(Math.PI * u)))); } }, reset() { time = 0; state.rest(); }, rest() { state.grow = state.rain = state.gloom = 0; } };
  return state;
}

/** Fireworks of water: a ball, a ring and a heart. `show(n, age)` draws burst n at `age` 0..1 (outside: nothing). */
export const BURSTS = Object.freeze([Object.freeze([0, 5, 0]), Object.freeze([-2.6, 4.7, -1.4]), Object.freeze([1.6, 5.2, -1.6])]);
export function createWaterworksShow(THREE, scene) {
  const count = 54, all = [[0x8ce8ff, WHITE], [0xffa0c8, 0xffe070], [0xff7090, 0xffc0d0]].map((tints, n) => { const drops = createInstances(THREE, scene, 'Water firework', new THREE.IcosahedronGeometry(.12, 1), new THREE.MeshBasicMaterial({ color: WHITE, fog: false }), count); for (let i = 0; i < count; i++) drops.color(i, tints[i % 2]); const ways = Array.from({ length: count }, (_, i) => { const a = i / count * TAU; if (n === 0) { const y = 1 - 2 * (i + .5) / count, r = Math.sqrt(1 - y * y), b = i * 2.39996; return [Math.sin(b) * r, y, Math.cos(b) * r]; } if (n === 1) { const r = i % 2 ? 1 : .55; return [Math.sin(a) * r, Math.cos(a) * r, 0]; } const r = i % 2 ? 1 : .62; return [Math.sin(a) ** 3 * r, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 * r, 0]; }); return { drops, ways }; });
  return { hide() { for (const { drops } of all) drops.mesh.visible = false; },
    show(n, age) { const { drops, ways } = all[n], on = age > 0 && age < 1; drops.mesh.visible = on; if (!on) return; const [x, y, z] = BURSTS[n], far = 2.1 * (1 - (1 - Math.min(1, age * 1.7)) ** 3), fall = 5 * Math.max(0, age - .45) ** 2, size = Math.min(1, age * 12) * (1 - smooth((age - .7) / .3)); ways.forEach(([a, b, c], i) => drops.put(i, [x + a * far, y + b * far - fall, z + c * far], Math.max(.0001, size * (.8 + .5 * Math.sin(age * 30 + i))))); } };
}
