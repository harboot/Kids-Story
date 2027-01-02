import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createHitBox } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';

// The old banyan of scene 5 and the two who live in it: a small monkey and a dragonfly.
const TAU = Math.PI * 2;

/** The banyan at (x, z): a trunk of many stems, roots to sit on, hanging roots and a wide crown. */
export function createBanyan(THREE, scene, x, z) {
  const paint = createPainter(THREE), ball = new THREE.IcosahedronGeometry(1, 1), leaf = new THREE.OctahedronGeometry(1, 0), up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), e = new THREE.Euler(), BARK = [0x8a7058, 0x7a614b, 0x9a8068];
  const limb = (a, b, r, R, tone = 0) => { const d = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)); e.setFromQuaternion(q.setFromUnitVectors(up, d.clone().normalize()), 'YXZ'); paint.add(new THREE.CylinderGeometry(r, R, d.length() * 1.06, 7), (px, py, pz) => BARK[(tone + (px + pz > 0 ? 1 : 0)) % 3], { at: a.map((v, i) => (v + b[i]) / 2), turn: [e.x, e.y, e.z] }); };
  limb([0, -.2, 0], [.1, 2, 0], .68, .95); limb([.1, 1.9, 0], [0, 3.6, -.1], .5, .7, 1);
  for (let i = 0; i < 11; i++) { const a = i * TAU / 11, s = .85 + .2 * (i % 3); limb([Math.sin(a) * s * 1.15, -.1, Math.cos(a) * s * 1.15], [Math.sin(a + .25) * .5, 1.9 + .5 * (i % 3), Math.cos(a + .25) * .5], .15, .27, i); limb([Math.sin(a) * s, .22, Math.cos(a) * s], [Math.sin(a + .12) * (1.9 + .5 * (i % 2)), -.08, Math.cos(a + .12) * (1.9 + .5 * (i % 2))], .07, .24, i + 1); }
  for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + .2, far = 2.5 + .6 * (i % 3), y = 3.9 + .5 * (i % 2); limb([0, 3, 0], [Math.sin(a) * far * .5, y - .25, Math.cos(a) * far * .5], .2, .34, i); limb([Math.sin(a) * far * .48, y - .28, Math.cos(a) * far * .48], [Math.sin(a) * far, y + .25, Math.cos(a) * far], .1, .2, i); }
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 1.35 + 2 * Math.sqrt(i / 26), long = i % 5 === 0 ? 3.9 : 1.2 + .8 * ((i * .618) % 1); if (Math.cos(a) * r > .9 && long > 2) continue; limb([Math.sin(a) * r, 3.95, Math.cos(a) * r], [Math.sin(a) * r * 1.03, 3.95 - long, Math.cos(a) * r * 1.03], i % 5 ? .018 : .07, i % 5 ? .03 : .05, i); }
  const greens = [0x3f7638, 0x548c42, 0x6ea24e, 0x86b65a];
  for (let i = 0; i < 24; i++) { const a = i * 2.4, r = 3.6 * Math.sqrt(i / 24), y = 5.6 - .16 * r * r * .8 + .35 * (i % 3), s = 1.15 + .3 * (i % 2); paint.add(ball, (px, py) => greens[py < -.3 ? 0 : py < .3 ? 1 : 2], { at: [Math.sin(a) * r, y, Math.cos(a) * r], turn: [i, a, 0], scale: [s, s * .62, s] }); for (let k = 0; k < 7; k++) { const b = k * 2.4 + i, h = .35 + .09 * k; paint.add(leaf, greens[2 + (k + i) % 2], { at: [Math.sin(a) * r + Math.sin(b) * s * .8, y + s * .62 * h, Math.cos(a) * r + Math.cos(b) * s * .8], turn: [.4, b, 0], scale: [.1, .03, .22] }); } }
  limb([.7, 2.2, .1], [2.5, 2.35, .55], .09, .2, 2); limb([2.45, 2.34, .53], [3.2, 2.75, .6], .04, .1, 1); for (let k = 0; k < 8; k++) paint.add(leaf, greens[1 + k % 3], { at: [3.1 + .25 * Math.sin(k * 2.4), 2.8 + .05 * k, .6 + .25 * Math.cos(k * 2.4)], turn: [.3, k * 2.4, 0], scale: [.1, .03, .24] });
  const tree = addGroup(THREE, scene, 'Banyan tree', x, 0, z); paint.mesh('Banyan', tree, { flatShading: true });
  return tree;
}

/** A long-tailed monkey on a branch. `watch` 0..1 leans forward, `no` 0..1 shakes its head, `hide` covers its eyes. */
export function createMonkey({ THREE, scene, kit, sound }, [x, y, z], yaw = 0, size = 1.15) {
  const monkey = addGroup(THREE, scene, 'Banyan monkey', x, y, z, yaw), body = addGroup(THREE, monkey, 'Monkey body', 0, .06, 0), { mesh, matte } = kit, ball = new THREE.IcosahedronGeometry(1, 2), fur = matte(0xa9825c), pale = matte(0xf0d6b0), dark = matte(0x33241d), skin = matte(0xe0a889), act = createActionClock(2.6); monkey.scale.setScalar(size);
  mesh(ball, fur, 0, .2, 0, .15, .2, .13, body); mesh(ball, pale, 0, .2, .045, .11, .16, .1, body);
  const head = addGroup(THREE, body, 'Monkey head', 0, .47, .03); mesh(ball, fur, 0, 0, 0, .14, .135, .125, head); mesh(ball, pale, 0, -.012, .035, .11, .11, .1, head); mesh(ball, skin, 0, -.045, .1, .06, .045, .05, head); for (let i = -1; i <= 1; i++) mesh(kit.facet, fur, i * .04, .13, .03, .025, .05, .03, head).rotation.z = -i * .5;
  for (const s of [-1, 1]) { mesh(ball, skin, s * .145, .01, 0, .045, .055, .025, head); mesh(ball, matte(0xffffff), s * .046, .022, .118, .03, .034, .02, head); mesh(ball, dark, s * .046, .022, .132, .019, .023, .014, head); mesh(ball, dark, s * .014, -.03, .149, .007, .006, .006, head); } mesh(ball, dark, 0, -.066, .143, .026, .006, .008, head);
  const arms = [-1, 1].map(s => { const arm = addGroup(THREE, body, 'Monkey arm', s * .13, .31, .02), fore = addGroup(THREE, arm, 'Monkey forearm', 0, -.17, 0); mesh(ball, fur, 0, -.08, 0, .04, .11, .042, arm); mesh(ball, fur, 0, -.08, 0, .034, .1, .036, fore); mesh(ball, skin, 0, -.18, .005, .035, .04, .03, fore); return { arm, fore, s }; });
  for (const s of [-1, 1]) { const leg = mesh(ball, fur, s * .11, .07, .1, .06, .065, .14, body); leg.rotation.y = s * .3; mesh(ball, fur, s * .13, -.04, .2, .035, .11, .04, body); mesh(ball, skin, s * .13, -.14, .225, .036, .025, .055, body); }
  const tail = []; let parent = addGroup(THREE, body, 'Monkey tail', 0, .05, -.12); for (let i = 0; i < 7; i++) { mesh(ball, fur, 0, -.055, 0, .026 - i * .0015, .07, .026 - i * .0015, parent); tail.push(parent); parent = addGroup(THREE, parent, 'Monkey tail', 0, -.105, 0); }
  let time = 0; const api = { monkey, watch: 0, no: 0, hide: 0, target: { id: 'banyan-monkey', object: monkey, hit: createHitBox(THREE, monkey, { radius: .36, y: .32 }), onTap() { if (!act.active) act.start(); sound('giggle'); } },
    update(dt) { time += dt; const t = act.update(dt), scratch = t < 0 ? 0 : hold(t, [.05, 1.8], .6), { watch, no, hide } = api; body.rotation.set(.3 * watch + .03 * Math.sin(time * 1.4), 0, .04 * Math.sin(time * .9)); body.position.y = .06 + .07 * scratch * Math.abs(Math.sin(t * 6)); head.rotation.set(.1 * watch + .05 * Math.sin(time * 1.1), .25 * Math.sin(time * .6) * (1 - no) * (1 - hide) + .5 * no * Math.sin(time * 4), .18 * scratch);
      for (const { arm, fore, s } of arms) { const top = s > 0 ? scratch : 0; arm.rotation.set(-.55 - 1.15 * hide - 1.3 * top, 0, s * (.12 - .05 * hide + .5 * top)); fore.rotation.set(-.35 - 1.55 * hide - 1.5 * top + .2 * top * Math.sin(t * 9), 0, -s * .55 * hide); }
      tail.forEach((part, i) => { part.rotation.x = i ? .24 + .06 * Math.sin(time * 1.6 - i * .6) : .25; part.rotation.z = .08 * Math.sin(time * 1.2 - i * .5); }); },
    reset() { time = 0; act.reset(); Object.assign(api, { watch: 0, no: 0, hide: 0 }); } };
  api.update(0); return api;
}

/** A big dragonfly on a reed; a tap sends it round in a loop. */
export function createReedDragonfly({ THREE, scene, kit, sound }, x, z, { y = 1.05, size = 1.7, color = 0x2f9fb8 } = {}) {
  const { mesh, matte, round } = kit, reed = addGroup(THREE, scene, 'Dragonfly reed', x, 0, z), insect = addGroup(THREE, reed, 'Blue dragonfly', 0, y, 0), act = createActionClock(3.2); insect.scale.setScalar(size); mesh(new THREE.CylinderGeometry(.014, .022, y, 5), matte(0x7f9a4a), 0, y / 2, 0, 1, 1, 1, reed); for (const s of [-1, 1]) mesh(kit.facet, matte(0x93b455), s * .09, y * .45, 0, .025, .3, .012, reed).rotation.z = -s * .35;
  mesh(round, matte(color), 0, .04, .03, .034, .034, .06, insect); for (let i = 0; i < 5; i++) mesh(round, matte(i % 2 ? 0x1f6f8c : color), 0, .04, -.05 - i * .05, .02, .02, .032, insect); mesh(round, matte(0x1f6f8c), 0, .045, .1, .035, .032, .03, insect); for (const s of [-1, 1]) mesh(round, matte(0xd9483a), s * .025, .055, .115, .018, .02, .018, insect);
  const glass = new THREE.MeshLambertMaterial({ color: 0xe6fbff, transparent: true, opacity: .62, side: THREE.DoubleSide, depthWrite: false }), wings = [-1, 1].map(s => { const wing = addGroup(THREE, insect, 'Dragonfly wing', 0, .06, .02); for (const q of [.04, -.05]) mesh(kit.facet, glass, s * .15, 0, q, .15, .004, .034, wing).rotation.y = s * q * 5; return wing; }); let time = 0;
  return { target: { id: 'dragonfly', object: reed, hit: createHitBox(THREE, reed, { radius: .36, y }), onTap() { if (!act.active) act.start(); sound('dragonfly'); } },
    update(dt) { time += dt; const t = act.update(dt), on = t < 0 ? 0 : hold(t, [.05, 2.4], .7), a = smooth(span(t, [0, 3.2])) * TAU; insect.position.set(.75 * Math.sin(a) * on, y + (.35 + .12 * Math.sin(a * 2)) * on, .55 * (1 - Math.cos(a)) * on); insect.rotation.y = t < 0 ? 0 : a; wings.forEach((wing, i) => { wing.rotation.z = (i ? 1 : -1) * (.1 + .05 * Math.sin(time * 2) + .45 * on * Math.sin(time * 11)); }); }, reset() { time = 0; act.reset(); } };
}
