import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { TAU, approach, createReaction } from './props.js';

// Hanuman, the white monkey hero of the Ramayana, as danced in the Kecak: white fur, a red face
// patch, a golden crown, checked cloth and a long curling tail. He stands at the object's origin.
export function createHanuman(THREE, scene, kit, { x, z, yaw = 0, sound = () => {} }) {
  const { mesh, round, box, matte } = kit, drum = (a, b, h, n = 18) => new THREE.CylinderGeometry(a, b, h, n, 2);
  const white = matte(0xfaf6ee), soft = matte(0xe4dcd0), red = matte(0xd8402e), gold = matte(0xf2c03a), dark = matte(0x26242c), pink = matte(0xf0a8a0);
  const object = addGroup(THREE, scene, 'Hanuman', x, 0, z, yaw), body = addGroup(THREE, object, 'Hanuman body', 0, .95, 0);
  const ball = new THREE.IcosahedronGeometry(1, 3), bead = new THREE.IcosahedronGeometry(1, 1), tuft = new THREE.ConeGeometry(.5, 1, 5), green = matte(0x2f8a6a), cream = matte(0xfff2dc);
  const put = (geometry, material, x, y, z, sx, sy, sz, parent) => mesh(geometry, material, x, y, z, sx, sy, sz, parent);
  const ring = (radius, thick, material, x, y, z, parent) => put(new THREE.TorusGeometry(radius, thick, 8, 30).rotateX(Math.PI / 2), material, x, y, z, 1, 1, 1, parent);
  // A broad chest on a narrow waist, a jewelled collar and a sash across it.
  put(ball, white, 0, .26, 0, .34, .3, .24, body); put(ball, white, 0, .05, 0, .24, .3, .2, body); put(drum(.24, .31, .3, 12), white, 0, -.14, 0, 1, 1, 1, body);
  for (const s of [-1, 1]) { put(ball, soft, s * .12, .32, .185, .13, .085, .045, body); put(box, red, s * .24, .24, .165, .1, .4, .05, body).rotation.y = s * .6; for (let i = 0; i < 9; i++) put(bead, gold, s * (.2 + .004 * i), .43 - i * .047, .212 - .002 * i, .017, .017, .012, body); }
  for (let row = 0; row < 3; row++) put(ball, soft, 0, .19 - row * .075, .19 - row * .006, .09 - row * .008, .028, .025, body);
  // Strings of beads round the neck, and a tall gilded ornament on his back.
  for (const [r, y, n, size] of [[.235, .45, 30, .018], [.275, .39, 36, .015]]) for (let i = 0; i < n; i++) { const a = i / n * TAU; put(bead, i % 3 ? gold : red, Math.sin(a) * r, y - .05 * Math.max(0, Math.cos(a)), Math.cos(a) * r * .9, size, size, size, body); }
  for (let i = -5; i <= 5; i++) { const a = i * .24, long = .46 - .025 * Math.abs(i); const petal = put(tuft, i % 2 ? red : gold, Math.sin(a) * (.3 + long / 2), .34 + Math.cos(a) * (.3 + long / 2), -.27 - .004 * Math.abs(i), .14, long, .05, body); petal.rotation.z = -a; put(bead, i % 2 ? gold : green, Math.sin(a) * .34, .34 + Math.cos(a) * .34, -.24, .04, .04, .025, body); }
  ring(.2, .045, gold, 0, .48, 0, body); put(ball, red, 0, .36, .25, .075, .085, .035, body); put(ball, gold, 0, .36, .235, .11, .12, .03, body);
  for (let i = -3; i <= 3; i++) put(ball, i % 2 ? red : gold, i * .06, .44 - Math.cos(i * .45) * .05, .22 - i * i * .006, .026, .032, .02, body);
  put(box, green, 0, .18, .235, .07, .5, .02, body).rotation.z = .72;
  // The checked cloth of Bali, a golden belt and a long red flap in front.
  for (let row = 0; row < 5; row++) for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, r = .265 + row * .016; put(box, (i + row) % 2 ? dark : white, Math.sin(a) * r, -.045 - row * .055, Math.cos(a) * r, r * .215, .056, .03, body).rotation.y = a; }
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; put(tuft, i % 2 ? gold : red, Math.sin(a) * .335, -.34, Math.cos(a) * .335, .028, .075, .028, body).rotation.x = Math.PI; }
  ring(.27, .045, gold, 0, .01, 0, body); ring(.325, .022, gold, 0, -.3, 0, body); put(ball, gold, 0, .01, .3, .1, .085, .035, body); put(ball, red, 0, .01, .332, .045, .045, .02, body);
  put(box, red, 0, -.27, .345, .18, .46, .03, body); put(box, gold, 0, -.5, .352, .2, .05, .03, body); for (const s of [-1, 1]) put(box, gold, s * .095, -.27, .352, .025, .46, .025, body);
  // Gilded wings on the shoulders.
  for (const s of [-1, 1]) { put(ball, gold, s * .33, .53, 0, .14, .06, .12, body); put(ball, red, s * .34, .57, 0, .08, .03, .07, body); for (let i = 0; i < 3; i++) put(new THREE.ConeGeometry(.04, .2 - i * .03, 4), gold, s * (.4 + i * .04), .6 + i * .015, -.03 * i, 1, 1, 1, body).rotation.z = -s * (.5 + i * .4); }
  // The sashes hang from the hips and swing.
  const sashes = [-1, 1].map(s => { const sash = addGroup(THREE, body, `Hanuman sash ${s}`, s * .28, -.02, 0); put(box, s > 0 ? green : red, s * .06, -.24, 0, .12, .5, .03, sash).rotation.z = s * .22; put(box, gold, s * .115, -.49, 0, .14, .05, .035, sash).rotation.z = s * .22; return { s, sash }; });
  const head = addGroup(THREE, body, 'Hanuman head', 0, .82, .02);
  put(ball, white, 0, 0, 0, .27, .26, .25, head);
  // The mask: a red face, a round muzzle with small tusks, big eyes under golden brows.
  put(ball, pink, 0, .02, .17, .18, .16, .1, head); put(ball, pink, 0, -.1, .22, .16, .11, .11, head); put(ball, dark, 0, -.055, .325, .045, .028, .02, head);
  put(ball, red, 0, -.125, .31, .1, .032, .02, head);
  for (const s of [-1, 1]) { put(bead, dark, s * .018, -.06, .343, .009, .011, .006, head); put(ball, pink, s * .09, .075, .262, .062, .02, .024, head); for (let i = 0; i < 4; i++) put(bead, cream, s * (.014 + i * .02), -.14, .328 - i * i * .002, .008, .011, .006, head); }
  put(bead, gold, 0, .1, .272, .028, .04, .012, head); put(bead, red, 0, .1, .284, .014, .02, .008, head);
  // A soft ruff of white fur all round the mask.
  for (let i = 0; i < 46; i++) { const a = Math.PI * (.3 + i / 45 * 1.4), r = .235 + .018 * (i % 2); const hair = put(tuft, i % 2 ? soft : white, Math.sin(a) * r, Math.cos(a) * r, .09 + .025 * (i % 3), .045, .12, .035, head); hair.rotation.z = -a; } put(box, dark, 0, -.125, .332, .14, .008, .008, head);
  for (const s of [-1, 1]) {
    put(ball, cream, s * .085, .045, .255, .055, .048, .025, head); put(ball, dark, s * .083, .042, .28, .026, .03, .012, head); put(ball, cream, s * .074, .054, .292, .008, .009, .004, head);
    put(box, gold, s * .09, .115, .262, .11, .028, .025, head).rotation.z = s * .28;
    put(new THREE.ConeGeometry(.018, .06, 5).rotateX(Math.PI), cream, s * .065, -.15, .315, 1, 1, 1, head);
    for (let i = 0; i < 5; i++) put(new THREE.ConeGeometry(.05, .15, 4), soft, s * (.23 - i * .006), .02 - i * .055, .06, 1, 1, 1, head).rotation.z = -s * (1.35 + i * .22);
    // Ears, and the golden wings of the headdress above them.
    put(ball, soft, s * .28, .02, 0, .06, .1, .05, head); put(ball, gold, s * .3, -.11, .02, .035, .065, .035, head);
    for (let i = 0; i < 4; i++) put(new THREE.ConeGeometry(.045, .22 - i * .025, 4), i % 2 ? red : gold, s * (.29 + i * .025), .2 - i * .055, -.05, 1, 1, .5, head).rotation.z = -s * (.55 + i * .42);
  }
  // A tiered crown, the mahkota.
  ring(.235, .04, gold, 0, .18, 0, head); put(drum(.2, .25, .12, 14), gold, 0, .23, 0, 1, 1, 1, head); put(drum(.15, .2, .1, 14), red, 0, .33, 0, 1, 1, 1, head); ring(.16, .022, gold, 0, .38, 0, head);
  put(drum(.1, .15, .11, 12), gold, 0, .43, 0, 1, 1, 1, head); put(new THREE.ConeGeometry(.1, .26, 10), gold, 0, .6, 0, 1, 1, 1, head); put(ball, red, 0, .74, 0, .045, .055, .045, head);
  for (const [r, y, n, h2] of [[.205, .295, 20, .07], [.165, .39, 16, .06], [.125, .48, 12, .055]]) for (let i = 0; i < n; i++) { const a = i / n * TAU; put(tuft, gold, Math.sin(a) * r, y + h2 / 2, Math.cos(a) * r, .045, h2, .02, head).rotation.y = a; put(bead, i % 2 ? green : red, Math.sin(a) * (r + .012), y, Math.cos(a) * (r + .012), .016, .016, .012, head); }
  for (let i = 0; i < 7; i++) { const a = (i - 3) * .36; put(ball, i % 2 ? green : red, Math.sin(a) * .238, .235, Math.cos(a) * .238, .034, .04, .02, head); put(new THREE.ConeGeometry(.035, .13 - Math.abs(i - 3) * .014, 4), gold, Math.sin(a) * .21, .34, Math.cos(a) * .21, 1, 1, .5, head).rotation.y = a; }
  const limb = (name, parent, px, py, fat, tip, hand) => {
    const top = addGroup(THREE, parent, name, px, py, 0);
    put(ball, white, 0, 0, 0, fat * 1.2, fat * 1.2, fat * 1.2, top); put(drum(fat * 1.1, fat * .8, .46), white, 0, -.21, 0, 1, 1, 1, top); ring(fat * 1.02, .022, gold, 0, -.13, 0, top);
    const low = addGroup(THREE, top, `${name} low`, 0, -.42, 0);
    put(ball, white, 0, 0, 0, fat * .82, fat * .82, fat * .82, low); put(drum(fat * .85, fat * .6, .44), white, 0, -.19, 0, 1, 1, 1, low); ring(fat * .7, .028, gold, 0, -.33, 0, low); ring(fat * .76, .016, red, 0, -.28, 0, low);
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; put(bead, gold, Math.sin(a) * fat * .8, -.37, Math.cos(a) * fat * .8, .02, .024, .02, low); put(bead, i % 2 ? red : gold, Math.sin(a) * fat * 1.08, -.13, Math.cos(a) * fat * 1.08, .022, .022, .022, top); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; put(tuft, soft, Math.sin(a) * fat * .7, -.03, Math.cos(a) * fat * .7, .05, .14, .05, low).rotation.x = Math.PI; }
    if (hand) { put(ball, soft, 0, -.43, 0, .085, .08, .05, low); for (let i = 0; i < 4; i++) put(drum(.02, .016, .12, 10), soft, (i - 1.5) * .04, -.52, .01, 1, 1, 1, low).rotation.z = (i - 1.5) * .12; put(drum(.026, .018, .09, 10), soft, px > 0 ? -.085 : .085, -.45, .025, 1, 1, 1, low).rotation.z = px > 0 ? -.8 : .8; }
    else { put(ball, soft, 0, -.45, tip, fat * .95, fat * .6, fat * 1.4, low); for (let i = 0; i < 4; i++) put(ball, soft, (i - 1.5) * .045, -.47, tip + .16, .025, .025, .045, low); }
    return { top, low };
  };
  const arms = [-1, 1].map(s => ({ s, ...limb(`Hanuman arm ${s}`, body, s * .34, .46, .095, 0, true) })), legs = [-1, 1].map(s => ({ s, ...limb(`Hanuman leg ${s}`, body, s * .17, -.22, .12, .07, false) }));
  const tail = []; let parent = addGroup(THREE, body, 'Hanuman tail', 0, -.1, -.24); for (let i = 0; i < 6; i++) { const seg = addGroup(THREE, parent, `Hanuman tail ${i}`, 0, i ? .22 : 0, 0); mesh(drum(.06 - i * .004, .066 - i * .004, .26), i % 2 ? soft : white, 0, .11, 0, 1, 1, 1, seg); tail.push(seg); parent = seg; }
  put(ball, white, 0, .3, 0, .085, .13, .085, parent); ring(.06, .02, gold, 0, .2, 0, parent);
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
      for (const { s, sash } of sashes) sash.rotation.z = s * (.08 + .2 * pose) + .12 * Math.sin(time * 3 + s) * dance;
      tail.forEach((seg, i) => { seg.rotation.x = (i ? .34 : -1.25) + .08 * Math.sin(time * 3 - i * .7); });
    },
    reset() { react.reset(); time = pose = 0; hero.leap = hero.spin = 0; object.position.set(x, 0, z); object.visible = true; hero.update(0); },
  };
  hero.update(0);
  return hero;
}
