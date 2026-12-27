// The Ugly Duckling in AR, opened from the last scene (The Complete Story): the grey
// duckling waddles, hops and flaps, looks down sadly and then up, wishing. A swirl of
// feathers closes round him into a glowing egg, turning from grey to white, and it bursts:
// he is a swan, who flies a round and beats his great wings. Later the feathers close
// again (white to grey) and the duckling hops out. Silent and automatic (no taps).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { createBird } from './birds.js';
import { CHANGE_SWAP, changeSize, changeWhirl, createChange } from './transformation.js';

export const AR_SWAN_HEIGHT = .9; // meters, from the swan's feet to the top of his head
export const AR_DUCKLING_CYCLE = 45; // seconds until the program starts again
// The program: who is there from when to when, and the two changes between them.
export const AR_DUCKLING_STEPS = Object.freeze({ duckling: [0, 18], toSwan: [18, 22.5], swan: [22.5, 40.5], toDuckling: [40.5, 45] });
export const AR_CHANGE_SWAP = CHANGE_SWAP;
const S = AR_DUCKLING_STEPS, SWAP = CHANGE_SWAP;
// Seconds since the duckling is himself, and since the swan is.
const DUCKLING = { waddle: [1.6, 7.6], hops: [8.6, 11], peck: [12, 13.6], sad: [14.2, 16], wish: [16, 18.4] };
const SWAN = { proud: [0, 2.4], bow: [3.2, 5.2], fly: [6, 13.6], wings: [14.6, 17] };

const TAU = Math.PI * 2;
const clamp = v => Math.max(0, Math.min(1, v));
// Story units (one is about 30 cm).
const WADDLE_R = .75, FLY_R = 1.35, FLY_HEIGHT = 1.15;

export function createUglyDucklingAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group();
  object.name = 'AR Ugly Duckling';
  const kit = createSceneKit(THREE, object, { flatShading: true });
  const make = options => {
    const bird = createBird(THREE, object, kit, 'ugly', 0, 0, 0, () => {}, options);
    bird.object.rotation.order = 'YXZ';
    // The invisible story tap target must not affect the AR size.
    bird.hit.removeFromParent();
    bird.hit.geometry.dispose();
    bird.hit.material.dispose();
    return bird;
  };
  const duckling = make({ name: 'Duckling' }), swan = make({ name: 'New swan', growth: 1 });
  const change = createChange(THREE, kit, object, reducedMotion() ? 0 : 1);
  mergeRigidParts(THREE, object);

  // One meter-scale for both, measured on the swan standing at rest.
  swan.pose(0);
  object.updateMatrixWorld(true);
  const scale = AR_SWAN_HEIGHT / new THREE.Box3().setFromObject(swan.object, true).max.y;
  object.scale.setScalar(scale);
  const ground = addGroup(THREE, object, 'AR ground');
  const shadow = createSoftShadow(THREE, ground, { radius: [1.15, 1.3], opacity: .55, y: .004 / scale });

  let clock = 0, time = 0;
  function poseDuckling(dt, t, u) {
    const moving = !reducedMotion(), D = DUCKLING;
    // Round in a small circle, back to where he began.
    const a = moving ? TAU * smooth(span(t, D.waddle)) : 0, walk = moving ? hold(t, [D.waddle[0], D.waddle[1] - .5], .5) : 0;
    const hops = hold(t, D.hops, .35), sad = hold(t, D.sad, .5), wish = hold(t, D.wish, .6), out = u >= SWAP ? 1 - smooth((u - 3.6) / .8) : 0;
    const hop = moving ? hops * Math.abs(Math.sin((t - D.hops[0]) * 4.2)) + out * Math.max(0, Math.sin(Math.PI * clamp((u - 2.6) / .7))) : 0;
    duckling.object.position.set(WADDLE_R * (1 - Math.cos(a)), 0, WADDLE_R * Math.sin(a));
    duckling.object.rotation.set(0, a, 0);
    duckling.pose(dt, {
      walk, hop: 1.4 * hop, flap: Math.max(hops, .8 * out), peck: hold(t, D.peck, .45) * (.75 + .25 * Math.sin(t * 9)),
      bow: .8 * sad, lookUp: .8 * wish, stretch: .5 * wish, curl: u >= 0 && u < SWAP ? .5 * smooth((u - .7) / .8) : 0,
      look: .35 * Math.sin(time * .9) * (1 - walk) * (1 - sad) * (1 - wish), tilt: .35 * Math.sin(time * .7) * (1 - walk) + .2 * hops,
      quack: Math.max(hops, .7 * out), expression: sad > .4 ? 'sad' : out > .3 || u >= 0 ? 'surprised' : 'happy',
    });
    return { height: .25 * hop, x: duckling.object.position.x, z: duckling.object.position.z };
  }
  function poseSwan(dt, t, u) {
    const moving = !reducedMotion(), W = SWAN;
    // A round in the air: up, a wide circle leaning into the turn, and down again.
    const k = moving ? clamp(span(t, W.fly)) : 0, a = TAU * smooth(k), aloft = smooth(k / .2) * smooth((1 - k) / .2);
    const proud = u >= SWAP ? smooth((u - 2.5) / .6) : t < W.proud[1] ? 1 - smooth((t - W.proud[1] + .7) / .7) : 0;
    const wings = Math.max(proud, hold(t, W.wings, .6)), leaving = u >= 0 && u < SWAP ? smooth((u - .3) / .9) : 0;
    swan.object.position.set(FLY_R * (1 - Math.cos(a)), FLY_HEIGHT * aloft + .06 * aloft * Math.sin(time * 3), FLY_R * Math.sin(a));
    swan.object.rotation.set(-.12 * Math.sin(TAU * k) * aloft, a, -.28 * Math.sin(Math.PI * k) * aloft);
    swan.pose(dt, {
      fly: aloft, spread: Math.max(wings, moving ? hold(t, [W.fly[0] - .7, W.fly[1]], .5) : 0), flap: .7 * wings,
      proud: Math.max(.6 * (1 - aloft), wings) * (1 - leaving), bow: .6 * hold(t, W.bow, .7), stretch: .4 * hold(t, W.wings, .6), huddle: leaving,
      look: .4 * Math.sin(time * .6) * (1 - aloft) * (1 - wings), tilt: .15 * Math.sin(time * .8),
      quack: hold(t, W.wings, .5), expression: u >= SWAP ? 'surprised' : 'happy',
    });
    return { height: aloft, x: swan.object.position.x, z: swan.object.position.z };
  }

  function update(dt) {
    clock = (clock + dt) % AR_DUCKLING_CYCLE;
    time += dt;
    const toSwan = clock >= S.toSwan[0] && clock < S.toSwan[1], toDuckling = clock >= S.toDuckling[0];
    const u = toSwan ? clock - S.toSwan[0] : toDuckling ? clock - S.toDuckling[0] : -1;
    const isSwan = toSwan ? u >= SWAP : toDuckling ? u < SWAP : clock >= S.swan[0];
    const size = changeSize(u, isSwan), whirl = reducedMotion() ? 0 : changeWhirl(u, toSwan);
    duckling.object.visible = !isSwan;
    swan.object.visible = isSwan;
    const bird = isSwan ? swan : duckling;
    // During a change each bird's own time stands before its program (or after it, going in).
    const own = isSwan ? (toSwan ? -1 : clock - S.swan[0]) : toDuckling ? -1 : clock;
    const { height, x, z } = isSwan ? poseSwan(dt, own, u) : poseDuckling(dt, own, u);
    bird.object.scale.setScalar(size);
    bird.object.rotation.y += whirl;
    change.show(u, toSwan);
    ground.position.set(x, 0, z);
    const spread = isSwan ? size : .62 * size;
    const wide = u < 0 ? spread : Math.max(spread, .85 * hold(u, [.8, 2.4], .5));
    ground.scale.set(wide, 1, wide);
    shadow.setHeight(height);
  }
  update(0);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: Math.PI / 6, update };
}
