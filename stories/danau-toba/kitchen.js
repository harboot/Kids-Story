import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createHitBox } from '../../core/story-scene.js';
import { createActionClock, smooth } from '../../core/story-timeline.js';

// Cooking and eating: the parcel of rice (scenes 4, 5 and 6) and the hearth (scenes 4 and 7).
const gem = THREE => new THREE.OctahedronGeometry(1, 0);

/** Rice in a banana leaf. `fold(0..1)` closes it, `portion(0..1)` is what is left; at 0 a single grain. */
export function createParcel({ THREE, scene }, { size = 1, name = 'Banana-leaf rice parcel' } = {}) {
  const object = addGroup(THREE, scene, name), ball = new THREE.IcosahedronGeometry(1, 1), bit = gem(THREE), sheet = createPainter(THREE), greens = [0x5f9440, 0x78ac4c, 0x93c25c]; object.scale.setScalar(size);
  for (let i = -3; i <= 3; i++) sheet.add(bit, greens[(i + 3) % 2], { at: [0, .012, i * .062], scale: [.27, .014, .05] }); sheet.add(bit, greens[2], { at: [0, .02, 0], turn: [0, Math.PI / 2, 0], scale: [.23, .014, .018] }); sheet.mesh('Banana leaf', object, { flatShading: true });
  const food = addGroup(THREE, object, 'Rice and egg', 0, .02, 0), rice = createPainter(THREE); rice.add(ball, 0xfffaf0, { at: [-.03, .05, 0], scale: [.16, .11, .14] });
  for (let i = 0; i < 46; i++) { const a = i * 2.4, r = .15 * Math.sqrt(i / 46); rice.add(bit, i % 3 ? 0xffffff : 0xfff1d2, { at: [-.03 + Math.sin(a) * r, .165 - r * r * 3.6, Math.cos(a) * r * .9], turn: [i, a, 0], scale: [.011, .011, .026] }); }
  rice.add(ball, 0xfffdf6, { at: [.14, .075, .05], scale: [.062, .05, .05], turn: [0, 0, -.5] }).add(ball, 0xffb52e, { at: [.155, .1, .065], scale: [.03, .024, .028] }); for (let i = 0; i < 7; i++) rice.add(bit, i % 2 ? 0x4f9a3e : 0x77b84e, { at: [.1 + .03 * (i % 3), .06 + .01 * (i % 2), -.09 + .018 * i], turn: [.3, i, 0], scale: [.045, .012, .022] }); for (let i = 0; i < 3; i++) rice.add(bit, 0xe2452f, { at: [-.14 + i * .03, .12, .09 + i * .01], turn: [0, i * 1.3, .3], scale: [.035, .012, .012] });
  rice.mesh('Rice', food, { flatShading: true });
  const grain = new THREE.Mesh(bit, new THREE.MeshLambertMaterial({ color: 0xffffff })); grain.name = 'Last grain of rice'; grain.position.set(.03, .045, .02); grain.scale.set(.02, .02, .045); grain.rotation.y = .6; object.add(grain);
  const flaps = [-1, 1].map(side => { const flap = addGroup(THREE, object, 'Folding banana leaf', side * .19, .02, 0), paint = createPainter(THREE); for (let i = -3; i <= 3; i++) paint.add(bit, greens[(i + 3) % 3], { at: [side * (.12 - .008 * i * i * .4), 0, i * .062], scale: [.14, .012, .046], turn: [0, side * i * -.05, 0] }); paint.mesh('Leaf flap', flap, { flatShading: true }); return flap; });
  const tie = addGroup(THREE, object, 'Parcel tie', 0, .2, 0), cord = new THREE.MeshLambertMaterial({ color: 0xe9c98a }); for (const [w, d] of [[.03, .44], [.46, .03]]) { const band = new THREE.Mesh(new THREE.BoxGeometry(w, .018, d), cord); tie.add(band); } for (const s of [-1, 1]) { const loop = new THREE.Mesh(new THREE.TorusGeometry(.035, .01, 4, 8), cord); loop.position.set(s * .035, .025, 0); loop.rotation.x = .9; tie.add(loop); }
  const api = { object, food, grain, portion(amount) { food.visible = amount > .01; const s = .35 + .65 * amount; food.scale.set(s, .2 + .8 * amount, s); grain.visible = !food.visible; }, fold(amount) { const a = 2.42 * smooth(amount); flaps[0].rotation.z = -a; flaps[1].rotation.z = a; for (const flap of flaps) flap.position.y = .02 + .15 * Math.sin(Math.PI / 2 * Math.min(1, amount * 1.2)); tie.visible = amount > .96; } };
  api.portion(1); api.fold(1); return api;
}

/** Warm steam over something that smells good; `amount` 0..1. */
export function createSteam({ THREE, scene }, count = 7) {
  const puffs = Array.from({ length: count }, () => { const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xfff8ea, transparent: true, opacity: 0, depthWrite: false })); puff.name = 'Rice steam'; scene.add(puff); return puff; });
  return { show(x, y, z, amount, time, size = 1) { puffs.forEach((puff, i) => { const k = (time * .42 + i / count) % 1; puff.visible = amount > .01; puff.position.set(x + (.05 + .1 * k) * Math.sin(time * 1.6 + i * 2) * size, y + k * .62 * size, z + .05 * Math.cos(time + i)); puff.scale.setScalar((.03 + .06 * k) * size); puff.material.opacity = .42 * amount * Math.sin(Math.PI * k); }); } };
}

/** Three stones, a fire and a clay pot; a tap makes it bubble over. */
export function createHearth(ctx, x, z) {
  const { THREE, scene, kit, sound } = ctx, { mesh, matte } = kit, hearth = addGroup(THREE, scene, 'Backyard hearth', x, 0, z), clay = matte(0x9a4e34), boil = createActionClock(2.6), steam = createSteam({ THREE, scene }, 6); let time = 0;
  for (let i = 0; i < 3; i++) mesh(new THREE.DodecahedronGeometry(.17, 0), matte(0x85817b), Math.sin(i * 2.1) * .27, .12, Math.cos(i * 2.1) * .27, 1, 1, 1, hearth); for (let i = 0; i < 4; i++) { const log = mesh(new THREE.CylinderGeometry(.04, .045, .6, 6), matte(i % 2 ? 0x6f4a32 : 0x82593c), Math.sin(i * 1.57 + .6) * .22, .07, Math.cos(i * 1.57 + .6) * .22, 1, 1, 1, hearth); log.rotation.set(Math.PI / 2 - .12, i * 1.57 + .6, 0, 'YXZ'); }
  const flames = [0xff8a2e, 0xffc64a, 0xff6a2a].map((color, i) => { const flame = mesh(new THREE.ConeGeometry(1, 2, 6), new THREE.MeshBasicMaterial({ color }), (i - 1) * .09, .17, .04 * i, .07, .1, .07, hearth); flame.name = 'Hearth flame'; return flame; });
  mesh(new THREE.SphereGeometry(.3, 14, 10), clay, 0, .5, 0, 1, .82, 1, hearth); mesh(new THREE.CylinderGeometry(.23, .2, .1, 14), clay, 0, .74, 0, 1, 1, 1, hearth); const lid = addGroup(THREE, hearth, 'Pot lid', 0, .8, 0); mesh(new THREE.ConeGeometry(.25, .1, 14), matte(0xb9673f), 0, .04, 0, 1, 1, 1, lid); mesh(new THREE.IcosahedronGeometry(.04, 1), matte(0x7a3d2a), 0, .11, 0, 1, 1, 1, lid);
  const api = { object: hearth, amount: .5, target: { id: 'hearth-pot', object: hearth, hit: createHitBox(THREE, hearth, { radius: .48, y: .45 }), onTap() { if (!boil.active) boil.start(); sound('wrap'); } },
    update(dt) { time += dt; const t = boil.update(dt), up = t < 0 ? 0 : Math.sin(Math.PI * t / 2.6); flames.forEach((flame, i) => { flame.scale.y = .09 + .03 * Math.sin(time * 9 + i * 2) + .06 * up; flame.position.y = .07 + flame.scale.y; }); lid.position.y = .8 + .05 * up * Math.abs(Math.sin(t * 14)); lid.rotation.z = .12 * up * Math.sin(t * 11); steam.show(x, .9, z, api.amount + .5 * up, time, 1.5 + up); },
    reset() { time = 0; boil.reset(); api.update(0); } };
  api.update(0); return api;
}
