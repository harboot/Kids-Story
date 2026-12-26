import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { TAU, approach, createReaction } from './props.js';

// Bornean orangutans: long rusty arms, short legs, a dark face; the old male has wide cheek
// pads. They sit facing +z with the seat at the object's origin. `ape.lift` 0..1 holds a big
// leaf over the head (they shelter from rain under leaves), `ape.reach` 0..1 hangs from above.
export function createOrangutan(THREE, scene, kit, { id, name, x, y, z, yaw = 0, size = 1, male = false, leaf = false, sound = () => {} }) {
  const { mesh, round, matte } = kit, drum = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
  const fur = matte(male ? 0xa84a22 : 0xd06a2a), dim = matte(male ? 0x8a3a1a : 0xb05420), skin = matte(0x7a5a4e), pale = matte(0xc8a088), dark = matte(0x241c20), cream = matte(0xfff2dc), green = matte(0x4aa84a), vein = matte(0x2f7a38);
  const object = addGroup(THREE, scene, name, x, y, z, yaw), body = addGroup(THREE, object, `${name} body`); object.scale.setScalar(size);
  mesh(round, fur, 0, .55, 0, .44, .56, .36, body); mesh(round, dim, 0, .4, .2, .3, .34, .2, body);
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; mesh(new THREE.ConeGeometry(.09, .34, 4).rotateX(Math.PI), i % 2 ? fur : dim, Math.sin(a) * .38, .34, Math.cos(a) * .3, 1, 1, 1, body); }
  for (const s of [-1, 1]) { const leg = addGroup(THREE, body, `${name} leg`, s * .24, .16, .14); mesh(drum(.14, .11, .5), fur, 0, -.04, .2, 1, 1, 1, leg).rotation.x = 1.25; mesh(drum(.1, .08, .46), fur, s * .02, -.3, .42, 1, 1, 1, leg); mesh(round, skin, s * .03, -.55, .48, .12, .07, .16, leg); }
  const head = addGroup(THREE, body, `${name} head`, 0, 1.2, .06);
  mesh(round, fur, 0, .02, 0, .33, .34, .3, head); mesh(round, pale, 0, -.04, .2, .22, .24, .14, head); mesh(round, skin, 0, -.14, .3, .15, .11, .11, head); mesh(round, dark, 0, -.17, .405, .085, .018, .02, head);
  for (const s of [-1, 1]) { mesh(round, dark, s * .085, .04, .32, .038, .048, .025, head); mesh(round, cream, s * .075, .06, .343, .013, .015, .01, head); mesh(round, dark, s * .03, -.08, .405, .014, .014, .012, head); mesh(round, skin, s * .33, .02, -.02, .07, .09, .05, head); if (male) mesh(round, matte(0x5a4048), s * .34, -.04, .12, .15, .3, .09, head); }
  for (let i = 0; i < 5; i++) mesh(new THREE.ConeGeometry(.05, .2, 4), dim, (i - 2) * .08, .34, -.02, 1, 1, 1, head).rotation.z = (2 - i) * .2;
  const arms = [-1, 1].map(s => {
    const arm = addGroup(THREE, body, `${name} arm`, s * .36, .9, 0); mesh(drum(.13, .1, .62), fur, 0, -.3, 0, 1, 1, 1, arm);
    const fore = addGroup(THREE, arm, `${name} forearm`, 0, -.6, 0); mesh(drum(.1, .075, .6), fur, 0, -.28, 0, 1, 1, 1, fore); mesh(round, skin, 0, -.62, .01, .09, .12, .08, fore); for (let i = 0; i < 3; i++) mesh(new THREE.ConeGeometry(.08, .3, 4).rotateX(Math.PI), dim, 0, -.16 - i * .12, -.07, 1, 1, .6, fore);
    return { arm, fore, s };
  });
  let shade = null;
  if (leaf) { shade = addGroup(THREE, body, `${name} leaf`, .1, 1.9, .2); mesh(round, green, 0, 0, 0, .9, .09, .72, shade); mesh(round, green, .55, -.07, 0, .45, .07, .4, shade); mesh(kit.box, vein, 0, .08, 0, 1.7, .03, .05, shade); for (let i = -2; i <= 2; i++) for (const s of [-1, 1]) mesh(kit.box, vein, i * .3, .07, s * .22, .035, .025, .5, shade).rotation.y = -s * .5; mesh(drum(.03, .04, .6, 5), vein, -.72, -.22, 0, 1, 1, 1, shade).rotation.z = -.9; }
  const react = createReaction(() => sound('orangutan'), { duration: 2.4 }), hit = createHitBox(THREE, object, { y: .85, radius: .9, name: `${name} hit area` });
  let time = x + z, lift = 0, reach = 0;
  const ape = {
    id, object, hit, lift: 0, reach: 0, wave: 0, peek: 1, onTap: react.onTap,
    update(dt) {
      time += dt; const amount = react.step(dt); lift = approach(lift, ape.lift, dt * 1.6); reach = approach(reach, ape.reach, dt * 1.6);
      const wave = Math.max(amount, ape.wave);
      for (const { arm, fore, s } of arms) {
        const rest = (1 - reach) * (1 - (s > 0 ? lift : 0)) * (1 - (s < 0 ? wave : 0)), up = s > 0 ? lift : wave * (1 - reach);
        arm.rotation.z = s * (.22 * rest + 2.75 * reach + (s > 0 ? 2.55 * up : (2.2 + .35 * Math.sin(time * 7)) * up)); arm.rotation.x = -.35 * rest + .1 * Math.sin(time + s) * rest;
        fore.rotation.z = s * .35 * up * (1 - reach); fore.rotation.x = -.45 * rest;
      }
      head.rotation.y = .3 * Math.sin(time * .6); head.rotation.z = .14 * Math.sin(time * .9) * (1 + amount); head.rotation.x = -.15 * lift;
      body.position.y = .02 * Math.sin(time * 1.8);
      if (shade) { const k = Math.max(.001, lift); shade.scale.setScalar(k); shade.visible = lift > .02; shade.rotation.z = .06 * Math.sin(time * 2); }
      object.scale.setScalar(Math.max(.001, size * ape.peek)); object.visible = ape.peek > .02;
    },
    reset() { react.reset(); time = x + z; lift = reach = 0; Object.assign(ape, { lift: 0, reach: 0, wave: 0, peek: 1 }); object.position.set(x, y, z); ape.update(0); },
  };
  ape.update(0);
  return ape;
}
