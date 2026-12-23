import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { buildDuck, shapesOf } from './paddy.js';
import { createBananas, createPalms } from './plants.js';
import { chance, createInstances, lambert, shapeOf } from './props.js';
import { buildHouse } from './village.js';

// The country that rolls past the truck (scene 6). The truck stays where it is and drives
// towards -x; the road is a loop of seven pieces, each its own group, that move by to the
// right. A place on the loop has a distance `s` along the road; its x is `driven - s`.
export const JOURNEY = Object.freeze({
  piece: 24, pieces: 7, loop: 168, hill: Object.freeze({ at: 24, high: 1.3 }), bridge: 48, river: 6, crossing: 70.6, rail: -15.4,
  road: Object.freeze({ far: -4.4, near: 3.5 }), clearNear: 15, // nothing tall stands nearer to the camera than this
});
const J = JOURNEY, HALF = J.piece / 2, turn = s => ((s % J.loop) + J.loop) % J.loop;
/** The height of the road: flat, with one hill. */
export const heightAt = s => { const u = (turn(s) - J.hill.at) / J.piece + .5; return u > 0 && u < 1 ? J.hill.high * Math.sin(Math.PI * u) ** 2 : 0; };
export const slopeAt = s => (heightAt(s + .05) - heightAt(s - .05)) / .1;
/** The land beside the road: like the road, but it dips into the river under the bridge. */
export const landAt = s => { const d = Math.abs(turn(s) - J.bridge); return heightAt(s) - 2.9 * smooth(Math.max(0, Math.min(1, (J.river + 2.5 - d) / 2.5))); };

const PADDIES = Object.freeze([ // piece, x, z, width, depth, how far the rice is (0 young .. 1 golden)
  [0, 5, 9.4, 9, 5, .35], [0, -6, 9.4, 9, 5, .9], [0, 0, -21, 20, 5.4, .55], [1, 0, -34, 20, 6, .8], [3, 7, -9.6, 8, 5, .15], [3, -8, 10.6, 7, 5, .7], [3, 5, 10.6, 12, 5, .95], [3, 0, -21, 21, 5.4, .3], [3, 0, -28, 21, 5.4, .8],
  [4, -6, -9.4, 10, 5.4, .95], [4, 6, -9.4, 10, 5.4, .5], [4, -6, 9.4, 10, 5.4, .2], [4, 6, 9.4, 10, 5.4, .6], [4, 0, -21, 22, 5.4, 1], [5, 0, 10, 20, 5, .85], [5, 0, -28, 20, 6, .45], [6, 6, 9.6, 9, 5, .5], [6, -6, 9.6, 9, 5, .1], [6, 0, -21, 21, 5.4, .75],
]);
export const HOUSES = Object.freeze([ // piece, then as in village.js
  [0, -7.4, -9.6, .12, 4.8, 3.6, 0xf8e8c8, 0xc8603c], [0, .4, -9.8, -.08, 4.6, 3.6, 0xbfe0d8, 0xb8503a], [0, 7.8, -9.4, -.15, 4.4, 3.4, 0xf4c8a8, 0xa84a38], [0, -5, 19, 3.2, 4.8, 3.8, 0xd4e4f4, 0xb8503a],
  [2, 9.4, -26, .3, 4.6, 3.6, 0xfaf0d8, 0xc8603c], [6, -6.6, -9.6, .1, 4.8, 3.6, 0xf8dcb8, 0x4a8a6a], [6, 3.2, -9.7, -.1, 4.6, 3.6, 0xd8c8f0, 0xc8603c], [6, 6, 19.4, 3, 4.8, 3.8, 0xf8e8c8, 0xa84a38], [5, 4, -22, .2, 4.6, 3.6, 0xffe0c0, 0xc8603c],
]);
const PALMS = Object.freeze([[0, -11, -8, 7], [0, 4.2, -12.2, 7.6], [0, 4, 18, 7], [2, -10.4, -9, 7.4], [2, 10.6, -10, 6.8], [2, 10, 17, 7], [3, 11, -7.4, 6.6], [4, 0, -12.8, 7.2], [5, -10, -8.4, 7.6], [5, -6.4, -11, 6.6], [5, -2.6, -8, 8], [5, 1.4, -11.4, 7], [5, 5.4, -8.6, 7.6], [5, 9.6, -10.6, 6.8], [5, -7, 18, 7.6], [5, 5, 17.4, 7], [6, -1.8, -12, 7.4], [6, 9.8, -8.6, 7]]);
const BANANAS = Object.freeze([[0, 10.8, -7.6, 1.3], [0, -3.6, -12, 1.4], [2, -9.4, -6.8, 1.2], [3, 1.6, -7, 1.3], [5, -8, -7, 1.4], [5, 3.4, -6.8, 1.2], [5, 7.6, -7, 1.35], [6, 7, -7.6, 1.4], [6, -10.6, -8, 1.3]]);
/** Moves the parts of a group that never moves up into its parent, so that equal ones merge into one mesh. */
function flatten(group) { group.updateMatrix(); for (const child of [...group.children]) { child.applyMatrix4(group.matrix); group.parent.add(child); } group.removeFromParent(); }
const near = (list, n) => list.filter(entry => entry[0] === n).map(entry => entry.slice(1));

export function createCountryside(THREE, scene, kit) {
  const land = addGroup(THREE, scene, 'Countryside'), { mesh, matte } = kit, painted = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), tint = new THREE.Color(), palms = [], water = lambert(THREE, 0x9cd8ea, { emissive: 0x235a70 }), river = lambert(THREE, 0x4aa8dc, { emissive: 0x123c58 });
  const greens = [0x68b04e, 0x80c25a, 0x9ad068, 0xb6d874, 0x58a248].map(hex => new THREE.Color(hex)), sand = new THREE.Color(0xe8d49c);
  // Far away nothing moves: a wide plain below everything (also when the truck flies) and blue volcanoes in the haze.
  mesh(new THREE.CylinderGeometry(94, 94, .2, 40), matte(0xa8cc90), 0, -9.6, 0, 1, 1, 1, scene).name = 'Far plain';
  const haze = lambert(THREE, 0x7fa4c8, { emissive: 0x3a5470, fog: false }), snow = lambert(THREE, 0xa8c4dc, { emissive: 0x50687e, fog: false }), far = addGroup(THREE, scene, 'Far volcanoes'); for (const [x, z, r, h] of [[-34, -80, 34, 31], [26, -82, 30, 25], [74, 40, 30, 24], [-72, 42, 30, 22]]) { mesh(new THREE.CylinderGeometry(r * .12, r, h, 18), haze, x, h / 2 - 9.5, z, 1, 1, .5, far); mesh(new THREE.CylinderGeometry(r * .118, r * .3, h * .2, 18), snow, x, h * .9 - 9.45, z, 1.02, 1, .52, far); }

  const pieces = Array.from({ length: J.pieces }, (_, n) => {
    const piece = addGroup(THREE, land, 'Road piece'), middle = n * J.piece, s = x => middle - x, [part, ball, pipe] = shapesOf(THREE, kit)(piece), wet = n === 2, y = x => landAt(s(x));
    // The ground: patches of many greens, sand at the river.
    const corners = [], colors = [], wide = 2, deep = 3;
    for (let i = 0; i < J.piece / wide; i++) for (let j = -20; j < 20; j++) {
      const x = -HALF + i * wide, z = j * deep, p = [[x, z], [x, z + deep], [x + wide, z + deep], [x + wide, z]].map(([a, b]) => [a, y(a) - .14, b]);
      [[p[0], p[1], p[2]], [p[0], p[2], p[3]]].forEach((face, m) => { const patch = .5 + .25 * Math.sin((x + n * 24) * .26 + 1.6 * Math.sin(z * .2)) + .25 * Math.sin(z * .37 - x * .2), at = Math.max(0, Math.min(3.99, patch * 3.2 + chance((i + n * 12) * 97 + j * 2 + m) * .9)), low = Math.floor(at); if (face.some(c => c[1] < -.6)) tint.copy(sand); else tint.copy(greens[low]).lerp(greens[low + 1], at - low); for (const c of face) { corners.push(c); colors.push(tint.r, tint.g, tint.b); } });
    }
    const ground = shapeOf(THREE, corners); ground.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); mesh(ground, painted, 0, 0, 0, 1, 1, 1, piece).name = 'Rolling meadow';
    // A band along the way that follows the hill.
    const band = (z0, z1, lift, color) => { const list = []; for (let i = 0; i < 12; i++) { const a = -HALF + i * 2, b = a + 2, ya = heightAt(s(a)) + lift, yb = heightAt(s(b)) + lift; list.push([a, ya, z0], [a, ya, z1], [b, yb, z1], [a, ya, z0], [b, yb, z1], [b, yb, z0]); } mesh(shapeOf(THREE, list), matte(color), 0, 0, 0, 1, 1, 1, piece); };
    band(J.road.far - .7, J.road.near + .7, -.06, 0xdcc49a); band(J.road.far, J.road.near, 0, 0x8c8a90); band(J.road.far + .12, J.road.far + .26, .035, 0xfaf4e4); band(J.road.near - .26, J.road.near - .12, .035, 0xfaf4e4);
    const lines = createInstances(THREE, piece, 'Road lines', new THREE.BoxGeometry(1.5, .03, .14), matte(0xfaf4e4), 14); for (let i = 0; i < 14; i++) { const x = -HALF + 2 + i % 7 * 3.43; lines.put(i, [x, heightAt(s(x)) + .03, i < 7 ? -1.55 : 1.6], 1, [0, 0, -Math.atan(slopeAt(s(x)))]); }
    // The railway, a little behind the road.
    band(J.rail - 1.1, J.rail + 1.1, -.02, 0xb4a48c); for (const z of [-.45, .45]) band(J.rail + z - .05, J.rail + z + .05, .14, 0x6a6e78);
    const sleepers = createInstances(THREE, piece, 'Sleepers', new THREE.BoxGeometry(.26, .1, 1.5), matte(0x7a5236), 24); for (let i = 0; i < 24; i++) { const x = -HALF + .5 + i; sleepers.put(i, [x, heightAt(s(x)) + .05, J.rail], 1, [0, 0, -Math.atan(slopeAt(s(x)))]); }

    // Rice fields: water between low banks, rows of rice.
    const fields = near(PADDIES, n), rows = 7, columns = 12, taken = (x, z) => z > J.road.far - 1 && z < J.road.near + 1 || Math.abs(z - J.rail) < 1.6 || (wet && Math.abs(x) < J.river + 3) || fields.some(([fx, fz, w, d]) => Math.abs(x - fx) < w / 2 + .5 && Math.abs(z - fz) < d / 2 + .5) || near(HOUSES, n).some(([hx, hz]) => Math.hypot(x - hx, z - hz) < 3.4);
    if (fields.length) {
      const sheets = createInstances(THREE, piece, 'Paddy water', new THREE.BoxGeometry(1, .1, 1), water, fields.length), banks = createInstances(THREE, piece, 'Paddy banks', new THREE.BoxGeometry(1, .24, 1), matte(0xa88a58), fields.length), rice = createInstances(THREE, piece, 'Paddy rice', new THREE.ConeGeometry(.24, .8, 5).translate(0, .4, 0), matte(0xffffff), fields.length * rows * columns), young = new THREE.Color(0x8ad850), full = new THREE.Color(0x4fae44), gold = new THREE.Color(0xf4c840);
      fields.forEach(([x, z, w, d, age], f) => { const level = y(x); banks.put(f, [x, level - .1, z], [w + .5, 1, d + .5]); sheets.put(f, [x, level + .02, z], [w, 1, d]); for (let i = 0; i < rows * columns; i++) { const m = f * rows * columns + i, size = .6 + .55 * age; rice.put(m, [x + (i % columns - (columns - 1) / 2) * w / columns, level + .03, z + (Math.floor(i / columns) - (rows - 1) / 2) * d / rows], [size, size * (.9 + .25 * chance(m)), size]); if (age < .6) tint.copy(young).lerp(full, age / .6); else tint.copy(full).lerp(gold, (age - .6) / .4); rice.color(m, tint); } });
    }
    for (const house of near(HOUSES, n)) flatten(buildHouse(THREE, kit, piece, house));
    const palmList = near(PALMS, n), bananas = near(BANANAS, n); if (palmList.length) palms.push(createPalms(THREE, piece, kit, palmList)); if (bananas.length) createBananas(THREE, piece, kit, bananas);
    // Terraced hills far behind.
    for (const [hx, hz, r, steps] of [[[-4, -46, 13, 5]], [[5, -48, 15, 6], [-2, 46, 12, 4]], [], [[-3, -47, 12, 4]], [[2, -44, 15, 6], [0, 46, 13, 5]], [[-5, -48, 12, 4]], [[4, -47, 14, 5], [-3, 46, 12, 4]]][n]) for (let i = 0; i < steps; i++) { const size = r * (1 - i / (steps + 1.2)); mesh(new THREE.CylinderGeometry(size - .5, size, 1.7, 20), matte([0x7cc254, 0x96cc5c, 0x68b24c, 0xb4d468][i % 4]), hx, i * 1.6 + .5, hz, 1, 1, .8, piece); mesh(new THREE.CylinderGeometry(size - .75, size - .75, .06, 20), matte(i % 2 ? 0xbce6e0 : 0xd8e88a), hx, i * 1.6 + 1.37, hz, 1, 1, .8, piece); }

    // Low plants everywhere, trees and bushes only at a distance from the camera.
    const spots = (count, seed, low) => { const list = []; for (let m = 0; list.length < count && m < count * 12; m++) { const x = (chance(seed + n * 31 + m * 2.3) - .5) * 23, z = (chance(seed + n * 17 + m * 3.7 + 9) - .5) * (low ? 40 : 76); if (!taken(x, z) && (low || z < J.road.far - 2.4 || z > J.clearNear)) list.push([x, z, .7 + .7 * chance(m + seed)]); } return list; };
    const scatter = (name, geometry, tones, list) => { if (!list.length) return; const plants = createInstances(THREE, piece, name, geometry, matte(0xffffff), list.length); list.forEach(([x, z, k], i) => { plants.put(i, [x, y(x) - .12, z], k); plants.color(i, tones[i % tones.length]); }); };
    const blade = new THREE.ConeGeometry(.13, .46, 4).translate(0, .22, 0); scatter('Grass tufts', blade, [0x4f9c48, 0xc4e078], spots(110, 3, true)); scatter('Field flowers', new THREE.IcosahedronGeometry(.13, 0).translate(0, .26, 0), [0xffffff, 0xffd84a, 0xff7a9a], spots(54, 140, true));
    scatter('Bushes', new THREE.IcosahedronGeometry(.8, 1).translate(0, .4, 0), [0x4a9a50, 0x8cc858], spots(n === 1 ? 40 : 17, 500, false));
    if (n === 1 || n === 5) { const trees = spots(n === 1 ? 14 : 6, 820, false); scatter('Tree trunks', new THREE.CylinderGeometry(.16, .24, 2.2, 7).translate(0, 1, 0), [0x8a6040], trees); scatter('Tree tops', new THREE.IcosahedronGeometry(1.35, 1).scale(1, .9, 1).translate(0, 2.9, 0), [0x5cac4a, 0x74bc50], trees); }
    if (wet) buildBridge(THREE, kit, piece, { part, ball, pipe, river });
    return piece;
  });
  // The ducks that cross the road in the opening: mother and four ducklings.
  const crossing = addGroup(THREE, pieces[3], 'Duck crossing', 3 * J.piece - J.crossing, 0, 0, Math.PI), ducks = [1.5, .85, .8, .88, .82].map((size, i) => buildDuck(THREE, kit, crossing, size, i));
  let time = 0;
  const country = {
    land, driven: 0, lift: 0, cross: 1, walking: 0,
    /** The x of a place `s` now, always the nearest one on the loop. */
    xOf: s => turn(country.driven - s + J.loop / 2) - J.loop / 2,
    update(dt) {
      time += dt; land.position.y = -heightAt(country.driven) - country.lift; pieces.forEach((piece, n) => { piece.position.x = country.xOf(n * J.piece); }); for (const grove of palms) grove.update(dt);
      ducks.forEach(({ duck, body, head, wings, i }) => { const step = time * 11 + i; duck.position.set(.12 * (i % 2 ? 1 : -1), .03 + .05 * country.walking * Math.abs(Math.sin(step)), -(2.5 + i * .62 + (i ? .3 : 0)) + 9.9 * country.cross); body.rotation.z = .13 * country.walking * Math.sin(step); head.rotation.x = .1 * Math.sin(time * 2 + i); for (const { wing, s } of wings) wing.rotation.z = s * .12 * country.walking * (1 + Math.sin(step)); });
    },
    reset() { time = 0; Object.assign(country, { driven: 0, lift: 0, cross: 1, walking: 0 }); for (const grove of palms) grove.reset(); country.update(0); },
  };
  return country;
}

/** The big red bridge over the river, with a sailing boat, and the railway bridge behind it. */
function buildBridge(THREE, kit, piece, { part, ball, pipe, river }) {
  const { mesh, box } = kit, red = 0xe8503c, dark = 0xb83a30, cream = 0xfff2dc, long = 2 * J.river + 6, zs = [J.road.far - .95, J.road.near + .95], tower = 7.4, high = 7.6;
  mesh(box, river, 0, -2.3, 0, long, .2, 120, piece).name = 'River'; const foam = createInstances(THREE, piece, 'River ripples', new THREE.BoxGeometry(1.3, .03, .09), kit.matte(0xd8f4ff), 40); for (let i = 0; i < 40; i++) foam.put(i, [(chance(i) - .5) * 9, -2.18, (chance(i + 60) - .5) * 60], [.5 + chance(i + 9), 1, 1], [0, (chance(i + 30) - .5) * .5, 0]);
  part(cream, 0, -.36, (zs[0] + zs[1]) / 2, long + 1, .5, zs[1] - zs[0] + .5); part(dark, 0, -.7, (zs[0] + zs[1]) / 2, long + 1, .24, zs[1] - zs[0] - 1);
  for (const x of [-tower, tower]) { for (const z of zs) { part(red, x, high / 2 - 1.6, z, .5, high + 3.2, .44); part(cream, x, .5, z, .66, .3, .6); ball(0xffd24a, x, high + .16, z, .3); } part(red, x, high - .5, (zs[0] + zs[1]) / 2, .4, .5, zs[1] - zs[0]); part(red, x, high - 1.5, (zs[0] + zs[1]) / 2, .3, .26, zs[1] - zs[0]); part(cream, x, -2, (zs[0] + zs[1]) / 2, 1.1, 1.6, zs[1] - zs[0] + 1); }
  const sag = x => (Math.abs(x) < tower ? 1.5 + (high - 1.7) * (x / tower) ** 2 : Math.max(.3, high - .2 - (Math.abs(x) - tower) * 1.65)), cable = createInstances(THREE, piece, 'Bridge cables', new THREE.BoxGeometry(1, .13, .13), kit.matte(red), 48), hangers = createInstances(THREE, piece, 'Bridge hangers', new THREE.BoxGeometry(.07, 1, .07), kit.matte(cream), 46), posts = createInstances(THREE, piece, 'Bridge rail posts', new THREE.BoxGeometry(.1, .8, .1), kit.matte(cream), 38);
  zs.forEach((z, side) => {
    for (let i = 0; i < 24; i++) { const a = -11.6 + i * 23.2 / 24, b = a + 23.2 / 24, rise = sag(b) - sag(a); cable.put(side * 24 + i, [(a + b) / 2, (sag(a) + sag(b)) / 2, z], [Math.hypot(b - a, rise) + .05, 1, 1], [0, 0, Math.atan2(rise, b - a)]); }
    for (let i = 0; i < 23; i++) { const x = -11 + i, h = Math.max(.1, sag(x)); hangers.put(side * 23 + i, [x, h / 2, z], [1, h, 1]); }
    for (let i = 0; i < 19; i++) posts.put(side * 19 + i, [-9 + i, .3, z]); part(red, 0, .74, z, 18.2, .12, .16); part(cream, 0, .4, z, 18.2, .07, .1);
  });
  part(0x8a6a4a, 0, -.3, J.rail, long + 1, .4, 2.6); for (const x of [-5, 0, 5]) part(0xc8b8a0, x, -1.6, J.rail, .8, 2.4, 2); for (const z of [-1.3, 1.3]) part(0x4a8a9a, 0, .6, J.rail + z, long + .6, .1, .1); for (let i = 0; i < 10; i++) for (const z of [-1.3, 1.3]) part(0x4a8a9a, -8.6 + i * 1.91, .2, J.rail + z, .1, .9, .1);
  for (const [x, z, sail, yaw] of [[1.5, 11, 0xffd24a, .5], [-2, -9.6, 0xff8a6a, -.4], [1, -26, 0xffffff, .2]]) { const boat = addGroup(THREE, piece, 'River boat', x, -2.2, z, yaw), [plank, , rod] = shapesOf(THREE, kit)(boat); plank(0xa8643c, 0, .28, 0, .9, .4, 2.2); plank(0xd89a5c, 0, .5, 0, 1, .08, 2.4); plank(0xa8643c, 0, .42, 1.3, .5, .3, .5); rod(0x8a5a34, 0, 1.4, 0, .05, .05, 2); mesh(shapeOf(THREE, [[0, .75, .08], [0, 2.3, .08], [0, .75, 1.15]]), lambert(THREE, sail, { side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, boat); flatten(boat); }
}
