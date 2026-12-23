import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createReaction } from './ambient.js';

// The big yellow machines of scene 5. +Z is forward for the digger and the mixer.
const YELLOW = 0xffc42e, DARK = 0x34404e, GLASS = 0xbfe4f4, GREY = 0xa8b2ba;
const tools = (THREE, { mesh, box, matte }) => ({
  block: (color, x, y, z, w, h, d, parent) => mesh(box, matte(color), x, y, z, w, h, d, parent),
  wheel: (color, x, y, z, r, w, parent) => mesh(new THREE.CylinderGeometry(r, r, w, 14).rotateZ(Math.PI / 2), matte(color), x, y, z, 1, 1, 1, parent),
});

/** The tower crane. `aim(x, y, z)` brings the hook there: the jib turns, the trolley runs, the cable pays out. */
export const CRANE = Object.freeze({ x: 7.4, z: -5, jib: 9.4, reach: 11.5 });
export function createCrane(THREE, scene, kit, { sound = () => {} } = {}) {
  const { block } = tools(THREE, kit), { mesh, matte } = kit, C = CRANE, object = addGroup(THREE, scene, 'Crane', C.x, 0, C.z);
  block(GREY, 0, .2, 0, 2.2, .4, 2.2, object); for (const sx of [-1, 1]) for (const sz of [-1, 1]) block(YELLOW, sx * .42, C.jib / 2, sz * .42, .13, C.jib - .4, .13, object);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { block(YELLOW, 0, .9 + i * .95, s * .42, 1.2, .07, .07, object).rotation.z = i % 2 ? .75 : -.75; block(YELLOW, s * .42, .9 + i * .95, 0, .07, .07, 1.2, object).rotation.x = i % 2 ? .75 : -.75; }
  const top = addGroup(THREE, object, 'Crane jib', 0, C.jib, 0); // +z along the jib
  block(DARK, 0, -.1, 0, 1.1, .2, 1.1, top); block(YELLOW, .62, .45, .5, .8, 1, .9, top); block(GLASS, .62, .55, .97, .66, .6, .06, top); block(GLASS, 1.04, .55, .5, .05, .6, .66, top); block(YELLOW, 0, 1.2, 0, .16, 2.4, .16, top);
  for (const y of [.15, .6]) block(YELLOW, 0, y, C.reach / 2 - 1.4, .12, .1, C.reach + 3.4, top); for (let i = 0; i < 13; i++) block(YELLOW, 0, .38, -2.6 + i * 1.1, .06, .06, .75, top).rotation.x = i % 2 ? .65 : -.65; block(0x8a939c, 0, -.2, -2.7, 1, .9, .9, top);
  for (const [z, length] of [[C.reach * .6, C.reach * .63], [-2.6, 3.1]]) { const stay = block(DARK, 0, 1.5, z / 2, .035, .035, length, top); stay.rotation.x = Math.atan2(1.75, Math.abs(z)) * Math.sign(z); } mesh(new THREE.IcosahedronGeometry(.13, 1), matte(0xff5a4a), 0, 2.5, 0, 1, 1, 1, top);
  const trolley = addGroup(THREE, top, 'Crane trolley'); block(DARK, 0, .02, 0, .4, .14, .5, trolley);
  const cable = mesh(new THREE.CylinderGeometry(.025, .025, 1, 5).translate(0, -.5, 0), matte(DARK), 0, 0, 0, 1, 1, 1, trolley); cable.name = 'Crane cable';
  const hook = addGroup(THREE, trolley, 'Crane hook'); block(YELLOW, 0, .1, 0, .3, .3, .2, hook); mesh(new THREE.TorusGeometry(.13, .04, 6, 12, 4.6), matte(DARK), 0, -.16, 0, 1, 1, 1, hook);
  const slings = [-1, 1].flatMap(sx => [-1, 1].map(sz => { const s = mesh(new THREE.CylinderGeometry(.018, .018, 1, 5), matte(DARK), 0, 0, 0, 1, 1, 1, scene); s.name = 'Crane sling'; return { s, sx, sz }; }));
  const tap = createReaction(() => sound('ladder')), spot = [4, 5, -1], up = new THREE.Vector3(0, 1, 0), from = new THREE.Vector3(), to = new THREE.Vector3(); let time = 0;
  const crane = {
    id: 'crane', object, hit: createHitBox(THREE, object, { radius: 1.6, y: 3.4, name: 'Crane hit area' }), onTap: tap.onTap,
    /** What hangs on the hook: { object, x, y, z } half-widths and height of the sling points, or null. */
    load: null,
    aim(x, y, z) { spot[0] = x; spot[1] = y; spot[2] = z; },
    update(dt) {
      time += dt; const k = crane.load ? tap.step(dt) * 0 : tap.step(dt), dx = spot[0] - C.x, dz = spot[2] - C.z;
      top.rotation.y = Math.atan2(dx, dz) + .22 * k * Math.sin(time * 1.6); trolley.position.z = Math.hypot(dx, dz);
      const drop = C.jib - spot[1] + 1.3 * k * Math.sin(time * 1.6) ** 2; cable.scale.y = drop; hook.position.y = -drop; hook.rotation.y = -top.rotation.y;
      for (const { s, sx, sz } of slings) { s.visible = Boolean(crane.load); if (!crane.load) continue; const { object: held, x, y, z } = crane.load; from.set(spot[0], spot[1] - .2, spot[2]); to.set(held.position.x + sx * x, held.position.y + y, held.position.z + sz * z); s.position.copy(from).add(to).multiplyScalar(.5); to.sub(from); s.scale.y = to.length(); s.quaternion.setFromUnitVectors(up, to.normalize()); }
    },
    reset() { tap.reset(); time = 0; crane.load = null; crane.aim(4, 5, -1); crane.update(0); },
  };
  crane.reset();
  return crane;
}

/** The digger, an open cab with a seat; `dig` 0..1 keeps the arm scooping. */
export const DIGGER_SEAT = Object.freeze([-.42, .62, .28]);
export function createDigger(THREE, scene, kit, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const { block, wheel } = tools(THREE, kit), { mesh, round, matte } = kit, object = addGroup(THREE, scene, 'Digger', x, 0, z, yaw);
  for (const s of [-1, 1]) { block(DARK, s * .75, .36, 0, .46, .6, 2.3, object); for (const at of [-.85, 0, .85]) wheel(GREY, s * .8, .36, at, .22, .44, object); }
  const cab = addGroup(THREE, object, 'Digger cab', 0, .75, 0); block(DARK, 0, .02, 0, 1.2, .16, 1.2, cab); block(YELLOW, 0, .3, -.2, 1.9, .42, 2.2, cab); block(YELLOW, .3, .85, -.8, 1.3, .8, .95, cab); block(DARK, .45, 1.4, -.9, .12, .5, .12, cab); block(DARK, 0, .75, -1.3, 1.5, .4, .06, cab);
  block(DARK, -.42, .62, .15, .62, .16, .6, cab); block(DARK, -.42, .95, -.18, .62, .6, .1, cab); for (const sx of [-.88, .04]) for (const sz of [-.3, .8]) block(YELLOW, sx, 1.4, sz, .07, 1.9, .07, cab); block(YELLOW, -.42, 2.38, .25, 1.08, .1, 1.26, cab);
  const boom = addGroup(THREE, cab, 'Digger boom', .5, .55, .85); block(YELLOW, 0, 0, 1, .26, .32, 2.1, boom); const stick = addGroup(THREE, boom, 'Digger stick', 0, 0, 2); block(YELLOW, 0, 0, .7, .2, .24, 1.5, stick); block(GREY, 0, .2, .3, .09, .09, .9, stick);
  const bucket = addGroup(THREE, stick, 'Digger bucket', 0, 0, 1.4); block(DARK, 0, -.05, .22, .7, .1, .5, bucket); block(DARK, 0, .15, .02, .7, .42, .08, bucket); for (const s of [-1, 1]) block(DARK, s * .33, .1, .22, .05, .36, .46, bucket); for (let i = 0; i < 4; i++) block(GREY, -.24 + i * .16, -.05, .52, .07, .06, .14, bucket);
  const soil = mesh(round, matte(0x9a6a40), 0, .1, .2, .3, .2, .22, bucket); soil.name = 'Soil';
  const pile = new THREE.ConeGeometry(.8, .8, 8); mesh(pile, matte(0x9a6a40), 2.5, .35, 1.4, 1, 1, 1, object); mesh(pile, matte(0x9a6a40), .5, .12, 3.5, .8, .35, .8, object);
  const tap = createReaction(() => sound('dig'), { duration: 3.4 }); let time = 0, phase = 0, amount = 0;
  const digger = {
    id: 'digger', object, cab, hit: createHitBox(THREE, object, { radius: 1.8, y: 1.3, name: 'Digger hit area' }), onTap: tap.onTap, dig: 0,
    update(dt) {
      time += dt; amount = Math.max(digger.dig, tap.step(dt)); phase += dt * 2.3 * amount; const scoop = .5 - .5 * Math.cos(phase);
      boom.rotation.x = -.62 + .42 * amount * scoop; stick.rotation.x = 1.25 - .35 * amount * scoop; bucket.rotation.x = .5 - 1.0 * amount * scoop; cab.rotation.y = .3 * amount * Math.sin(phase / 2); soil.scale.setScalar(Math.max(.01, .25 * amount * Math.max(0, Math.sin(phase))));
    },
    reset() { tap.reset(); time = phase = amount = 0; digger.dig = 0; digger.update(0); },
  };
  digger.reset();
  return digger;
}

/** The concrete mixer: its striped drum always turns slowly, faster with `mix` or a tap. */
export function createMixer(THREE, scene, kit, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const { block, wheel } = tools(THREE, kit), { mesh, matte } = kit, object = addGroup(THREE, scene, 'Mixer', x, 0, z, yaw), red = 0xe8604a, white = 0xfaf6ec;
  block(DARK, 0, .55, 0, 1.3, .2, 4.2, object); block(red, 0, 1.25, 1.6, 1.5, 1.3, 1.1, object); block(GLASS, 0, 1.52, 2.14, 1.3, .55, .06, object); for (const s of [-1, 1]) { block(GLASS, s * .76, 1.52, 1.7, .04, .5, .6, object); block(0xfff2b8, s * .5, .85, 2.17, .24, .18, .05, object); for (const at of [1.5, -.6, -1.5]) wheel(DARK, s * .62, .4, at, .4, .3, object); }
  block(GREY, 0, 1.2, -1.85, .5, 1.2, .2, object); block(GREY, 0, .95, .75, .8, .7, .2, object); block(GREY, 0, 1.35, -2.35, .5, .08, .9, object).rotation.x = -.6;
  const tilt = addGroup(THREE, object, 'Drum tilt', 0, 1.75, -.5); tilt.rotation.x = .22; const drum = addGroup(THREE, tilt, 'Mixer drum'); mesh(new THREE.CylinderGeometry(.85, .85, 1, 12).rotateX(Math.PI / 2), matte(white), 0, 0, .1, 1, 1, 1, drum); mesh(new THREE.CylinderGeometry(.85, .5, .7, 12).rotateX(-Math.PI / 2), matte(white), 0, 0, .95, 1, 1, 1, drum); mesh(new THREE.CylinderGeometry(.85, .4, 1.2, 12).rotateX(Math.PI / 2), matte(white), 0, 0, -1, 1, 1, 1, drum);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, one = block(i % 2 ? red : YELLOW, Math.cos(a) * .82, Math.sin(a) * .82, .1, .12, .4, 1.05, drum); one.rotation.z = a; }
  const tap = createReaction(() => sound('mixer')); let turn = 0;
  const mixer = {
    id: 'mixer', object, hit: createHitBox(THREE, object, { radius: 1.8, y: 1.3, name: 'Mixer hit area' }), onTap: tap.onTap, mix: 0,
    update(dt) { turn += dt * (.7 + 3.4 * Math.max(mixer.mix, tap.step(dt))); drum.rotation.z = turn; },
    reset() { tap.reset(); turn = 0; mixer.mix = 0; mixer.update(0); },
  };
  mixer.reset();
  return mixer;
}
