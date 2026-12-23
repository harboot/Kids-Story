import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { createInstances, createReaction } from './ambient.js';

// The tractor with its trailer, the cow and the hens of scene 8. +Z is forward.
export const TRACTOR_SEAT = Object.freeze([0, -.55]); // x, z of the driver, who sits on `y` .3
const lerp = (a, b, k) => a + (b - a) * k;

export function createTractor(THREE, scene, kit, { x = 0, z = 0, sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Tractor', x, 0, z, Math.PI / 2), body = addGroup(THREE, object, 'Tractor body'), green = 0x3f9a4a, sun = 0xffd23a, dark = 0x343038, grey = 0xb8c0c8;
  const block = (color, bx, y, bz, w, h, d, parent = body) => mesh(box, matte(color), bx, y, bz, w, h, d, parent), wheels = [];
  const wheel = (wx, wz, r, w, parent = object) => { for (const [name, color, rr, ww] of [['Tyre', dark, r, w], ['Hub', sun, r * .55, w + .06]]) mesh(new THREE.CylinderGeometry(rr, rr, ww, 16).rotateZ(Math.PI / 2), matte(color), wx, r, wz, 1, 1, 1, parent).name = name; const spokes = mesh(box, matte(green), wx, r, wz, w + .1, r * .9, r * .2, parent); spokes.name = 'Spokes'; wheels.push({ spokes, r }); };
  block(green, 0, 1.05, .75, .8, .62, 1.6); block(0x4fb05a, 0, 1.39, .75, .72, .1, 1.56); block(dark, 0, 1.02, 1.57, .66, .46, .05); for (const s of [-1, 1]) { mesh(round, matte(0xfff4c0), s * .26, 1.28, 1.58, .09, .09, .05, body); block(green, s * .72, 1.28, -.62, .34, .1, 1.35); block(sun, s * .41, 1.05, .75, .03, .1, 1.5); }
  block(dark, 0, .75, -.2, .6, .3, 2.2); block(dark, 0, 1.1, -.62, .56, .14, .5); block(dark, 0, 1.42, -.9, .56, .55, .1); block(dark, 0, 1.42, -.02, .06, .5, .06); mesh(new THREE.TorusGeometry(.19, .03, 6, 14).rotateX(-.9), matte(dark), 0, 1.66, -.12, 1, 1, 1, body); mesh(new THREE.CylinderGeometry(.06, .06, .8, 8), matte(grey), .25, 1.8, 1.1, 1, 1, 1, body);
  for (const s of [-1, 1]) { wheel(s * .72, -.62, .72, .34); wheel(s * .56, 1.15, .42, .24); }
  const trailer = addGroup(THREE, object, 'Trailer', 0, 0, -3.1); block(0xc8503c, 0, .78, 0, 1.5, .14, 2.6, trailer); for (const s of [-1, 1]) { block(0xe0604a, s * .72, 1.06, 0, .08, .46, 2.6, trailer); block(0xe0604a, 0, 1.06, s * 1.26, 1.5, .46, .08, trailer); wheel(s * .82, -.2, .42, .2, trailer); } block(dark, 0, .66, 1.75, .1, .1, 1, trailer);
  for (let i = 0; i < 18; i++) { const px = -.45 + i % 3 * .45, pz = -1 + Math.floor(i / 3) * .4, top = 1.15 + (i % 2) * .1; if (i % 3 === 0) mesh(round, matte(0xf28a2a), px, top, pz, .27, .22, .27, trailer); else if (i % 3 === 1) mesh(round, matte(0xa8e078), px, top + .05, pz, .24, .23, .24, trailer); else for (const o of [-.1, .08]) mesh(new THREE.ConeGeometry(.09, .5, 7).rotateX(1.3), matte(o > 0 ? 0xffd23a : 0xff8a2a), px + o, top + .06, pz, 1, 1, 1, trailer); }
  const smoke = createInstances(THREE, object, 'Tractor smoke', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xf0f0f0 }), 7), matrix = new THREE.Matrix4(), tap = createReaction(() => sound('tractor')); let time = 0, before = x;
  const tractor = {
    id: 'tractor', object, body, hit: createHitBox(THREE, object, { radius: 1.6, y: 1, name: 'Tractor hit area' }), onTap: tap.onTap, x, /** 0..1: the engine runs. */ run: 0,
    update(dt) {
      time += dt; const k = tap.step(dt), at = tractor.x + .7 * k * Math.sin(time * 1.4) ** 2, run = Math.max(tractor.run, k); object.position.set(at, 0, z); for (const { spokes, r } of wheels) spokes.rotation.x += (at - before) / r; before = at; body.position.y = .03 * run * Math.sin(time * 8);
      for (let i = 0; i < 7; i++) { const u = (time * .8 + i / 7) % 1; smoke.setMatrixAt(i, matrix.makeScale(...Array(3).fill(Math.max(.001, .17 * run * Math.sin(u * Math.PI)))).setPosition(.25 + .1 * Math.sin(i * 2 + time), 2.2 + u * 1.1, 1.1 - u * .8)); } smoke.instanceMatrix.needsUpdate = true;
    },
    reset() { tap.reset(); time = 0; tractor.x = before = x; tractor.run = 0; for (const { spokes } of wheels) spokes.rotation.x = 0; tractor.update(0); },
  };
  tractor.reset();
  return tractor;
}

export function createCow(THREE, scene, kit, { x, z, yaw, sound = () => {} }) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Cow', x, 0, z, yaw), body = addGroup(THREE, object, 'Cow body'), white = matte(0xfaf6f0), brown = matte(0x9a5a38), pink = matte(0xf4a8a8), dark = matte(0x2a2228), sun = matte(0xffd23a);
  mesh(round, white, 0, .95, -.05, .4, .4, .66, body); for (const [px, py, pz, a, b, c] of [[.27, 1.08, .1, .17, .2, .22], [-.28, 1, -.3, .15, .22, .2], [.1, 1.27, -.42, .22, .1, .18], [-.2, 1.2, .3, .18, .14, .16]]) mesh(round, brown, px, py, pz, a, b, c, body); mesh(round, pink, 0, .6, -.32, .2, .13, .2, body);
  for (const s of [-1, 1]) for (const f of [-1, 1]) { mesh(new THREE.CylinderGeometry(.09, .08, .62, 7), white, s * .24, .36, f * .4, 1, 1, 1, body); mesh(new THREE.CylinderGeometry(.09, .1, .12, 7), dark, s * .24, .06, f * .4, 1, 1, 1, body); }
  const head = addGroup(THREE, body, 'Cow head', 0, 1.18, .58); mesh(round, white, 0, .08, .12, .22, .25, .22, head); mesh(round, pink, 0, -.05, .3, .19, .13, .13, head); mesh(round, brown, .12, .16, .16, .11, .14, .14, head); for (const s of [-1, 1]) { mesh(round, dark, s * .1, .15, .31, .035, .05, .025, head); mesh(round, dark, s * .07, -.03, .42, .025, .02, .015, head); mesh(round, brown, s * .28, .14, .06, .13, .06, .05, head); mesh(new THREE.ConeGeometry(.045, .17, 6), sun, s * .13, .35, .08, 1, 1, 1, head).rotation.z = -s * .4; }
  mesh(new THREE.TorusGeometry(.2, .025, 5, 14).rotateX(1.1), matte(0xd8362c), 0, -.08, -.02, 1, 1, 1, head); mesh(new THREE.CylinderGeometry(.05, .08, .12, 8), sun, 0, -.26, .12, 1, 1, 1, head); const tail = addGroup(THREE, body, 'Cow tail', 0, 1.15, -.68); mesh(new THREE.CylinderGeometry(.025, .025, .6, 5), white, 0, -.3, -.03, 1, 1, 1, tail); mesh(round, brown, 0, -.62, -.03, .06, .1, .06, tail);
  const tap = createReaction(() => sound('moo')); let time = 0;
  const cow = {
    id: 'cow', object, hit: createHitBox(THREE, object, { radius: .9, y: .9, name: 'Cow hit area' }), onTap: tap.onTap,
    update(dt) { time += dt; const k = tap.step(dt), graze = (1 - k) * smooth(Math.sin(time * .45) * 1.6); head.rotation.set(.75 * graze - .35 * k, .3 * k * Math.sin(time * 2.4), 0); head.position.y = 1.18 - .12 * graze; tail.rotation.z = .3 * Math.sin(time * 1.9) + .3 * k * Math.sin(time * 5); body.position.y = .06 * k * Math.sin(time * 4.6) ** 2; },
    reset() { tap.reset(); time = 0; cow.update(0); },
  };
  cow.reset();
  return cow;
}

/** Five hens strolling round `home`; `feed` 0..1 brings them running to `food`, where they peck. A tap lays eggs. */
export function createHens(THREE, scene, kit, { home, food, sound = () => {} }) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, scene, 'Hens'), red = matte(0xe83a3a), beak = matte(0xffb83a), dark = matte(0x22222a), coats = [0xffffff, 0xd88a4a, 0xf4dcb8, 0xffffff, 0xb8683a];
  const hens = coats.map((color, i) => {
    const hen = addGroup(THREE, object, 'Hen'), body = addGroup(THREE, hen, 'Hen body', 0, .34, 0), coat = matte(color); hen.scale.setScalar(1.15 - i % 3 * .08); mesh(round, coat, 0, 0, 0, .2, .19, .26, body); mesh(round, coat, 0, .12, -.24, .09, .15, .1, body); for (const s of [-1, 1]) mesh(round, matte(0xe8c8a0), s * .18, .02, -.03, .045, .11, .16, body);
    const neck = addGroup(THREE, body, 'Hen head', 0, .12, .16); mesh(round, coat, 0, .12, .04, .1, .16, .1, neck); mesh(new THREE.ConeGeometry(.035, .1, 6).rotateX(Math.PI / 2), beak, 0, .17, .17, 1, 1, 1, neck); mesh(round, red, 0, .3, .04, .025, .05, .07, neck); mesh(round, red, 0, .08, .13, .025, .045, .02, neck); for (const s of [-1, 1]) mesh(round, dark, s * .075, .2, .09, .015, .02, .015, neck);
    const feet = [-1, 1].map(s => { const foot = addGroup(THREE, hen, 'Hen leg', s * .08, .2, 0); mesh(kit.box, beak, 0, -.09, 0, .025, .18, .025, foot); mesh(kit.box, beak, 0, -.185, .03, .09, .02, .12, foot); return { foot, s }; });
    return { hen, body, neck, feet, a: i * 1.26, x: 0, z: 0, yaw: 0 };
  });
  const eggs = createInstances(THREE, scene, 'Eggs', new THREE.IcosahedronGeometry(.1, 1), matte(0xfff0dc), 5), matrix = new THREE.Matrix4(), tap = createReaction(() => sound('cluck'), { duration: 3.6 }); let time = 0, step = 0;
  const flock = {
    id: 'hens', object, hit: createHitBox(THREE, object, { radius: 1.7, y: .5, name: 'Hens hit area' }), onTap: tap.onTap, feed: 0,
    update(dt) {
      time += dt; step += dt * 8; const k = tap.step(dt), near = smooth(flock.feed); object.position.set(home[0], 0, home[1]);
      hens.forEach((one, i) => {
        const a = one.a + time * .16, stroll = [Math.sin(a) * 1.25, Math.cos(a) * .95], b = one.a * .8 + .4, meal = [food[0] - home[0] + Math.sin(b) * .85, food[1] - home[1] + Math.cos(b) * .6], nx = lerp(stroll[0], meal[0], near), nz = lerp(stroll[1], meal[1], near), speed = dt ? Math.hypot(nx - one.x, nz - one.z) / dt : 0;
        const want = near > .97 ? b + Math.PI : speed > .02 ? Math.atan2(nx - one.x, nz - one.z) : one.yaw, turn = Math.atan2(Math.sin(want - one.yaw), Math.cos(want - one.yaw)); one.yaw += Math.max(-5 * dt, Math.min(5 * dt, turn)); one.x = nx; one.z = nz;
        const run = Math.min(1, speed / 1.6), peck = Math.max(near > .97 ? 1 : 0, .7 * smooth(Math.sin(time * .7 + i * 1.9) * 3 - 1.6)) * (1 - k); one.peck = lerp(one.peck ?? 0, peck, Math.min(1, dt * 4));
        one.hen.position.set(nx, .1 * k * Math.sin(time * 5 + i) ** 2, nz); one.hen.rotation.y = one.yaw; one.body.rotation.x = .45 * one.peck; one.neck.rotation.x = one.peck * (.7 + .35 * Math.sin(time * 6 + i)); for (const { foot, s } of one.feet) foot.rotation.x = s * (.25 + .4 * run) * Math.min(1, speed * 4) * Math.sin(step * .8 + i);
        const egg = Math.max(.001, smooth(k * 1.4 - i * .08)); eggs.setMatrixAt(i, matrix.makeScale(egg, egg * 1.25, egg).setPosition(home[0] + nx - Math.sin(one.yaw) * .42, .1, home[1] + nz - Math.cos(one.yaw) * .42));
      });
      eggs.instanceMatrix.needsUpdate = true;
    },
    reset() { tap.reset(); time = step = 0; flock.feed = 0; for (const one of hens) { one.x = Math.sin(one.a) * 1.25; one.z = Math.cos(one.a) * .95; one.yaw = one.a + Math.PI / 2; one.peck = 0; } flock.update(0); },
    first: hens[0].hen,
  };
  flock.reset();
  return flock;
}
