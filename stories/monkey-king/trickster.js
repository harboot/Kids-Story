import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { villager } from './village-people.js';

// The White Bone Trickster (scene 9): a mischievous little spirit, never frightening: a
// pale, floating figure with a trailing robe, big violet eyes, a grin, two dark buns and
// a bone-shaped hairpin. An original design. She has three looks, shown one at a time:
//   'granny'   the disguise: a kind old fruit seller (Universal Humanoid)
//   'spirit'   her true self
//   'pumpkin'  a silly disguise for a tap
const TAU = Math.PI * 2;
export const LOOKS = Object.freeze(['spirit', 'granny', 'pumpkin']);
const DISGUISES = ['pumpkin', 'granny'];

function buildSpirit(THREE, kit, parent) {
  const { mesh, matte, round, box } = kit;
  const spirit = addGroup(THREE, parent, 'Spirit look');
  const body = addGroup(THREE, spirit, 'Spirit body', 0, .35, 0);
  const robe = matte(0xf4f0fa), shade = matte(0xd9cfea), skin = matte(0xfbf4f2), hair = matte(0x4a3a62), violet = matte(0x8a5ac0), dark = matte(0x2a1c3a), white = matte(0xffffff), blush = matte(0xf2b4c8), bone = matte(0xfff6dc);
  // A bell-shaped robe with a violet sash; it ends in wisps, not feet.
  mesh(new THREE.CylinderGeometry(.15, .4, .8, 10), robe, 0, .3, 0, 1, 1, .85, body);
  mesh(new THREE.CylinderGeometry(.205, .215, .08, 10), violet, 0, .52, 0, 1, 1, .85, body);
  const wisps = Array.from({ length: 6 }, (_, i) => {
    const a = i / 6 * TAU, wisp = addGroup(THREE, body, 'Spirit wisp', Math.sin(a) * .26, -.06, Math.cos(a) * .22);
    mesh(new THREE.ConeGeometry(.15, .42, 5), i % 2 ? robe : shade, 0, -.16, 0, 1, 1, 1, wisp).rotation.x = Math.PI;
    return { wisp, a };
  });
  // Long sleeves that hide her hands.
  const arms = [-1, 1].map(s => {
    const arm = addGroup(THREE, body, 'Spirit arm', s * .17, .62, 0);
    mesh(new THREE.CylinderGeometry(.06, .15, .46, 8), robe, 0, -.22, 0, 1, 1, 1, arm);
    mesh(new THREE.CylinderGeometry(.152, .154, .04, 8), violet, 0, -.44, 0, 1, 1, 1, arm);
    mesh(round, skin, 0, -.48, 0, .06, .07, .06, arm);
    return { arm, s };
  });
  const head = addGroup(THREE, body, 'Spirit head', 0, .98, 0);
  mesh(round, skin, 0, 0, 0, .29, .28, .27, head);
  mesh(round, hair, 0, .08, -.06, .31, .27, .27, head);
  for (const s of [-1, 1]) {
    mesh(round, hair, s * .2, .3, -.04, .13, .13, .13, head);
    mesh(round, hair, s * .24, -.16, -.02, .06, .24, .07, head);
    mesh(round, blush, s * .17, -.08, .22, .05, .03, .02, head);
  }
  const eyes = [-1, 1].map(s => {
    const eye = addGroup(THREE, head, 'Spirit eye', s * .11, 0, .245);
    mesh(round, white, 0, 0, 0, .065, .075, .03, eye);
    mesh(round, violet, 0, -.005, .02, .042, .052, .02, eye);
    mesh(round, dark, 0, -.005, .034, .02, .028, .01, eye);
    mesh(round, white, .014, .022, .042, .01, .01, .005, eye);
    return eye;
  });
  const grin = new THREE.Mesh(new THREE.TorusGeometry(.07, .012, 4, 10, Math.PI), dark);
  grin.name = 'Spirit grin';
  grin.position.set(0, -.1, .258);
  grin.rotation.set(-.2, 0, Math.PI + .12);
  head.add(grin);
  const gasp = mesh(round, dark, 0, -.13, .25, .04, .05, .02, head);
  gasp.name = 'Spirit gasp';
  gasp.visible = false;
  // The hairpin shaped like a little bone.
  const pin = addGroup(THREE, head, 'Bone hairpin', 0, .33, .1);
  pin.rotation.z = .25;
  mesh(box, bone, 0, 0, 0, .3, .045, .045, pin);
  for (const s of [-1, 1]) for (const v of [-1, 1]) mesh(round, bone, s * .16, v * .035, 0, .045, .045, .04, pin);
  return { object: spirit, body, wisps, arms, head, eyes, grin, gasp };
}

function buildGranny(THREE, kit, parent) {
  const { mesh, matte, round, box } = kit;
  const v = villager(THREE, parent, { id: 'fruit-granny', x: 0, z: 0, yaw: 0, height: 1.52, preset: 'normal', skin: '#efc9a8', hair: { style: 'bun', color: '#d8d4dc' }, top: '#8a6aa8', bottom: '#6a5a4a', name: 'Granny look' });
  const skirt = matte(0x7a5a98), shawl = matte(0xe6d6b0), trim = matte(0xd89a4a);
  mesh(new THREE.CylinderGeometry(.17, .32, .66, 10), skirt, 0, -.28, 0, 1, 1, .85, v.joint('hips'));
  mesh(new THREE.CylinderGeometry(.325, .33, .05, 10), trim, 0, -.6, 0, 1, 1, .85, v.joint('hips'));
  mesh(box, shawl, 0, .04, 0, .42, .2, .27, v.joint('chest'));
  for (const s of [-1, 1]) mesh(box, shawl, s * .05, -.1, .14, .06, .24, .03, v.joint('chest')).rotation.z = s * .3;
  const hand = addGroup(THREE, v.joint('rightWrist'), 'Granny peach', 0, -.1, .05);
  mesh(round, matte(0xf6a46a), 0, 0, 0, .12, .12, .12, hand);
  mesh(round, matte(0x6fa84c), .04, .12, 0, .06, .02, .035, hand);
  return { ...v, hand };
}

function buildPumpkin(THREE, kit, parent) {
  const { mesh, matte, round } = kit;
  const object = addGroup(THREE, parent, 'Pumpkin look');
  const orange = matte(0xe8842a), orange2 = matte(0xd66f22), dark = matte(0x4a2a1a), bone = matte(0xfff6dc);
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; mesh(round, i % 2 ? orange : orange2, Math.sin(a) * .34, .6, Math.cos(a) * .34, .48, .6, .48, object); }
  mesh(new THREE.CylinderGeometry(.06, .1, .32, 6), matte(0x6a8a3a), 0, 1.28, 0, 1, 1, 1, object).rotation.z = .25;
  // Her eyes and hairpin give her away.
  for (const s of [-1, 1]) { mesh(round, matte(0xffffff), s * .2, .78, .76, .1, .12, .05, object); mesh(round, dark, s * .2, .77, .8, .05, .07, .03, object); }
  mesh(new THREE.BoxGeometry(.34, .05, .05), bone, .16, 1.16, .24, 1, 1, 1, object).rotation.z = .3;
  return { object };
}

/**
 * The trickster at (x, z). The scene places `object` (she has no walk: she floats), sets
 * the look with `show(look)` (a puff and a sound with `quiet` false) and acts with `act`
 * (0..1): offer (granny holds out a peach), scared (arms up, a gasp), giggle.
 * Tap: she changes into a pumpkin or the granny, giggles, and changes back.
 */
export function createTrickster(THREE, scene, kit, { x = 0, z = 0, yaw = 0, puff = null, sound = () => {} } = {}) {
  const object = addGroup(THREE, scene, 'White Bone Trickster', x, 0, z, yaw);
  const spirit = buildSpirit(THREE, kit, object), granny = buildGranny(THREE, kit, object), pumpkin = buildPumpkin(THREE, kit, object);
  const looks = { spirit: spirit.object, granny: granny.object, pumpkin: pumpkin.object };
  const act = { offer: 0, scared: 0, giggle: 0 };
  let look = 'spirit', clock = 0, flutter = 0, next = 0, giggle = 0, wobble = 0, pending = false;
  const point = new THREE.Vector3();
  const tap = createTapReaction({ duration: 2.5,
    apply(p) {
      wobble = look === 'pumpkin' ? pulse(p) : 0;
      giggle = hold(p, [.74, .86], .12);
      if (p >= .7 && look !== 'spirit') trickster.show('spirit');
    },
    rest() { wobble = 0; giggle = 0; } });
  const play = () => { tap.trigger(); trickster.show(DISGUISES[next++ % DISGUISES.length]); };
  const trickster = {
    id: 'white-bone-trickster', name: 'White Bone Trickster', object, act,
    hit: createHitBox(THREE, object, { y: .9, radius: .8, name: 'Trickster hit area' }),
    get look() { return look; },
    get busy() { return tap.active || pending; },
    show(name, { quiet = false } = {}) {
      if (!looks[name]) throw new TypeError(`Unknown look: ${name}`);
      if (name === look) return;
      look = name;
      for (const key of LOOKS) looks[key].visible = key === look;
      if (quiet) return;
      object.updateWorldMatrix(true, false);
      point.set(0, .8, 0).applyMatrix4(object.matrixWorld);
      puff?.emit(point, { amount: 14, size: .4, spread: .9, tint: 0xeadcff });
      sound('puff');
    },
    // A tap while she is disguised waits until she has changed back.
    onTap() { if (tap.active) { pending = true; return; } play(); },
    reset() {
      clock = 0; flutter = 0; next = 0; pending = false; tap.reset();
      for (const key of Object.keys(act)) act[key] = 0;
      granny.face.reset();
      trickster.show('spirit', { quiet: true });
      trickster.update(0);
    },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      clock += step; flutter += step * 4;
      tap.update(step);
      if (pending && !tap.active) { pending = false; play(); }
      // The spirit floats, her wisps trail and her sleeves sway.
      const laugh = Math.max(act.giggle, giggle), scared = act.scared;
      spirit.body.position.y = .38 + .06 * Math.sin(clock * 1.9) + .05 * laugh * Math.sin(flutter * 1.6);
      spirit.body.rotation.x = -.15 * scared;
      spirit.wisps.forEach(({ wisp, a }, i) => { wisp.rotation.set(.22 * Math.sin(clock * 2 + i) * Math.cos(a), 0, .22 * Math.sin(clock * 2 + i * 1.3)); });
      spirit.arms.forEach(({ arm, s }, i) => {
        arm.rotation.z = s * (.35 + .08 * Math.sin(clock * 1.7 + i) + 1.9 * scared);
        arm.rotation.x = -1.3 * laugh * (1 - scared);
      });
      spirit.head.rotation.z = .08 * Math.sin(clock * 1.1) + .1 * laugh * Math.sin(flutter);
      spirit.gasp.visible = scared > .3; spirit.grin.visible = !spirit.gasp.visible;
      const eye = clock % 3.9 < .13 || laugh > .6 ? .15 : 1 + .25 * scared;
      for (const e of spirit.eyes) e.scale.y = eye;
      pumpkin.object.rotation.z = .12 * wobble * Math.sin(flutter * 1.3);
      // The granny: stooped, holding out a peach.
      granny.rig.reset();
      const offer = Math.max(act.offer, look === 'granny' && tap.active ? .8 : 0), { turn } = granny;
      turn('spine', .16); turn('chest', .1 + .02 * Math.sin(clock * 1.5));
      turn('head', -.2, .1 * Math.sin(clock * .7), 0);
      turn('rightShoulder', -.3 - 1.1 * offer); turn('rightElbow', -.5 + .2 * offer);
      turn('leftShoulder', -.35, .3, 0); turn('leftElbow', -1.2);
      granny.face.update(step, { expression: 'smile', closed: false, talking: act.offer > .5 });
    },
  };
  for (const key of LOOKS) looks[key].visible = key === look;
  trickster.update(0);
  return trickster;
}
