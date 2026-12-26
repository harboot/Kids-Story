import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createReaction, lambert } from './props.js';

// Glim, a made-up little firefly who is in every scene: they shine brightest at a new idea.
export function createGlim(THREE, scene, kit, { x, y, z, sound = () => {} }) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, scene, 'Glim', x, y, z), body = addGroup(THREE, object, 'Glim body');
  const shell = matte(0x4a3a5a), dark = matte(0x221a28), white = matte(0xfdfaf2), lamp = new THREE.MeshBasicMaterial({ color: 0xfff27a }),
    halo = new THREE.MeshBasicMaterial({ color: 0xfff6a0, transparent: true, opacity: .22, depthWrite: false }), wing = lambert(THREE, 0xdff2ff, { transparent: true, opacity: .7, depthWrite: false });
  mesh(round, shell, 0, 0, 0, .17, .16, .19, body); mesh(round, shell, 0, .09, .19, .14, .14, .13, body);
  for (const s of [-1, 1]) {
    mesh(round, white, s * .065, .12, .29, .052, .06, .035, body); mesh(round, dark, s * .065, .12, .322, .028, .034, .016, body);
    mesh(new THREE.CylinderGeometry(.008, .008, .17, 5), dark, s * .07, .28, .2, 1, 1, 1, body).rotation.z = -s * .45; mesh(round, lamp, s * .11, .36, .2, .026, .026, .026, body);
  }
  const tail = addGroup(THREE, body, 'Glim light', 0, -.04, -.22); mesh(round, lamp, 0, 0, 0, .15, .14, .16, tail); const shine = mesh(round, halo, 0, 0, 0, .36, .34, .38, tail);
  const wings = [-1, 1].map(s => { const one = addGroup(THREE, body, 'Glim wing', s * .1, .14, -.02); mesh(round, wing, s * .18, .03, -.04, .2, .025, .12, one); return { one, s }; });
  const react = createReaction(() => sound('glow'), { variations: 2 });
  let time = 0, phase = 0;
  const glim = {
    id: 'glim', object, hit: createHitBox(THREE, object, { radius: .55, y: 0, name: 'Glim hit area' }), onTap: react.onTap,
    bright: 0, fly: null,
    update(dt) {
      const amount = react.step(dt); time += dt; phase += dt * 6;
      const [bx, by, bz] = glim.fly ?? [x, y, z], loop = react.variation % 2 ? 1 : -1, glow = Math.max(amount, glim.bright);
      object.position.set(bx + .12 * Math.sin(time * .9) + .5 * amount * Math.sin(phase * .55) * loop, by + .1 * Math.sin(time * 1.7) + .35 * amount, bz + .5 * amount * (1 - Math.cos(phase * .55)) * .5);
      for (const { one, s } of wings) one.rotation.z = s * (.25 + .4 * Math.sin(phase * 3.2));
      shine.scale.set(.36, .34, .38).multiplyScalar(1 + .12 * Math.sin(time * 2.6) + .9 * glow);
    },
    reset() { react.reset(); time = phase = 0; glim.bright = 0; glim.fly = null; glim.update(0); },
  };
  glim.update(0);
  return glim;
}
