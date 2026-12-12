import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox } from '../../core/story-scene.js';
import { addGroup } from '../../core/geometry.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createGroundMesh } from '../../core/terrain.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { seededRandom } from '../../core/random.js';
import { metadata } from './metadata.js';
import { createFadingWalls } from './fading-walls.js';
import { createBoxHouse } from './houses.js';
import { createStorySound, music } from './audio.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'farm');
const TAU = Math.PI * 2;
export const FARM = Object.freeze({ grass: 0x8fca6a, dark: 0x6fae55, path: 0xd8b98a, sky: 0x9ad8f5, horizon: 0xfff2d6, fog: 0xeaf6ff });

// Scene 1 (foundation): Mother Pig's farm on a sunny morning. The cottage is built
// from fading wall panels, so turning the scene shows the low furniture inside.
// The pigs, Mother Pig, the animals and the rest of the farm come in later stages.
export function createFarmScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte } = kit;
  setupSceneLighting(THREE, scene, {
    sky: FARM.sky, fog: [24, 70], fogColor: FARM.fog,
    hemisphere: [0xf2f8ff, 0x7fae5a, 1.7],
    sun: { color: 0xfff1d6, intensity: 2, position: [8, 14, 8] },
  });
  const sound = createStorySound(audio);
  const random = seededRandom(3);

  // Ground with a winding dirt path, a sky dome and soft hills all round.
  const grass = new THREE.Color(FARM.grass), dark = new THREE.Color(FARM.dark), dirt = new THREE.Color(FARM.path);
  scene.add(createGroundMesh(THREE, {
    size: [90, 90], segments: [60, 60], name: 'Farm ground',
    tint(x, z, color) {
      const onPath = Math.abs(x - Math.sin(z * .25) * 1.6) < .8 && z > .4;
      return onPath ? color.copy(dirt) : color.copy(grass).lerp(dark, .5 + .5 * Math.sin(x * .7) * Math.sin(z * .6));
    },
  }));
  const domeGeometry = new THREE.SphereGeometry(80, 24, 12);
  const low = new THREE.Color(FARM.horizon), high = new THREE.Color(FARM.sky), c = new THREE.Color(), colors = [];
  const dp = domeGeometry.attributes.position;
  for (let i = 0; i < dp.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, dp.getY(i) / 30))); colors.push(c.r, c.g, c.b); }
  domeGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(domeGeometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Morning sky';
  dome.renderOrder = -1;
  scene.add(dome);
  const scenery = addGroup(THREE, scene, 'Farm scenery');
  const hill = [0x7fbf5f, 0x6fae55, 0x8fca6a].map(matte);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU + random() * .3, r = 26 + random() * 8, s = 5 + random() * 5;
    mesh(kit.facet, hill[i % 3], Math.sin(a) * r, 0, Math.cos(a) * r, s * 1.6, s * .6, s, scenery);
  }
  // A wooden fence round the yard, open where the path leaves.
  const post = matte(0xa77a4c), rail = matte(0xc29a68);
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * TAU;
    if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .3) continue; // the gate toward the path (+Z)
    const x = Math.sin(a) * 8.5, z = Math.cos(a) * 8.5;
    mesh(kit.box, post, x, .45, z, .14, .9, .14, scenery);
    mesh(kit.box, rail, x, .6, z, 2.1, .08, .06, scenery).rotation.y = a + Math.PI / 2;
    mesh(kit.box, rail, x, .3, z, 2.1, .08, .06, scenery).rotation.y = a + Math.PI / 2;
  }
  batchStaticMeshes(THREE, scenery);

  // Mother Pig's cottage, with fading walls, and low furniture inside.
  const walls = createFadingWalls(THREE);
  walls.watch(scene);
  const cottage = createBoxHouse({ THREE, kit, walls }, scene, { x: -.4, z: -2.2, width: 3.6, depth: 2.8, height: 1.9, name: 'Mother Pig cottage' });
  const inside = addGroup(THREE, cottage.root, 'Cottage furniture');
  const wood = matte(0x9a6a44), cloth = matte(0xff9fb4);
  mesh(kit.box, wood, 0, .7, -.3, 1.1, .08, .7, inside); // table: all furniture stays below FURNITURE_MAX_HEIGHT
  for (const [lx, lz] of [[-.45, -.55], [.45, -.55], [-.45, -.05], [.45, -.05]]) mesh(kit.box, wood, lx, .35, lz, .07, .7, .07, inside);
  mesh(kit.box, cloth, 0, .76, -.3, .6, .02, .5, inside);
  for (const sx of [-.9, .9]) mesh(kit.box, wood, sx, .25, -.3, .4, .5, .4, inside); // stools
  mesh(kit.box, matte(0xf2ece0), -1.2, .45, -.9, .8, .9, .5, inside); // cupboard
  const cottageHit = createHitBox(THREE, cottage.root, { radius: 1.9, y: 1.2, name: 'cottage hit area' });
  const sparkles = createSparkles(THREE, scene, { count: 48 });
  const smokeAt = new THREE.Vector3();
  let wiggle = 0;
  const cottageReaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { wiggle = pulse(t); }, rest() { wiggle = 0; } });
  const cottageTarget = {
    id: 'cottage', object: cottage.root, hit: cottageHit,
    onTap() {
      cottageReaction.trigger();
      sound('cottage');
      if (cottage.chimney) sparkles.emit(cottage.chimney.localToWorld(smokeAt.set(0, 1.1, 0)), { amount: 10, spread: .3, speed: .8, size: .14, life: 1.8, tint: 0xf4f4f4 });
    },
  };

  // Round apple trees (this story's own kind of tree). Tap: the apples bounce.
  const trees = [{ id: 'apple-tree-1', x: 4.2, z: -3.4 }, { id: 'apple-tree-2', x: -5.2, z: 2.2 }].map(({ id, x, z }, n) => {
    const root = addGroup(THREE, scene, `Apple tree ${id}`, x, 0, z);
    mesh(new THREE.CylinderGeometry(.16, .24, 1.4, 6).translate(0, .7, 0), matte(0x8a6440), 0, 0, 0, 1, 1, 1, root);
    const crown = addGroup(THREE, root, 'Apple tree crown', 0, 2, 0);
    mesh(kit.round, matte(0x4f9a4a), 0, 0, 0, 1.1, .95, 1.1, crown);
    mesh(kit.round, matte(0x5fae55), .5, .3, .3, .6, .55, .6, crown);
    const apples = [];
    for (let k = 0; k < 7; k++) {
      const a = k / 7 * TAU + n, apple = mesh(kit.round, matte(0xe5484d), Math.sin(a) * .95, -.2 + (k % 3) * .3, Math.cos(a) * .95, .13, .13, .13, crown);
      apples.push({ apple, y: apple.position.y, phase: k * .7 });
    }
    const hit = createHitBox(THREE, root, { radius: 1.3, y: 1.8, name: `${id} hit area` });
    let bounce = 0, clock = n;
    const reaction = createTapReaction({ duration: 2.2, variations: 1, apply(t) { bounce = pulse(t) * (reducedMotion() ? .3 : 1); }, rest() { bounce = 0; } });
    return {
      id, object: root, hit,
      onTap() { reaction.trigger(); sound('apples'); },
      update(dt) {
        reaction.update(dt);
        clock += dt * 1.2;
        crown.rotation.z = Math.sin(clock * .5) * .02;
        crown.scale.setScalar(1 + bounce * .04);
        for (const a of apples) a.apple.position.y = a.y + Math.abs(Math.sin(clock * 6 + a.phase)) * .12 * bounce;
      },
      reset() { reaction.reset(); },
    };
  });

  return template.complete({
    tapTargets: [cottageTarget, ...trees].map(({ id, object, hit, onTap }) => ({ id, object, pickObject: object, hitArea: hit, onTap })),
    music,
    update(dt) {
      cottageReaction.update(dt);
      cottage.root.scale.set(1 + wiggle * .02, 1 - wiggle * .015, 1 + wiggle * .02);
      for (const tree of trees) tree.update(dt);
      walls.update(dt);
      sparkles.update(dt);
    },
    reset() { cottageReaction.reset(); walls.reset(); sparkles.clear(); for (const tree of trees) tree.reset(); },
  });
}
