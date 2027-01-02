import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { hold, turnToward } from '../../core/story-timeline.js';

// The night-flower fairy (an original design): a dress of petals, dark hair in two buns under a crown
// of leaves, four see-through wings and a wand with a star. She never touches the ground.
// `state` = { x, y, z, yaw, cast, bow, talk, open, show }: show 0 hides her, 1 is her full size.
const CHANNELS = ['cast', 'bow', 'talk', 'open', 'show'];
export function createFairy(THREE, scene, { id = 'fairy', name = 'Fairy', x = 0, y = 1, z = 0, yaw = 0, size = 1, base = { show: 1 }, sound = () => {} } = {}) {
  const skin = new THREE.MeshLambertMaterial({ vertexColors: true }), glow = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x8a6a20 });
  const gauze = new THREE.MeshLambertMaterial({ color: 0xbfe6ff, emissive: 0x3a6a8c, transparent: true, opacity: .72, side: THREE.DoubleSide, depthWrite: false });
  const ball = new THREE.IcosahedronGeometry(1, 2), big = new THREE.IcosahedronGeometry(1, 3);
  const part = (parent, title, draw, material = skin) => { const paint = createPainter(THREE); draw(paint); const mesh = new THREE.Mesh(paint.geometry(), material); mesh.name = title; parent.add(mesh); return mesh; };
  const tone = 0xd99a6c, hair = 0x3b2350, petal = [0xe58fd0, 0xc77be0, 0xf4b0dc];
  const object = addGroup(THREE, scene, name, x, y, z, yaw), body = addGroup(THREE, object, 'Fairy body');
  part(body, 'Dress', p => {
    p.add(ball, petal[1], { at: [0, .78, 0], scale: [.17, .2, .135] });
    for (const [n, r, high, long, lean, shade] of [[7, .15, .5, .25, .55, 1], [8, .1, .6, .23, .38, 0], [7, .07, .67, .16, .3, 2]])
      for (let i = 0; i < n; i++) { const a = (i + r) / n * Math.PI * 2; p.add(ball, (px, py) => (py < -.55 ? 0xffe0f4 : petal[shade]), { at: [Math.sin(a) * (r + .06), high - .02, Math.cos(a) * (r + .06)], turn: [-lean, a, 0], scale: [.115, long, .035] }); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; p.add(ball, 0x7cc06a, { at: [Math.sin(a) * .1, .95, Math.cos(a) * .085], turn: [1.1, a, 0], scale: [.05, .09, .02] }); }
    p.add(ball, tone, { at: [0, 1.0, 0], scale: [.055, .08, .055] });
  });
  const legs = [-1, 1].map(s => { const leg = addGroup(THREE, body, 'Fairy leg', s * .075, .46, 0); part(leg, 'Fairy shoe', p => { p.add(ball, tone, { at: [0, -.16, 0], scale: [.045, .2, .045] }); p.add(ball, 0x7cc06a, { at: [0, -.36, .03], turn: [.5, 0, 0], scale: [.05, .05, .095] }); }); return leg; });
  const head = addGroup(THREE, body, 'Fairy head', 0, 1.25, .01);
  part(head, 'Fairy face', p => {
    p.add(big, tone, { scale: [.255, .25, .235] });
    p.add(big, hair, { at: [0, .06, -.045], scale: [.275, .25, .245] });
    for (const s of [-1, 1]) { p.add(ball, hair, { at: [s * .13, .155, .145], turn: [0, s * .5, s * .7], scale: [.14, .075, .07] }); p.add(ball, hair, { at: [s * .22, .22, -.06], scale: [.115, .115, .11] }); p.add(ball, tone, { at: [s * .262, -.03, .01], turn: [0, 0, -s * .5], scale: [.06, .05, .03] });
      p.add(ball, 0xffffff, { at: [s * .092, -.01, .205], turn: [0, s * .35, 0], scale: [.052, .066, .028] }); p.add(ball, 0x3e6b46, { at: [s * .09, -.013, .224], scale: [.037, .05, .018] }); p.add(ball, 0x14201a, { at: [s * .09, -.013, .235], scale: [.022, .032, .012] }); p.add(ball, 0xffffff, { at: [s * .09 - .013, .01, .245], scale: [.012, .014, .006] });
      p.add(ball, hair, { at: [s * .095, .083, .218], turn: [0, 0, -s * .15], scale: [.042, .009, .012] }); p.add(ball, 0xf08c84, { at: [s * .145, -.085, .17], scale: [.04, .025, .02] }); }
    p.add(ball, 0xc98659, { at: [0, -.06, .235], scale: [.02, .016, .018] });
    for (let i = 0; i < 7; i++) { const u = i / 3 - 1; p.add(ball, 0xa83f48, { at: [u * .05, -.118 + u * u * .018, .212 - u * u * .008], scale: [.012, .0095, .009] }); }
    for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2.6; p.add(ball, i % 2 ? 0x8fd07a : 0x5fae5c, { at: [Math.sin(a) * .25, .21, Math.cos(a) * .2 - .03], turn: [-.3, a, 0], scale: [.03, .07, .014] }); }
    p.add(ball, 0xffe9a0, { at: [0, .255, .185], scale: [.035, .035, .025] });
  });
  const arms = [-1, 1].map(s => { const shoulder = addGroup(THREE, body, 'Fairy shoulder', s * .15, .9, 0), elbow = addGroup(THREE, shoulder, 'Fairy elbow', 0, -.2, 0); part(shoulder, 'Fairy sleeve', p => { p.add(ball, petal[2], { at: [0, -.02, 0], scale: [.075, .08, .07] }); p.add(ball, tone, { at: [0, -.11, 0], scale: [.04, .125, .04] }); }); part(elbow, 'Fairy hand', p => { p.add(ball, tone, { at: [0, -.09, 0], scale: [.036, .12, .036] }); p.add(ball, tone, { at: [0, -.21, .008], scale: [.042, .05, .034] }); }); return { s, shoulder, elbow }; });
  const wand = addGroup(THREE, arms[0].elbow, 'Wand', 0, -.22, .02);
  part(wand, 'Wand stick', p => p.add(ball, 0xf3e0b0, { at: [0, .0, .19], scale: [.013, .013, .24] }));
  const star = addGroup(THREE, wand, 'Wand star', 0, 0, .47);
  part(star, 'Star light', p => { for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; p.add(ball, 0xffe27a, { at: [Math.sin(a) * .06, Math.cos(a) * .06, 0], turn: [0, 0, -a], scale: [.034, .075, .026] }); } p.add(ball, 0xfff6c8, { scale: [.05, .05, .036] }); }, glow);
  const wings = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([s, up]) => {
    const root = addGroup(THREE, body, 'Fairy wing', s * .05, .84, -.12), shape = new THREE.Shape(), l = up > 0 ? .78 : .52;
    shape.moveTo(0, 0); shape.bezierCurveTo(s * l * .25, up * l * .75, s * l * 1.05, up * l * .95, s * l, up * l * .35); shape.bezierCurveTo(s * l * .95, -up * l * .05, s * l * .3, -up * l * .02, 0, 0);
    const pane = new THREE.Mesh(new THREE.ShapeGeometry(shape, 8), gauze); pane.name = 'Gauze'; root.add(pane);
    return { s, up, root };
  });
  const hit = createHitBox(THREE, object, { y: .85, radius: .85 });
  const home = { x, y, z, yaw, roll: 0, pitch: 0 }, state = { ...home }, now = {};
  for (const key of CHANNELS) state[key] = now[key] = base[key] ?? 0;
  let age = 0, heading = yaw, tapped = 0, wanted = 0, step = 0;
  const tap = createTapReaction({ duration: 2.2, apply(p) { wanted = hold(p * 2.2, [0, 1.4], .5); }, rest() { wanted = 0; } });
  const goal = new THREE.Quaternion(), euler = new THREE.Euler(), last = new THREE.Vector3(1e3, 0, 0);
  const turn = (joint, a = 0, b = 0, c = 0) => { goal.setFromEuler(euler.set(a, b, c)); if (step >= 0) joint.quaternion.rotateTowards(goal, 5 * step); else joint.quaternion.copy(goal); };
  const idle = () => { Object.assign(state, home); for (const key of CHANNELS) state[key] = base[key] ?? 0; };
  function update(dt) {
    age += dt; tap.update(dt);
    const far = Math.hypot(state.x - last.x, state.y - last.y, state.z - last.z) > .6; last.set(state.x, state.y, state.z); step = dt > 0 && !far ? dt : -1;
    const ease = step < 0 ? Infinity : dt * 2.4;
    for (const key of CHANNELS) now[key] += Math.max(-ease, Math.min(ease, state[key] - now[key]));
    tapped += Math.max(-dt * 2.4, Math.min(dt * 2.4, wanted - tapped));
    heading = step < 0 ? state.yaw : turnToward(heading, state.yaw, dt, 2.6);
    const cast = Math.max(now.cast, tapped), k = Math.max(.01, now.show);
    object.visible = now.show > .02; object.scale.setScalar(size * k);
    object.position.set(state.x, state.y + .07 * Math.sin(age * 1.9), state.z); object.rotation.y = heading;
    turn(body, .1 + .3 * now.bow, 0, .04 * Math.sin(age * 1.1));
    turn(head, .12 * now.bow - .1, .12 * Math.sin(age * .8), .06 * Math.sin(age * 1.3) + .05 * now.talk * Math.sin(age * 6));
    turn(arms[0].shoulder, -.45 - 1.25 * cast, 0, -.25 - .15 * cast + .22 * cast * Math.sin(age * 3.2)); turn(arms[0].elbow, -.75 + .45 * cast);
    turn(arms[1].shoulder, -.25 - .5 * now.open, 0, .3 + .75 * now.open + .1 * Math.sin(age * 1.7)); turn(arms[1].elbow, -.5);
    for (const [i, leg] of legs.entries()) turn(leg, .25 + .12 * Math.sin(age * 1.9 + i), 0, 0);
    star.scale.setScalar(1 + .35 * cast + .1 * Math.sin(age * 5)); star.rotation.z = age * .8;
    for (const { s, up, root } of wings) turn(root, 0, s * (.45 + .42 * Math.sin(age * 9 - (up > 0 ? 0 : .8))), 0);
  }
  const fairy = { id, name, object, hit, body, star, state, base, home, size, idle, update, get busy() { return tap.active || tapped > .01; },
    onTap() { tap.trigger(); sound('magic'); },
    reset() { age = 0; tapped = wanted = 0; tap.reset(); idle(); for (const key of CHANNELS) now[key] = state[key]; heading = yaw; last.set(1e3, 0, 0); update(0); } };
  fairy.reset();
  return fairy;
}
