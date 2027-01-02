import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { hold, smooth, turnToward } from '../../core/story-timeline.js';

// The birds of the sky, all on one rig; `great` is the big hornbill Miko admires. `state` = { x, y, z, yaw, pitch, roll, fly, bow, look, talk, spread }.
export const BIRDS = Object.freeze({
  great: { body: 0x2f5d8a, back: 0x24476c, belly: 0xfff4dc, wing: 0x3c76ad, tip: 0xf7e3b0, beak: 0xffb02e, leg: 0xd8862c, eye: 0x3a1c10, crest: 0xff8a3c, tail: 1.15, casque: true },
  sunny: { body: 0xffc93c, back: 0xf2a81e, belly: 0xfff0b8, wing: 0xf7b52a, tip: 0xe07c24, beak: 0xf4702c, leg: 0xe0702c, eye: 0x2a1a12, crest: 0xff8a3c, tail: .7 },
  ruby: { body: 0xe8503e, back: 0xc23a34, belly: 0xffd9c0, wing: 0x3f8fd8, tip: 0x2a63b0, beak: 0xffc24a, leg: 0xd89a3a, eye: 0x2a1a12, crest: 0xffb03c, tail: .95 },
  azure: { body: 0x4fb0e8, back: 0x2f86cc, belly: 0xf4fbff, wing: 0x3a94d8, tip: 0x2460a8, beak: 0xffb53c, leg: 0xd8862c, eye: 0x1a2230, crest: 0x7ad0f4, tail: .75 },
});
const CHANNELS = ['fly', 'bow', 'look', 'talk', 'spread'];

/** One bird, about `size` × 1.1 tall when it stands; it flaps by itself while `fly` is up. */
export function createBird(THREE, scene, { id, name, kind = 'sunny', x = 0, y = 0, z = 0, yaw = 0, size = 1.4, phase = 0, base = {}, sound = () => {}, cue = 'tweet' }) {
  const c = BIRDS[kind], skin = new THREE.MeshLambertMaterial({ vertexColors: true }), ball = new THREE.IcosahedronGeometry(1, 2);
  const part = (parent, title, draw) => { const paint = createPainter(THREE); draw(paint); const mesh = new THREE.Mesh(paint.geometry(), skin); mesh.name = title; parent.add(mesh); return mesh; };
  const object = addGroup(THREE, scene, name, x, y, z, yaw); object.scale.setScalar(size);
  const tilt = addGroup(THREE, object, 'Bird tilt', 0, .42, 0);
  const body = addGroup(THREE, tilt, 'Bird body');
  part(body, 'Bird down', p => {
    p.add(ball, (px, py, pz) => (py > .35 ? c.back : py < -.1 && pz > -.5 ? c.belly : c.body), { turn: [-.35, 0, 0], scale: [.25, .26, .36] });
    p.add(ball, c.body, { at: [0, .2, .2], turn: [-.5, 0, 0], scale: [.18, .22, .17] });
  });
  const tail = addGroup(THREE, body, 'Bird tail', 0, -.02, -.3);
  part(tail, 'Tail feathers', p => { for (let i = 0; i < 5; i++) { const a = (i - 2) * .2, l = (.26 - .03 * Math.abs(i - 2)) * (c.tail ?? 1) + .06; p.add(ball, (px, py, pz) => (pz < -.35 ? c.tip : c.wing), { at: [Math.sin(a) * l, .012 * i, -Math.cos(a) * l], turn: [0, a, 0], scale: [.06, .022, l] }); } });
  const head = addGroup(THREE, body, 'Bird head', 0, .42, .28);
  part(head, 'Bird face', p => {
    p.add(ball, (px, py, pz) => (py < -.3 ? c.belly : c.body), { scale: [.205, .2, .2] });
    for (const s of [-1, 1]) { p.add(ball, 0xffffff, { at: [s * .1, .035, .152], turn: [0, s * .5, 0], scale: [.063, .075, .035] }); p.add(ball, c.eye, { at: [s * .1, .032, .18], scale: [.042, .053, .022] }); p.add(ball, 0xffffff, { at: [s * .1 - .012, .053, .199], scale: [.014, .016, .007] }); }
    for (let i = 0; i < 3; i++) p.add(ball, c.crest, { at: [0, .2 + .03 * i, .02 - .07 * i], turn: [-.5 - .35 * i, 0, 0], scale: [.03, .095 - .008 * i, .035] });
  });
  const beak = addGroup(THREE, head, 'Bird beak', 0, -.03, .17);
  part(beak, 'Bird bill', p => p.add(ball, c.beak, { at: [0, .012, .06], turn: [.15, 0, 0], scale: c.casque ? [.07, .055, .2] : [.05, .038, .12] }));
  if (c.casque) part(beak, 'Casque', p => p.add(ball, c.crest, { at: [0, .085, .03], turn: [-.15, 0, 0], scale: [.045, .05, .12] }));
  const jaw = addGroup(THREE, beak, 'Bird jaw', 0, -.015, 0);
  part(jaw, 'Bird lower bill', p => p.add(ball, c.beak, { at: [0, -.006, .045], scale: [.038, .02, .085] }));
  const wings = [-1, 1].map(s => {
    const root = addGroup(THREE, body, 'Bird wing', s * .2, .1, .08), tip = addGroup(THREE, root, 'Bird wing tip', s * .36, 0, 0);
    part(root, 'Bird arm', p => { p.add(ball, c.wing, { at: [s * .2, .01, .02], scale: [.24, .04, .1] }); for (let i = 0; i < 5; i++) p.add(ball, (px, py, pz) => (pz < -.4 ? c.tip : c.wing), { at: [s * (.05 + i * .08), -.005 * i, -.14], turn: [0, -s * .08 * i, 0], scale: [.055, .018, .2] }); });
    part(tip, 'Bird hand', p => { p.add(ball, c.wing, { at: [s * .13, .01, .02], scale: [.17, .032, .075] }); for (let i = 0; i < 6; i++) { const a = .12 + i * .23, l = .2; p.add(ball, (px, py, pz) => (pz < -.1 ? c.tip : c.wing), { at: [s * (.05 + i * .045 + Math.sin(a) * l), -.005 * i, -Math.cos(a) * l], turn: [0, -s * a, 0], scale: [.045, .016, l] }); } });
    return { s, root, tip };
  });
  const legs = [-1, 1].map(s => { const leg = addGroup(THREE, body, 'Bird leg', s * .1, -.2, .02); part(leg, 'Bird foot', p => { p.add(ball, c.leg, { at: [0, -.09, 0], scale: [.022, .12, .022] }); for (const a of [-.5, 0, .5, Math.PI]) p.add(ball, c.leg, { at: [Math.sin(a) * .05, -.205, Math.cos(a) * .05], turn: [0, a, 0], scale: [.018, .015, .062] }); }); return leg; });
  const hit = createHitBox(THREE, object, { y: .5, radius: .62 });

  const home = { x, y, z, yaw, pitch: 0, roll: 0 }, state = { ...home }, now = {};
  for (const key of CHANNELS) state[key] = now[key] = base[key] ?? 0;
  let age = phase, beat = phase, heading = yaw, tapped = 0, wanted = 0, step = 0;
  const tap = createTapReaction({ duration: 2, apply(p) { wanted = hold(p * 2, [0, 1.3], .5); }, rest() { wanted = 0; } });
  const goal = new THREE.Quaternion(), euler = new THREE.Euler(), last = new THREE.Vector3(1e3, 0, 0);
  const turn = (joint, a = 0, b = 0, d = 0) => { goal.setFromEuler(euler.set(a, b, d)); if (step >= 0) joint.quaternion.rotateTowards(goal, 5.6 * step); else joint.quaternion.copy(goal); };
  const idle = () => { Object.assign(state, home); for (const key of CHANNELS) state[key] = base[key] ?? 0; };
  function update(dt) {
    age += dt; tap.update(dt);
    const far = Math.hypot(state.x - last.x, state.y - last.y, state.z - last.z) > .6;
    last.set(state.x, state.y, state.z); step = dt > 0 && !far ? dt : -1;
    const ease = step < 0 ? Infinity : dt * 3;
    for (const key of CHANNELS) now[key] += Math.max(-ease, Math.min(ease, state[key] - now[key]));
    tapped += Math.max(-dt * 2.4, Math.min(dt * 2.4, wanted - tapped));
    heading = step < 0 ? state.yaw : turnToward(heading, state.yaw, dt, 3.2);
    const air = now.fly, open = Math.max(air, now.spread, tapped * .8);
    beat += dt * (2.2 + 4.4 * air + 3 * tapped);
    object.position.set(state.x, state.y, state.z); object.rotation.y = heading;
    turn(tilt, state.pitch + .12 * air + .5 * now.bow, 0, state.roll);
    body.position.y = .035 * Math.sin(beat - .6) * air + .012 * Math.sin(age * 2.2) + .05 * tapped * Math.sin(age * 5) ** 2;
    turn(head, .55 * now.bow - .45 * now.look - .1 * tapped, .3 * Math.sin(age * .9) * (1 - air), .09 * Math.sin(age * 1.4));
    turn(tail, .06 * Math.sin(age * 2) - .15 * open, .07 * Math.sin(age * 1.5), 0);
    for (const { s, root, tip } of wings) { const stroke = Math.sin(beat); turn(root, -.5 * (1 - open), s * 1.25 * (1 - open), s * ((.52 * stroke + .12) * open - .35 * (1 - open))); turn(tip, 0, s * .35 * (1 - open), s * (.5 * Math.sin(beat - .9) * open)); }
    for (const leg of legs) turn(leg, 1.15 * air);
    turn(jaw, .5 * Math.max(tapped, now.talk * (.5 + .5 * Math.sin(age * 9))));
  }
  const bird = { id, name, object, hit, body, head, state, base, home, size, idle, update,
    get busy() { return tap.active || tapped > .01; },
    onTap() { tap.trigger(); sound(cue); },
    reset() { age = beat = phase; tapped = wanted = 0; tap.reset(); idle(); for (const key of CHANNELS) now[key] = state[key]; heading = yaw; last.set(1e3, 0, 0); update(0); } };
  bird.reset();
  return bird;
}

/** A flock that circles by itself as scenery and one tap target: they all sing and beat faster. */
export function createFlock(THREE, scene, { id = 'flock', name = 'Flock', kinds = ['sunny', 'ruby', 'azure'], x = 0, y = 6, z = 0, radius = 5, rise = .6, size = 1, speed = .28, sound = () => {} }) {
  const object = addGroup(THREE, scene, name, x, y, z);
  const birds = kinds.map((kind, i) => createBird(THREE, object, { id: `${id}-${i}`, name: `${name} bird`, kind, size, phase: i * 1.7, base: { fly: 1 } }));
  for (const bird of birds) bird.hit.removeFromParent();
  const hits = birds.map(bird => createHitBox(THREE, bird.object, { y: .5, radius: .95 }));
  let angle = 0;
  return { id, object, hit: hits[0], birds, busy: false,
    onTap() { for (const bird of birds) bird.onTap(); sound('tweet'); },
    update(dt) { angle += dt * speed; birds.forEach((bird, i) => { const a = angle + i * Math.PI * 2 / birds.length; Object.assign(bird.state, { x: Math.cos(a) * radius, z: Math.sin(a) * radius, y: rise * Math.sin(a * 2 + i), yaw: -a, roll: .22, fly: 1 }); bird.update(dt); }); },
    reset() { angle = 0; for (const bird of birds) bird.reset(); } };
}
