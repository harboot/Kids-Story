// Cinderella in AR, opened from the last page (The Complete Story): Cinderella alone on the
// real floor in her old dress. She waves, looks sad, and looks up as the first stars come
// down. They whirl round her while she turns, close into a light, and she stands there in
// the ball gown. Two glass slippers fly to her feet, she waltzes and curtsies. Then the
// magic ends: the stars take the gown back, and one glass slipper stays in her hands.
// Silent and automatic (no taps).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { createPerson } from './people.js';
import { TAU, arc, createInstances, lerp } from './props.js';
import { createSlipper } from './slipper.js';

export const AR_CINDERELLA_HEIGHT = 1; // meters, in her gown, from the floor to the top of her hair
export const AR_CINDERELLA_CYCLE = 42; // seconds until the program starts again
// The program: from-to in seconds. `toGown` and `toDress` are the two changes.
export const AR_CINDERELLA_STEPS = Object.freeze({
  wave: [.8, 3.4], sad: [4.4, 6.6], wish: [7.2, 9], toGown: [8.6, 14], wonder: [14, 15.6], slippers: [15.6, 19], wear: [18, 19],
  waltz: [20, 27.6], curtsy: [28.6, 30.2], toDress: [31.4, 36.4], keep: [36.6, 40.8],
});
export const AR_CHANGE_SWAP = 2.9; // seconds into a change: hidden in the light, one dress becomes the other
const S = AR_CINDERELLA_STEPS, SWAP = AR_CHANGE_SWAP, STARS = 110;
const clamp = v => Math.max(0, Math.min(1, v));
// Story units (one is about 45 cm).
const LIGHT = { r: 1.12, h: 1.44, y: 1.3 }, ROUND = .45;

/** Stars in two spiral bands, a light that hides the change, and rings on the floor: show(u), hidden for u < 0. */
function createMagic(THREE, kit, parent, calm) {
  const group = addGroup(THREE, parent, 'AR magic'), stars = createInstances(THREE, group, 'AR magic stars', new THREE.OctahedronGeometry(1, 0).scale(.6, 1, .6), new THREE.MeshBasicMaterial({ color: 0xffe08a }), STARS);
  const glow = new THREE.MeshBasicMaterial({ color: 0xfff6d8, transparent: true, opacity: 0 }), light = kit.mesh(new THREE.SphereGeometry(1, 28, 20), glow, 0, LIGHT.y, 0, LIGHT.r, LIGHT.h, LIGHT.r, group);
  light.name = 'AR magic light';
  const rings = [0xffe08a, 0xffffff].map((color, i) => {
    const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }), ring = kit.mesh(new THREE.RingGeometry(.88, 1, 48).rotateX(-Math.PI / 2), material, 0, .03 + .01 * i, 0, 1, 1, 1, group);
    ring.name = 'AR light ring';
    return ring;
  });
  return {
    show(u) {
      group.visible = u >= 0;
      if (!group.visible) return;
      const burst = smooth((u - SWAP - .15) / .7);
      for (let i = 0; i < STARS; i++) {
        // They climb from the floor, close in on her, and fly off when the light opens.
        const s = (i + .5) / STARS, rise = smooth((u - .9 * s) / 1.3), a = (i % 2) * Math.PI + s * 2.4 * TAU + calm * u * 3.4, r = 1.02 + .5 * (1 - rise) + .12 * Math.sin(i * 2.4) + 1.1 * burst * (.5 + (i * .618) % 1);
        const size = .055 * rise * (1 - smooth((u - 3.6 - .8 * ((i * .618) % 1)) / .6)) * (.75 + .25 * Math.sin(u * 8 + i * 2)) + .0001;
        stars.put(i, [Math.sin(a) * r, .08 + 2.55 * s * rise + .3 * burst, Math.cos(a) * r], [size, size * 1.6, size], [0, u * 3 + i, 0]);
      }
      glow.opacity = smooth((u - 1.7) / .9) * (1 - burst);
      light.visible = glow.opacity > .01;
      light.scale.set(LIGHT.r, LIGHT.h, LIGHT.r).multiplyScalar(.96 + .3 * burst);
      rings.forEach((ring, i) => { const k = clamp((u - SWAP - .2 * i) / 1.4); ring.scale.setScalar(1 + 1.3 * (1 - (1 - k) ** 2)); ring.material.opacity = k > 0 ? .8 * (1 - k) : i ? 0 : .5 * smooth(u / .8); ring.visible = ring.material.opacity > .01; });
    },
  };
}

export function createCinderellaAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group();
  object.name = 'AR Cinderella';
  const kit = createSceneKit(THREE, object, { flatShading: true });
  const figure = who => {
    const one = createPerson(THREE, object, kit, who, { broom: false });
    // The invisible story tap target must not affect the AR size.
    one.hit.removeFromParent(); one.hit.geometry.dispose(); one.hit.material.dispose();
    return one;
  };
  const dress = figure('cinderella'), gown = figure('ball'), both = [dress, gown], magic = createMagic(THREE, kit, object, reducedMotion() ? 0 : 1);
  const pair = [-1, 1].map(() => { const hang = addGroup(THREE, object, 'AR flying slipper'); createSlipper(THREE, kit, hang, 1.4); return hang; }), kept = addGroup(THREE, object, 'AR kept slipper'); createSlipper(THREE, kit, kept, 1.4);
  const sparkles = createSparkles(THREE, object, { count: 90, name: 'AR stardust', fog: false }), foot = new THREE.Vector3(), other = new THREE.Vector3();
  mergeColoredParts(THREE, object);

  // One scale for both, each with her own shoes on the floor, measured on her standing in the gown.
  object.updateMatrixWorld(true);
  const measure = one => { const box = new THREE.Box3(); one.object.traverseVisible(node => { if (node.isMesh) box.expandByObject(node, true); }); return box; };
  const bounds = measure(gown), floors = both.map(one => -measure(one).min.y), scale = AR_CINDERELLA_HEIGHT / (bounds.max.y - bounds.min.y);
  object.scale.setScalar(scale);
  const y = .004 / scale, shadow = createSoftShadow(THREE, object, { radius: 1.05, opacity: .55, y });
  let clock = 0, time = 0, dust = 0;

  /** The place of one of her joints in the space of the model. */
  const at = (one, name, into) => { const joint = one.joint(name); joint.updateWorldMatrix(true, false); return object.worldToLocal(joint.getWorldPosition(into)); };

  function update(dt) {
    const before = clock, calm = reducedMotion() ? 0 : 1;
    clock = (clock + dt) % AR_CINDERELLA_CYCLE; time += dt;
    const t = clock, passed = moment => before < moment && t >= moment, isGown = t >= S.toGown[0] + SWAP && t < S.toDress[0] + SWAP, her = isGown ? gown : dress;
    const u = t >= S.toGown[0] && t < S.toGown[1] ? t - S.toGown[0] : t >= S.toDress[0] && t < S.toDress[1] ? t - S.toDress[0] : -1;
    // She turns within each change, and waltzes in a small circle in front of us.
    const turned = calm * TAU * (2 * smooth(span(t, [S.toGown[0] + .6, S.toGown[1] - .2])) + 3 * smooth(span(t, S.waltz)) - 2 * smooth(span(t, [S.toDress[0] + .4, S.toDress[1] - .4]))), a = calm * TAU * smooth(span(t, S.waltz));
    const spinning = Math.max(hold(t, [S.toGown[0] + SWAP, S.toGown[1] - .8], .5), hold(t, S.waltz, .7)), keep = hold(t, S.keep, .9);
    const x = ROUND * Math.sin(a), z = ROUND * (1 - Math.cos(a));
    const pose = {
      weight: 1, x, z, yaw: turned, wave: hold(t, S.wave, .8), droop: Math.max(.9 * hold(t, S.sad, .7), .5 * hold(t, [S.toDress[1] - .4, S.keep[0] + .3], .5)), gaze: .8 * hold(t, [S.wish[0], S.toGown[0] + 1.2], .7),
      gasp: hold(t, S.wonder, .6), laugh: .6 * Math.max(hold(t, [S.wear[1], S.waltz[0]], .5), hold(t, [S.keep[0] + 1.6, S.keep[1]], .6)), curtsy: hold(t, S.curtsy, .6), waltz: spinning, hug: keep,
    };
    both.forEach((one, i) => { Object.assign(one.travel, pose); one.object.visible = one === her; one.update(dt); one.object.position.y = floors[i]; });
    magic.show(u);

    // The slippers float down round her, one on each side, and fly to her feet.
    const come = clamp(span(t, S.slippers)), away = smooth(span(t, S.wear));
    pair.forEach((hang, i) => {
      hang.visible = t > S.slippers[0] && t < S.wear[1];
      if (!hang.visible) return;
      at(gown, i ? 'rightAnkle' : 'leftAnkle', foot);
      const b = i * Math.PI + .5 + calm * TAU * .75 * smooth(come), h = lerp(2, .7, smooth(come)), size = Math.max(.02, smooth(come * 6) * (1 - .35 * away));
      hang.position.set(lerp(Math.sin(b) * 1.05, foot.x, away), lerp(h, foot.y, away) + arc(away, .15), lerp(Math.cos(b) * 1.05, foot.z + .05, away)); hang.rotation.set(.2 * (1 - away), lerp(calm * time * 1.4, turned, away), 0); hang.scale.setScalar(size);
    });
    // The one that the magic leaves behind, in both her hands.
    kept.visible = keep > .02;
    if (kept.visible) { at(dress, 'rightWrist', foot).lerp(at(dress, 'leftWrist', other), .5); kept.position.set(foot.x + .13 * Math.sin(turned), foot.y + .06, foot.z + .13 * Math.cos(turned)); kept.rotation.set(0, turned + .9, 0); kept.scale.setScalar(keep); }

    if (passed(S.wear[1])) sparkles.emit({ x: 0, y: .15, z: .2 }, { amount: 18, ring: .8, size: .09, life: 1, tint: 0xc8f0ff });
    if (passed(S.keep[0] + .9)) sparkles.emit(kept.position, { amount: 14, spread: .4, speed: .3, size: .08, life: 1.1, tint: 0xc8f0ff });
    dust += dt * 16 * hold(t, S.waltz, .6);
    while (dust >= 1) { dust -= 1; sparkles.emit({ x: x + .7 * Math.sin(time * 5), y: .15, z: z + .7 * Math.cos(time * 5) }, { amount: 1, spread: .3, speed: .35, size: .08, life: 1.1, tint: 0xffe08a }); }
    sparkles.update(dt);
    shadow.mesh.position.set(x, y, z);
  }
  update(0);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: Math.PI / 12, update };
}
