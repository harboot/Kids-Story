import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createGroundMesh } from '../../core/terrain.js';
import { addGroup } from '../../core/geometry.js';
import { createStoryScene, createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { metadata } from './metadata.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'under-the-sea');

// Stage 2 test diorama: sea floor, rocks and seaweed all around, and one starfish
// that reacts to taps. Stages 3 to 6 replace it with the full scene.
export function createUnderTheSeaScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { matte, mesh } = kit;

  setupSceneLighting(THREE, scene, {
    sky: 0x1c78a8, fog: [12, 30], fogColor: 0x1c78a8,
    hemisphere: [0xbfe8ff, 0x2f6d6a, 2.3],
    sun: { color: 0xfff3d6, intensity: 1.7, position: [4, 12, 6] },
  });

  const sand = new THREE.Color(0xe8d49a), darkSand = new THREE.Color(0xc9b47c);
  const floorHeight = (x, z) => .18 * Math.sin(x * .7) * Math.cos(z * .6);
  scene.add(createGroundMesh(THREE, {
    size: [60, 60], segments: [40, 40], height: floorHeight, name: 'Sea floor',
    tint: (x, z, color) => color.copy(sand).lerp(darkSand, .5 + .5 * Math.sin(x * 1.3 + z * .9)),
  }));

  // Rocks and seaweed spread on every side, so each viewing angle has a foreground.
  const rockColors = [0x7d8a99, 0x6b7a8c, 0x93879e];
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2 + .3, r = 5.5 + (i % 3) * 1.4;
    const x = Math.sin(a) * r, z = Math.cos(a) * r, s = .6 + (i % 4) * .25;
    mesh(kit.facet, matte(rockColors[i % 3]), x, floorHeight(x, z) + s * .35, z, s * 1.2, s * .8, s).rotation.y = a;
  }
  const seaweed = [];
  const blade = new THREE.ConeGeometry(.16, 1, 5).translate(0, .5, 0);
  for (let i = 0; i < 14; i++) {
    const a = (i + .5) / 14 * Math.PI * 2, r = 3.6 + (i % 4) * 1.1;
    const x = Math.sin(a) * r, z = Math.cos(a) * r;
    const tuft = addGroup(THREE, scene, 'Seaweed', x, floorHeight(x, z), z);
    for (let k = 0; k < 3; k++) {
      const stem = mesh(blade, matte(k % 2 ? 0x3f9b5b : 0x2f8050), (k - 1) * .14, 0, (k % 2) * .1, 1, 1.4 + k * .45, 1, tuft);
      seaweed.push({ stem, phase: i * .7 + k * 1.3 });
    }
  }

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

  let time = 0;
  return template.complete({
    tapTargets: [{ id: 'starfish', object: starfish, pickObject: starfish, hitArea: starHit,
      onTap() { starTap.trigger(); audio?.effect?.('jump'); } }],
    update(dt) {
      time += dt;
      const sway = reducedMotion() ? .3 : 1;
      for (const { stem, phase } of seaweed) stem.rotation.z = Math.sin(time * 1.4 + phase) * .12 * sway;
      starTap.update(dt);
    },
    reset() { time = 0; starTap.reset(); },
  });
}
