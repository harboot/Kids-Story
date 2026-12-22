import { disposeObjectTree } from '../scene-loader.js';

// A viewer-space ray finds horizontal real-world planes. The reticle is only
// valid for the latest tracked frame; placement never follows the camera.
const MIN_UP = Math.cos(Math.PI / 12); // within 15 degrees of horizontal
const MAX_HIT_AGE = 300; // ms

export function isHorizontalHit(matrix) {
  return matrix?.length === 16 && matrix.every(Number.isFinite)
    && matrix[5] >= MIN_UP;
}

export function createARPlacement({ THREE, scene, createContent, onStatus = () => {}, now = () => performance.now() }) {
  let session, source, referenceSpace, reticle, content, status = 'idle', hitAt = -Infinity, animationAt = 0;
  const pose = new THREE.Matrix4(), viewerPosition = new THREE.Vector3();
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
    if (!group) return;
    group.removeFromParent();
    disposeObjectTree(group);
  }
  function cancelSource() {
    const old = source;
    source = null;
    try { old?.cancel(); } catch { /* already ended by the XR runtime */ }
  }
  function clearHit() {
    hitAt = -Infinity;
    if (reticle) reticle.visible = false;
    if (status === 'ready') setStatus('scanning');
  }
  function select() {
    if (status !== 'ready' || now() - hitAt > MAX_HIT_AGE) return;
    try {
      content = createContent ? createContent() : addProbe();
      if (!content?.object?.isObject3D) throw new TypeError('Missing AR object');
      const object = content.object;
      object.position.setFromMatrixPosition(pose);
      // Look roughly toward the viewer, slightly angled so the silhouette is visible.
      const dx = viewerPosition.x - object.position.x, dz = viewerPosition.z - object.position.z;
      if (createContent && dx * dx + dz * dz > .0001) object.rotation.y = Math.atan2(dx, dz) + Math.PI / 4;
      scene.add(object);
      animationAt = now();
    } catch (error) {
      console.warn('AR content could not be created', error);
      dispose(content?.object);
      content = null;
      clearHit();
      cancelSource();
      setStatus('error');
      return;
    }
    clearHit();
    cancelSource();
    setStatus('placed');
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
    const nextSource = await nextSession.requestHitTestSource({ space: viewer, entityTypes: ['plane'] });
    if (session !== nextSession) {
      try { nextSource.cancel(); } catch {}
      return;
    }
    source = nextSource;
    nextSession.addEventListener('select', select);
  }
  function update(frame) {
    if (!session) return;
    if (status === 'placed') {
      const stamp = now(), dt = Math.min(.1, Math.max(0, (stamp - animationAt) / 1000));
      animationAt = stamp;
      content?.update?.(dt);
      return;
    }
    if (!source || !reticle) return;
    try {
      const viewer = frame?.getViewerPose(referenceSpace);
      if (viewer) {
        const position = viewer.transform?.position;
        if (position) viewerPosition.set(position.x, position.y, position.z);
        for (const result of frame.getHitTestResults(source)) {
          const matrix = result.getPose(referenceSpace)?.transform.matrix;
          if (!isHorizontalHit(matrix)) continue;
          pose.fromArray(matrix);
          reticle.matrix.copy(pose);
          reticle.matrixWorldNeedsUpdate = true;
          reticle.visible = true;
          hitAt = now();
          setStatus('ready');
          return;
        }
      }
    } catch { /* tracking temporarily unavailable */ }
    clearHit();
  }
  function stop() {
    session?.removeEventListener('select', select);
    session = null;
    referenceSpace = null;
    cancelSource();
    dispose(reticle);
    dispose(content?.object);
    reticle = content = null;
    viewerPosition.set(0, 0, 0);
    hitAt = -Infinity;
    setStatus('idle');
  }
  return { start, update, stop, get status() { return status; } };
}
