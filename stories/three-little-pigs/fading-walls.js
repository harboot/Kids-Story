// Fading walls for every house in "The Three Little Pigs". Each wall (and roof)
// is a separate panel with its own material. A panel that faces the camera, so it
// would hide what is inside, fades out smoothly in about 0.3 s, and fades back in
// when the scene is turned away from it. A roof panel fades when the camera looks
// down from high above. While a panel is faded it cannot be tapped, so a tap goes
// through it to whatever is inside. Only the panels fade: nothing else in the
// scene turns see-through. Furniture inside stays low (FURNITURE_MAX_HEIGHT) so
// the walls that stay never hide it.
export const FADING_WALLS = Object.freeze({ fadeTime: .3, facing: .25, roofElevation: .5, minOpacity: 0 });
/** Furniture inside a house stays below this height, under the windowsills of the walls that remain. */
export const FURNITURE_MAX_HEIGHT = 1.2;

const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const noRaycast = () => {};

/**
 * createFadingWalls(THREE, options) → { addPanel, watch, update, reset, panels }.
 * addPanel(object, { normal: [x, y, z] (outward, in the object's parent space), kind: 'wall' | 'roof' }).
 * update(dt, cameraPosition?) uses the given camera position, or the one `watch(scene)` saw at the last render.
 */
export function createFadingWalls(THREE, { fadeTime = FADING_WALLS.fadeTime, facing = FADING_WALLS.facing,
  roofElevation = FADING_WALLS.roofElevation, minOpacity = FADING_WALLS.minOpacity } = {}) {
  if (!(fadeTime > 0) || !(facing >= 0 && facing < 1) || !(minOpacity >= 0 && minOpacity < 1)) throw new RangeError('Invalid fading wall settings');
  const panels = [];
  const camera = new THREE.Vector3(), seen = new THREE.Vector3(), center = new THREE.Vector3(), normal = new THREE.Vector3(), toCamera = new THREE.Vector3();
  const box = new THREE.Box3(), normalMatrix = new THREE.Matrix3();
  let watched = false;

  function addPanel(object, { normal: n = [0, 0, 1], kind = 'wall', elevation = roofElevation } = {}) {
    if (!object?.isObject3D || !['wall', 'roof'].includes(kind) || !Array.isArray(n) || n.length !== 3) throw new TypeError('Invalid wall panel');
    const meshes = [];
    object.traverse(node => {
      if (!node.isMesh) return;
      // Its own material, so fading this panel never touches anything else.
      node.material = Array.isArray(node.material) ? node.material.map(m => m.clone()) : node.material.clone();
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      meshes.push({ mesh: node, materials, rest: materials.map(m => ({ transparent: m.transparent, opacity: m.opacity, depthWrite: m.depthWrite })), raycast: node.raycast });
    });
    // Its centre, kept in its own space (a faded, hidden panel has no bounds to measure).
    object.updateWorldMatrix(true, true);
    const middle = object.worldToLocal(box.setFromObject(object).getCenter(new THREE.Vector3()));
    const panel = { object, kind, elevation, middle, normal: new THREE.Vector3(...n).normalize(), meshes, level: 0, faded: false };
    panels.push(panel);
    return panel;
  }

  function wants(panel, eye) {
    panel.object.updateWorldMatrix(true, false);
    panel.object.localToWorld(center.copy(panel.middle));
    toCamera.subVectors(eye, center);
    const distance = toCamera.length();
    if (distance < 1e-6) return false;
    toCamera.divideScalar(distance);
    if (panel.kind === 'roof') {
      // The roof goes when the camera looks down from high enough above it.
      const across = Math.hypot(eye.x - center.x, eye.z - center.z);
      return Math.atan2(eye.y - center.y, across) > panel.elevation;
    }
    const parent = panel.object.parent;
    normal.copy(panel.normal);
    if (parent) normal.applyMatrix3(normalMatrix.getNormalMatrix(parent.matrixWorld)).normalize();
    return normal.dot(toCamera) > facing;
  }

  function apply(panel) {
    const opacity = 1 - smooth(panel.level) * (1 - minOpacity);
    for (const entry of panel.meshes) {
      entry.materials.forEach((material, i) => {
        const rest = entry.rest[i];
        const fading = panel.level > 0;
        material.transparent = fading || rest.transparent;
        material.depthWrite = fading ? false : rest.depthWrite;
        material.opacity = rest.opacity * opacity;
      });
      entry.mesh.visible = opacity > .02;
      // Faded panels let taps through to what is inside.
      entry.mesh.raycast = panel.level > .5 ? noRaycast : entry.raycast;
    }
    panel.faded = panel.level > .5;
  }

  return {
    panels,
    addPanel,
    /** Remember the camera of each render of `scene` (Scene.onBeforeRender). */
    watch(scene) {
      const before = scene.onBeforeRender;
      scene.onBeforeRender = function (renderer, s, view, ...rest) {
        if (view?.isCamera) { view.updateMatrixWorld(); view.getWorldPosition(seen); watched = true; }
        return before?.call(this, renderer, s, view, ...rest);
      };
    },
    update(dt, cameraPosition) {
      if (!Number.isFinite(dt) || dt < 0) return;
      if (cameraPosition) camera.set(...(cameraPosition.isVector3 ? cameraPosition.toArray() : cameraPosition));
      else if (watched) camera.copy(seen);
      else return;
      const step = dt / fadeTime;
      for (const panel of panels) {
        const target = wants(panel, camera) ? 1 : 0;
        const level = target ? Math.min(1, panel.level + step) : Math.max(0, panel.level - step);
        if (level !== panel.level || panel.applied !== true) { panel.level = level; apply(panel); panel.applied = true; }
      }
    },
    reset() { for (const panel of panels) { panel.level = 0; apply(panel); } },
  };
}
