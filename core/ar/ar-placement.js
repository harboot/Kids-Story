import { disposeObjectTree } from '../scene-loader.js';

// A viewer-space ray finds horizontal real-world planes. Keep the recent
// reticle pose briefly for manual input; automatic placement needs a fresh hit.
const MIN_UP = Math.cos(25 * Math.PI / 180); // tolerate noisy nearly horizontal planes
const MAX_HIT_AGE = 1500; // short grace period for manual input
const AUTO_PLACE_MS = 3000; // leaves time to read "Tap to place"; without a tap it still appears
const MAX_FRAME_GAP = 300;
const TURN_MS = 500; // the rotate and size buttons glide (user, 2026-12-26)
export const SIZE_PRESSES = 5; // from the normal size to the biggest or the smallest (user, 2026-12-26)
const MAX_SIZE = 3; // times the normal size; the smallest is 1 / MAX_SIZE
const STABLE_RADIUS = .30; // meters from the beginning of a stable scan

export function isHorizontalHit(matrix) {
  return matrix?.length === 16 && matrix.every(Number.isFinite)
    && matrix[5] >= MIN_UP;
}

export function createARPlacement({ THREE, scene, createContent, onStatus = () => {}, now = () => performance.now() }) {
  let session, source, referenceSpace, viewerSpace, reticle, content, status = 'idle', hitAt = -Infinity, animationAt = 0;
  let sizeStep = 0, scaleFactor = 1, baseScale, scanRequest, prepared;
  let turning, sizing; // running glides: { from, to, start }
  let stableSince = -Infinity, lastError = '', hitCount = 0, placementMethod = '';
  const stablePosition = new THREE.Vector3(), hitPosition = new THREE.Vector3();
  const pose = new THREE.Matrix4(), viewerPosition = new THREE.Vector3();
  const ray = new THREE.Raycaster(), tapPose = new THREE.Matrix4();
  const setStatus = next => {
    if (status !== next) { status = next; onStatus(next); }
  };
  function addReticle() {
    const group = new THREE.Group();
    group.name = 'AR surface reticle';
    group.matrixAutoUpdate = false;
    for (const [inner, outer, color, offset] of [[.082, .12, 0x14352c, .004], [.091, .112, 0x44ff94, .006]]) {
      const geometry = new THREE.RingGeometry(inner, outer, 48);
      geometry.rotateX(-Math.PI / 2);
      const ring = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
      ring.position.y = offset;
      group.add(ring);
    }
    group.visible = false;
    scene.add(group);
    return group;
  }
  function addProbe() {
    const group = new THREE.Group();
    group.name = 'AR placement test cube';
    const geometry = new THREE.BoxGeometry(.22, .22, .22);
    const cube = new THREE.Mesh(geometry, new THREE.MeshNormalMaterial());
    cube.position.y = .11; // base meets the surface (meters)
    cube.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry),
      new THREE.LineBasicMaterial({ color: 0x142d37 })));
    group.add(cube);
    return { object: group };
  }
  function dispose(group) {
    if (!group?.isObject3D) return;
    group.removeFromParent();
    disposeObjectTree(group);
  }
  function cancelSource() {
    const old = source;
    source = null;
    try { old?.cancel(); } catch { /* already ended by the XR runtime */ }
  }
  function clearHit(resetStatus = true) {
    hitAt = stableSince = -Infinity;
    if (reticle) reticle.visible = false;
    if (resetStatus && status === 'ready') setStatus('scanning');
  }
  function preload() {
    if (!createContent || prepared || content) return;
    prepared = createContent();
    if (!prepared?.object?.isObject3D) throw new TypeError('Missing AR object');
  }
  function fail(error) {
    lastError = error?.message || String(error);
    console.warn('AR content could not be created', error);
    dispose(content?.object);
    dispose(prepared?.object);
    content = prepared = null;
    clearHit(false);
    cancelSource();
    setStatus('error');
  }
  function place(method = 'manual') {
    if (status !== 'ready' || now() - hitAt > MAX_HIT_AGE) return false;
    try {
      const firstPlacement = !content;
      if (firstPlacement) {
        content = prepared || (createContent ? createContent() : addProbe());
        prepared = null;
      }
      if (!content?.object?.isObject3D) throw new TypeError('Missing AR object');
      const object = content.object;
      object.position.setFromMatrixPosition(pose);
      // Look roughly toward the viewer, slightly angled so the silhouette is visible
      // (a group gives its own `yaw`, so that nobody hides behind another).
      const dx = viewerPosition.x - object.position.x, dz = viewerPosition.z - object.position.z;
      if (firstPlacement && createContent && dx * dx + dz * dz > .0001) object.rotation.y = Math.atan2(dx, dz) + (content.yaw ?? Math.PI / 4);
      if (firstPlacement) {
        scene.add(object);
        baseScale = object.scale.clone();
        sizeStep = 0;
        scaleFactor = 1;
        animationAt = now();
      }
    } catch (error) {
      fail(error);
      return false;
    }
    placementMethod = method;
    clearHit(false);
    cancelSource();
    setStatus('placed');
    return true;
  }
  // A screen tap: once the model is there it goes to the model, if it takes taps
  // (`tap(raycaster)`); until then, and while moving, it places.
  const select = event => (status === 'placed' && content?.tap ? tap(event) : place('xr-select'));
  function tap({ frame, inputSource } = {}) {
    const matrix = frame?.getPose(inputSource.targetRaySpace, referenceSpace)?.transform.matrix;
    if (!matrix) return false;
    ray.ray.origin.setFromMatrixPosition(tapPose.fromArray(matrix));
    ray.ray.direction.set(0, 0, -1).transformDirection(tapPose);
    content.object.updateMatrixWorld(true);
    return content.tap(ray);
  }
  async function start(nextSession, space) {
    stop();
    session = nextSession;
    referenceSpace = space;
    reticle = addReticle();
    setStatus('scanning');
    // Capture this session: a permission dialog or source request may resolve
    // after exit/reopen. Late sources must be cancelled, never reused.
    const viewer = await nextSession.requestReferenceSpace('viewer');
    if (session !== nextSession) return;
    viewerSpace = viewer;
    await requestSource(nextSession);
    if (session !== nextSession) return;
    try { preload(); }
    catch (error) { fail(error); return; }
    nextSession.addEventListener('select', select);
  }
  async function requestSource(nextSession) {
    const request = scanRequest = {};
    let nextSource;
    try { nextSource = await nextSession.requestHitTestSource({ space: viewerSpace, entityTypes: ['plane'] }); }
    catch (error) {
      if (session !== nextSession || scanRequest !== request) return false;
      throw error;
    }
    if (session !== nextSession || scanRequest !== request) {
      try { nextSource.cancel(); } catch {}
      return false;
    }
    source = nextSource;
    return true;
  }
  async function move() {
    if (!session || status !== 'placed') return false;
    const current = session;
    clearHit();
    setStatus('scanning');
    try { return await requestSource(current); }
    catch {
      if (session === current) setStatus('placed');
      return false;
    }
  }
  function cancelMove() {
    if (!content || (status !== 'scanning' && status !== 'ready')) return false;
    scanRequest = null;
    clearHit(false);
    cancelSource();
    setStatus('placed');
    return true;
  }
  // Fast at first, soft at the end: a press during a glide goes on from where the model is.
  function glideValue({ from, to, start }) {
    const left = 1 - Math.min(1, Math.max(0, (now() - start) / TURN_MS));
    return left ? to + (from - to) * left ** 3 : to;
  }
  const glideDone = glide => now() - glide.start >= TURN_MS;
  function updateGlides() {
    if (turning) {
      content.object.rotation.y = glideValue(turning);
      if (glideDone(turning)) turning = null;
    }
    if (sizing) {
      content.object.scale.copy(baseScale).multiplyScalar(glideValue(sizing));
      if (glideDone(sizing)) sizing = null;
    }
  }
  // `scaleFactor` is the size the model is going to, so the buttons know the limits at once.
  // Even steps both ways: one press bigger undoes one press smaller.
  function resize(steps) {
    if (status !== 'placed' || !Number.isInteger(steps)) return false;
    const from = sizing ? glideValue(sizing) : scaleFactor;
    sizeStep = Math.min(SIZE_PRESSES, Math.max(-SIZE_PRESSES, sizeStep + steps));
    scaleFactor = MAX_SIZE ** (sizeStep / SIZE_PRESSES);
    sizing = { from, to: scaleFactor, start: now() };
    return true;
  }
  function rotate() {
    if (status !== 'placed') return false;
    const from = turning ? glideValue(turning) : content.object.rotation.y;
    turning = { from, to: (turning?.to ?? from) + Math.PI / 4, start: now() };
    return true;
  }
  /**
   * Another model on the same spot of the floor (story with several AR models): it turns to
   * where the first one looked, in the size the reader chose, and grows into place. If it
   * cannot be built the model that is there stays.
   */
  function swap(create) {
    if (status !== 'placed' || !content) return false;
    let next;
    try {
      next = create();
      if (!next?.object?.isObject3D) throw new TypeError('Missing AR object');
    } catch (error) {
      lastError = error?.message || String(error);
      console.warn('AR content could not be created', error);
      return false;
    }
    const old = content, { object } = next, heading = turning?.to ?? old.object.rotation.y;
    object.position.copy(old.object.position);
    object.rotation.y = heading - (old.yaw ?? Math.PI / 4) + (next.yaw ?? Math.PI / 4);
    baseScale = object.scale.clone();
    turning = null;
    sizing = { from: scaleFactor * .25, to: scaleFactor, start: now() };
    content = next;
    dispose(old.object);
    updateGlides();
    scene.add(object);
    animationAt = now();
    return true;
  }
  function update(frame) {
    if (!session) return;
    if (content) {
      const stamp = now(), dt = Math.min(.1, Math.max(0, (stamp - animationAt) / 1000));
      animationAt = stamp;
      updateGlides();
      content.update?.(dt);
    }
    if (!source || !reticle) return;
    try {
      const viewer = frame?.getViewerPose(referenceSpace);
      if (viewer) {
        const position = viewer.transform?.position;
        if (position) viewerPosition.set(position.x, position.y, position.z);
        const hits = frame.getHitTestResults(source);
        hitCount = hits.length;
        for (const result of hits) {
          const matrix = result.getPose(referenceSpace)?.transform.matrix;
          if (!isHorizontalHit(matrix)) continue;
          const stamp = now();
          pose.fromArray(matrix);
          hitPosition.setFromMatrixPosition(pose);
          if (!Number.isFinite(stableSince) || stamp - hitAt > MAX_FRAME_GAP
            || stablePosition.distanceTo(hitPosition) > STABLE_RADIUS) {
            stableSince = stamp;
            stablePosition.copy(hitPosition);
          }
          reticle.matrix.copy(pose);
          reticle.matrixWorldNeedsUpdate = true;
          reticle.visible = true;
          hitAt = stamp;
          setStatus('ready');
          // Only initial placement is automatic. Move requires confirmation.
          if (!content && stamp - stableSince >= AUTO_PLACE_MS) place('auto');
          return;
        }
      }
    } catch (error) { lastError = error?.message || 'Tracking temporarily unavailable'; }
    hitCount = 0;
    // A brief missing frame does not invalidate a visible recent reticle for
    // manual placement, but auto-placement only runs inside a valid-hit frame.
    if (now() - hitAt > MAX_FRAME_GAP) stableSince = -Infinity;
    if (now() - hitAt > MAX_HIT_AGE) clearHit();
  }
  function stop() {
    session?.removeEventListener('select', select);
    session = null;
    referenceSpace = viewerSpace = scanRequest = null;
    cancelSource();
    dispose(reticle);
    dispose(content?.object);
    dispose(prepared?.object);
    reticle = content = prepared = baseScale = turning = sizing = null;
    sizeStep = 0;
    scaleFactor = 1;
    viewerPosition.set(0, 0, 0);
    hitAt = stableSince = -Infinity;
    lastError = placementMethod = '';
    hitCount = 0;
    setStatus('idle');
  }
  return { start, update, stop, move, cancelMove, resize, rotate, place, swap,
    get debug() {
      return { status, hits: hitCount, age: Number.isFinite(hitAt) ? Math.round(now() - hitAt) : null,
        stable: Number.isFinite(stableSince) ? Math.round(hitAt - stableSince) : 0,
        model: content ? 'placed' : prepared ? 'ready' : 'none', method: placementMethod, error: lastError };
    },
    get status() { return status; }, get moving() { return Boolean(content) && (status === 'scanning' || status === 'ready'); },
    get sizeStep() { return sizeStep; }, get scaleFactor() { return scaleFactor; } };
}
