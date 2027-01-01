import { createGroundMesh } from '../../core/terrain.js';
import { addGroup } from '../../core/geometry.js';
import { seededRandom } from '../../core/random.js';
import { createBubbles } from '../../core/effects/bubbles.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { createSandCaustic, createKelpBlade, fadeRayEnds } from './underwater-pilot.js';

// Round undersea diorama for "Life Under the Sea". The play floor is a sandy disc
// about 8 units across; a ring of rock cliffs closes the view on every side, and
// fog plus a light water dome hide the edges, so each turn of the camera shows a
// finished scene: coral gardens, kelp, the sea king's palace far behind.
export const SEA = Object.freeze({
  floorRadius: 8.5,
  // The floor starts to rise outside the camera orbit (landscape 10.5, portrait up to
  // about 16) and the cliffs stand beyond it, so the camera never enters the rock.
  rimRadius: 11,
  cliffRadius: 22.5,
  water: 0x1f86b5,
  deep: 0x0d4f7c,
  surface: 0x8fe3f2,
});

const TAU = Math.PI * 2;

export function seaFloorHeight(x, z) {
  const r = Math.hypot(x, z);
  const dunes = .16 * Math.sin(x * .7 + .4) * Math.cos(z * .55) + .07 * Math.sin(x * 1.9 - z * 1.3);
  // The floor rises toward the cliffs, so the horizon line is always rock or fog.
  const rim = r > SEA.rimRadius ? ((r - SEA.rimRadius) / 5) ** 2 * 1.5 : 0;
  return dunes + rim;
}

/**
 * The undersea diorama, shared by the Little Mermaid's sea-floor scenes. `seed`
 * varies the layout; `clear` lists circles ({ x, z, r }) kept free of kelp, coral
 * and pebbles for a scene's own set pieces (scenery there moves outward). `height` shapes
 * another floor (the puzzle's slope), `segments` how finely.
 */
export function createSeaFloor({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { seed = 7, clear = [], height = seaFloorHeight, segments = 56, pilot = false } = {}) {
  const { matte, mesh } = kit;
  const random = seededRandom(seed);
  const blocked = (x, z, pad = 0) => clear.some(c => Math.hypot(x - c.x, z - c.z) < c.r + pad);
  // The first free radius at angle `a`, starting from `r` and moving outward.
  const freeRadius = (a, r, pad) => { while (r < 9.5 && blocked(Math.sin(a) * r, Math.cos(a) * r, pad)) r += .4; return r; };
  const between = (a, b) => a + random() * (b - a);
  const animated = [];
  const taps = []; // { id, object, hit, reaction, emitAt }
  const plants = []; // kelp tufts and coral gardens, which a film camera can clear away

  // Water dome: vertex colours from deep blue at the horizon to bright water above.
  const domeGeometry = new THREE.SphereGeometry(60, 24, 12);
  const deep = new THREE.Color(SEA.water), bright = new THREE.Color(SEA.surface), domeColors = [];
  const position = domeGeometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const t = Math.max(0, position.getY(i) / 60);
    const c = deep.clone().lerp(bright, t ** 1.6);
    domeColors.push(c.r, c.g, c.b);
  }
  domeGeometry.setAttribute('color', new THREE.Float32BufferAttribute(domeColors, 3));
  const dome = new THREE.Mesh(domeGeometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Water dome';
  dome.renderOrder = -1;
  scene.add(dome);

  // Sand with soft ripples; darker and greener toward the cliffs.
  const sand = new THREE.Color(0xeedb9f), ripple = new THREE.Color(0xd6c088), moss = new THREE.Color(0x7f9d7a);
  const floor = createGroundMesh(THREE, {
    size: [64, 64], segments: [segments, segments], height, name: 'Sea floor',
    tint(x, z, color) {
      const r = Math.hypot(x, z);
      color.copy(sand).lerp(ripple, .5 + .5 * Math.sin(x * 1.6 + z * 1.1 + Math.sin(z * .7) * 2));
      return color.lerp(moss, Math.min(1, Math.max(0, (r - SEA.floorRadius) / 8)) * .7);
    },
  });
  const caustic = pilot ? createSandCaustic(THREE) : null;
  if (caustic) floor.material.map = caustic;
  scene.add(floor);

  // Cliff ring: large faceted rocks on every side, stacked for height.
  const cliffColors = [0x5d6f86, 0x6e7c93, 0x7a6f92, 0x526379];
  const cliffs = addGroup(THREE, scene, 'Rock cliffs');
  for (let i = 0; i < 22; i++) {
    const a = i / 22 * TAU + between(-.08, .08), r = SEA.cliffRadius + between(-1, 1.6);
    const x = Math.sin(a) * r, z = Math.cos(a) * r, base = height(x, z);
    const w = between(3.4, 5), h = between(3.5, 6.5);
    mesh(kit.facet, matte(cliffColors[i % 4]), x, base + h * .45, z, w, h, w * .8, cliffs).rotation.set(between(-.2, .2), a, between(-.15, .15));
    if (i % 2 === 0) mesh(kit.facet, matte(cliffColors[(i + 1) % 4]), x * .97, base + h * 1.05, z * .97, w * .65, h * .6, w * .55, cliffs).rotation.y = a + 1;
  }
  // Pebbles and mid-sized rocks inside the floor, never in the middle.
  const pebbles = addGroup(THREE, scene, 'Pebbles');
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU + between(0, .4), r = freeRadius(a, between(4.6, 8.2), .5);
    const x = Math.sin(a) * r, z = Math.cos(a) * r, s = between(.25, .7);
    mesh(kit.facet, matte(cliffColors[i % 4]), x, height(x, z) + s * .3, z, s * 1.3, s * .8, s, pebbles).rotation.y = a;
  }

  // Coral gardens: six patches spread around, each mixing a few coral shapes.
  const branch = new THREE.CylinderGeometry(.06, .1, 1, 5).translate(0, .5, 0);
  const tube = new THREE.CylinderGeometry(.1, .12, 1, 6, 1, true).translate(0, .5, 0);
  const fanShape = new THREE.CircleGeometry(.6, 7, 0, Math.PI).rotateZ(0);
  const coralColors = [0xff6f91, 0xff9a52, 0xb06ce0, 0xffd056, 0xff5a6e, 0x48c7b8];
  function branchingCoral(parent, color) {
    const group = addGroup(THREE, parent, 'Branching coral');
    mesh(branch, matte(color), 0, 0, 0, 1.4, .8, 1.4, group);
    for (let k = 0; k < 5; k++) {
      const arm = mesh(branch, matte(color), 0, .55, 0, 1, between(.45, .75), 1, group);
      arm.rotation.set(between(.4, .8), k / 5 * TAU, 0, 'YXZ');
    }
    return group;
  }
  function brainCoral(parent, color) {
    const group = addGroup(THREE, parent, 'Brain coral');
    mesh(kit.round, matte(color), 0, .18, 0, .5, .32, .5, group);
    return group;
  }
  function tubeCoral(parent, color) {
    const group = addGroup(THREE, parent, 'Tube coral');
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * TAU;
      mesh(tube, matte(color), Math.sin(a) * .16, 0, Math.cos(a) * .16, 1, between(.4, .9), 1, group).rotation.set(Math.cos(a) * .2, 0, -Math.sin(a) * .2);
    }
    return group;
  }
  function fanCoral(parent, color) {
    const group = addGroup(THREE, parent, 'Fan coral');
    group.userData.dynamic = true; // it sways
    const fan = new THREE.Mesh(fanShape, new THREE.MeshLambertMaterial({ color, flatShading: true, side: THREE.DoubleSide }));
    fan.position.y = .05; fan.scale.set(1.2, 1.5, 1);
    group.add(fan);
    mesh(branch, matte(0x8a5a44), 0, 0, 0, .6, .3, .6, group);
    animated.push({ object: fan, kind: 'fan', phase: random() * TAU });
    return group;
  }
  const makers = [branchingCoral, brainCoral, tubeCoral, fanCoral];
  for (let p = 0; p < 6; p++) {
    const a = p / 6 * TAU + .5, r = freeRadius(a, between(5, 7.2), 1.2);
    const patch = addGroup(THREE, scene, 'Coral garden', Math.sin(a) * r, 0, Math.cos(a) * r, a);
    plants.push(patch);
    for (let k = 0; k < 4; k++) {
      const x = between(-.9, .9), z = between(-.6, .6);
      const coral = makers[(p + k) % 4](patch, coralColors[(p * 2 + k) % coralColors.length]);
      coral.position.set(x, height(patch.position.x + x, patch.position.z + z), z);
      coral.scale.setScalar(between(.8, 1.3));
      coral.rotation.y = between(0, TAU);
    }
    batchStaticMeshes(THREE, patch);
    const hit = createHitBox(THREE, patch, { radius: 1.2, y: .5, name: `coral-${p + 1} hit area` });
    const reaction = createTapReaction({ duration: 1.6, variations: 1,
      apply(t) { const e = pulse(t) * (reducedMotion() ? .3 : 1); patch.scale.set(1 - e * .08, 1 + e * .18, 1 - e * .08); },
      rest() { patch.scale.setScalar(1); } });
    taps.push({ id: `coral-${p + 1}`, object: patch, hit, reaction, sound: 'coral', emitAt: { x: patch.position.x, y: height(patch.position.x, patch.position.z) + .6, z: patch.position.z } });
  }

  // Kelp: tall segmented stems that sway from the root up. The joints are plain
  // groups; every segment is one instance of a single InstancedMesh that follows
  // its joint each frame (one draw call for all kelp).
  const kelpSegment = pilot ? createKelpBlade(THREE) : new THREE.ConeGeometry(.17, 1, 5).translate(0, .5, 0);
  const kelpParts = [], kelpTufts = [], kelpSways = [];
  for (let i = 0; i < 16; i++) {
    // Never in the ring where the camera turns (camera.js): beside a blocked spot, not behind it.
    const r = between(3.6, 6), way = i % 2 ? 1 : -1;
    let a = (i + .5) / 16 * TAU;
    for (let k = 0; k < 40 && blocked(Math.sin(a) * r, Math.cos(a) * r, .5); k++) a += way * .08;
    const x = Math.sin(a) * r, z = Math.cos(a) * r;
    const tuft = addGroup(THREE, scene, 'Kelp', x, height(x, z), z);
    kelpTufts.push(tuft);
    plants.push(tuft);
    const sway = { boost: 0, clock: 0, tilt: 0 };
    kelpSways.push(sway);
    const stems = 2 + (i % 2);
    for (let k = 0; k < stems; k++) {
      let parent = addGroup(THREE, tuft, 'Kelp stem', (k - 1) * .16, 0, (k % 2) * .12, pilot ? a + k * 1.7 : 0);
      const color = new THREE.Color(k % 2 ? 0x3fa25f : 0x2c8650), segments = 3 + (i % 3);
      for (let s = 0; s < segments; s++) {
        const joint = addGroup(THREE, parent, 'Kelp joint', 0, s ? .62 : 0, 0);
        kelpParts.push({ joint, tuft, color, size: new THREE.Matrix4().makeScale(1 - s * .12, .75, 1 - s * .12) });
        animated.push({ object: joint, kind: 'kelp', phase: i * .8 + k * 1.7 + s * .5, sway });
        parent = joint;
      }
    }
    const hit = createHitBox(THREE, tuft, { radius: .6, y: 1.1, name: `kelp-${i + 1} hit area` });
    const reaction = createTapReaction({ duration: 2.6, variations: 1, apply(t) { sway.boost = pulse(t); }, rest() { sway.boost = 0; } });
    taps.push({ id: `kelp-${i + 1}`, object: tuft, hit, reaction, sound: 'kelp', emitAt: { x, y: tuft.position.y + .4, z } });
  }

  const kelp = new THREE.InstancedMesh(kelpSegment, new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: !pilot, ...(pilot ? { vertexColors: true, side: THREE.DoubleSide } : {}) }), kelpParts.length);
  kelp.name = 'Kelp segments';
  kelp.frustumCulled = false;
  kelpParts.forEach(({ color }, i) => kelp.setColorAt(i, color));
  scene.add(kelp);
  const kelpMatrix = new THREE.Matrix4();
  function placeKelp() {
    for (const tuft of kelpTufts) tuft.updateWorldMatrix(true, true);
    kelpParts.forEach(({ joint, size, tuft }, i) => kelp.setMatrixAt(i,
      tuft.visible ? kelpMatrix.multiplyMatrices(joint.matrixWorld, size) : kelpMatrix.makeScale(0, 0, 0)));
    kelp.instanceMatrix.needsUpdate = true;
  }
  placeKelp();

  // The sea king's palace, far behind the cliffs and softened by fog.
  const palace = addGroup(THREE, scene, 'Sea palace', 0, height(0, -27), -27);
  const palaceStone = matte(0x8fc4cf), palaceRoof = matte(0x5ea3b5);
  palace.scale.setScalar(1.4);
  mesh(kit.box, palaceStone, 0, 2.2, 0, 7, 4.4, 3, palace);
  const tower = new THREE.CylinderGeometry(.7, .85, 1, 7).translate(0, .5, 0);
  const spire = new THREE.ConeGeometry(1, 1, 7).translate(0, .5, 0);
  for (const [x, h, s] of [[-4.2, 7.5, 1], [4.2, 7.5, 1], [-1.8, 9, .9], [1.8, 9, .9], [0, 11.5, 1.1]]) {
    mesh(tower, palaceStone, x, 0, 0, s, h, s, palace);
    mesh(spire, palaceRoof, x, h, 0, s * 1.15, 2.4, s * 1.15, palace);
  }

  // Static scenery draws as a few instanced batches (performance on phones).
  for (const group of [cliffs, pebbles, palace]) batchStaticMeshes(THREE, group);

  // Light rays from the surface: a few faint additive shafts that sway slowly.
  const rayMaterial = new THREE.MeshBasicMaterial({ color: 0xcff6ff, transparent: true, opacity: .07, depthWrite: false,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, vertexColors: pilot });
  const rayGeometry = new THREE.CylinderGeometry(.5, 1.6, 16, 6, pilot ? 8 : 1, true).translate(0, -8, 0);
  if (pilot) fadeRayEnds(THREE, rayGeometry);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU + .3, r = between(2, 7);
    const ray = new THREE.Mesh(rayGeometry, rayMaterial);
    ray.name = 'Light ray';
    ray.position.set(Math.sin(a) * r, 14, Math.cos(a) * r);
    ray.rotation.set(.12, 0, -.18);
    ray.renderOrder = 1;
    scene.add(ray);
    animated.push({ object: ray, kind: 'ray', phase: i * 1.1 });
  }

  // Ambient bubbles rise from vents between the rocks.
  const bubbles = createBubbles(THREE, scene, { count: 64, ceiling: 10 });
  const vents = Array.from({ length: 5 }, (_, i) => {
    const a = i / 5 * TAU + 1.1, r = between(4.5, 7.5), x = Math.sin(a) * r, z = Math.cos(a) * r;
    return { x, y: height(x, z) + .1, z, wait: between(.3, 3) };
  });

  let time = 0;
  return {
    bubbles,
    height,
    /**
     * Hides the kelp and coral that would stand between a still camera and what it films
     * (within `width` of the line from `eye` to `look`); `clearView()` brings them back.
     */
    clearView(eye = null, look = null, width = 1.5) {
      for (const plant of plants) {
        let near = false;
        if (eye) {
          const dx = eye[0] - look[0], dz = eye[2] - look[2], { x, z } = plant.position;
          const u = Math.max(-.15, Math.min(1.1, ((x - look[0]) * dx + (z - look[2]) * dz) / (dx * dx + dz * dz || 1)));
          near = Math.hypot(x - look[0] - dx * u, z - look[2] - dz * u) < width;
        }
        plant.visible = !near;
      }
      placeKelp();
    },
    update(dt) {
      time += dt;
      if (caustic) caustic.offset.set(reducedMotion() ? 0 : .025 * time % 1, reducedMotion() ? 0 : .018 * time % 1);
      const calm = reducedMotion() ? .3 : 1;
      // Each tuft's sway clock advances by speed × dt (once per tuft per frame), so
      // a tap that speeds the sway up changes its tempo smoothly instead of shaking.
      for (const sway of kelpSways) {
        sway.clock += dt * (1.2 + sway.boost * 1.3);
        sway.tilt += dt * .9 * (1 + sway.boost * 1.1);
      }
      for (const { object, kind, phase, sway } of animated) {
        if (kind === 'kelp') {
          const size = (.1 + sway.boost * .28) * calm;
          object.rotation.z = Math.sin(sway.clock + phase) * size;
          object.rotation.x = Math.cos(sway.tilt + phase) * size * .5;
        }
        else if (kind === 'fan') object.rotation.y = Math.sin(time * .8 + phase) * .18 * calm;
        else object.rotation.z = -.18 + Math.sin(time * .25 + phase) * .05 * calm;
      }
      placeKelp();
      rayMaterial.opacity = .06 + Math.sin(time * .6) * .015 * calm;
      for (const vent of vents) {
        vent.wait -= dt;
        if (vent.wait > 0) continue;
        vent.wait = reducedMotion() ? 6 : between(2.5, 5);
        bubbles.emit(vent, { amount: 4, speed: 1, spread: .25, size: .06, random });
      }
      for (const tap of taps) tap.reaction.update(dt);
      bubbles.update(dt);
    },
    reset() { time = 0; if (caustic) caustic.offset.set(0, 0); bubbles.clear(); for (const tap of taps) tap.reaction.reset(); },
    // Kelp tufts sway hard and coral gardens bounce when tapped; both release bubbles.
    tapTargets: taps.map(tap => ({ id: tap.id, object: tap.object, pickObject: tap.object, hitArea: tap.hit,
      onTap() { tap.reaction.trigger(); bubbles.emit(tap.emitAt, { amount: 5, spread: .4, size: .06 }); sound(tap.sound); } })),
  };
}
