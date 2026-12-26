import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { approach, createReaction } from './props.js';

// A Komodo dragon: a low, heavy lizard on sprawling legs with a long tail and a yellow forked
// tongue that tastes the air. It stands on y 0 facing +z. The young ones are spotted and climb.
export function createKomodo(THREE, scene, kit, { id, name, x, z, yaw = 0, size = 1, young = false, sound = () => {} }) {
  const { mesh, box, round, matte } = kit, drum = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
  const hide = matte(young ? 0x7a8a4a : 0x7c7466), dim = matte(young ? 0x55662e : 0x5e574c), pale = matte(young ? 0xe8d860 : 0xa89c84), dark = matte(0x241c20), tongueSkin = matte(0xf2c030), claw = matte(0xd8cfc0);
  const object = addGroup(THREE, scene, name, x, 0, z, yaw); object.scale.setScalar(size); object.rotation.order = 'YXZ';
  const body = addGroup(THREE, object, `${name} body`, 0, .58, 0);
  mesh(round, hide, 0, 0, 0, .5, .36, .95, body); mesh(round, pale, 0, -.13, .05, .4, .24, .8, body);
  for (let i = 0; i < 22; i++) { const a = i * 2.4, pz = -.75 + i * .07; mesh(round, young && i % 2 ? pale : dim, Math.sin(a) * .34, .2 + .11 * Math.abs(Math.cos(a)), pz, .09, .06, .09, body); }
  const neck = addGroup(THREE, body, `${name} neck`, 0, .06, .82); mesh(drum(.22, .3, .62, 9), hide, 0, .1, .2, 1, 1, 1, neck).rotation.x = 1.2;
  const head = addGroup(THREE, neck, `${name} head`, 0, .22, .5);
  mesh(round, hide, 0, 0, .14, .25, .17, .36, head); mesh(round, dim, 0, .02, .42, .17, .11, .2, head); mesh(round, pale, 0, -.09, .24, .2, .08, .33, head);
  for (const s of [-1, 1]) { mesh(round, pale, s * .2, .07, .2, .07, .07, .07, head); mesh(round, dark, s * .25, .075, .22, .032, .042, .042, head); mesh(round, dim, s * .17, .14, .19, .09, .045, .13, head); mesh(round, dark, s * .07, .04, .6, .025, .02, .02, head); mesh(box, dark, s * .17, -.07, .36, .025, .02, .34, head).rotation.y = -s * .25; }
  const tongue = addGroup(THREE, head, `${name} tongue`, 0, -.07, .55); mesh(box, tongueSkin, 0, 0, .18, .05, .025, .38, tongue); for (const s of [-1, 1]) mesh(box, tongueSkin, s * .045, 0, .45, .032, .02, .22, tongue).rotation.y = s * .38;
  const tail = []; let parent = addGroup(THREE, body, `${name} tail`, 0, -.02, -.82);
  for (let i = 0; i < 6; i++) { const seg = addGroup(THREE, parent, `${name} tail ${i}`, 0, i ? -.055 : 0, i ? -.34 : 0), r = .27 - i * .038; mesh(drum(r, r - .036, .42, 8), i % 2 ? dim : hide, 0, 0, -.18, 1, 1, 1, seg).rotation.x = -Math.PI / 2; tail.push(seg); parent = seg; }
  const legs = [[-1, .55], [1, .55], [-1, -.55], [1, -.55]].map(([s, pz], i) => {
    const hip = addGroup(THREE, body, `${name} leg ${i}`, s * .4, -.06, pz); mesh(drum(.16, .12, .48, 7), hide, s * .19, -.05, 0, 1, 1, 1, hip).rotation.z = s * 1.2;
    mesh(drum(.12, .09, .42, 7), dim, s * .41, -.28, .03, 1, 1, 1, hip); mesh(round, dim, s * .43, -.46, .11, .14, .06, .18, hip); for (let k = -1; k <= 1; k++) mesh(new THREE.ConeGeometry(.028, .14, 4), claw, s * .43 + k * .075, -.49, .3, 1, 1, 1, hip).rotation.x = Math.PI / 2;
    return { hip, s, phase: i === 0 || i === 3 ? 0 : Math.PI };
  });
  const react = createReaction(() => sound('hiss'), { duration: 2.6 }), hit = createHitBox(THREE, object, { y: .7, radius: 1.15, name: `${name} hit area` });
  let time = x + z, stride = 0, walked = 0, lifted = 0;
  const dragon = {
    id, object, hit, size, onTap: react.onTap,
    /** `walk` 0..1 the gait, `look` 0..1 raises the head and tastes the air. */
    walk: 0, look: 0,
    update(dt) {
      time += dt; const amount = react.step(dt); walked = approach(walked, dragon.walk, dt * 2.5); lifted = approach(lifted, Math.max(amount, dragon.look), dt * 1.8); stride += dt * 5.2 * walked;
      for (const { hip, s, phase } of legs) { const swing = Math.sin(stride + phase); hip.rotation.y = -s * .5 * swing * walked; hip.rotation.z = s * .26 * Math.max(0, Math.cos(stride + phase)) * walked; }
      body.rotation.y = .09 * Math.sin(stride) * walked; body.position.y = .58 + .012 * Math.sin(time * 2) + .06 * lifted;
      neck.rotation.x = -.45 * lifted; neck.rotation.y = -.14 * Math.sin(stride) * walked + .25 * Math.sin(time * .7) * (1 - walked); head.rotation.x = .3 * lifted; head.rotation.y = .3 * Math.sin(time * 1.1) * lifted;
      tail.forEach((seg, i) => { seg.rotation.y = (.07 + .12 * walked) * Math.sin(stride - i * .9 + 1) + .05 * Math.sin(time * 1.3 - i * .7) + .16 * amount * Math.sin(time * 4 - i * .8); });
      const flick = Math.max(0, Math.sin(time * (2 + 3 * lifted))), long = flick * flick * (.35 + .65 * Math.max(lifted, walked)); tongue.visible = long > .03; tongue.scale.set(1, 1, Math.max(.03, long));
    },
    reset() { react.reset(); time = x + z; stride = walked = lifted = 0; dragon.walk = dragon.look = 0; object.position.set(x, 0, z); object.rotation.set(0, yaw, 0); dragon.update(0); },
  };
  dragon.update(0);
  return dragon;
}
