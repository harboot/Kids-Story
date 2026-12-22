// A viewer-space ray finds horizontal real-world planes. The reticle is only
// valid for the latest tracked frame; placement never follows the camera.
const MIN_UP = Math.cos(Math.PI / 12); // within 15 degrees of horizontal
const MAX_HIT_AGE = 300; // ms

export function isHorizontalHit(matrix) {
  return matrix?.length === 16 && matrix.every(Number.isFinite)
    && matrix[5] >= MIN_UP;
}

export function createARPlacement({ THREE, scene, onStatus = () => {}, now = () => performance.now() }) {
  let session, source, referenceSpace, reticle, object, status = 'idle', hitAt = -Infinity;
  const pose = new THREE.Matrix4();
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
    scene.add(group);
    return group;
  }
  function dispose(group) {
    if (!group) return;
    group.removeFromParent();
    group.traverse(node => { node.geometry?.dispose(); node.material?.dispose(); });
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
    object = addProbe();
    object.position.setFromMatrixPosition(pose);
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
    if (!session || !source || !reticle || status === 'placed') return;
    try {
      if (frame && frame.getViewerPose(referenceSpace)) {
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
    dispose(object);
    reticle = object = null;
    hitAt = -Infinity;
    setStatus('idle');
  }
  return { start, update, stop, get status() { return status; } };
}
