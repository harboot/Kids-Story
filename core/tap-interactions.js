// Scene-scoped direct 3D picking. Only registered roots are raycast, on release.
export function validateTapTargets(targets, scenes) {
  if (!Array.isArray(targets)) throw new TypeError('Expected tap targets');
  const ids = new Set(), sceneIds = new Set(scenes.map(scene => scene.id));
  for (const target of targets) {
    if (!target || typeof target.id !== 'string' || !target.id.trim() || ids.has(target.id) ||
        !sceneIds.has(target.sceneId) || !target.object?.isObject3D || typeof target.onTap !== 'function') {
      throw new TypeError('Invalid tap target');
    }
    ids.add(target.id);
  }
  return targets;
}

export function tapDistance(x, y, startX, startY) {
  return Math.hypot(x - startX, y - startY);
}

function visible(object) {
  for (let node = object; node; node = node.parent) if (!node.visible) return false;
  return true;
}

function visibleInCamera(object, camera) {
  return object.layers.test(camera.layers) && visible(object);
}

function inside(bounds, x, y) {
  return bounds && [bounds.left, bounds.top, bounds.width, bounds.height, x, y].every(Number.isFinite) &&
    bounds.width > 0 && bounds.height > 0 &&
    x >= bounds.left && x <= bounds.left + bounds.width &&
    y >= bounds.top && y <= bounds.top + bounds.height;
}

// Eight equally distant samples for a near miss (CSS pixels, independent of DPR).
// The exact ray always wins; a disabled foreground target blocks the exact hit.
const NEAR_OFFSETS = [[1, 0], [-1, 0], [0, 1], [0, -1],
  [Math.SQRT1_2, Math.SQRT1_2], [-Math.SQRT1_2, Math.SQRT1_2],
  [Math.SQRT1_2, -Math.SQRT1_2], [-Math.SQRT1_2, -Math.SQRT1_2]];
const BLOCKED = Symbol('blocked tap');

export function createTapPicker(THREE, camera) {
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const hits = [];
  return function pick(targets, bounds, x, y, tolerance = 0) {
    if (!inside(bounds, x, y)) return null;
    // Layers belong to individual renderable descendants, not their group.
    const roots = new Map(targets.filter(t => visible(t.object) && visible(t.pickObject ?? t.object)).map(t => [t.pickObject ?? t.object, t]));
    if (!roots.size) return null;
    const objects = [...roots.keys()];
    for (const root of objects) root.updateWorldMatrix(true, true);
    camera.updateWorldMatrix(true, false);
    ray.layers.mask = camera.layers.mask;

    function at(px, py) {
      if (!inside(bounds, px, py)) return null;
      ndc.set((px - bounds.left) / bounds.width * 2 - 1, 1 - (py - bounds.top) / bounds.height * 2);
      ray.setFromCamera(ndc, camera);
      hits.length = 0;
      ray.intersectObjects(objects, true, hits);
      for (const hit of hits) {
        if (!visibleInCamera(hit.object, camera)) continue;
        let root = hit.object;
        while (root && !roots.has(root)) root = root.parent;
        if (!root) continue;
        const target = roots.get(root);
        if (target.active === false || target.enabled?.() === false) return BLOCKED;
        return { target, hit };
      }
      return null;
    }
    const direct = at(x, y);
    if (direct === BLOCKED) return null;
    if (direct || !(tolerance > 0) || !Number.isFinite(tolerance)) return direct;
    // Equal screen-distance samples: prefer the nearest visible hit in world space.
    let nearest = null;
    for (const [dx, dy] of NEAR_OFFSETS) {
      const result = at(x + dx * tolerance, y + dy * tolerance);
      if (result && result !== BLOCKED && (!nearest || result.hit.distance < nearest.hit.distance)) nearest = result;
    }
    return nearest;
  };
}

// Where a tap lands on the scene itself (a tree, a house, the ground: anything drawn
// that is not a tap target): the nearest solid mesh point under the pointer, within
// `far` (so the sky dome does not count). Particles, lines and see-through meshes are
// skipped. Returns [x, y, z] or null.
export function createScenePointPicker(THREE, camera, options) {
  const pickHit = createSceneHitPicker(THREE, camera, options);
  return (scene, bounds, x, y) => pickHit(scene, bounds, x, y)?.point ?? null;
}

// The same, with the mesh that was hit: { point: [x, y, z], object } or null.
export function createSceneHitPicker(THREE, camera, { far = 60, accept = () => true } = {}) {
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const hits = [];
  const solid = material => Boolean(material) && material.visible !== false && !(material.transparent && material.opacity < .3);
  return function pickHit(scene, bounds, x, y) {
    if (!scene || !inside(bounds, x, y)) return null;
    const px = x - bounds.left, py = y - bounds.top;
    scene.updateMatrixWorld();
    camera.updateWorldMatrix(true, false);
    ndc.set(px / bounds.width * 2 - 1, 1 - py / bounds.height * 2);
    ray.setFromCamera(ndc, camera);
    ray.layers.mask = camera.layers.mask;
    ray.far = far;
    hits.length = 0;
    ray.intersectObject(scene, true, hits);
    for (const hit of hits) {
      const object = hit.object;
      const material = Array.isArray(object.material) ? object.material[hit.face?.materialIndex ?? 0] : object.material;
      if (!object.isMesh || !solid(material) || !visibleInCamera(object, camera) || !accept(hit)) continue;
      return { point: hit.point.toArray(), object };
    }
    return null;
  };
}

// A second tap this soon (ms) and this close (px) to the first is a double tap.
export const DOUBLE_TAP = Object.freeze({ time: 350, distance: 30 });

export function createTapInteractions(THREE, { canvas, camera, enabled, runAction, dragDrop, onPan, onMiss, onDoubleTap, observationMode = () => false, threshold = 12 }) {
  const pick = createTapPicker(THREE, camera);
  let targets = [], sceneId = null, press = null, lastTap = null;
  const listeners = new AbortController();
  const { signal } = listeners;
  function cancel() {
    lastTap = null;
    try { dragDrop?.cancel(); } finally { releasePress(); }
  }
  function releasePress() {
    const pointerId = press?.id;
    press = null;
    if (pointerId !== undefined && canvas.hasPointerCapture?.(pointerId)) {
      try { canvas.releasePointerCapture(pointerId); } catch { /* already released */ }
    }
  }
  canvas.addEventListener('pointerdown', event => {
    if (!enabled() || !sceneId) { cancel(); return; }
    if (event.button !== 0 || event.isPrimary === false) { cancel(); return; }
    if (press) { cancel(); return; }
    if (!inside(canvas.getBoundingClientRect(), event.clientX, event.clientY)) { cancel(); return; }
    press = { id: event.pointerId, observation: observationMode(), x: event.clientX, y: event.clientY, moved: false, sceneId, lastX: event.clientX, lastY: event.clientY, mode: null };
    try {
      if (press.observation) { dragDrop?.cancel(); press.mode = 'pan'; }
      else dragDrop?.prepare(event);
      canvas.setPointerCapture?.(event.pointerId);
    } catch { cancel(); return; }
    event.preventDefault();
  }, { signal });
  canvas.addEventListener('pointermove', event => {
    if (press?.id !== event.pointerId) return;
    if (!enabled() || press.observation !== observationMode()) { cancel(); return; }
    const moved = point => tapDistance(point.clientX, point.clientY, press.x, press.y) > threshold;
    press.moved ||= moved(event) || (event.getCoalescedEvents?.().some(moved) ?? false);
    if (press.moved) {
      lastTap = null;
      if (press.mode === null) press.mode = dragDrop?.move(event) ? 'object' : 'pan';
      else if (press.mode === 'object') dragDrop?.move(event);
      if (press.mode === 'pan') onPan?.(event.clientX-press.lastX,event.clientY-press.lastY);
      press.lastX=event.clientX;press.lastY=event.clientY;
    }
  }, { signal });
  canvas.addEventListener('pointerup', event => {
    if (press?.id !== event.pointerId) return;
    const start = press;
    if (!enabled() || start.sceneId !== sceneId || start.observation !== observationMode()) { cancel(); return; }
    const moved = start.moved || tapDistance(event.clientX, event.clientY, start.x, start.y) > threshold;
    if (moved) {
      try { if (start.mode === 'object') dragDrop?.finish(event); }
      finally { cancel(); }
      return;
    }
    const b = canvas.getBoundingClientRect();
    if (!inside(b, event.clientX, event.clientY) || start.observation) { cancel(); return; }
    try { dragDrop?.cancel(); } finally { releasePress(); }
    // A double tap goes to `onDoubleTap` (when it takes it) instead of a second tap;
    // a third tap is a single tap again.
    const now = event.timeStamp, first = lastTap;
    lastTap = { time: now, x: event.clientX, y: event.clientY, pointerType: event.pointerType };
    if (onDoubleTap && first && first.pointerType === event.pointerType && now - first.time >= 0 && now - first.time <= DOUBLE_TAP.time &&
        tapDistance(event.clientX, event.clientY, first.x, first.y) <= DOUBLE_TAP.distance && !observationMode()) {
      lastTap = null;
      if (onDoubleTap({ bounds: b, x: event.clientX, y: event.clientY })) return;
    }
    const result = observationMode() ? null : pick(targets,b,event.clientX,event.clientY,event.pointerType === 'touch' ? 8 : 0);
    if(result) runAction(result.target,result.hit);
    else if (!observationMode()) onMiss?.({ bounds: b, x: event.clientX, y: event.clientY });
  }, { signal });
  for (const name of ['pointercancel', 'lostpointercapture']) canvas.addEventListener(name, event => {
    if (press?.id === event.pointerId) cancel();
  }, { signal });
  canvas.ownerDocument?.defaultView?.addEventListener('blur', cancel, { signal });
  return {
    setScene(id, all = []) { cancel(); sceneId = id; targets = all.filter(t => t.sceneId === id); },
    cancel,
    get pressing(){return press!==null;},
    clear() { cancel(); sceneId = null; targets = []; },
    dispose() { this.clear(); listeners.abort(); },
  };
}
