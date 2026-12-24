import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, chance, createInstances, lambert, lerp, shapesOf } from './props.js';
import { painted } from './river.js';
import { createVillager } from './villagers.js';

// The land of scene 9, with the middle of a washbasin at the origin. Outside, along z: the
// waterworks (the settling basin on top, the sand filter, the clean channel and a glass
// pipe). The pipe goes through the bathroom wall (z = WALL) and up to a giant tap.
export const WALL = -19, HIGH = 4.4, FILTER = -59.2, SHELF = .8, SPOUT = 6.4;
export const STATIONS = Object.freeze({ start: -96, clearer: -80, filter: -63, channel: -57.6, pipe: -45, wall: WALL });
const pick = (list, n) => list[Math.floor(chance(n) * list.length)], ROOM = Object.freeze({ side: 30, front: 26, top: 30 });

export function createWorks(THREE, scene, kit) {
  const world = addGroup(THREE, scene, 'Waterworks and bathroom'), works = addGroup(THREE, world, 'Waterworks'), { box, ball, pipe, cone } = shapesOf(THREE, kit)(works), white = lambert(THREE, 0xffffff), wet = (color, extra = {}) => new THREE.MeshPhongMaterial({ color, specular: 0xe0f6ff, shininess: 80, ...extra }), glass = (color, opacity) => new THREE.MeshPhongMaterial({ color, specular: 0xffffff, shininess: 120, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false });
  const add = (geometry, material, [x, y, z], name) => { const mesh = new THREE.Mesh(geometry, material); mesh.position.set(x, y, z); mesh.name = name; works.add(mesh); return mesh; }, flat = (w, d) => new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2);
  // Grass up to the wall of the house.
  const lawn = new THREE.PlaneGeometry(190, 150, 44, 34).rotateX(-Math.PI / 2).translate(0, 0, WALL - 75); add(painted(THREE, lawn, (x, y, z, i) => pick([0x84c85c, 0x78bc52, 0x94d46c], i)), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), [0, -.7, 0], 'Works lawn');
  // The basin on top: brown water comes in, the mud sinks, the water gets clearer.
  const S = STATIONS, long = (from, to) => [(from + to) / 2, to - from], [mz, md] = long(-106, S.clearer), [cz, cd] = long(S.clearer, S.filter + 2.6); add(flat(8.8, md), wet(0xa88454), [0, HIGH, mz], 'Muddy water'); add(flat(8.8, cd), wet(0x8cb09c), [0, HIGH, cz], 'Settling water'); add(flat(8.8, 3), wet(0x7cc4d4), [0, HIGH - .01, S.filter + 4.0], 'Water on the filter');
  for (const s of [-1, 1]) { const [z, d] = long(-106, S.channel); box(0xd4dce4, s * 4.8, 2.1, z, .8, 5.8, d); box(0x4a9cd8, s * 4.8, 5.04, z, .9, .12, d); for (let i = 0; i < 8; i++) box(0xb8c4d0, s * 5.3, 2, -103 + i * 6, .4, 5.4, .8); }
  box(0xd4dce4, 0, 2.1, -106.4, 10.4, 5.8, .8); box(0xb8c4d0, 0, HIGH - .3, S.clearer, 8.8, .3, .5); const inlet = pipe(0x4a9cd8, 0, 6, -105, 1.1, 1.1, 5, 16); inlet.rotation.x = Math.PI / 2;
  // The sand filter: layers behind, glass in front of it, loose grains between.
  for (const [y, h, tint] of [[3.6, 1.2, 0xf4d890], [2.35, 1.3, 0xe0b868], [1.1, 1.2, 0xb0a49c], [.05, .9, 0x8c949c]]) box(tint, 0, y, -61.8, 8.8, h, 2.4);
  const stones = createInstances(THREE, works, 'Filter grains', new THREE.IcosahedronGeometry(1, 0), white, 170); for (let i = 0; i < 170; i++) { const y = 4.1 * (1 - i / 170), s = y > 3 ? .09 : y > 1.7 ? .13 : y > .5 ? .24 : .32; stones.put(i, [(chance(i) - .5) * 8.6, y, -60.6 + .5 * chance(i + 7)], s, [i, i, 0]); stones.color(i, y > 3 ? pick([0xfce8b0, 0xf0d080], i) : y > 1.7 ? pick([0xe8c070, 0xd8a858], i) : pick([0xc8c0b8, 0xa09890, 0x90a0ac], i)); }
  add(new THREE.PlaneGeometry(8.8, 2.4), glass(0xc4ecff, .28), [0, 3.9, S.channel], 'Filter glass'); box(0x4a9cd8, 0, 2.65, S.channel, 9, .16, .2); box(0x4a9cd8, 0, 5.08, S.channel, 9.6, .16, .3);
  // Clean water: a bright channel and the glass pipe.
  const [bz, bd] = long(-60.4, S.pipe + .6); add(flat(8.4, bd), wet(0x54c4f0, { emissive: 0x0c3850 }), [0, .0, bz], 'Clean water'); for (const s of [-1, 1]) box(0xf4f8fc, s * 4.5, 0, (S.channel + S.pipe) / 2, .6, 1, S.pipe - S.channel);
  const [pz, pd] = long(S.pipe, WALL + .2), tube = add(new THREE.CylinderGeometry(3.7, 3.7, pd, 28, 1, true).rotateX(Math.PI / 2), glass(0x9cdcff, .3), [0, 2.4, pz], 'Glass pipe'); tube.renderOrder = 1; add(flat(6.4, pd), wet(0x54c4f0, { emissive: 0x0c3850 }), [0, .55, pz], 'Pipe water'); for (let i = 0; i < 7; i++) kit.mesh(new THREE.TorusGeometry(3.75, .16, 8, 30), kit.matte(0x4a9cd8), 0, 2.4, S.pipe + i * 4.2, 1, 1, 1, works);
  // Buildings, a water tower, trees and a keeper on both sides.
  const tower = addGroup(THREE, works, 'Water tower', 21, -.7, -50), t = shapesOf(THREE, kit)(tower); for (const [x, z] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) t.pipe(0x8c98a8, x, 5, z, .22, .3, 10, 7); t.pipe(0x58b0e8, 0, 12, 0, 3.6, 3.6, 4.6, 18); t.pipe(0xffffff, 0, 12, 0, 3.66, 3.66, .7, 18); t.cone(0xf07860, 0, 15.4, 0, 4, 2.2, 18); t.ball(0x58b0e8, 0, 9.8, 0, 3.4, 1.2, 3.4);
  for (const [x, z, w, h, d, wall, roof] of [[-15, -84, 9, 6, 12, 0xfff0d4, 0xe0705c], [15, -92, 8, 5, 9, 0xd8ecf8, 0x4a9cd8], [-14, -52, 7, 5, 9, 0xf8dcc0, 0x58a878]]) { box(wall, x, h / 2 - .7, z, w, h, d); box(roof, x, h - .5, z, w + .8, .6, d + .8); for (let i = 0; i < 3; i++) box(0x8cd4f4, x - Math.sign(x) * (w / 2 + .03), h * .5 - .4, z - d * .3 + i * d * .3, .1, 1.6, 1.4); }
  for (const [x, z] of [[14, -74], [22, -74]]) { pipe(0xd4dce4, x, .4, z, 3.5, 3.6, 2.2, 22); pipe(0x7cc8e0, x, 1.52, z, 3.2, 3.2, .06, 22); box(0x4a9cd8, x, 1.8, z, 6.6, .16, .4); }
  const spots = Array.from({ length: 40 }, (_, i) => { const s = i % 2 ? 1 : -1; return [s * (10 + 38 * chance(i) ** .8), -.7, -24 - 92 * chance(i + 50)]; }).filter(([x, , z]) => Math.hypot(x - 21, z + 50) > 7 && !(Math.abs(x) < 27 && z < -44 && z > -100)), trunks = createInstances(THREE, works, 'Works tree trunks', new THREE.CylinderGeometry(.2, .3, 1.8, 6).translate(0, .9, 0), lambert(THREE, 0x94683c), spots.length), crowns = createInstances(THREE, works, 'Works tree crowns', new THREE.IcosahedronGeometry(1.7, 1).translate(0, 3, 0), white, spots.length); spots.forEach((spot, i) => { const s = .8 + .8 * chance(i + 3); trunks.put(i, spot, s); crowns.put(i, spot, s, [0, i, 0]); crowns.color(i, pick([0x58b050, 0x70c45c, 0x48a04c], i)); });
  const peaks = createInstances(THREE, works, 'Far hills', new THREE.ConeGeometry(1, 1, 8), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x182438, flatShading: true }), 7); for (let i = 0; i < 7; i++) { peaks.put(i, [-78 + i * 26, 5, -150 - 8 * chance(i)], [24, 14 + 8 * chance(i + 2), 20], [0, i, 0]); peaks.color(i, pick([0x84acd0, 0x94bcdc], i)); }
  const keepers = [[-6.6, -88, 1.2, 0x3c8cd0, 0xffd24a], [6.6, -70, -1.2, 0xf08c3c, 0xffffff]].map(([x, z, yaw, shirt, trim], i) => { const stand = addGroup(THREE, works, 'Keeper stand', x, 3.4, z, yaw); shapesOf(THREE, kit)(stand).box(0x8c98a8, 0, -2.05, 0, 1.8, 4.1, 1.8); const { body, arms, head } = createVillager(THREE, stand, kit, 'Keeper', { shirt, legs: 0x3c4c70, trim, size: .95 }); shapesOf(THREE, kit)(head).ball(trim, 0, .16, -.02, .38, .28, .38); return { body, arms, i }; });
  const specks = createInstances(THREE, works, 'Sinking mud', new THREE.DodecahedronGeometry(.12, 0), lambert(THREE, 0x7c5830), 60), glints = createInstances(THREE, works, 'Clean glints', new THREE.OctahedronGeometry(.16, 0).scale(.45, 1, .45), new THREE.MeshBasicMaterial({ color: 0xffffff }), 40); let time = 0;
  return { object: world,
    update(dt) { time += dt; for (const { arms: [left, right], body, i } of keepers) { right.rotation.set(0, 0, 2.5 + .3 * Math.sin(time * 5 + i)); left.rotation.set(-.3, 0, -.2); body.rotation.z = .04 * Math.sin(time * 1.5); }
      for (let i = 0; i < 60; i++) { const u = (time * .22 + chance(i)) % 1; specks.put(i, [(chance(i + 5) - .5) * 8, HIGH + .28 - .45 * u, lerp(-104, S.filter, chance(i + 9) ** 1.5)], Math.max(.0001, Math.sin(Math.PI * u) * (.7 + chance(i + 2)))); }
      for (let i = 0; i < 40; i++) { const u = (time * .5 + chance(i)) % 1; glints.put(i, [(chance(i + 4) - .5) * 7, .35 + 1.6 * u, lerp(S.channel, WALL - 1, chance(i + 8))], Math.sin(Math.PI * u) + .0001, [0, time * 2 + i, 0]); } },
    reset() { time = 0; } };
}

/** The bathroom round the washbasin; its walls are seen from inside only. The basin rim and the shelf are SHELF high. */
export function createBathroom(THREE, world) {
  const room = addGroup(THREE, world, 'Bathroom'), paint = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), { side, front, top } = ROOM, deep = front - WALL, midZ = (front + WALL) / 2, tiles = (w, h, seed) => painted(THREE, new THREE.PlaneGeometry(w, h, Math.round(w / 2.4), Math.round(h / 2.4)), (x, y, z, i) => pick([0xc8ecf0, 0xd4f2f4, 0xbce4ec, 0xdcf6f6], Math.floor(i / 6) + seed)), put = (geometry, material, name, [x, y, z], yaw = 0) => { const mesh = new THREE.Mesh(geometry, material); mesh.name = name; mesh.position.set(x, y, z); mesh.rotation.y = yaw; room.add(mesh); return mesh; };
  // The back wall leaves a window open: x 7 to 17, y 5 to 13.
  for (const [x1, x2, y1, y2] of [[-side, 7, 0, top], [17, side, 0, top], [7, 17, 0, 5], [7, 17, 13, top]]) put(tiles(x2 - x1, y2 - y1, x1 + 90), paint, 'Back wall', [(x1 + x2) / 2, (y1 + y2) / 2, WALL]);
  put(tiles(deep, top, 7), paint, 'Side wall', [-side, top / 2, midZ], Math.PI / 2); put(tiles(deep, top, 57), paint, 'Side wall', [side, top / 2, midZ], -Math.PI / 2); put(tiles(side * 2, top, 107), paint, 'Front wall', [0, top / 2, front], Math.PI); const ceiling = put(new THREE.PlaneGeometry(side * 2, deep), lambert(THREE, 0xfff8ec), 'Bathroom ceiling', [0, top, midZ]); ceiling.rotation.x = Math.PI / 2;
  const shelf = new THREE.Shape(); shelf.moveTo(-side, -front); shelf.lineTo(side, -front); shelf.lineTo(side, -WALL); shelf.lineTo(-side, -WALL); shelf.closePath(); const hole = new THREE.Path(); hole.absarc(0, 0, 9.7, 0, TAU, true); shelf.holes.push(hole); put(new THREE.ShapeGeometry(shelf, 40).rotateX(-Math.PI / 2), lambert(THREE, 0xe8b884), 'Shelf', [0, SHELF, 0]);
  const china = new THREE.MeshPhongMaterial({ color: 0xffffff, specular: 0xffffff, shininess: 60, emissive: 0x202428, side: THREE.DoubleSide }); put(new THREE.LatheGeometry([[8.2, -.4], [8.9, .1], [9.3, .9], [9.6, 1.02], [9.95, .95], [10, .78]].map(([r, y]) => new THREE.Vector2(r, y)), 56), china, 'Basin rim', [0, 0, 0]); put(new THREE.CircleGeometry(8.9, 48).rotateX(-Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0x74d0f4, emissive: 0x0c3044, specular: 0xffffff, shininess: 100 }), 'Basin water', [0, .02, 0]);
  const frame = lambert(THREE, 0xffffff), bar = (x, y, w, h) => { const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, .5), frame); mesh.position.set(x, y, WALL + .1); room.add(mesh); }; bar(12, 5, 10.8, .5); bar(12, 13, 10.8, .5); bar(7, 9, .5, 8.4); bar(17, 9, .5, 8.4); bar(12, 9, .3, 8); bar(12, 9, 10, .3);
  return room;
}
