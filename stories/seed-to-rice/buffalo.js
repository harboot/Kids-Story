import { addGroup } from '../../core/geometry.js';
import { createPathMover } from '../../core/path-mover.js';
import { createHitBox } from '../../core/story-scene.js';
import { createReaction } from './props.js';

// The friendly young water buffalo and its wooden leveller. It waits beside the field and,
// when Pak Tani asks, pulls the leveller once round him and comes back to its place.
export const TRACK = Object.freeze([[3.9, 0, -1.6], [2, 0, -1.75], [.5, 0, -1.85], [-.75, 0, -1.3], [-1.2, 0, -.1], [-.95, 0, 1.2], [0, 0, 2], [1.2, 0, 1.9], [2, 0, 1.1], [2.35, 0, .1], [3.1, 0, -.5], [4.5, 0, -.5], [5.4, 0, -.95], [5.4, 0, -1.55], [4.8, 0, -1.75]]);
const TRAIL = 1.75; // the leveller follows this far behind

/** With `at` [x, z, yaw] it stands there without the leveller, chewing. */
export function createBuffalo(THREE, scene, kit, { sound = () => {}, ripples = null, at = null }) {
  const { mesh, box, round, matte } = kit, track = createPathMover(TRACK, { closed: true, smoothing: .75 });
  const object = addGroup(THREE, scene, 'Buffalo'), body = addGroup(THREE, object, 'Buffalo body', 0, .92, 0), harrow = addGroup(THREE, scene, 'Leveller'), hide = 0x6c6470, light = 0x8c828c, horn = matte(0xd8ccb8), dark = matte(0x3a343e);
  const ball = (parent, tint, x, y, z, a, b = a, c = a) => mesh(round, typeof tint === 'number' ? matte(tint) : tint, x, y, z, a, b, c, parent);
  ball(body, hide, 0, 0, 0, .4, .42, .72); ball(body, hide, 0, .12, .42, .33, .34, .34); ball(body, hide, 0, .06, -.44, .35, .37, .32); ball(body, light, 0, -.14, .05, .34, .3, .6);
  mesh(box, matte(0xb8783c), 0, .42, .5, .84, .09, .11, body); for (const s of [-1, 1]) mesh(box, matte(0xb8783c), s * .4, .2, .5, .07, .5, .08, body); // yoke
  mesh(box, matte(0xd8553c), 0, .4, -.05, .56, .06, .5, body); mesh(box, matte(0xffd24a), 0, .425, -.05, .58, .03, .12, body); // a cloth on its back
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([s, f]) => { const leg = addGroup(THREE, object, 'Buffalo leg', s * .23, .72, f * .44); mesh(new THREE.CylinderGeometry(.13, .1, .68, 8), matte(hide), 0, -.32, 0, 1, 1, 1, leg); mesh(new THREE.CylinderGeometry(.11, .12, .1, 8), dark, 0, -.67, 0, 1, 1, 1, leg); return { leg, swing: s * f }; });
  const neck = addGroup(THREE, body, 'Buffalo neck', 0, .14, .66); ball(neck, hide, 0, .02, .1, .22, .24, .26); ball(neck, hide, 0, .08, .32, .2, .2, .24); ball(neck, light, 0, 0, .5, .15, .13, .13);
  for (const s of [-1, 1]) {
    ball(neck, dark, s * .06, .03, .62, .022, .028, .02); ball(neck, 0xffffff, s * .15, .15, .42, .05, .055, .05); ball(neck, dark, s * .165, .152, .455, .032, .038, .03); ball(neck, 0xffffff, s * .165, .168, .482, .011);
    const curve = new THREE.CatmullRomCurve3([[.1, .22, .26], [.3, .27, .18], [.46, .36, .06], [.47, .52, -.04]].map(([x, y, z]) => new THREE.Vector3(s * x, y, z))); mesh(new THREE.TubeGeometry(curve, 10, .045, 7), horn, 0, 0, 0, 1, 1, 1, neck); mesh(new THREE.ConeGeometry(.045, .16, 7), horn, s * .45, .59, -.075, 1, 1, 1, neck).rotation.set(-.35, 0, s * .15);
  }
  const ears = [-1, 1].map(s => { const ear = addGroup(THREE, neck, 'Buffalo ear', s * .18, .12, .22); ball(ear, hide, s * .13, -.02, 0, .15, .065, .05); ball(ear, 0xd8a0a0, s * .14, -.02, .03, .1, .04, .03); return { ear, s }; });
  const tail = addGroup(THREE, body, 'Buffalo tail', 0, .16, -.72); mesh(new THREE.CylinderGeometry(.025, .02, .55, 6), matte(hide), 0, -.27, -.03, 1, 1, 1, tail); ball(tail, dark, 0, -.58, -.03, .06, .1, .06);
  // The leveller: a beam with teeth, a handle and two ropes to the yoke.
  mesh(box, matte(0xa8703c), 0, .32, 0, 1.15, .12, .14, harrow); for (let i = 0; i < 7; i++) mesh(box, matte(0x7a4c2a), -.48 + i * .16, .2, 0, .05, .3, .05, harrow); mesh(box, matte(0xa8703c), 0, .65, -.12, .07, .7, .07, harrow).rotation.x = -.3; mesh(box, matte(0xd8a864), 0, .98, -.22, .6, .07, .07, harrow);
  for (const s of [-1, 1]) mesh(box, matte(0xe8d8a8), s * .4, .56, .92, .03, .03, 1.8, harrow).rotation.x = -.24;
  object.scale.setScalar(.92); // Pak Tani stays the largest figure
  const hit = createHitBox(THREE, object, { radius: 1.05, y: .95, name: 'Buffalo hit area' }), tap = createReaction(() => { sound('moo'); });
  let time = 0, phase = 0, stride = 0, last = 0, wake = 0, moved = 0;
  if (at) { harrow.visible = false; object.position.set(at[0], 0, at[1]); object.rotation.y = at[2]; }
  const place = () => { if (at) return; const s = buffalo.lap * track.length, front = track.at(s), behind = track.at(s - TRAIL); object.position.set(front.position[0], 0, front.position[2]); object.rotation.y = front.yaw; harrow.position.set(behind.position[0], 0, behind.position[2]); harrow.rotation.y = Math.atan2(front.position[0] - behind.position[0], front.position[2] - behind.position[2]); };
  const buffalo = {
    id: 'buffalo', object, harrow, hit, onTap: tap.onTap, lap: 0,
    update(dt) {
      const k = tap.step(dt); time += dt; phase += dt * 6;
      const going = dt > 0 ? Math.abs(buffalo.lap - last) * track.length / dt : 0; last = buffalo.lap; moved += Math.max(-3 * dt, Math.min(3 * dt, Math.min(1, going) - moved)); stride += dt * 6.5 * moved; place();
      body.position.y = .92 + .03 * moved * Math.sin(stride * 2) + .012 * Math.sin(time * 1.8); body.rotation.z = .035 * moved * Math.sin(stride);
      for (const { leg, swing } of legs) leg.rotation.x = .42 * moved * swing * Math.sin(stride);
      neck.rotation.set(.1 + .06 * Math.sin(time * .8) - .42 * k + .06 * moved * Math.sin(stride * 2), .16 * Math.sin(time * .5) * (1 - moved), .12 * k * Math.sin(phase * .8));
      for (const { ear, s } of ears) ear.rotation.z = s * (-.15 + .16 * Math.sin(time * 2.1 + s) + .3 * k * Math.sin(phase)); tail.rotation.set(.25 + .1 * Math.sin(time), 0, .4 * Math.sin(time * 1.7) + .3 * k * Math.sin(phase));
      wake += dt * moved; if (ripples && wake > .16) { wake = 0; ripples.emit(harrow.position.x + .35 * Math.sin(time * 7), harrow.position.z, .7); }
    },
    reset() { tap.reset(); time = phase = stride = wake = moved = last = buffalo.lap = 0; buffalo.update(0); },
  };
  buffalo.reset();
  return buffalo;
}
