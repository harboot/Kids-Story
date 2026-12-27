// The story's original Rapunzel in the forest clearing, with a long braid laid
// to one side so it can be painted from the front. The same meshes move in Play.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { createHitBox } from '../../core/story-scene.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { addGroup } from '../../core/geometry.js';
import { createPerson } from './characters.js';
import { hairMaterials, plaitGeometry } from './ar-model.js';
import { createTowerClearing } from './tower.js';
import { addSkyDome } from './sky.js';

export const COLORING_PARTS = Object.freeze(['skin', 'hair', 'dress', 'apron', 'trim', 'ribbon']);
const SPOT = { x: 0, z: 6.6 };
const FIRST_ACTION = 1.5, ACTION_INTERVAL = 6;
const NAMED = {
  face: 'skin', nose: 'skin', skin: 'skin', warm: 'skin', ear: 'skin', innerEar: 'skin', arm: 'skin', 'bare foot': 'skin',
  mouth: null, 'mouth corner': null, eye: null, iris: null, cream: null, eyebrow: null,
  rust: 'dress', 'fore sleeve': 'dress', 'upper sleeve': 'dress', cuff: 'dress', top: 'dress', neckline: 'dress',
  waist: 'dress', 'top hem': 'dress', pants: 'dress', shin: 'dress', 'trouser cuff': 'dress', thigh: 'dress', seat: 'dress',
  'Braid ribbon': 'ribbon',
};
export function partOf(name, _color, mesh) {
  if (mesh.userData.humanoidPart === 'hair' || name === 'Braid plait') return 'hair';
  if (Object.hasOwn(NAMED, name)) return NAMED[name];
  const hex = mesh.material.color.getHex();
  if (!name && mesh.parent.name === 'hips') {
    if (hex === 0x6f9a58) return 'dress';
    if (hex === 0xf1e4c4) return 'apron';
    if (hex === 0xe9dcb8) return 'trim';
  }
  if (!name && mesh.parent.name === 'chest' && hex === 0xd8b46a) return 'trim';
  if (!name && mesh.parent.name === 'head' && hex === 0xf1e4c4) return 'ribbon';
  throw new RangeError(`Unknown Rapunzel coloring mesh: ${name} (${mesh.parent.name})`);
}

// Reuse the story's combed plait shape from its AR model, but use real meshes:
// the coloring engine reads each mesh in the front pose (not instanced meshes).
function createColoringBraid(THREE, kit, parent) {
  const root = addGroup(THREE, parent, 'Coloring long braid');
  const points = [[-.10, 1.51, -.14], [-.25, 1.36, -.19], [-.43, 1.12, -.12], [-.51, .84, -.04],
    [-.55, .43, .06], [-.6, .15, .15], [-.76, .09, .34], [-.91, .09, .24], [-.9, .09, .02],
    [-.73, .09, -.11], [-.59, .09, .04], [-.65, .09, .25]];
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const count = Math.ceil(curve.getLength() / .08), rest = curve.getSpacedPoints(count), next = rest.map(p => p.clone());
  const geometry = plaitGeometry(THREE), { gold, light } = hairMaterials(THREE);
  const links = rest.map((_, i) => {
    const link = addGroup(THREE, root, 'Coloring braid link'), side = i % 2 ? 1 : -1;
    const taper = 1 - .30 * Math.max(0, (i / count - .7) / .3);
    for (const sign of [-1, 1]) {
      const plait = kit.mesh(geometry, sign === side ? gold : light, sign * .031 * taper, 0, 0, .064 * taper, .075, .075 * taper, link);
      plait.name = 'Braid plait'; plait.rotation.z = .48 * sign * side;
    }
    return link;
  });
  const tip = links.at(-1);
  kit.mesh(kit.round, kit.matte(0x6f9a58), 0, .055, 0, .07, .035, .07, tip).name = 'Braid ribbon';
  const axis = new THREE.Vector3(0, 1, 0), tangent = new THREE.Vector3();
  function update(t, motion) {
    for (let i = 0; i < rest.length; i++) {
      const u = i / count, w = Math.sin(u * Math.PI * .8);
      next[i].copy(rest[i]);
      const k = Math.sin(t * 3 - u * 5) * motion * w;
      next[i].x -= .10 * k;
      next[i].z += .12 * k;
      next[i].y += .25 * motion * w; // lift only, so the coil never sinks below the sand
    }
    for (let i = 0; i < links.length; i++) {
      links[i].position.copy(next[i]);
      tangent.subVectors(next[Math.min(count, i + 1)], next[Math.max(0, i - 1)]).normalize();
      links[i].quaternion.setFromUnitVectors(axis, tangent);
    }
  }
  update(0, 0);
  return { root, update };
}

export function createRapunzelColoring({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(); object.name = 'Coloring Rapunzel';
  const kit = createSceneKit(THREE, object, { flatShading: true });
  const hero = createPerson(THREE, object, kit, 'rapunzel', 0, 0, 0, () => {});
  hero.hit.name = 'Rapunzel coloring hit area';
  hero.pose(0);
  const turn = createRigRotator(hero.rig);
  for (const [side, sign] of [['left', 1], ['right', -1]]) turn(`${side}Shoulder`, 0, 0, sign * .23);
  const braid = createColoringBraid(THREE, kit, hero.object);
  let time = 0, untilAction = FIRST_ACTION, sing = 0, spin = 0, sway = 0, yaw = 0, flagWave = 0, shadow, targets = [], set;
  const bits = [];
  const animated = createTapReaction({ duration: 2.6, variations: 2,
    apply(t, variation) {
      sing = variation ? 0 : pulse(t) ** 2;
      sway = variation ? pulse(t) ** 2 : .12 * sing;
      spin = variation ? sway : 0;
    },
    rest() { sing = spin = sway = 0; },
  });
  function act() { hero.onTap(); animated.trigger(); untilAction = ACTION_INTERVAL; }
  const at = new THREE.Vector3();
  return {
    object, figure: hero.object, parts: COLORING_PARTS, partOf,
    page: { height: 1400 },
    stage(scene) {
      setupSceneLighting(THREE, scene, {
        sky: 0xeef0e2, fog: [20, 66], fogColor: 0xe9ecdf,
        hemisphere: [0xfaf6e8, 0x7a8f6c, 1.85],
        sun: { color: 0xffe2a8, intensity: 2.2, position: [10, 7, 8] },
      });
      addSkyDome(THREE, scene, { top: 0x8fbfe6, horizon: 0xf8ecd0, below: 0xe9ecdf,
        sun: { direction: [1, .3, .55], color: 0xfffbe6, glow: 0xffe6a0, size: 4 } });
      const clearing = new THREE.Group(); clearing.name = 'Coloring tower clearing'; scene.add(clearing);
      const stageKit = createSceneKit(THREE, clearing, { flatShading: true });
      set = createTowerClearing(THREE, clearing, stageKit);
      const prop = (id, root, radius, y, animate) => {
        const clock = createTapReaction({ duration: 2.2, apply(t) { animate(pulse(t) ** 2, t); }, rest() { animate(0, 0); } });
        const hit = createHitBox(THREE, root, { radius, y, name: `${id} coloring hit area` });
        bits.push(clock); return { id, hitArea: hit, onTap: () => clock.trigger() };
      };
      targets = [{ id: 'rapunzel', hitArea: hero.hit, onTap: act },
        prop('squirrel', set.stump, .7, .7, k => { set.squirrelBody.position.y = .1 * k; set.squirrelBody.rotation.x = -.25 * k; }),
        prop('bird-nest', set.nestTree, .8, 3.5, (k, t) => set.chicks.forEach((chick, i) => { chick.position.y = .05 + .12 * k * Math.max(0, Math.sin(t * 20 + i)); })),
        prop('stone-tower', set.tower, 2.2, 5, k => { flagWave = k; }),
        prop('mushroom-ring', set.ring, 1.1, .2, (k, t) => set.caps.forEach((cap, i) => { cap.position.y = .15 * k * Math.max(0, Math.sin(t * 14 - i)); })),
      ];
      let rabbit = 0;
      const rabbits = []; clearing.traverse(node => { if (node.name === 'Rabbit') rabbits.push(node); });
      for (const animal of rabbits) targets.push(prop(`rabbit-${++rabbit}`, animal, .3, .2, k => { animal.position.y = .22 * k; }));
      mergeRigidParts(THREE, clearing);
      object.position.set(SPOT.x, 0, SPOT.z);
      hero.pose(0);
      shadow = createSoftShadow(THREE, scene, { radius: [.83, .52], opacity: .62, x: SPOT.x, z: SPOT.z, y: .006, name: 'Coloring Rapunzel shadow' });
      return { target: [SPOT.x, .91, SPOT.z], rise: .88, fov: 43, width: 2.2, height: 2.4 };
    },
    pick(raycaster) { return pickStageTap(raycaster, targets, act); },
    tap(raycaster) { const picked = this.pick(raycaster); picked.react(); return picked.id; },
    update(dt) {
      time += dt;
      untilAction -= dt; if (untilAction <= 0) act();
      animated.update(dt);
      const calm = reducedMotion() ? .25 : 1;
      hero.pose(dt, { wave: sing * .85, open: sway * .65, talking: sing > .1, look: sing * .12 });
      // Integrate the turn, so restarting a tap halfway through a twirl never snaps.
      if (spin > 0) yaw += (Math.PI * 4 / 2.6) * spin * dt;
      else yaw += Math.atan2(Math.sin(-yaw), Math.cos(-yaw)) * Math.min(1, dt * 4);
      hero.object.rotation.y = reducedMotion() ? .22 * sway : yaw;
      braid.update(time, sway * calm + .035 * (1 + Math.sin(time * 1.8)));
      for (const bit of bits) bit.update(dt);
      set.flag.rotation.y = .3 * Math.sin(time * 1.5) + .6 * flagWave * Math.sin(time * 5);
      set.squirrelTail.rotation.x = .08 * Math.sin(time * 2);
      hero.object.getWorldPosition(at); shadow.mesh.position.x = at.x; shadow.mesh.position.z = at.z;
      shadow.mesh.rotation.y = hero.object.rotation.y;
      shadow.setHeight(sway * .22 * calm);
    },
  };
}
