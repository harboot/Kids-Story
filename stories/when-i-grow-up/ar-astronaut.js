// Scene 10 in AR: the astronaut all alone, floating a little above the real floor (user,
// 2026-12-23: no Earth, Moon or other things around). The jetpack carries the astronaut up
// and round, then comes a slow somersault, and at last a landing: a flag from the pack is
// with the game's logo (user, 2026-12-23) is planted, saluted, and taken along again. Silent and automatic (no taps).
import { siteUrl } from '../../core/site-url.js';
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { wavePose } from '../../core/story-travel.js';
import { createArmReach } from './ar-bones.js';
import { createFloaters } from './ar-floaters.js';
import { LOOKS } from './cast.js';
import { createPerson } from './people.js';

export const AR_ASTRONAUT_HEIGHT = .75; // meters, to the top of the helmet
export const AR_ASTRONAUT_CYCLE = 38; // seconds until the program starts again
// The program: from-to in seconds, every step back at rest by its end.
export const AR_ASTRONAUT_STEPS = Object.freeze({ hello: [.6, 3.8], jet: [4.2, 11.8], circle: [5.4, 10.6], flip: [12.4, 18.2], turn: [13, 17.6],
  fetch: [18.8, 21], land: [21.2, 23], plant: [23, 24.2], unfurl: [24.2, 25.4], salute: [25.6, 28.6], wave: [29, 31.8], furl: [31.8, 32.8], leave: [33, 34.8], stow: [34.9, 37] });
const S = AR_ASTRONAUT_STEPS;
// In the scene's units (the astronaut is 2.1 tall without the helmet).
const WAIST = 1.1, HOVER = .4, JET_UP = .9, FLIP_UP = .45, ROUND = .8;
/** Where the pole stands beside the astronaut, how high the hand holds it, how high it is carried. */
export const AR_FLAG = Object.freeze({ x: .62, z: .36, grip: 1.12, length: 2.05, carried: .22 });
const PACK = [.46, 1.02, -.22]; // the left hand at the pack
const during = (t, [a, b], edge = .8) => hold(t, [a, b - edge], edge);
const ease = (t, window) => smooth(span(t, window)), lerp = (a, b, k) => a + (b - a) * k;

/** The game's logo on both sides of the white cloth, readable from both (the picture is 1260 x 373). */
export const AR_LOGO = Object.freeze({ width: 1.3, height: 1.3 * 373 / 1260 });
const CLOTH = [1.42, .56], LOGO = './assets/harboot-story-logo.webp';

/** A telescopic pole with a rolled-up flag: the game's logo on white. */
function createFlag(THREE, parent, { mesh, round, matte }) {
  const { length } = AR_FLAG, object = addGroup(THREE, parent, 'AR flag'), silver = matte(0xc8d2de);
  mesh(new THREE.CylinderGeometry(.024, .024, length, 8).translate(0, length / 2, 0), silver, 0, 0, 0, 1, 1, 1, object);
  mesh(round, matte(0xffd24a), 0, length, 0, .05, .05, .05, object);
  const cloth = addGroup(THREE, object, 'AR flag cloth', .02, length - .36, 0), middle = CLOTH[0] / 2;
  const white = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x303030, side: THREE.DoubleSide });
  const logo = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: .02, depthWrite: false });
  logo.visible = false; // until the picture is in (and in tests, which have no document)
  if (typeof document !== 'undefined') {
    logo.map = new THREE.TextureLoader().load(siteUrl(LOGO), () => { logo.visible = true; });
    logo.map.colorSpace = THREE.SRGBColorSpace;
    logo.map.anisotropy = 4;
  }
  const picture = turn => new THREE.PlaneGeometry(AR_LOGO.width, AR_LOGO.height, 20, 1).rotateY(turn).translate(middle, 0, 0);
  const sheets = [[new THREE.PlaneGeometry(...CLOTH, 20, 1).translate(middle, 0, 0), white, 0, 'field'],
    [picture(0), logo, .012, 'logo in front'], [picture(Math.PI), logo, -.012, 'logo behind']]
    .map(([geometry, material, z, name]) => {
      const part = mesh(geometry, material, 0, 0, z, 1, 1, 1, cloth);
      part.name = `AR flag ${name}`; // waves, so it is never merged
      part.frustumCulled = false;
      return geometry.attributes.position;
    });
  return { object, cloth,
    /** Soft waves that run from the pole outward. */
    wave(phase) {
      for (const at of sheets) {
        for (let i = 0; i < at.count; i++) at.setZ(i, .06 * at.getX(i) * Math.sin(at.getX(i) * 5 - phase));
        at.needsUpdate = true;
      }
    } };
}

export function createAstronautAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group();
  object.name = 'AR Astronaut';
  const figure = addGroup(THREE, object, 'AR space walk', 0, 0, 0); // the scene's units, the floor at 0
  const kit = createSceneKit(THREE, figure, { flatShading: true }), { mesh, round, matte } = kit;
  const float = addGroup(THREE, figure, 'AR floating astronaut', 0, HOVER + WAIST, 0); // turns round the waist
  float.rotation.order = 'YXZ';
  const hero = createPerson(THREE, float, kit, LOOKS.astronaut), { joint, travel } = hero, k = hero.height / 1.82, turn = createRigRotator(hero.rig);
  // The invisible story tap target must not affect the AR size.
  hero.hit.removeFromParent();
  hero.hit.geometry.dispose();
  hero.hit.material.dispose();

  // Fire under the two nozzles of the pack, and little puffs that fall away from them.
  const cone = new THREE.ConeGeometry(1, 1, 8).rotateX(Math.PI).translate(0, -.5, 0);
  const hot = new THREE.MeshBasicMaterial({ color: 0xffa02e }), bright = new THREE.MeshBasicMaterial({ color: 0xfff2a8 });
  const jets = [-.13, .13].map((x, i) => {
    const jet = addGroup(THREE, joint('chest'), `AR jet ${i ? 'left' : 'right'}`, x * k, -.28 * k, -.27 * k);
    mesh(cone, hot, 0, 0, 0, .062 * k, .34 * k, .062 * k, jet);
    mesh(cone, bright, 0, .002, 0, .036 * k, .4 * k, .036 * k, jet);
    return jet;
  });
  const puffs = createFloaters(THREE, figure, { geometry: round, material: matte(0xffffff), colors: [0xffffff, 0xe8f0fa, 0xfff0d0], count: 24, name: 'AR jet puffs' });
  const flag = createFlag(THREE, figure, kit), reach = createArmReach(THREE, figure, hero), at = new THREE.Vector3();

  let clock = 0, time = 0, puff = 0, side = 0, shadow = null, flagShadow = null;
  function update(dt) {
    clock = (clock + dt) % AR_ASTRONAUT_CYCLE;
    time += dt;
    const t = clock, calm = reducedMotion();
    const jet = hold(t, [S.jet[0], S.circle[1]], S.jet[1] - S.circle[1]), flip = during(t, S.flip, 1);
    const ground = ease(t, S.land) * (1 - ease(t, S.leave)), air = 1 - ground;

    // Once round behind the chosen spot, looking where the way goes.
    const round = calm ? 0 : ease(t, S.circle) * Math.PI * 2, aside = calm ? 0 : Math.PI / 2 * ease(t, [S.jet[0], S.circle[0] + .3]) * (1 - ease(t, [S.circle[1] - .3, S.jet[1]]));
    const x = ROUND * Math.sin(round), z = -ROUND * (1 - Math.cos(round));
    const feet = air * (HOVER + JET_UP * jet + FLIP_UP * flip + .06 * Math.sin(time * 1.3));
    const over = calm ? 0 : -Math.PI * 2 * ease(t, S.turn), lean = calm ? 0 : .32 * during(t, S.circle, 1);
    float.position.set(x, feet + WAIST, z);
    float.rotation.set(over + lean + .04 * air * Math.sin(time * .9), round + aside, .05 * air * Math.sin(time * .7));

    travel.sit = air * (.22 + .06 * Math.sin(time * .8));
    travel.wave = during(t, S.hello);
    travel.stop = .8 * flip;
    travel.salute = during(t, S.salute, .9);
    hero.update(dt);
    hero.object.position.y = -WAIST;
    wavePose(turn, during(t, S.wave), (t - S.wave[0]) * 6, { side: 'right' }); // the left hand holds the flag

    // The left hand takes the flag from the pack, plants it and keeps hold of the pole.
    const [a, b] = S.fetch, [c, d] = S.stow, mid = (a + b) / 2, back = (c + d) / 2;
    const holding = hold(t, [a, back], mid - a), out = ease(t, [mid, b]) * (1 - ease(t, [c, back]));
    const lift = AR_FLAG.carried + .12 * during(t, [S.plant[0], S.plant[0] + 1], .5), planted = ease(t, [S.plant[0] + .5, S.plant[1]]) * (1 - ease(t, [S.leave[0] - .2, S.leave[0] + .6]));
    const raised = lift * (1 - planted), hand = [lerp(PACK[0], AR_FLAG.x, out), feet + lerp(PACK[1], AR_FLAG.grip + raised, out), lerp(PACK[2], AR_FLAG.z, out)];
    figure.updateWorldMatrix(true, true);
    reach('left', [hand[0] - .05 * out, hand[1] + .03 * out, hand[2] - .05 * out], holding);
    flag.object.visible = out > .02;
    flag.object.scale.setScalar(Math.max(.02, out));
    flag.object.position.set(hand[0], hand[1] - AR_FLAG.grip * out, hand[2]);
    const open = ease(t, S.unfurl) * (1 - ease(t, S.furl));
    flag.cloth.scale.set(.07 + .93 * open, 1, 1);
    flag.wave(calm ? 0 : time * 2.6);

    const thrust = Math.max(jet, hold(t, [S.land[0] + .1, S.land[1] - .5], .4), hold(t, [S.leave[0] - .1, S.leave[1] - .5], .4));
    for (const one of jets) { one.visible = thrust > .03; one.scale.set(.6 + .4 * thrust, Math.max(.03, thrust * (.88 + .12 * Math.sin(time * 9))), .6 + .4 * thrust); }
    puff = thrust > .5 ? puff + dt : 0;
    if (puff > .13) {
      puff = 0;
      side = 1 - side;
      figure.updateWorldMatrix(true, true);
      figure.worldToLocal(jets[side].getWorldPosition(at));
      at.y -= .35 * k;
      puffs.emit(at, { size: .075, life: .7, rise: -.6, out: .22 });
    }
    puffs.update(dt);
    if (!shadow) return;
    shadow.mesh.position.x = x;
    shadow.mesh.position.z = z;
    shadow.setHeight(feet / (HOVER + JET_UP));
    flagShadow.mesh.scale.set(Math.max(.001, .5 * planted * (.25 + .75 * open)), 1, Math.max(.001, .13 * planted));
    flagShadow.mesh.position.x = AR_FLAG.x + .3 * open;
  }
  update(0);
  mergeRigidParts(THREE, figure);

  object.updateMatrixWorld(true);
  const bounds = new THREE.Box3();
  float.traverseVisible(node => { if (node.isMesh) bounds.expandByObject(node, true); });
  const scale = AR_ASTRONAUT_HEIGHT / (bounds.max.y - bounds.min.y);
  figure.scale.setScalar(scale);
  shadow = createSoftShadow(THREE, figure, { radius: .75, opacity: .55, y: .003 / scale, name: 'AR astronaut shadow' });
  flagShadow = createSoftShadow(THREE, figure, { radius: [.3, .13], opacity: .45, x: AR_FLAG.x, y: .0045 / scale, z: AR_FLAG.z, name: 'AR flag shadow' });
  update(0);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update }; // salutes and waves at the viewer
}
