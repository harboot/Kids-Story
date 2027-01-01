import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, chance, createInstances, createReaction, lambert } from './props.js';

// The Genie of the Lamp: a friendly giant of violet and golden smoke with a beard of cloud
// and the lid of the lamp for a hat. An original design: not blue, no topknot, no earring.
// He is 2.7 high above his hips and floats on a tail of smoke that comes out of the lamp.
//
// A scene sets, each frame: `grow` (0 in the lamp .. 1 out), `hips` [x, y, z], `yaw`, `size`,
// `spout` [x, y, z] (where the smoke starts), `smoke` (0..1, the tail) and `pose` (0..1 each):
//   wave, bow, laugh, cheer (both arms up), blow (cheeks round, hands at the mouth), offer (both hands in front),
//   talk (the mouth moves), think (a hand at his beard). `look` [x, y] (-1..1) turns his eyes and head.
export const GENIE_POSES = Object.freeze(['wave', 'bow', 'laugh', 'cheer', 'blow', 'offer', 'talk', 'think']);
const RATE = 1.65;

export function createGenie(THREE, scene, kit, { sound = () => {} } = {}) {
  const object = addGroup(THREE, scene, 'Genie'), body = addGroup(THREE, object, 'Genie body'), { matte } = kit, sphere = new THREE.SphereGeometry(1, 16, 11);
  const skin = lambert(THREE, 0xa264e0, { emissive: 0x4a1a90, emissiveIntensity: .55 }), light = lambert(THREE, 0xc490f4, { emissive: 0x5a2aa0, emissiveIntensity: .5 }), gold = lambert(THREE, 0xffc93c, { emissive: 0xa05a00, emissiveIntensity: .45 }), cloud = lambert(THREE, 0xfff4ff, { emissive: 0x9080b0, emissiveIntensity: .45 }), dark = matte(0x3a1a50);
  const ball = (parent, material, x, y, z, a, b = a, c = a) => kit.mesh(sphere, material, x, y, z, a, b, c, parent), ring = (parent, y, r, thick, deep = 1) => kit.mesh(new THREE.TorusGeometry(r, thick, 7, 24).rotateX(Math.PI / 2), gold, 0, y, 0, 1, 1, deep, parent);
  // Belly, chest, a golden sash with a star, and a wide golden collar.
  const torso = new THREE.LatheGeometry([[.3, -.3], [.44, -.1], [.49, .1], [.53, .34], [.56, .5], [.64, .76], [.72, .98], [.7, 1.12], [.56, 1.25], [.33, 1.35], [.24, 1.44], [.23, 1.62], [0, 1.64]].map(([r, y]) => new THREE.Vector2(r, y)), 22);
  kit.mesh(torso, skin, 0, 0, 0, 1, 1, .74, body); ball(body, light, 0, .44, .12, .46, .42, .36); for (const s of [-1, 1]) ball(body, light, s * .27, .96, .26, .3, .2, .25); // belly and chest ring(body, .06, .5, .09, .86); ring(body, 1.3, .42, .07, .9);
  // The ends of the sash hang at his side, with golden tassels.
  for (const [x, lean, long] of [[.34, .22, .5], [.46, .42, .38]]) { const end = addGroup(THREE, body, 'Genie sash', x, .04, .3, .5); end.rotation.z = lean; kit.mesh(kit.box, gold, 0, -long / 2, 0, .15, long, .035, end); ball(end, gold, 0, -long - .05, 0, .06, .09, .05); }
  const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = i % 2 ? .08 : .19; star[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
  kit.mesh(new THREE.ExtrudeGeometry(star, { depth: .05, bevelEnabled: false }), gold, 0, .1, .47, 1, 1, 1, body); for (let i = 0; i < 7; i++) { const a = (i - 3) * .36; ball(body, matte([0xff5a7a, 0x4ad8c0, 0xffe45a][i % 3]), Math.sin(a) * .47, 1.23 - .1 * Math.cos(a), Math.cos(a) * .47, .055, .07, .04); }
  // The head: big kind eyes, a round nose, a wide smile, and cloud all round his chin.
  const head = addGroup(THREE, body, 'Genie head', 0, 1.88, .04); ball(head, skin, 0, 0, 0, .47, .46, .44); for (const s of [-1, 1]) { ball(head, light, s * .47, .02, -.02, .08, .13, .09); ball(head, light, s * .27, -.1, .34, .12, .09, .08); }
  ball(head, light, 0, -.02, .45, .1, .09, .1);
  const eyes = [-1, 1].map(s => { const eye = addGroup(THREE, head, 'Genie eye', s * .165, .12, .385, s * .32), gaze = addGroup(THREE, eye, 'Genie eye'); ball(eye, matte(0xffffff), 0, 0, 0, .1, .115, .045); ball(gaze, matte(0xe08a1c), -s * .008, -.005, .026, .066, .078, .035); ball(gaze, matte(0x20102c), -s * .008, -.005, .045, .038, .05, .026); kit.mesh(sphere, new THREE.MeshBasicMaterial({ color: 0xffffff }), .02, .03, .07, .018, .022, .01, gaze); eye.userData.gaze = gaze; return eye; });
  const brows = [-1, 1].map(s => { const brow = addGroup(THREE, head, 'Genie brow', s * .17, .3, .37, s * .3); for (let i = 0; i < 3; i++) ball(brow, cloud, (i - 1) * .065, .012 * (1 - Math.abs(i - 1)), 0, .05, .036, .035); return brow; });
  const mouth = addGroup(THREE, head, 'Genie mouth', 0, -.17, .415); ball(mouth, dark, 0, 0, 0, .15, .07, .04); ball(mouth, matte(0xffffff), 0, .034, .022, .115, .022, .022); ball(mouth, matte(0xff8aa0), 0, -.032, .022, .07, .024, .02);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) ball(head, cloud, s * (.07 + .085 * i), -.095 + .012 * i * i, .42 - .035 * i, .06 - .012 * i, .045 - .008 * i, .04);
  const beard = addGroup(THREE, head, 'Cloud beard', 0, -.3, .2); [[0, 0, .2, .17], [-.17, .03, .15, .15], [.17, .03, .15, .15], [-.32, .12, .03, .14], [.32, .12, .03, .14], [-.41, .27, -.06, .1], [.41, .27, -.06, .1], [-.1, -.16, .17, .14], [.1, -.16, .17, .14], [0, -.31, .17, .12], [.03, -.44, .2, .075]].forEach(([x, y, z, r]) => ball(beard, cloud, x, y, z, r, r * .92, r * .85));
  const hat = addGroup(THREE, head, 'Lamp lid hat', 0, .37, -.02); hat.rotation.x = -.08; kit.mesh(new THREE.SphereGeometry(.36, 18, 7, 0, TAU, 0, Math.PI / 2), gold, 0, 0, 0, 1, .72, 1, hat); ring(hat, .01, .37, .045); ball(hat, matte(0xe8406a), 0, .1, .34, .06, .07, .035); ball(hat, gold, 0, .3, 0, .075, .09, .075); ball(hat, gold, 0, .41, 0, .04);
  const sleeve = profile => new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 14), upper = sleeve([[.14, -.6], [.16, -.5], [.21, -.34], [.235, -.2], [.24, 0], [.2, .1]]), fore = sleeve([[.1, -.5], [.115, -.42], [.16, -.24], [.175, -.12], [.15, .04]]);
  const arms = [-1, 1].map(s => {
    const shoulder = addGroup(THREE, body, 'Genie shoulder', s * .72, 1.12, 0); ball(shoulder, skin, 0, 0, 0, .25, .25, .25); kit.mesh(upper, skin, 0, 0, 0, 1, 1, 1, shoulder); ring(shoulder, -.2, .215, .035); const elbow = addGroup(THREE, shoulder, 'Genie elbow', 0, -.56, 0); ball(elbow, skin, 0, 0, 0, .15, .15, .15); kit.mesh(fore, skin, 0, 0, 0, 1, 1, 1, elbow); ring(elbow, -.38, .135, .055); ring(elbow, -.29, .15, .03);
    ball(elbow, light, 0, -.55, 0, .14, .15, .09); for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .076, low = .02 * Math.abs(i - 1.5); ball(elbow, light, x, -.7 + low, .01, .045, .08, .046); ball(elbow, light, x * 1.06, -.81 + low, .03, .04, .065, .042); } ball(elbow, light, -s * .14, -.54, .05, .05, .085, .05); ball(elbow, light, -s * .17, -.64, .08, .042, .065, .042); return { shoulder, elbow, s };
  });
  const many = 46, tail = createInstances(THREE, scene, 'Genie smoke', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff, { emissive: 0x5a2aa0, emissiveIntensity: .4 }), many); for (let i = 0; i < many; i++) tail.color(i, i % 5 === 2 ? 0xffd45a : i % 2 ? 0xb47af0 : 0x9a5cdc);

  const hit = createHitBox(THREE, object, { y: 1, radius: 1.25, name: 'Genie hit area' }), reaction = createReaction(v => sound(v ? 'fanfare' : 'hoho'), { duration: 2.6, variations: 2 });
  const zero = () => Object.fromEntries(GENIE_POSES.map(name => [name, 0])), shown = zero(); let time = 0, swing = 0, tapped = 0; const gaze = [0, 0];
  const genie = { id: 'genie', object, hit, grow: 1, hips: [0, 1.75, 0], yaw: 0, size: 1, spout: [0, 0, 0], smoke: 1, pose: zero(), look: [0, 0], onTap: () => reaction.onTap(),
    /** Where his mouth is, for smoke shapes. */
    get mouth() { object.updateWorldMatrix(true, true); return mouth.getWorldPosition(new THREE.Vector3()).toArray(); },
    update(dt) {
      time += dt; swing += dt * 6; tapped = reaction.step(dt); const own = reaction.variation ? 'cheer' : 'laugh';
      for (const name of GENIE_POSES) shown[name] += Math.max(-RATE * dt, Math.min(RATE * dt, Math.max(genie.pose[name], name === own ? tapped : 0) - shown[name]));
      const { wave, bow, laugh, cheer, blow, offer, talk, think } = shown, k = smooth(genie.grow), live = genie.grow > .003, bob = .07 * Math.sin(time * 1.5) * k * genie.size, from = genie.spout, to = genie.hips;
      object.visible = live; object.position.set(from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k + bob, from[2] + (to[2] - from[2]) * k); object.rotation.y = genie.yaw - TAU * (1 - k); object.scale.setScalar(Math.max(.001, k * genie.size));
      body.rotation.set(.42 * bow - .1 * laugh + .05 * laugh * Math.sin(swing * 1.4), 0, .035 * Math.sin(time * .9)); head.rotation.set(.18 * bow - .16 * laugh + .05 * laugh * Math.sin(swing * 1.4) + .03 * Math.sin(time * 1.1), .1 * Math.sin(time * .6), .05 * Math.sin(time * .8) + .1 * wave);
      for (const n of [0, 1]) gaze[n] += (genie.look[n] - gaze[n]) * Math.min(1, dt * 5);
      head.rotation.y += .5 * gaze[0]; head.rotation.x -= .3 * gaze[1]; head.rotation.z += .1 * think; for (const eye of eyes) eye.userData.gaze.position.set(.026 * gaze[0], .03 * gaze[1], 0);
      const blink = time % 4.1 < .2 ? Math.sin(time % 4.1 / .2 * Math.PI) : 0; for (const eye of eyes) eye.scale.y = 1 - .92 * Math.max(blink, .55 * laugh); for (const brow of brows) brow.position.y = .3 + .05 * Math.max(cheer, blow, wave);
      mouth.scale.set(1 - .55 * blow, 1 + .9 * laugh + .5 * cheer + talk * (.1 + 1.1 * Math.abs(Math.sin(time * 7.1) * Math.cos(time * 2.9))) + .15 * Math.sin(time * 1.2) ** 2, 1 + .3 * blow); beard.rotation.set(.05 * Math.sin(time * 1.3) - .08 * laugh, 0, .06 * Math.sin(time * 1.05)); hat.position.y = .37 + .07 * laugh * Math.sin(swing * 1.4) ** 2 + .1 * cheer * Math.sin(swing) ** 2;
      for (const { shoulder, elbow, s } of arms) { // at rest his fists lie on his hips
        const w = s < 0 ? wave : 0, h = s > 0 ? think : 0, rest = Math.max(0, 1 - Math.max(w, h, cheer, blow, offer, laugh, bow));
        shoulder.rotation.set(-.12 * rest - .35 * laugh - 1.05 * blow - 1.0 * offer - .55 * bow - 1.05 * h, 0, s * (.1 * h + .72 * rest + (2.35 + .1 * Math.sin(swing)) * w + (2.55 + .12 * Math.sin(swing + s)) * cheer + .35 * laugh + .12 * blow + .25 * offer + .1 * bow + .03 * Math.sin(time * 1.2)));
        elbow.rotation.set(-.35 * rest - .9 * laugh - 1.6 * blow - .55 * offer - .9 * bow - 1.9 * h, 0, s * (-.5 * h - 1.35 * rest + (.35 * Math.sin(swing) + .2) * w - .5 * laugh - .25 * blow - .75 * bow));
      }
      tail.mesh.visible = live && genie.smoke > .004; if (!tail.mesh.visible) return;
      const end = object.position, full = Math.max(.08, .46 * k * genie.size);
      for (let i = 0; i < many; i++) { const u = (i / many + time * .11) % 1, a = u * 7 - time * 1.4 + i % 2 * Math.PI, wide = .05 + (full - .05) * u ** 1.25, curl = .28 * Math.sin(u * Math.PI) * k, side = Math.sin(u * TAU - time * .9) * curl; tail.put(i, [from[0] + (end.x - from[0]) * smooth(u) + side + Math.sin(a) * wide * .55, from[1] + (end.y - from[1]) * u, from[2] + (end.z - from[2]) * smooth(u) + Math.cos(a) * wide * .55], Math.max(.0001, genie.smoke * wide * (.72 + .3 * chance(i)) * Math.min(1, 14 * u, 14 * (1 - u))), [a, i, 0]); }
    },
    reset() { reaction.reset(); Object.assign(shown, zero()); Object.assign(genie.pose, zero()); genie.look = [0, 0]; gaze.fill(0); time = swing = tapped = 0; } };
  return genie;
}
