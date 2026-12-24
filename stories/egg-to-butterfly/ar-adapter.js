// "From Egg to Butterfly" in AR, opened from the last scene (The Complete Story): the big
// stripy caterpillar of scene 4 on a bamboo cane bent into an arch that stands on the real
// floor (user, 2026-12-24). Her bands turn all the colours of the rainbow, a blossom falls on
// her head as a hat, she creeps to and fro and rolls along the cane as a wheel. Silent, no taps.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { createCaterpillar } from './caterpillar.js';

export const AR_CANE_HEIGHT = .27; // metres, from the floor to the top of the arch
export const AR_MILA_CYCLE = 28; // seconds until the program starts again
/** From-to in seconds. */
export const AR_MILA_STEPS = Object.freeze({ look: [1, 3], colours: [3.5, 10], creep: [10, 13], hat: [13.2, 19], back: [19, 21.6], wheel: [21.8, 26.4] });
const S = AR_MILA_STEPS, HALF = 4, TOP = 2.6, FOOT = .16, CANE_R = .16, RIDE = .46, SIZE = 1.22, LONG = 3.3, FAT = 1.42;
const HOME = 1, FAR = 2.3, WHEEL = .62, WHEEL_X = -.2;
const caneAt = x => FOOT + TOP * (1 - (x / HALF) ** 2);
const part = (t, [a, b]) => Math.max(0, Math.min(1, span(t, [a, b])));
const curveOf = (THREE, points) => new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), false, 'centripetal');

export function createMilaAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(); object.name = 'AR Mila';
  const kit = createSceneKit(THREE, object, { flatShading: true }), { mesh, round, matte } = kit;

  // The bamboo arch: two feet on the floor, knots along it and a few leaves.
  const cane = addGroup(THREE, object, 'AR cane'), arch = curveOf(THREE, Array.from({ length: 13 }, (_, i) => { const x = -HALF + i * HALF / 6; return [x, caneAt(x), 0]; }));
  mesh(new THREE.TubeGeometry(arch, 48, CANE_R, 9), matte(0xd8b45a), 0, 0, 0, 1, 1, 1, cane).name = 'AR bamboo';
  for (let i = 1; i < 10; i++) { const x = -HALF + i * HALF / 5, knot = mesh(new THREE.TorusGeometry(CANE_R, .045, 5, 14).rotateY(Math.PI / 2), matte(0xa8823a), x, caneAt(x), 0, 1, 1, 1, cane); knot.rotation.z = Math.atan(-2 * TOP * x / HALF ** 2); }
  for (const side of [-1, 1]) {
    const x = side * HALF;
    mesh(round, matte(0x8a5c3c), x, .15, 0, .62, .15, .55, cane);
    for (let i = 0; i < 4; i++) mesh(round, matte(i % 2 ? 0x4f9a3c : 0x6cb84c), x + .4 * Math.cos(i * 1.8), .34, .4 * Math.sin(i * 1.8), .34, .06, .16, cane).rotation.set(0, -i * 1.8, .45);
    const flower = addGroup(THREE, cane, 'AR flower', x - side * .2, .42, .52);
    for (let n = 0; n < 6; n++) { const a = n / 6 * Math.PI * 2; mesh(round, matte(side < 0 ? 0xff8abc : 0xffffff), Math.cos(a) * .2, Math.sin(a) * .2, 0, .14, .14, .05, flower); }
    mesh(round, matte(0xffc83c), 0, 0, .05, .13, .13, .08, flower);
    for (const [px, lift] of [[side * 3.1, .5], [side * 2.45, -.5]]) mesh(round, matte(0x6cb84c), px, caneAt(px) + lift * .4, -.3, .42, .05, .18, cane).rotation.set(.5, side * .6, side * lift);
  }

  // She walks on top of the cane: her track is the arch, a little higher.
  const track = curveOf(THREE, Array.from({ length: 17 }, (_, i) => { const x = -3.4 + i * 6.8 / 16; return [x, caneAt(x) + RIDE, 0]; }));
  const full = track.getLength(), samples = Array.from({ length: 201 }, (_, i) => track.getPointAt(i / 200).x);
  const lengthAt = x => { const i = samples.findIndex(sample => sample >= x); return i <= 0 ? (i ? full : 0) : (i - 1 + (x - samples[i - 1]) / (samples[i] - samples[i - 1])) / 200 * full; };
  const mila = createCaterpillar(THREE, object, kit, track, { name: 'AR caterpillar', onTop: true, grown: true, size: SIZE, lift: [-.35, .8, .4] });
  mila.hit.removeFromParent();
  let wheelX = WHEEL_X;
  mila.curl.at = (u, target) => { const a = (1 - u) * 5.5 + .6 - (wheelX - WHEEL_X) / (WHEEL + .33); target.set(wheelX + Math.cos(a) * WHEEL, caneAt(wheelX) + CANE_R + .36 + WHEEL + Math.sin(a) * WHEEL, 0); };

  // The squash blossom that becomes her hat.
  const hat = addGroup(THREE, object, 'AR blossom hat', 0, caneAt(0) + 1, 0);
  mesh(new THREE.ConeGeometry(.3, .5, 10, 1, true).translate(0, .3, 0), new THREE.MeshLambertMaterial({ color: 0xffa01e, flatShading: true, side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, hat);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; mesh(round, matte(0xffb02e), Math.sin(a) * .42, .04, Math.cos(a) * .42, .2, .045, .28, hat).rotation.set(.35, a, 0, 'YXZ'); }
  mesh(round, matte(0x6aa84a), 0, .58, 0, .12, .12, .12, hat);
  mergeRigidParts(THREE, object);

  const scale = AR_CANE_HEIGHT / (caneAt(0) + CANE_R); object.scale.setScalar(scale);
  createSoftShadow(THREE, object, { radius: [4.9, 1.5], opacity: .45, y: .004 / scale });
  const shade = createSoftShadow(THREE, object, { radius: [2.3, 1], opacity: .4, y: .006 / scale, name: 'AR floor shadow of Mila' });

  let clock = 0;
  const tint = new THREE.Color();
  function update(dt) {
    clock = (clock + dt) % AR_MILA_CYCLE; const t = reducedMotion() ? 0 : clock;
    const go = smooth(part(t, S.creep)) - smooth(part(t, S.back)), round_ = hold(t, S.wheel, 1.4), rolling = part(t, [S.wheel[0] + 1.2, S.wheel[1] - 1.2]);
    wheelX = WHEEL_X + .9 * Math.sin(smooth(rolling) * Math.PI * 2);
    mila.head = lengthAt(HOME + (FAR - HOME) * go); mila.long = LONG; mila.fat = FAT;
    mila.rear = (.35 + .45 * hold(t, S.look, .8)) * (1 - smooth(round_));
    mila.look = .4 * hold(t, S.look, .6) * Math.sin((t - S.look[0]) * 2.6) + .35 * hold(t, S.colours, .8) * Math.sin((t - S.colours[0]) * 1.7);
    mila.curl.weight = round_; mila.curl.turn = -(wheelX - WHEEL_X) / (WHEEL + .33) * smooth(round_);
    const on = part(t, [S.colours[0], S.colours[0] + 2]) * 1.4, off = part(t, [S.colours[1] - 1.8, S.colours[1]]) * 1.4;
    mila.paint = (u, color) => { const back = 1 - u, k = smooth((on - back) / .4) * (1 - smooth((off - back) / .4)); if (k > 0) color.lerp(tint.setHSL(((back * .8 - clock * .16) % 1 + 1) % 1, .92, .6), k); };
    const dance = hold(t, [S.hat[0] + 1.4, S.hat[1] - 1], .6);
    mila.bounce = dance > 0 ? back => .2 * dance * Math.sin(t * 5 - back * 3) : null;
    mila.update(dt);
    const fall = part(t, [S.hat[0], S.hat[0] + 1.4]), fly = part(t, [S.hat[1] - 1.4, S.hat[1]]);
    hat.visible = t > S.hat[0] && fly < 1;
    if (hat.visible) {
      const { x, y, z } = mila.headGroup.position, side = .5 * Math.sin(fall * 7) * (1 - fall) + 1.8 * fly * Math.sin(fly * 3);
      hat.position.set(x + side, y + .4 * SIZE + 4.2 * (1 - smooth(fall)) + 3.4 * fly * fly, z - .02); hat.rotation.z = mila.headGroup.rotation.z + side * .5; hat.scale.setScalar(Math.max(.01, Math.min(1, fall * 5) * (1 - smooth((fly - .6) / .4))));
    }
    const middle = mila.headGroup.position.x - LONG / 2;
    shade.mesh.position.x = (middle * (1 - round_) + wheelX * round_); shade.setHeight(.25);
  }
  update(0);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update };
}
