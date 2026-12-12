import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { addGroup } from '../../core/geometry.js';
import { createStoryScene, createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { metadata } from './metadata.js';
import { createSeaFloor, SEA } from './sea-floor.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'under-the-sea');

// Scene 1: the undersea diorama (sea-floor.js) and the creatures that live in it.
// The starfish is the first tap target; stages 4 to 6 add the other creatures,
// the mermaids and their reactions.
export function createUnderTheSeaScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { matte, mesh } = kit;

  setupSceneLighting(THREE, scene, {
    sky: SEA.water, fog: [14, 44], fogColor: SEA.water,
    hemisphere: [0xc7efff, 0x2f6d6a, 2.3],
    sun: { color: 0xfff3d6, intensity: 1.8, position: [4, 12, 6] },
  });
  const sea = createSeaFloor({ THREE, scene, kit, reducedMotion });
  const floorHeight = sea.height;

  // The starfish: five faceted arms around a center, with a bigger invisible hit area.
  const starfish = addGroup(THREE, scene, 'Starfish', 0, floorHeight(0, 2) + .12, 2);
  starfish.scale.setScalar(1.6);
  const arm = new THREE.ConeGeometry(.18, .62, 4).rotateZ(-Math.PI / 2).translate(.31, 0, 0);
  for (let i = 0; i < 5; i++) mesh(arm, matte(0xf27c4a), 0, 0, 0, 1, .5, 1, starfish).rotation.y = i / 5 * Math.PI * 2;
  mesh(kit.facet, matte(0xffa66b), 0, .02, 0, .2, .1, .2, starfish);
  const starHit = createHitBox(THREE, starfish, { radius: .75, y: .1, name: 'Starfish hit area' });
  const starRest = starfish.position.y;
  const starTap = createTapReaction({
    duration: 1.2, variations: 2,
    apply(t, variation) {
      const lift = reducedMotion() ? .1 : .7;
      starfish.position.y = starRest + pulse(t) * lift;
      starfish.rotation.y = (variation === 0 ? 1 : -1) * t * Math.PI * 2;
      starfish.rotation.z = variation === 1 ? pulse(t) * .5 : 0;
      starfish.scale.setScalar(1.6 * (1 + pulse(t) * .15));
    },
    rest() { starfish.position.y = starRest; starfish.rotation.set(0, 0, 0); starfish.scale.setScalar(1.6); },
  });

  return template.complete({
    tapTargets: [{ id: 'starfish', object: starfish, pickObject: starfish, hitArea: starHit,
      onTap() { starTap.trigger(); sea.bubbles.emit({ x: starfish.position.x, y: starfish.position.y + .2, z: starfish.position.z }, { amount: 6 }); audio?.effect?.('jump'); } }],
    update(dt) {
      sea.update(dt);
      starTap.update(dt);
    },
    reset() { sea.reset(); starTap.reset(); },
  });
}
