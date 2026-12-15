import { createScenePointPicker } from './tap-interactions.js';

const EYE_HEIGHT = 1.7;

export function createDroneView(THREE, { canvas, controls, coordinates, startButton, mapButton, marker, copyButton, copyStatus }) {
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .05, 360);
  camera.up.set(0, 0, -1);
  const pick = createScenePointPicker(THREE, camera, {
    far: camera.far,
    accept: ({ object, face }) => (Array.isArray(object.material)
      ? object.material[face?.materialIndex ?? 0]
      : object.material)?.depthWrite !== false,
  });
  const projected = new THREE.Vector3();
  let scene = null, selected = null, mapping = false;

  function showSelection() {
    startButton.hidden = !selected || !mapping;
    marker.hidden = !selected || !mapping;
    copyButton.hidden = !selected || !mapping;
    copyStatus.hidden = !mapping || !copyStatus.textContent;
    coordinates.hidden = !mapping;
    if (!mapping) return;
    coordinates.textContent = selected
      ? selected.map((n, i) => `${'XYZ'[i]} ${(Math.abs(n) < .005 ? 0 : n).toFixed(2)}`).join(' · ')
      : 'Tap the map to choose a point';
    if (selected) {
      projected.fromArray(selected).project(camera);
      marker.style.left = `${(projected.x + 1) * 50}%`;
      marker.style.top = `${(1 - projected.y) * 50}%`;
    }
  }

  function resize() {
    if (!scene) return;
    const aspect = (canvas.clientWidth || 1) / (canvas.clientHeight || 1);
    const [tx, ty, tz] = scene.target;
    const [px, , pz] = scene.position;
    const half = Math.min(42, Math.max(14, Math.hypot(px - tx, pz - tz) * 1.61));
    camera.left = -half * Math.max(1, aspect);
    camera.right = -camera.left;
    camera.top = half * Math.max(1, 1 / aspect);
    camera.bottom = -camera.top;
    camera.position.set(tx, Math.max(ty + 110, 120), tz);
    camera.lookAt(tx, ty, tz);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
    showSelection();
  }

  function setMapping(value) {
    mapping = value;
    mapButton.hidden = mapping;
    canvas.tabIndex = mapping ? 0 : -1;
    showSelection();
  }

  return {
    camera, resize,
    get mapping() { return mapping; },
    open(next) {
      scene = next;
      selected = null;
      copyStatus.textContent = '';
      controls.hidden = false;
      setMapping(true);
      resize();
    },
    choose(x, y) {
      if (!mapping || !scene) return;
      selected = pick(scene.scene, canvas.getBoundingClientRect(), x, y);
      copyStatus.textContent = '';
      showSelection();
    },
    async copyCoordinates(clipboard) {
      if (!mapping || !selected) return false;
      const point = selected;
      let copied = false;
      try {
        await clipboard.writeText(coordinates.textContent);
        copied = true;
      } catch {
        // Clipboard APIs can be unavailable when the page is embedded.
      }
      if (mapping && selected === point) {
        copyStatus.textContent = copied ? 'Coordinates copied' : 'Could not copy coordinates';
        copyStatus.hidden = false;
      }
      return copied;
    },
    start() {
      if (!mapping || !selected) return null;
      const [x, y, z] = selected;
      const [tx, , tz] = scene.target;
      const position = [x, y + EYE_HEIGHT, z];
      const angle = Math.hypot(tx - x, tz - z) < .1 ? Math.PI : Math.atan2(tx - x, tz - z);
      setMapping(false);
      return {
        position,
        target: [x + 8 * Math.sin(angle), position[1] - .4, z + 8 * Math.cos(angle)],
        rotateInPlace: true,
      };
    },
  };
}
