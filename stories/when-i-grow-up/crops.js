import { smooth } from '../../core/story-timeline.js';
import { createInstances } from './ambient.js';
import { FARM } from './farm.js';

// The four rows of scene 8: carrots, cabbages, pumpkins and maize. `grow[row]` 0..1 takes a
// row from bare earth to ripe, plant after plant; the food itself comes last. `pick` 0..1
// sends the ripe carrots and pumpkins flying into the crate. All instanced.
const GREEN = 0x4fae48, LIGHT = 0x8ad05a, clamp = v => Math.max(0, Math.min(1, v));
export const CROPS = Object.freeze({ counts: Object.freeze([10, 8, 6, 10]), picked: Object.freeze([0, 2]) });

export function createCrops(THREE, scene, kit) {
  const cone = (r, h) => new THREE.ConeGeometry(r, h, 5).translate(0, h / 2, 0), ball = new THREE.IcosahedronGeometry(1, 1), leaf = new THREE.IcosahedronGeometry(1, 0), stalk = new THREE.CylinderGeometry(.05, .07, 2, 6).translate(0, 1, 0);
  // [row, name, geometry, colour, x, y, z, width, height, depth, lean, from which growth it shows]
  const PARTS = [
    [0, 'Carrot leaves', cone(.07, .5), GREEN, -.07, .16, 0, 1, 1, 1, .3, 0], [0, 'Carrot leaves', cone(.07, .6), LIGHT, 0, .16, 0, 1, 1, 1, 0, 0], [0, 'Carrot leaves', cone(.07, .5), GREEN, .07, .16, 0, 1, 1, 1, -.3, 0], [0, 'Carrots', new THREE.ConeGeometry(.13, .55, 8).rotateX(Math.PI).translate(0, -.12, 0), 0xff8a2a, 0, .16, 0, 1, 1, 1, 0, .5],
    [1, 'Cabbage leaves', leaf, GREEN, -.14, .2, .04, .24, .14, .28, .5, 0], [1, 'Cabbage leaves', leaf, GREEN, .14, .2, .04, .24, .14, .28, -.5, 0], [1, 'Cabbages', ball, 0xa8e078, 0, .34, 0, .27, .25, .27, 0, .45],
    [2, 'Pumpkin leaves', leaf, GREEN, -.3, .2, .12, .26, .07, .22, .3, 0], [2, 'Pumpkin leaves', leaf, LIGHT, .3, .24, -.1, .26, .07, .22, -.3, 0], [2, 'Pumpkins', ball, 0xf28a2a, 0, .36, 0, .36, .28, .36, 0, .5], [2, 'Pumpkin stems', cone(.05, .2), 0x5a8a3a, 0, .6, 0, 1, 1, 1, -.2, .6],
    [3, 'Maize stalks', stalk, 0x6ab84a, 0, .1, 0, 1, 1, 1, 0, 0], [3, 'Maize leaves', cone(.09, .95), GREEN, 0, .7, 0, 1, 1, 1, .75, .15], [3, 'Maize leaves', cone(.09, .95), LIGHT, 0, 1.05, 0, 1, 1, 1, -.75, .3], [3, 'Maize cobs', ball, 0xffd23a, .13, 1.25, .08, .1, .25, .1, -.3, .6], [3, 'Maize tassels', cone(.1, .3), 0xf0d890, 0, 2.05, 0, 1, 1, 1, 0, .5],
  ].map(([row, name, geometry, color, ...rest]) => ({ row, rest, mesh: createInstances(THREE, scene, name, geometry, kit.matte(color), CROPS.counts[row]) }));
  const dummy = new THREE.Object3D(), [x0, x1] = FARM.field, spots = CROPS.counts.map((count, row) => Array.from({ length: count }, (_, i) => [x0 + (i + .5) * (x1 - x0) / count, FARM.rows[row]])), [cx, cz] = FARM.crate;
  let time = 0;
  const crops = {
    grow: [1, 1, 1, 1], pick: 0, spots,
    update(dt) {
      time += dt;
      for (const { row, rest: [dx, dy, dz, w, h, d, lean, from], mesh } of PARTS) {
        for (let i = 0; i < CROPS.counts[row]; i++) {
          const [x, z] = spots[row][i], g = smooth(clamp(crops.grow[row] * 1.4 - i / CROPS.counts[row] * .4)), show = smooth(clamp((g - from) / (1 - from))), body = .2 + .8 * g, sway = .05 * Math.sin(time * 1.7 + i * .9 + row) * (row === 3 ? 1.4 : 1);
          const fly = CROPS.picked.includes(row) ? smooth(clamp(crops.pick * 1.7 - i / CROPS.counts[row] * .7)) : 0, up = Math.sin(fly * Math.PI) * 2.6, small = fly > .85 ? 1 - .45 * smooth((fly - .85) / .15) : 1, s = Math.max(.001, show * small), turn = fly * Math.PI * 2;
          const px = x + (cx - .3 + i % 4 * .2 - x) * fly, pz = z + (cz - .15 + i % 3 * .15 - z) * fly, py = up + .36 * fly;
          dummy.position.set(px + (dx * Math.cos(turn) + (dy * body + .1) * Math.sin(sway)) * small, py + dy * body * small, pz + dz * small); dummy.rotation.set(0, turn, lean + sway); dummy.scale.set(w * s, h * s, d * s); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
        }
        mesh.instanceMatrix.needsUpdate = true;
      }
    },
    reset() { time = 0; crops.grow = [1, 1, 1, 1]; crops.pick = 0; crops.update(0); },
  };
  crops.reset();
  return crops;
}

/** Little things thrown in an arc, over and over while `amount` is up: water from the can, seeds from the hand. */
export function createSpray(THREE, scene, name, color, size, count = 18) {
  const mesh = createInstances(THREE, scene, name, new THREE.IcosahedronGeometry(size, 0), new THREE.MeshBasicMaterial({ color }), count), matrix = new THREE.Matrix4(); let time = 0;
  return {
    object: mesh,
    update(dt, amount, from, reach, spread, high) {
      time += dt; mesh.visible = amount > .02;
      for (let i = 0; i < count; i++) { const u = (time * 1.4 + i / count) % 1, side = Math.sin(i * 2.4) * spread * u, s = Math.max(.001, amount * Math.min(1, (1 - u) * 5)); mesh.setMatrixAt(i, matrix.makeScale(s, s, s).setPosition(from.x + reach[0] * u - reach[1] * side, from.y * (1 - u * u) + high * 4 * u * (1 - u), from.z + reach[1] * u + reach[0] * side)); }
      mesh.instanceMatrix.needsUpdate = true;
    },
    reset() { time = 0; },
  };
}
