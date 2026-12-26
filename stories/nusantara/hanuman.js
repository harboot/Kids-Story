import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { TAU, approach, createReaction } from './props.js';

// Hanuman, the white monkey hero of the Ramayana, as danced in the Kecak: white fur, a red face
// patch, a golden crown, checked cloth and a long curling tail. He stands at the object's origin.
export function createHanuman(THREE, scene, kit, { x, z, yaw = 0, sound = () => {} }) {
  const { mesh, round, box, matte } = kit, drum = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
  const white = matte(0xfaf6ee), soft = matte(0xe4dcd0), red = matte(0xd8402e), gold = matte(0xf2c03a), dark = matte(0x26242c), pink = matte(0xf0a8a0);
  const object = addGroup(THREE, scene, 'Hanuman', x, 0, z, yaw), body = addGroup(THREE, object, 'Hanuman body', 0, .95, 0);
  mesh(round, white, 0, .22, 0, .3, .4, .24, body); mesh(drum(.27, .36, .34, 10), white, 0, -.14, 0, 1, 1, 1, body);
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; mesh(box, i % 2 ? dark : white, Math.sin(a) * .325, i % 2 ? -.11 : -.21, Math.cos(a) * .325, .1, .1, .03, body).rotation.y = a; }
  mesh(drum(.3, .3, .08, 12), gold, 0, .02, 0, 1, 1, 1, body); mesh(box, red, 0, -.22, .34, .2, .42, .03, body); mesh(new THREE.TorusGeometry(.19, .04, 5, 14).rotateX(Math.PI / 2), gold, 0, .5, 0, 1, 1, 1, body);
  const head = addGroup(THREE, body, 'Hanuman head', 0, .82, .02); mesh(round, white, 0, 0, 0, .27, .26, .25, head); mesh(round, pink, 0, -.06, .2, .15, .12, .09, head); mesh(box, red, 0, -.11, .29, .13, .03, .02, head);
  for (const s of [-1, 1]) { mesh(round, dark, s * .09, .04, .235, .035, .042, .022, head); mesh(round, soft, s * .28, 0, 0, .07, .1, .05, head); mesh(round, gold, s * .29, -.1, .02, .035, .06, .035, head); }
  mesh(drum(.2, .25, .12, 12), gold, 0, .22, 0, 1, 1, 1, head); mesh(new THREE.ConeGeometry(.18, .42, 10), gold, 0, .47, 0, 1, 1, 1, head); mesh(round, red, 0, .7, 0, .06, .07, .06, head); for (let i = 0; i < 5; i++) mesh(round, red, Math.sin((i - 2) * .45) * .235, .22, Math.cos((i - 2) * .45) * .235, .035, .035, .02, head);
  const limb = (name, parent, px, py, fat, tip) => { const top = addGroup(THREE, parent, name, px, py, 0); mesh(drum(fat, fat * .8, .46), white, 0, -.21, 0, 1, 1, 1, top); const low = addGroup(THREE, top, `${name} low`, 0, -.42, 0); mesh(drum(fat * .8, fat * .65, .44), white, 0, -.19, 0, 1, 1, 1, low); mesh(drum(fat * .85, fat * .85, .06), gold, 0, -.3, 0, 1, 1, 1, low); mesh(round, soft, 0, -.45, tip, fat, fat * .8, fat * 1.3, low); return { top, low }; };
  const arms = [-1, 1].map(s => ({ s, ...limb(`Hanuman arm ${s}`, body, s * .34, .46, .095, 0) })), legs = [-1, 1].map(s => ({ s, ...limb(`Hanuman leg ${s}`, body, s * .17, -.22, .12, .07) }));
  const tail = []; let parent = addGroup(THREE, body, 'Hanuman tail', 0, -.1, -.24); for (let i = 0; i < 6; i++) { const seg = addGroup(THREE, parent, `Hanuman tail ${i}`, 0, i ? .22 : 0, 0); mesh(drum(.06 - i * .004, .066 - i * .004, .26), i % 2 ? soft : white, 0, .11, 0, 1, 1, 1, seg); tail.push(seg); parent = seg; }
  const react = createReaction(() => sound('hanuman'), { duration: 2.2 }), hit = createHitBox(THREE, object, { y: 1.3, radius: .95, name: 'Hanuman hit area' });
  let time = 0, pose = 0;
  const hero = {
    id: 'hanuman', object, hit, onTap: react.onTap,
    /** `leap` 0..1 tucks him for a jump, `spin` is a somersault angle. */
    leap: 0, spin: 0,
    update(dt) {
      time += dt; const amount = react.step(dt); pose = approach(pose, hero.leap, dt * 3);
      const dance = (1 - pose) * (.6 + .4 * amount);
      body.rotation.x = hero.spin; body.position.y = .95 + .05 * Math.abs(Math.sin(time * 3)) * dance;
      for (const { s, top, low } of arms) { top.rotation.z = s * (1.15 + .25 * Math.sin(time * 2.4 + s) * dance + .9 * amount * (1 - pose)); top.rotation.x = -.9 * pose; low.rotation.z = s * (1.1 + .3 * Math.sin(time * 4.8) * dance) * (1 - pose); }
      for (const { s, top, low } of legs) { top.rotation.x = -(.45 + .25 * amount * Math.max(0, Math.sin(time * 6 + s * 1.6))) * (1 - pose) - 1.3 * pose; top.rotation.z = s * .28 * (1 - pose); low.rotation.x = .75 * (1 - pose) + 1.9 * pose; }
      head.rotation.z = .2 * Math.sin(time * 2.4) * dance; head.rotation.y = .35 * Math.sin(time * 1.3) * dance;
      tail.forEach((seg, i) => { seg.rotation.x = (i ? .34 : -1.25) + .08 * Math.sin(time * 3 - i * .7); });
    },
    reset() { react.reset(); time = pose = 0; hero.leap = hero.spin = 0; object.position.set(x, 0, z); object.visible = true; hero.update(0); },
  };
  hero.update(0);
  return hero;
}
