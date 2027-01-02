import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createHitBox } from '../../core/story-scene.js';
import { createActionClock, hold, turnToward } from '../../core/story-timeline.js';

// Animals and things of the family's yard (scenes 3, 4 and 7).
const TAU = Math.PI * 2;

/** A round red hen. `travel` { x, z, yaw, walk, peck, flap } places it; `chicks` little ones follow. */
export function createHen({ THREE, scene, kit, sound }, { id = 'home-hen', x, z, yaw = 0, size = 1.35, chicks = 0 }) {
  const object = addGroup(THREE, scene, 'Yard hen', x, 0, z, yaw), body = addGroup(THREE, object, 'Hen body', 0, .2, 0), ball = new THREE.IcosahedronGeometry(1, 2), cone = new THREE.ConeGeometry(1, 1, 6), { mesh, matte } = kit; object.scale.setScalar(size);
  const feather = (paint, c, at, scale, turn) => paint.add(ball, c, { at, scale, turn }), trunk = createPainter(THREE);
  feather(trunk, (px, py, pz) => (pz > .3 ? 0xe79a4e : py > .2 ? 0xa9522f : 0xc46a38), [0, .14, 0], [.18, .17, .26], [-.15, 0, 0]); feather(trunk, 0xf0b266, [0, .16, .14], [.13, .15, .13]);
  for (let i = 0; i < 7; i++) feather(trunk, i % 2 ? 0x4a5a4c : 0x7a3524, [(i - 3) * .028, .32 - Math.abs(i - 3) * .018, -.27], [.022, .14, .06], [-.75, (i - 3) * .12, 0]);
  trunk.mesh('Hen feathers', body, { flatShading: true });
  const head = addGroup(THREE, body, 'Hen head', 0, .3, .17), face = createPainter(THREE);
  feather(face, 0xf0b266, [0, -.03, -.01], [.085, .12, .085]); feather(face, 0xe08f48, [0, .07, .02], [.088, .085, .09]); face.add(cone, 0xf3b93a, { at: [0, .06, .13], turn: [Math.PI / 2, 0, 0], scale: [.03, .08, .03] });
  for (let i = 0; i < 4; i++) feather(face, 0xd63b32, [0, .165 - Math.abs(i - 1.3) * .014, .055 - i * .04], [.016, .04, .026]); for (const s of [-1, 1]) { feather(face, 0xd63b32, [s * .018, -.02, .1], [.016, .035, .016]); feather(face, 0xfffaf0, [s * .068, .085, .065], [.024, .026, .022]); feather(face, 0x241c1c, [s * .08, .087, .078], [.014, .017, .013]); }
  face.mesh('Hen face', head);
  const wings = [-1, 1].map(s => { const wing = addGroup(THREE, body, 'Hen wing', s * .16, .2, .04), paint = createPainter(THREE); for (let i = 0; i < 3; i++) feather(paint, [0xb55a31, 0x8f4327, 0x6b3323][i], [s * .02, -.04 - i * .02, -.03 - i * .055], [.035, .09 - i * .012, .11]); paint.mesh('Hen wing feathers', wing, { flatShading: true }); return wing; });
  const legs = [-1, 1].map(s => { const leg = addGroup(THREE, object, 'Hen leg', s * .07, .2, 0); mesh(new THREE.CylinderGeometry(.013, .013, .2, 5), matte(0xe8a33c), 0, -.1, 0, 1, 1, 1, leg); for (const a of [-.5, 0, .5]) mesh(kit.box, matte(0xe8a33c), Math.sin(a) * .035, -.19, .03 * Math.cos(a), .016, .016, .08, leg).rotation.y = a; return leg; });
  const young = Array.from({ length: chicks }, (_, i) => { const chick = addGroup(THREE, scene, `Chick ${i + 1}`, x, 0, z), paint = createPainter(THREE); feather(paint, 0xffd84f, [0, .085, 0], [.07, .065, .08]); feather(paint, 0xffe27a, [0, .165, .045], [.052, .05, .05]); paint.add(cone, 0xf08a32, { at: [0, .16, .105], turn: [Math.PI / 2, 0, 0], scale: [.014, .035, .014] }); for (const s of [-1, 1]) { feather(paint, 0x241c1c, [s * .035, .178, .08], [.009, .011, .009]); feather(paint, 0xf7c33c, [s * .066, .09, -.01], [.016, .04, .05]); paint.add(ball, 0xf08a32, { at: [s * .025, .012, .015], scale: [.016, .012, .03] }); } paint.mesh('Chick down', chick); chick.scale.setScalar(size); return { chick, yaw }; });
  const travel = { x, z, yaw, walk: 0, peck: 0, flap: 0 }, cluck = createActionClock(1.8), trail = []; let time = 0, phase = 0, along = 0;
  const api = { object, travel, target: { id, object, hit: createHitBox(THREE, object, { radius: .34, y: .3 }), onTap() { if (!cluck.active) cluck.start(); sound('cluck'); } },
    get phase() { return phase; },
    update(dt) {
      time += dt; phase += dt * 13; const t = cluck.update(dt), { walk } = travel, flap = Math.max(travel.flap, t < 0 ? 0 : hold(t, [.05, 1.1], .45)), rest = (1 - walk) * (1 - flap), peck = Math.max(travel.peck, rest * hold(time % 5.3, [2.4, 3.5], .35) * (.75 + .25 * Math.sin(time * 9)));
      const moved = Math.hypot(travel.x - object.position.x, travel.z - object.position.z); object.position.set(travel.x, .22 * Math.abs(Math.sin(Math.PI * Math.max(0, t) / .9)) * (t > 0 && t < 1.8 ? 1 : 0), travel.z); object.rotation.y = travel.yaw;
      body.rotation.x = .75 * peck; body.position.y = .2 + .018 * walk * Math.abs(Math.sin(phase)); head.position.z = .17 + .03 * walk * Math.sin(phase * 2); head.rotation.x = .35 * peck; wings.forEach((wing, i) => { wing.rotation.z = (i ? 1 : -1) * flap * (.85 + .5 * Math.sin(time * 9)); }); legs.forEach((leg, i) => { leg.rotation.x = (i ? 1 : -1) * .6 * walk * Math.sin(phase); });
      // The chicks run in her footsteps.
      along += moved; if (!trail.length || moved > 3) { trail.length = 0; for (let k = 12; k >= 0; k--) trail.push([travel.x - Math.sin(travel.yaw) * k * .15, travel.z - Math.cos(travel.yaw) * k * .15, along - k * .15]); } else if (along - trail.at(-1)[2] > .05) trail.push([travel.x, travel.z, along]); if (trail.length > 90) trail.shift();
      young.forEach((one, i) => { const want = along - (.42 + i * .28) * size; let k = trail.length - 1; while (k > 0 && trail[k][2] > want) k--; const a = trail[k], b = trail[Math.min(k + 1, trail.length - 1)], u = b[2] > a[2] ? Math.max(0, Math.min(1, (want - a[2]) / (b[2] - a[2]))) : 0, px = a[0] + (b[0] - a[0]) * u, pz = a[1] + (b[1] - a[1]) * u; if (moved > .001) one.yaw = turnToward(one.yaw, Math.atan2(b[0] - a[0], b[1] - a[1]), dt, 6); one.chick.position.set(px + .05 * Math.sin(i * 2.2), .05 * Math.abs(Math.sin(time * (walk > .3 ? 11 : 2.2) + i)) * (walk > .3 ? 1 : .25), pz); one.chick.rotation.y = one.yaw + .15 * Math.sin(time * 1.3 + i * 2); });
    },
    reset() { time = phase = along = 0; trail.length = 0; cluck.reset(); Object.assign(travel, { x, z, yaw, walk: 0, peck: 0, flap: 0 }); object.position.set(x, 0, z); for (const one of young) one.yaw = yaw; api.update(0); } };
  api.reset(); return api;
}

/** A frangipani tree in bloom, its crown in a group that can shake, and petals that always fall. */
export function createFrangipani({ THREE, scene, sound }, x, z, { size = 1, area = [0, 0, 3] } = {}) {
  const tree = addGroup(THREE, scene, 'Frangipani tree', x, 0, z), trunk = createPainter(THREE), crown = addGroup(THREE, tree, 'Frangipani crown', 0, 1.5, 0), top = createPainter(THREE), ball = new THREE.IcosahedronGeometry(1, 1), gem = new THREE.OctahedronGeometry(1, 0), up = new THREE.Vector3(0, 1, 0), turn = new THREE.Quaternion(), euler = new THREE.Euler(); tree.scale.setScalar(size);
  const limb = (paint, a, b, r, R) => { const d = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)); euler.setFromQuaternion(turn.setFromUnitVectors(up, d.clone().normalize()), 'YXZ'); paint.add(new THREE.CylinderGeometry(r, R, d.length() * 1.05, 7), (px, py) => (py > 0 ? 0xa8978a : 0x93837a), { at: a.map((v, i) => v + (b[i] - v) / 2), turn: [euler.x, euler.y, euler.z] }); };
  limb(trunk, [0, -.1, 0], [.06, .8, .02], .2, .3); limb(trunk, [.06, .75, .02], [0, 1.6, 0], .17, .2); trunk.mesh('Frangipani trunk', tree, { flatShading: true });
  for (let i = 0; i < 7; i++) {
    const a = i * TAU / 7 + .3, far = i % 2 ? 1.25 : .85, high = i % 2 ? .85 : 1.4, mid = [Math.sin(a) * far * .5, high * .45, Math.cos(a) * far * .5], tip = [Math.sin(a) * far, high, Math.cos(a) * far]; limb(top, [0, 0, 0], mid, .09, .14); limb(top, mid, tip, .06, .09);
    for (let k = 0; k < 9; k++) { const b = k * 2.4 + i, r = .28 + .13 * (k % 3); top.add(gem, k % 3 ? 0x5d9a4a : 0x7cb45a, { at: [tip[0] + Math.sin(b) * r, tip[1] + .12 + .1 * (k % 2), tip[2] + Math.cos(b) * r], turn: [.25, b, 0], scale: [.13, .035, .34] }); }
    for (let k = 0; k < 6; k++) { const b = k * 2.4 + i * 2, r = .12 + .1 * (k % 3), c = [tip[0] + Math.sin(b) * r, tip[1] + .33 + .05 * (k % 2), tip[2] + Math.cos(b) * r], tone = (i + k) % 4 ? 0xfff7ec : 0xffb9c6; for (let p = 0; p < 5; p++) top.add(gem, tone, { at: [c[0] + Math.sin(p * 1.257) * .075, c[1], c[2] + Math.cos(p * 1.257) * .075], turn: [.25, p * 1.257, 0], scale: [.045, .018, .075] }); top.add(gem, 0xffc93f, { at: [c[0], c[1] + .02, c[2]], scale: [.035, .025, .035] }); }
  }
  for (let i = 0; i < 5; i++) top.add(ball, i % 2 ? 0x4f8a42 : 0x66a04c, { at: [Math.sin(i * 1.3) * .55, .75 + .2 * (i % 2), Math.cos(i * 1.3) * .55], scale: [.55, .3, .55] }); top.mesh('Frangipani leaves', crown, { flatShading: true });
  const count = 26, petals = new THREE.InstancedMesh(gem, new THREE.MeshLambertMaterial({ color: 0xffffff }), count), dummy = new THREE.Object3D(), tone = new THREE.Color(), shake = createActionClock(2.6), [ax, az, spread] = area; let time = 0; petals.name = 'Falling petals'; petals.frustumCulled = false; scene.add(petals); for (let i = 0; i < count; i++) petals.setColorAt(i, tone.set(i % 3 ? 0xfff6ea : 0xffb9c6));
  const api = { tree, rain: 0, target: { id: 'frangipani', object: tree, hit: createHitBox(THREE, tree, { radius: 1.3, y: 2.3 }), onTap() { if (!shake.active) shake.start(); sound('petals'); } },
    update(dt) { time += dt; const t = shake.update(dt), burst = t < 0 ? 0 : hold(t, [.05, 1.7], .5); crown.rotation.set(.01 * Math.sin(time * .7), 0, .012 * Math.sin(time * .9) + .06 * burst * Math.sin(t * 7)); const thick = Math.max(.3, burst, api.rain);
      for (let i = 0; i < count; i++) { const k = (time * (.1 + .02 * (i % 4)) + i * .618) % 1, show = i < count * thick || k < .02 ? 1 : 0, a = i * 2.4, r = spread * Math.sqrt((i + .5) / count); dummy.position.set(ax + Math.sin(a) * r + .3 * Math.sin(time * 1.1 + i), 3.1 * (1 - k) + .03, az + Math.cos(a) * r + .25 * Math.cos(time * .9 + i)); dummy.rotation.set(time * 1.6 + i, i, .5 * Math.sin(time * 2 + i)); dummy.scale.set(.05, .012, .075).multiplyScalar(Math.max(.001, show * Math.min(1, k * 12, (1 - k) * 12))); dummy.updateMatrix(); petals.setMatrixAt(i, dummy.matrix); } petals.instanceMatrix.needsUpdate = true; },
    reset() { time = 0; api.rain = 0; shake.reset(); } };
  api.update(0); return api;
}

/** A peeled banana for somebody's hand. */
export function createBanana({ THREE }, hand, size = 1) {
  const banana = addGroup(THREE, hand, 'Samosir’s banana', .01, -.05, .05), paint = createPainter(THREE); banana.rotation.set(-1.35, 0, 0); banana.scale.setScalar(size);
  for (let i = 0; i < 5; i++) { const a = -.5 + i * .25; paint.add(new THREE.CylinderGeometry(.03 - .004 * Math.abs(i - 2), .03 - .004 * Math.abs(i - 2), .062, 7), i > 2 ? 0xfff6d4 : 0xffd63e, { at: [0, .2 * Math.sin(a), .2 * (1 - Math.cos(a))], turn: [a, 0, 0] }); }
  for (const s of [0, 2.1, 4.2]) paint.add(new THREE.OctahedronGeometry(1, 0), 0xf5c52c, { at: [Math.sin(s) * .045, .03, .015 + Math.cos(s) * .045], turn: [.9, s, 0], scale: [.025, .012, .06] }); paint.mesh('Banana', banana);
  return banana;
}
