import { addGroup } from '../../core/geometry.js';
import { createPatternGround, mountainGrassTint } from './ground.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { bambooHeight, createBambooGrove, createFlowers, createPeachTree, createPine } from './flora.js';

// Flower Fruit Mountain (scenes 1 and 2): a green mountain top ringed by tall rocky
// cliffs, a great waterfall falling into a round pool, a river winding away, bamboo,
// peach trees, pines on the rocks, flowers and far misty peaks. `layout` places
// everything, so scene 2 can reuse the set from another side.
const TAU = Math.PI * 2;

/**
 * The great waterfall: a sheet of water down a cliff face from `top` to the pool, with
 * white streaks that run down it and foam that boils at its foot. Faces +z (rotate
 * with `yaw`). `update(dt)` runs the water.
 */
export function createWaterfall(THREE, parent, kit, { x = 0, z = 0, yaw = 0, width = 3, top = 10, name = 'Waterfall', color = 0x8fd0e8, glow = 0x1f4a5a } = {}) {
  const { mesh, matte, round, box } = kit;
  const object = addGroup(THREE, parent, name, x, 0, z, yaw);
  const water = new THREE.MeshLambertMaterial({ color, emissive: glow, flatShading: true });
  const white = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x506470, flatShading: true });
  // The sheet bulges out a little at the lip and falls straight.
  mesh(box, water, 0, top / 2, 0, width, top, .25, object);
  mesh(box, water, 0, top + .1, -.3, width * 1.05, .3, .9, object);
  const streaks = addGroup(THREE, object, 'Falling streaks');
  const runs = Array.from({ length: 12 }, (_, i) => {
    const streak = mesh(box, white, (i / 11 - .5) * width * .9, 0, .15, .1 + (i % 3) * .04, 1.4 + (i % 4) * .4, .05, streaks);
    streak.name = 'Water streak';
    return { streak, offset: (i * .37) % 1 };
  });
  const foam = addGroup(THREE, object, 'Waterfall foam', 0, .1, .4);
  const bubbles = Array.from({ length: 9 }, (_, i) => {
    const bubble = mesh(round, white, (i / 8 - .5) * width * 1.1, 0, (i % 2) * .4, .45, .3, .4, foam);
    bubble.name = 'Foam puff';
    return bubble;
  });
  let clock = 0;
  return {
    object, top, width,
    update(dt) {
      if (!(dt > 0)) return;
      clock += dt;
      runs.forEach(({ streak, offset }) => {
        const p = (clock * .55 + offset) % 1;
        streak.position.y = top - p * top;
        streak.visible = p > .02 && p < .97;
      });
      bubbles.forEach((bubble, i) => { const s = .8 + .25 * Math.sin(clock * 3 + i * 1.7); bubble.scale.set(.45 * s, .3 * s, .4 * s); });
    },
    reset() { clock = 0; },
  };
}

// Everything tall stands beyond the portrait camera's orbit (10.5 × 1.45 ≈ 15.2):
// the waterfall and the cliffs from r 17 out; the meadow inside is low.
export const MOUNTAIN_LAYOUT = Object.freeze({
  waterfall: { x: -3.5, z: -17.6, width: 3.6, top: 12.5 },
  pool: { x: -3.5, z: -14.6, r: 2.8 },
  river: [[-3.5, -14.6], [-6, -11], [-8.2, -7], [-9.4, -2.4], [-10.6, 2.6], [-13.4, 8]],
  bamboo: [[7.6, -3.4], [-6.4, 5.4], [16, -8], [-17, -4], [5, 16.6], [-7, 16], [16.4, 6], [-12.6, -12.4], [12.4, -12.6]],
  peaches: [[8.4, 2.4], [-4.3, 3.4], [5.4, -5.4], [4.6, -9.6]],
  pines: [[-9.8, -9.4, 1.2], [9.4, -9.8, -.8]],
});

/** The height the camera must clear at (x, z) on the mountain top (cliffs, waterfall, trees, bamboo). */
export function mountainGround(L = MOUNTAIN_LAYOUT) {
  const wf = L.waterfall;
  return (x, z) => {
    const r = Math.hypot(x, z);
    let h = r > 17 ? (r - 17) * 3 : 0;
    if (Math.abs(x - wf.x) < wf.width / 2 + 3 && z < wf.z + 1.2) h = Math.max(h, wf.top + 1);
    if (L.peaches.some(([px, pz]) => Math.hypot(x - px, z - pz) < 1.6)) h = Math.max(h, 3.4);
    if (L.pines.some(([px, pz]) => Math.hypot(x - px, z - pz) < 2)) h = Math.max(h, 4.4);
    return Math.max(h, bambooHeight(L.bamboo, x, z));
  };
}

/**
 * Builds the mountain top. Returns { waterfall, pool, groves, peaches, update, reset,
 * ground(x, z) } where ground is the height the camera must clear.
 */
export function createFlowerFruitMountain(THREE, scene, kit, { layout = MOUNTAIN_LAYOUT, flowers = true } = {}) {
  const { mesh, matte, round, facet } = kit;
  const L = layout;
  // Grass, with soft mounds, and a rocky edge.
  const grass = matte(0x84b85a), grass2 = matte(0x76a94e), rock = matte(0x9a958a), rock2 = matte(0x86817a), moss = matte(0x6f9a4a);
  // Patterned grass (patches, speckles, wet banks, a worn path): one vertex-coloured surface.
  scene.add(createPatternGround(THREE, { size: 140, segments: 120, tint: mountainGrassTint(L), name: 'Ground' }));
  const land = addGroup(THREE, scene, 'Mountain land');
  for (let i = 0; i < 14; i++) {
    const a = i * 2.3, r = 4 + (i * 41 % 7);
    mesh(round, grass2, Math.sin(a) * r, -.35, Math.cos(a) * r, 1.6 + (i % 3) * .5, .5, 1.3 + (i % 2) * .5, land);
  }
  // Rocks here and there.
  const rocks = [[2.4, -3.2, .5], [-1.6, 4.6, .4], [6.6, -1.2, .55], [-6.4, 4.2, .6], [3.4, 6.4, .45], [-2.2, -5.2, .5], [8.6, -6.2, .8], [-8.4, -6.8, .9]];
  for (const [rx, rz, s] of rocks) {
    mesh(facet, rock, rx, s * .45, rz, s * 1.3, s, s * 1.1, land).rotation.y = rx;
    mesh(facet, moss, rx + s * .2, s * .9, rz, s * .7, s * .25, s * .6, land);
  }
  // The cliffs: tall rock pillars all round beyond the meadow, greener at the top.
  const cliffs = addGroup(THREE, scene, 'Cliffs');
  for (let i = 0; i < 30; i++) {
    const a = i / 30 * TAU, r = 20 + (i * 37 % 5), h = 10 + (i * 53 % 8);
    const x = Math.sin(a) * r, z = Math.cos(a) * r;
    mesh(new THREE.CylinderGeometry(2 + (i % 3) * .5, 3 + (i % 2), h, 6), i % 2 ? rock : rock2, x, h / 2, z, 1, 1, 1, cliffs).rotation.y = a;
    mesh(round, moss, x, h + .3, z, 2.2, .7, 2.2, cliffs);
  }
  // The cliff face behind the waterfall.
  const wf = L.waterfall;
  mesh(new THREE.BoxGeometry(1, 1, 1), rock2, wf.x, wf.top / 2, wf.z - .9, wf.width + 5, wf.top + 1.2, 2, cliffs);
  mesh(round, moss, wf.x, wf.top + .7, wf.z - .9, (wf.width + 5) * .6, .7, 1.6, cliffs);
  for (const s of [-1, 1]) mesh(facet, rock, wf.x + s * (wf.width / 2 + 1.2), wf.top * .3, wf.z + .2, 1.4, wf.top * .35, 1.2, cliffs);

  const waterfall = createWaterfall(THREE, scene, kit, { x: wf.x, z: wf.z, width: wf.width, top: wf.top });
  // The pool at its foot and the river winding away, with stones along the banks.
  const waterMat = new THREE.MeshLambertMaterial({ color: 0x6cc0dc, emissive: 0x123a48, flatShading: true });
  const pool = addGroup(THREE, scene, 'Pool', L.pool.x, 0, L.pool.z);
  mesh(new THREE.CylinderGeometry(L.pool.r, L.pool.r, .06, 24), waterMat, 0, .045, 0, 1, 1, 1, pool);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU;
    mesh(facet, i % 2 ? rock : rock2, Math.sin(a) * (L.pool.r + .2), .15, Math.cos(a) * (L.pool.r + .2), .5, .3, .4, pool).rotation.y = a;
  }
  const river = addGroup(THREE, scene, 'River');
  for (let i = 1; i < L.river.length; i++) {
    const [ax, az] = L.river[i - 1], [bx, bz] = L.river[i];
    const length = Math.hypot(bx - ax, bz - az), mid = [(ax + bx) / 2, (az + bz) / 2];
    const strip = mesh(new THREE.BoxGeometry(1, 1, 1), waterMat, mid[0], .025, mid[1], 1.5, .05, length + 1.2, river);
    strip.rotation.y = Math.atan2(bx - ax, bz - az);
    for (const s of [-1, 1]) {
      const nx = Math.cos(strip.rotation.y) * s * .95, nz = -Math.sin(strip.rotation.y) * s * .95;
      mesh(facet, rock2, mid[0] + nx, .1, mid[1] + nz, .3, .2, .3, river);
    }
  }
  const groves = createBambooGrove(THREE, scene, kit, L.bamboo);
  const peaches = L.peaches.map(([x, z], i) => createPeachTree(THREE, scene, kit, x, z, { yaw: i * 1.3 }));
  for (const [x, z, yaw] of L.pines) createPine(THREE, scene, kit, x, z, { yaw, scale: 1.2 });
  if (flowers) {
    const spots = [];
    for (let i = 0; i < 36; i++) { const a = i * 2.39996, r = 3 + (i * 7 % 9); spots.push([Math.sin(a) * r, Math.cos(a) * r]); }
    createFlowers(THREE, scene, spots.filter(([x, z]) => Math.hypot(x - L.pool.x, z - L.pool.z) > L.pool.r + .5));
  }
  // Far misty peaks, tall and narrow like the mountains of old paintings.
  const peaks = addGroup(THREE, scene, 'Far peaks');
  const hill = [matte(0x7aa08a), matte(0x8fb59a), matte(0x6a9278)];
  for (let i = 0; i < 20; i++) {
    const a = i / 20 * TAU + .15, r = 34 + (i * 53 % 12), h = 12 + (i * 31 % 12);
    mesh(new THREE.ConeGeometry(3.4 + (i % 3), h, 6), hill[i % 3], Math.sin(a) * r, h / 2 - .5, Math.cos(a) * r, 1, 1, 1, peaks);
  }
  const heightAt = mountainGround(L);
  return {
    waterfall, pool, groves, peaches, ground: heightAt,
    update(dt) { waterfall.update(dt); for (const tree of peaches) tree.update(dt); },
    reset() { waterfall.reset(); for (const tree of peaches) tree.reset(); },
  };
}

/**
 * A rainbow arc that rises in the waterfall's spray when it is tapped (about 2.4 s),
 * with a splash of foam; `trigger()` starts it.
 */
export function createRainbow(THREE, parent, { x = 0, y = 0, z = 0, yaw = 0, radius = 3 } = {}) {
  const object = addGroup(THREE, parent, 'Rainbow', x, y, z, yaw);
  const colors = [0xff5a5a, 0xffa94a, 0xffe45a, 0x6ad86a, 0x5aa8ff, 0x9a6aff];
  colors.forEach((color, i) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(radius - i * .14, .07, 4, 24, Math.PI), new THREE.MeshBasicMaterial({ color, fog: false }));
    object.add(band);
  });
  object.visible = false;
  let k = 0;
  const tap = createTapReaction({ duration: 2.4, apply(p) { k = hold(p, [.05, .7], .25); }, rest() { k = 0; } });
  return {
    object,
    trigger() { tap.trigger(); },
    get active() { return tap.active; },
    update(dt) { tap.update(dt); object.visible = k > .01; object.scale.set(1, Math.max(.01, k), 1); },
    reset() { tap.reset(); k = 0; object.visible = false; },
  };
}

/** A tap target for the waterfall: its hit area sits in front of the falling water. */
export function waterfallTarget(THREE, waterfall, onTap) {
  const hit = createHitBox(THREE, waterfall.object, { y: waterfall.top * .35, radius: waterfall.width * .7, name: 'Waterfall hit area' });
  hit.position.z = .6;
  return { id: 'waterfall', object: waterfall.object, hit, onTap };
}
