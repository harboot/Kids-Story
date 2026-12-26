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
  const ball = new THREE.IcosahedronGeometry(1, 2), face = matte(0x5e4640), muzzle = matte(0xc89c80);
  const put = (geometry, material, x, y, z, sx, sy, sz, parent) => mesh(geometry, material, x, y, z, sx, sy, sz, parent);
  /** A shaggy lock of hair hanging from (x, y, z), tipped outward. */
  const lock = (material, x, y, z, length, parent, lean = 0, tip = 0) => { const hair = put(new THREE.ConeGeometry(.055, length, 4).rotateX(Math.PI).translate(0, -length / 2, 0), material, x, y, z, 1, 1, 1, parent); hair.rotation.z = lean; hair.rotation.x = tip; };
  // A pear of a body: broad hips, a big soft belly, a chest and round shoulders.
  put(ball, fur, 0, .36, -.02, .43, .36, .37, body); put(ball, fur, 0, .66, -.03, .39, .42, .32, body); put(ball, fur, 0, .93, -.02, .37, .27, .28, body);
  put(ball, matte(male ? 0x9a5a3a : 0xc07040), 0, .5, .17, .31, .34, .24, body); put(ball, dim, 0, .93, .14, .24, .2, .16, body); put(ball, dark, 0, .38, .405, .022, .03, .012, body);
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; if (Math.cos(a) > .55) continue; lock(i % 2 ? fur : dim, Math.sin(a) * .39, .46 + .06 * (i % 3), Math.cos(a) * .32 - .02, .32 + .05 * (i % 3), body, Math.sin(a) * .35, -Math.cos(a) * .35); }
  for (let i = 0; i < 11; i++) { const a = Math.PI * (.55 + i / 11 * .9); lock(i % 2 ? dim : fur, Math.sin(a) * .34, .92, Math.cos(a) * .27, .34, body, Math.sin(a) * .2, -Math.cos(a) * .2); }
  for (const s of [-1, 1]) {
    const leg = addGroup(THREE, body, `${name} leg`, s * .24, .16, .14);
    put(drum(.15, .11, .5), fur, 0, -.04, .2, 1, 1, 1, leg).rotation.x = 1.25; put(ball, fur, s * .01, -.12, .43, .12, .12, .12, leg);
    put(drum(.11, .075, .46), fur, s * .02, -.33, .45, 1, 1, 1, leg); put(ball, face, s * .03, -.54, .5, .11, .065, .15, leg);
    for (let i = 0; i < 4; i++) put(ball, face, s * .03 + (i - 1.5) * .055, -.565, .65 - Math.abs(i - 1.5) * .015, .027, .027, .055, leg);
  }
  const head = addGroup(THREE, body, `${name} head`, 0, 1.2, .06);
  put(ball, fur, 0, .04, -.03, .33, .35, .3, head); put(ball, fur, 0, .2, 0, .23, .22, .23, head);
  // The bare face: a dark mask, pale rings round close-set eyes under a brow, and a big round muzzle.
  put(ball, face, 0, -.02, .15, .24, .27, .17, head); put(ball, face, 0, .11, .27, .17, .045, .05, head);
  put(ball, muzzle, 0, -.14, .27, .19, .14, .14, head); put(ball, muzzle, 0, -.2, .32, .13, .065, .095, head);
  put(ball, dark, 0, -.17, .412, .105, .011, .012, head); put(ball, face, 0, -.04, .345, .06, .045, .045, head);
  for (const s of [-1, 1]) {
    put(ball, muzzle, s * .082, .035, .29, .07, .072, .042, head); put(ball, dark, s * .078, .04, .325, .039, .046, .022, head); put(ball, cream, s * .065, .057, .346, .014, .015, .008, head);
    put(ball, dark, s * .026, -.05, .388, .013, .012, .009, head); put(ball, dark, s * .1, -.155, .39, .016, .026, .014, head).rotation.z = s * .7;
    put(ball, face, s * .32, .01, -.02, .065, .09, .045, head); put(ball, muzzle, s * .345, .01, 0, .035, .055, .025, head);
    if (male) { put(ball, face, s * .32, -.02, .09, .17, .32, .08, head).rotation.y = s * .35; put(ball, matte(0x6e5450), s * .34, 0, .13, .11, .24, .05, head).rotation.y = s * .35; }
  }
  if (male) put(ball, matte(0x6e5450), 0, -.3, .12, .2, .14, .15, head);
  for (let i = 0; i < 9; i++) { const a = (i - 4) * .2; const tuft = put(new THREE.ConeGeometry(.04, .2, 4), i % 2 ? dim : fur, Math.sin(a) * .2, .39 - Math.abs(i - 4) * .018, .02, 1, 1, 1, head); tuft.rotation.z = -a * 1.2; tuft.rotation.x = -.2; }
  for (let i = 0; i < 7; i++) lock(dim, (i - 3) * .05, -.23, .24 - Math.abs(i - 3) * .02, male ? .24 : .13, head, (i - 3) * .1);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) lock(fur, s * (.26 - i * .03), -.04 - i * .07, .02, .2, head, s * .7);
  const arms = [-1, 1].map(s => {
    const arm = addGroup(THREE, body, `${name} arm`, s * .36, .9, 0);
    put(ball, fur, 0, -.02, 0, .17, .18, .16, arm); put(drum(.14, .1, .62), fur, 0, -.3, 0, 1, 1, 1, arm);
    const fore = addGroup(THREE, arm, `${name} forearm`, 0, -.6, 0);
    put(ball, fur, 0, 0, 0, .11, .11, .11, fore); put(drum(.115, .07, .58), fur, 0, -.27, 0, 1, 1, 1, fore);
    put(ball, face, 0, -.62, .01, .085, .11, .06, fore);
    for (let i = 0; i < 4; i++) put(drum(.022, .018, .13, 6), face, (i - 1.5) * .04, -.73, .025, 1, 1, 1, fore).rotation.x = -.25;
    put(drum(.028, .02, .09, 6), face, -s * .085, -.62, .035, 1, 1, 1, fore).rotation.z = -s * .8;
    for (let i = 0; i < 4; i++) lock(i % 2 ? fur : dim, s * .05, -.08 - i * .11, -.06, .24, arm, s * .2, .5);
    for (let i = 0; i < 4; i++) lock(i % 2 ? dim : fur, s * .03, -.06 - i * .11, -.06, .25 - i * .025, fore, s * .15, .5);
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
