import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { approach, createReaction, lambert } from './props.js';

/**
 * Miller, a little grey-brown mouse with a green scarf (made up for this story; he is in
 * every scene). `cheer` 0..1 stands him up to look, `run` 0..1 runs; a tap makes him hop and
 * wave, or (while `inWheel`) run for all he is worth. `speed` is how fast he is running now.
 */
export function createMiller(THREE, scene, kit, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, scene, 'Miller', x, 0, z, yaw), body = addGroup(THREE, object, 'Mouse body', 0, .3, 0);
  const fur = lambert(THREE, 0xa98c74), pink = matte(0xeaa098), black = matte(0x2a2024), cream = matte(0xf6e6d0), scarf = matte(0x4f9a6a);
  mesh(round, fur, 0, 0, 0, .25, .25, .36, body); mesh(round, cream, 0, -.07, .09, .19, .19, .27, body);
  const head = addGroup(THREE, body, 'Mouse head', 0, .2, .3);
  mesh(round, fur, 0, .04, 0, .23, .21, .23, head); mesh(new THREE.ConeGeometry(.13, .25, 10).rotateX(Math.PI / 2), fur, 0, -.01, .25, 1, 1, 1, head); mesh(round, pink, 0, -.01, .39, .05, .044, .044, head);
  const ear = new THREE.CylinderGeometry(1, 1, .25, 14).rotateX(Math.PI / 2);
  const feet = [];
  for (const s of [-1, 1]) {
    mesh(ear, fur, s * .2, .26, -.04, .17, .17, .14, head).rotation.y = s * .25; mesh(ear, pink, s * .2, .26, -.012, .11, .11, .14, head).rotation.y = s * .25;
    mesh(round, black, s * .1, .09, .19, .042, .05, .03, head);
    const foot = addGroup(THREE, body, 'Mouse foot', s * .13, -.27, .18); mesh(round, pink, 0, 0, 0, .07, .045, .11, foot); feet.push({ foot, s });
    mesh(round, fur, s * .17, -.2, -.15, .11, .13, .18, body);
  }
  mesh(new THREE.TorusGeometry(.19, .055, 8, 18), scarf, 0, .1, .23, 1, 1, 1, body).rotation.x = .9; mesh(round, scarf, .13, -.02, .37, .06, .11, .035, body);
  const paw = addGroup(THREE, body, 'Mouse paw', .19, .02, .27); mesh(round, pink, .02, .02, .05, .05, .05, .09, paw);
  mesh(round, pink, -.19, -.04, .32, .05, .05, .07, body);
  const tail = addGroup(THREE, body, 'Mouse tail', 0, -.1, -.33);
  const curve = new THREE.CatmullRomCurve3([[0, 0, 0], [.04, -.03, -.24], [.2, 0, -.46], [.42, .1, -.54], [.56, .24, -.48]].map(p => new THREE.Vector3(...p)));
  mesh(new THREE.TubeGeometry(curve, 24, .03, 6), pink, 0, 0, 0, 1, 1, 1, tail); mesh(round, pink, .56, .24, -.48, .03, .03, .03, tail);
  const hit = createHitBox(THREE, object, { y: .45, radius: .7, name: 'Miller hit area' });
  const react = createReaction(() => sound('squeak'));
  let time = 0, beat = 0, cheer = 0, running = 0, stride = 0;
  const miller = {
    id: 'miller', object, hit, cheer: 0, run: 0, inWheel: false, onTap: react.onTap,
    get speed() { return running; },
    update(dt) {
      const step = dt > 0 ? dt : 0, tapped = react.step(step);
      time += step; beat += step * 6;
      cheer = approach(cheer, miller.cheer, 2.4 * step);
      running = approach(running, Math.max(miller.run, miller.inWheel ? tapped : 0), 2 * step); stride += step * (4 + 12 * running);
      const hop = miller.inWheel ? 0 : tapped, up = Math.max(cheer, hop) * (1 - running);
      for (const { foot, s } of feet) { foot.position.z = .18 + .09 * running * Math.sin(stride * s); foot.position.y = -.27 + .07 * running * Math.max(0, Math.cos(stride * s)); }
      body.position.y = .3 + .12 * up + .2 * hop * Math.sin(beat) ** 2 + .05 * running * Math.sin(stride) ** 2;
      body.rotation.x = -.75 * up + .06 * running * Math.sin(stride);
      head.rotation.x = .55 * up + .05 * Math.sin(time * 2); head.rotation.y = .35 * Math.sin(time * .7);
      paw.rotation.x = -.9 * up; paw.rotation.z = .5 * up * Math.sin(beat * 1.2);
      tail.rotation.y = .3 * Math.sin(time * 1.8) + .25 * running * Math.sin(stride * .5); tail.rotation.x = .6 * up + .5 * running;
    },
    reset() { react.reset(); time = beat = cheer = running = stride = 0; miller.cheer = miller.run = 0; miller.update(0); },
  };
  miller.update(0);
  return miller;
}
