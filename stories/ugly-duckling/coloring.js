// The Ugly Duckling's coloring page, opened from The Complete Story (user, 2026-12-27): two
// drawings, the duckling above and the swan he becomes below, both turned a little so the
// wing, neck and tail can be painted. In Play they are one bird on the moat bank of scene 1:
// he changes into the swan and back by himself, or at once when he is tapped.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth } from '../../core/story-timeline.js';
import { createBird } from './birds.js';
import { createDragonfly, createFrog, createLilies } from './moat-life.js';
import { createMoatBank, MOAT } from './moat.js';
import { addSkyDome } from './sky.js';
import { CHANGE_SWAP, CHANGE_TIME, changeSize, changeWhirl, createChange } from './transformation.js';

export const COLORING_PARTS = Object.freeze(['body', 'neck', 'head', 'wings', 'tail', 'beak', 'feet']);
export const COLORING_FIRST_CHANGE = 6; // seconds in Play until he becomes the swan
export const COLORING_CHANGE_EVERY = 13; // seconds as himself, then as the swan
const PAGE = Object.freeze({ turn: 1, duckling: 1.5, gap: 2.85 }); // how they stand on the page
const SPOT = Object.freeze({ x: .2, z: 3.4, duckling: 1.35 });
// Seconds since he came out of the egg (he opens Play at BEGIN, his joy already over).
const BEGIN = 3.2, HOPS = [4.5, 6.5], PECK = [8, 9.6], WINGS = [10, 12];
const FLIGHT = Object.freeze({ time: [4.2, 8.8], height: .75 });
const joyOf = age => smooth((age - .3) / .6) * (1 - smooth((age - 2.4) / .8));
// The feathers of the change suit any colors the child chose.
const FEATHERS = { duckling: [0xff9fb8, 0xffd76a, 0x8fd3f4], swan: [0xffffff, 0xcdb4f6, 0xa8e6b4] };

// The birds' meshes have no names of their own; the joint they hang on says what they are.
const JOINTS = {
  'Bird body': 'body', 'Bird tail': 'tail', 'Wing blade': 'wings', 'Bird head': 'head', 'Bird eye': 'head', // (his lids)
  Beak: 'beak', 'Lower beak': 'beak', 'Left leg': 'feet', 'Right leg': 'feet', 'Bird foot': 'feet', Eyeball: null,
};
const BLACK = .03; // the swan's mask and the tip of his beak: darker than any other color of theirs
export function partOf(name, [r, g, b], mesh) {
  if (name === 'Neck') return 'neck';
  const joint = mesh.parent.name;
  if (!Object.hasOwn(JOINTS, joint)) throw new RangeError(`Unknown part of a bird: ${name} (${joint})`);
  if ((JOINTS[joint] === 'head' || JOINTS[joint] === 'beak') && .2126 * r + .7152 * g + .0722 * b < BLACK) return null;
  return JOINTS[joint];
}

export function createUglyDucklingColoring({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(), kit = createSceneKit(THREE, object, { flatShading: true });
  object.name = 'Coloring Ugly Duckling';
  const figure = addGroup(THREE, object, 'Coloring birds');
  const make = options => {
    const bird = createBird(THREE, figure, kit, 'ugly', 0, 0, PAGE.turn, () => {}, options);
    bird.hit.name = `${options.name} coloring hit area`;
    bird.pose(.5); // (at the very start he blinks)
    return bird;
  };
  const duckling = make({ name: 'Duckling' }), swan = make({ name: 'New swan', growth: 1 });
  duckling.object.scale.setScalar(PAGE.duckling);
  duckling.object.position.y = PAGE.gap;

  let isSwan = false, age = BEGIN, until = BEGIN + COLORING_FIRST_CHANGE, changing = -1, time = 0; // `age`: seconds as he is now; `changing`: into a change
  let change = null, shadow = null, targets = [], life = [];
  const current = () => (isSwan ? swan : duckling);
  /** He changes; while he is changing a tap only makes him flap. */
  function act() {
    if (changing < 0) changing = 0; else current().onTap();
  }
  function poseHero(dt) {
    const calm = reducedMotion(), toSwan = changing >= 0 && isSwan === changing >= CHANGE_SWAP;
    const inside = changing >= 0 && changing < CHANGE_SWAP, stay = inside ? 1 - smooth(changing / .8) : 1, joy = joyOf(age) * stay;
    const bird = current(), size = changeSize(changing, isSwan);
    let height = 0;
    if (isSwan) {
      const aloft = calm ? 0 : hold(age, FLIGHT.time, 1.1) * stay, wings = Math.max(joy, hold(age, WINGS, .6) * stay);
      bird.object.position.y = FLIGHT.height * aloft + .05 * aloft * Math.sin(time * 3);
      bird.object.rotation.set(0, .5 * aloft * Math.sin((age - FLIGHT.time[0]) * 1.5), 0);
      bird.pose(dt, { fly: aloft, spread: Math.max(wings, aloft), flap: .7 * wings, proud: Math.max(.6 * (1 - aloft), wings) * stay, huddle: 1 - stay,
        look: .4 * Math.sin(time * .6) * (1 - aloft) * (1 - wings), tilt: .15 * Math.sin(time * .8), quack: wings, expression: joy > .3 ? 'surprised' : 'happy' });
      height = aloft;
    } else {
      const hops = calm ? 0 : hold(age, HOPS, .35) * stay, hop = hops * Math.abs(Math.sin((age - HOPS[0]) * 4.2)), peck = hold(age, PECK, .45) * stay;
      bird.object.position.y = 0;
      bird.object.rotation.set(0, .3 * Math.sin(time * .7) * (1 - hops), 0);
      bird.pose(dt, { hop: 1.4 * hop, flap: Math.max(hops, .8 * joy), peck: peck * (.75 + .25 * Math.sin(time * 9)), curl: inside ? .5 * smooth((changing - .7) / .8) : 0,
        look: .35 * Math.sin(time * .9) * (1 - peck), tilt: .35 * Math.sin(time * .7), quack: Math.max(hops, .7 * joy), expression: changing >= 0 ? 'surprised' : 'happy' });
      height = .5 * hop;
    }
    if (!calm) bird.object.rotation.y += changeWhirl(changing, toSwan);
    bird.object.scale.setScalar(size * (isSwan ? 1 : SPOT.duckling));
    duckling.object.visible = !isSwan;
    swan.object.visible = isSwan;
    change.show(changing, toSwan);
    shadow.mesh.position.x = SPOT.x; shadow.mesh.position.z = SPOT.z;
    shadow.setHeight(Math.max(height, 1 - Math.min(1, size)));
  }

  return {
    object, figure, parts: COLORING_PARTS, partOf,
    page: { height: 2400, tall: 3.2 }, // two birds high
    /** The moat bank of scene 1: Mother Duck by her nest, the yellow ducklings, the frog and the lilies. */
    stage(scene) {
      const place = addGroup(THREE, scene, 'Coloring moat bank'), set = createSceneKit(THREE, place, { flatShading: true });
      setupSceneLighting(THREE, scene, {
        sky: 0xd8ecf4, fog: [26, 80], fogColor: 0xe4f0ee,
        hemisphere: [0xfff6e0, 0x7a9a5a, 1.9],
        sun: { color: 0xfff0cc, intensity: 2, position: [8, 9, 6] },
      });
      addSkyDome(THREE, place, { top: 0x6aaee6, horizon: 0xfbeed2, below: 0xe4f0ee, sun: { direction: [1, .22, .35], color: 0xfffbe6, glow: 0xffe6a0, size: 4 } });
      const { air } = createMoatBank(THREE, place, set, { keep: (x, z) => z < SPOT.z || Math.hypot(x - SPOT.x, z - SPOT.z) > 11 }); // an open view from the south
      const dragonfly = createDragonfly(THREE, place, set), frog = createFrog(THREE, place, set), lilies = createLilies(THREE, place, set, MOAT.lilies);
      const family = [['mother', -1.75, .9, .5], ['chick', -1.9, 2.4, .7], ['chick', 1.75, 1.6, -.5], ['chick', 2.3, 2.7, -.8]]
        .map(([kind, x, z, yaw]) => createBird(THREE, place, set, kind, x, z, yaw, () => {}));
      mergeRigidParts(THREE, place);

      object.position.set(SPOT.x, 0, SPOT.z);
      for (const bird of [duckling, swan]) { bird.object.position.set(0, 0, 0); bird.object.rotation.order = 'YXZ'; }
      change = createChange(THREE, kit, object, reducedMotion() ? 0 : 1, FEATHERS);
      shadow = createSoftShadow(THREE, scene, { radius: [1, 1.1], opacity: .6, x: SPOT.x, y: .012, z: SPOT.z, name: 'Coloring duckling shadow' });
      const prop = (id, { object: root, start }, radius, y) => ({ id, hitArea: createHitBox(THREE, root, { radius, y, name: `${id} coloring hit area` }), onTap: start });
      targets = [
        ...family.map((bird, i) => ({ id: i ? `yellow-duckling-${i}` : 'mother-duck', hitArea: bird.hit, onTap: bird.onTap })),
        prop('frog', frog, .7, .2), prop('dragonfly', dragonfly, .7, 0), prop('water-lilies', lilies, 1, .1),
      ];
      life = [air, dragonfly, frog, lilies, ...family.map((bird, i) => ({ update(dt) {
        const glad = changing >= CHANGE_SWAP; // the family cheers when he comes out
        bird.pose(dt, { look: .4 * Math.sin(time * .7 + i * 2), tilt: i ? .3 * Math.sin(time * .9 + i) : 0, flap: glad ? .6 : 0, quack: glad ? .6 : 0, expression: glad ? 'surprised' : 'happy' });
      } }))];
      poseHero(0);
      return { target: [SPOT.x, 1.4, SPOT.z], rise: .7, fov: 43, width: 3, height: 3.8, turnLimit: .9 };
    },
    pick(raycaster) {
      return pickStageTap(raycaster, [{ id: isSwan ? 'swan' : 'duckling', hitArea: current().hit, onTap: act }, ...targets], act);
    },
    tap(raycaster) { const picked = this.pick(raycaster); picked.react(); return picked.id; },
    update(dt) {
      time += dt;
      age += dt;
      if (changing >= 0) {
        const before = changing;
        changing += dt;
        if (before < CHANGE_SWAP && changing >= CHANGE_SWAP) { isSwan = !isSwan; age = 0; until = COLORING_CHANGE_EVERY; current().reset(); }
        if (changing >= CHANGE_TIME) changing = -1;
      } else if (age >= until) act();
      for (const one of life) one.update(dt);
      poseHero(dt);
    },
  };
}
