import assert from 'node:assert/strict';
import * as THREE from '../../vendor/three.module.min.js';
import { framePuzzle, placePiece } from '../../core/puzzle.js';

// Checks of a puzzle's hide-and-seek arrangement (docs/PUZZLE.md), for every story's puzzle test.
export const SCREENS = [[844, 390], [390, 844], [1180, 820], [820, 1180], [667, 375]];
const boxOf = ([w, h]) => { const s = Math.max(150, Math.min(230, Math.min(w, h) * .4)); return { left: 16, right: 16 + s, top: h - 16 - s - 18, bottom: h - 16 }; };
const corners = (root, each) => {
  const v = new THREE.Vector3();
  const one = new THREE.Matrix4();
  root.traverse(node => {
    if (!node.isMesh) return;
    for (let k = 0; k < (node.isInstancedMesh ? node.count : 1); k++) {
      if (node.isInstancedMesh) node.getMatrixAt(k, one); else one.identity();
      one.premultiply(node.matrixWorld);
      for (let i = 0; i < node.geometry.attributes.position.count; i++) each(node.getVertexPosition(i, v).applyMatrix4(one));
    }
  });
};

/** The places are spread out: some wait beside the view, and a modest turn of the camera brings each in sight, clear of the box. */
export function checkSpread(config, ids) {
  assert.deepEqual(config.pieces.map(piece => piece.id), ids);
  const placed = config.pieces.map(piece => ({ id: piece.id, ...placePiece(THREE, config.scene, piece) }));
  for (const item of placed) assert.ok(Math.abs(item.bounds.min.y - config.pieces.find(p => p.id === item.id).position[1]) < .01, `${item.id} stands`);
  const camera = new THREE.PerspectiveCamera(), stood = new THREE.Vector3();
  const overlap = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 3 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 3;
  for (const [width, height] of SCREENS) {
    const { limit } = framePuzzle(THREE, camera, config.camera, { width, height }), box = boxOf([width, height]);
    assert.ok(limit > .08 && limit < .3, `a modest turn (${limit}) at ${width}x${height}`);
    stood.copy(camera.position);
    const found = new Set(), clear = rect => rect.left > 4 && rect.right < width - 4 && rect.top > 4 && rect.bottom < height - 4 && !overlap(rect, box);
    for (const share of [0, -1, -.5, .5, 1]) {
      framePuzzle(THREE, camera, config.camera, { width, height, yaw: share * limit });
      assert.ok(camera.position.equals(stood), 'the camera looks round from where it stands');
      const rects = placed.map(({ id, silhouette }) => {
        const r = { id, left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };
        corners(silhouette, v => { v.project(camera); const x = (v.x + 1) * width / 2, y = (1 - v.y) * height / 2;
          r.left = Math.min(r.left, x); r.right = Math.max(r.right, x); r.top = Math.min(r.top, y); r.bottom = Math.max(r.bottom, y); });
        return r;
      });
      for (const rect of rects) if (clear(rect)) found.add(rect.id);
      if (share) continue;
      assert.ok(found.size >= 3 && found.size <= 6, `${[...found]} in the first view at ${width}x${height}`);
      for (const [i, a] of rects.entries()) for (const b of rects.slice(i + 1)) assert.ok(!overlap(a, b), `${a.id} apart from ${b.id} at ${width}x${height}`);
    }
    assert.equal(found.size, 7, `only ${[...found]} can be found at ${width}x${height}`);
  }
}

/**
 * The places lie all round the camera (`camera.eye`): each has its own bearing, so none ever stands
 * above another, each is big on the screen, and a turn brings each into view.
 */
export function checkRound(config, ids) {
  assert.deepEqual(config.pieces.map(piece => piece.id), ids);
  const placed = config.pieces.map(piece => ({ id: piece.id, piece, ...placePiece(THREE, config.scene, piece) }));
  const [ex, , ez] = config.camera.eye, camera = new THREE.PerspectiveCamera(), v = new THREE.Vector3();
  // The bearings a silhouette covers, seen from the camera, hidden or jumped out.
  const span = ({ piece, silhouette }, out) => {
    const shift = out ? new THREE.Vector3(...piece.out).sub(v.fromArray(piece.position)) : new THREE.Vector3();
    const middle = new THREE.Box3().setFromObject(silhouette, true).getCenter(new THREE.Vector3()).add(shift);
    const centre = Math.atan2(middle.x - ex, ez - middle.z);
    let low = 0, high = 0;
    corners(silhouette, point => { point.add(shift); const a = Math.atan2(point.x - ex, ez - point.z) - centre, turn = Math.atan2(Math.sin(a), Math.cos(a)); low = Math.min(low, turn); high = Math.max(high, turn); });
    return { centre, low: centre + low, high: centre + high };
  };
  const apart = (a, b) => { const d = Math.atan2(Math.sin(a.centre - b.centre), Math.cos(a.centre - b.centre)); return d > 0 ? (a.low - a.centre) + d - (b.high - b.centre) : (b.low - b.centre) - d - (a.high - a.centre); };
  const spans = placed.map(item => [span(item, false), ...(item.piece.out ? [span(item, true)] : [])]);
  for (const [i, [at]] of spans.entries()) assert.ok(Math.abs(at.centre) <= (config.camera.turn ?? Math.PI) + .01, `${ids[i]} is within the turn`);
  for (const [i, a] of spans.entries()) for (const [j, b] of spans.entries()) if (i < j) for (const x of a) for (const y of b)
    assert.ok(apart(x, y) > .02, `${ids[i]} and ${ids[j]} never stand one above the other (${apart(x, y)})`);
  for (const [width, height] of SCREENS) {
    const box = boxOf([width, height]);
    for (const [i, item] of placed.entries()) {
      // Turn toward it; if the box is in its way, a little further, so that it stands to the right.
      const at = turn => {
        const most = config.camera.turn ?? Infinity;
        framePuzzle(THREE, camera, config.camera, { width, height, yaw: Math.max(-most, Math.min(most, spans[i][0].centre - turn)) });
        const r = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };
        corners(item.silhouette, point => { point.project(camera); const x = (point.x + 1) * width / 2, y = (1 - point.y) * height / 2;
          r.left = Math.min(r.left, x); r.right = Math.max(r.right, x); r.top = Math.min(r.top, y); r.bottom = Math.max(r.bottom, y); });
        return r;
      };
      const clear = r => r.left > box.right || r.bottom < box.top;
      const rect = [0, .1, .2].map(at).find(clear) ?? at(0);
      if (process.env.SHOW) console.log(item.id, width, height, [rect.left, rect.right, rect.top, rect.bottom].map(Math.round).join(), 'tall', ((rect.bottom - rect.top) / height).toFixed(2));
      assert.ok(rect.left > 4 && rect.right < width - 4 && rect.top > 4 && rect.bottom < height - 4, `${item.id} in sight at ${width}x${height} (${[rect.left, rect.right, rect.top, rect.bottom].map(Math.round)})`);
      assert.ok(clear(rect), `${item.id} clear of the box at ${width}x${height}`);
      assert.ok((rect.bottom - rect.top) / height > (height > width ? .08 : .17), `${item.id} is big at ${width}x${height}`);
    }
  }
}

/** Nothing but a hiding place (`covers`) stands before a silhouette, about half stays in sight, and who jumps out then stands in the open. */
export function checkHiding(config) {
  const camera = new THREE.PerspectiveCamera(), ray = new THREE.Raycaster();
  const placed = config.pieces.map(piece => ({ piece, ...placePiece(THREE, config.scene, piece) }));
  config.update(1 / 60, 0);
  for (const { carrier } of placed) carrier.visible = false;
  config.scene.updateMatrixWorld(true);
  framePuzzle(THREE, camera, config.camera, { width: 1180, height: 820 });
  config.scene.updateMatrixWorld(true);
  const inSight = node => { for (let n = node; n; n = n.parent) if (!n.visible) return false; return true; };
  const scenery = [], covers = new Set(config.covers), within = (node, set) => { for (let n = node; n; n = n.parent) if (set.has(n)) return true; return false; };
  config.scene.traverse(node => { if (node.isMesh && inSight(node) && !/sky|ground|grass/i.test(node.name) && ![node.material].flat().some(m => m.transparent || !m.visible)) scenery.push(node); });
  // Rays from the eye through a grid over the item; `where` moves it out of hiding.
  const look = ({ silhouette, bounds }, where = new THREE.Vector3()) => {
    let all = 0, free = 0, strange = 0;
    const own = new Set([silhouette]), others = scenery.filter(node => !within(node, own)), to = new THREE.Vector3(), from = new THREE.Vector3();
    for (let i = 0; i < 9; i++) for (let j = 0; j < 14; j++) {
      // The grid lies across the line of sight, whichever way the camera turns to the item.
      const x = (bounds.min.x + bounds.max.x) / 2, z = (bounds.min.z + bounds.max.z) / 2, dx = x - camera.position.x, dz = z - camera.position.z, away = Math.hypot(dx, dz) || 1;
      const across = ((i + .5) / 9 - .5) * Math.max(bounds.max.x - bounds.min.x, bounds.max.z - bounds.min.z);
      to.set(x - dz / away * across, THREE.MathUtils.lerp(bounds.min.y, bounds.max.y, (j + .5) / 14), z + dx / away * across);
      ray.set(from.copy(camera.position).sub(where), to.clone().sub(from).normalize());
      const hit = ray.intersectObject(silhouette, true)[0];
      if (!hit) continue;
      all++;
      ray.set(camera.position, hit.point.clone().add(where).sub(camera.position).normalize());
      const front = ray.intersectObjects(others, false).filter(other => other.distance < hit.distance - .01);
      if (!front.length) free++; else if (front.some(other => !within(other.object, covers))) strange++;
    }
    return { free: free / all, strange: strange / all };
  };
  const wrong = [];
  for (const item of placed) {
    const { piece } = item, { free, strange } = look(item);
    const out = piece.out && look(item, new THREE.Vector3(...piece.out).sub(new THREE.Vector3(...piece.position))).free;
    if (process.env.SHOW) console.log(piece.id, free.toFixed(2), strange.toFixed(2), out?.toFixed(2));
    if (!(strange < .05)) wrong.push(`something else than a hiding place stands before ${piece.id} (${strange})`);
    if (!(free >= .45)) wrong.push(`${piece.id} cannot be recognized (${free})`);
    if (!piece.out) continue;
    if (!(free < .9)) wrong.push(`${piece.id} does not hide (${free})`);
    if (!(out > .9)) wrong.push(`${piece.id} stays covered after jumping out (${out})`);
  }
  assert.deepEqual(wrong, []);
}
