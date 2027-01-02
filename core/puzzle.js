import { disposeObjectTree } from './scene-loader.js';
import { createPuzzleGlow, MODEL_LAYER, SILHOUETTE_LAYER } from './puzzle-glow.js';
import { t } from './i18n.js';
import { siteUrl } from './site-url.js';

// A puzzle: the child drags items out of a white box onto their silhouettes, one at a
// time. A placed item comes to life and plays its action at once, while the next one can
// already be dragged; a tap plays it again. When all are placed, everything moves together.
// The story supplies the place and the live models; see `openPuzzle` for the contract.
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = v => { const k = clamp(v); return k * k * (3 - 2 * k); };
/** While dragged, an item floats this far from the camera (share of its place's distance), so nothing covers it. */
const DRAG_DEPTH = .6;
export const PUZZLE_TIMES = Object.freeze({ fade: .45, returning: .3, celebrate: 1.8, replay: 4.4, hide: .3, jump: .75 });
/** Held this near the left or right edge (share of the width), an item makes the camera turn along. */
const EDGE = .14;
// A small background overlap under the opaque tray rim absorbs CSS layout and
// drawing-buffer rounding at fractional/adaptive device pixel ratios.
const BOX_BLEED = 2;

const shown = node => [node.material].flat().some(material => material && material.visible !== false);

/** A still copy of a live model without its hit areas and hidden effects (geometry and materials stay shared). */
function copyVisible(model) {
  const copy = model.clone(true), hidden = [];
  copy.visible = true;
  copy.traverse(node => { if (node !== copy && (!node.visible || (node.isMesh && !shown(node)))) hidden.push(node); });
  for (const node of hidden) node.removeFromParent();
  return copy;
}

/**
 * Puts a piece on its place: `holder` stands at `position` with `rotation`, sized so its
 * longest side is `size`, its lowest point at the given height. The live model hangs in
 * `carrier`, which the drag moves; `silhouette` is its still copy.
 */
export function placePiece(THREE, scene, { id, model, position, rotation = [0, 0, 0], size }) {
  if (!model?.isObject3D || !Array.isArray(position) || !(size > 0)) throw new TypeError('Invalid puzzle piece ' + id);
  const holder = new THREE.Group(), carrier = new THREE.Group(), silhouette = copyVisible(model);
  holder.name = `Puzzle piece ${id}`;
  holder.add(carrier, silhouette);
  carrier.add(model);
  const box = new THREE.Box3().setFromObject(silhouette, true), extent = box.getSize(new THREE.Vector3());
  const longest = Math.max(extent.x, extent.y, extent.z);
  if (!Number.isFinite(longest) || longest <= 0) throw new Error('Empty puzzle object ' + id);
  const center = box.getCenter(new THREE.Vector3());
  holder.scale.setScalar(size / longest);
  holder.rotation.set(...rotation);
  holder.position.fromArray(position);
  scene.add(holder);
  holder.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(silhouette, true);
  const lift = position[1] - bounds.min.y;
  holder.position.y += lift;
  bounds.translate(new THREE.Vector3(0, lift, 0));
  holder.updateMatrixWorld(true);
  return { holder, carrier, silhouette, center, bounds };
}

/**
 * Frames the place on any screen: far enough that `fit` ([half width, half height] around
 * the target) is visible, with a wider view on an upright screen. The camera stands still and
 * looks to the sides from there (user, 2027-01-01): `yaw` turns it, above 0 to the right.
 * `fog` ([near, far]) counts from the target. On a wide screen the picture moves right, clear of the box.
 * Returns the distance to the target, `limit`: how far it may turn so that `spread` (half the
 * width of the whole place) comes into view, at most `yawLimit`, and `across`: the angle of the screen's width.
 * With `eye` ([x, y, z]) the place lies all round (user, 2027-01-02): the camera stands there, looks `pitch`
 * down or up and turns up to `turn` to either side (all the way round without it), `yaw` 0 looking to -z. `fog` then counts from the camera.
 */
export function framePuzzle(THREE, camera, { direction, target, fit, fov = [38, 56], spread, yawLimit = 0, eye, pitch = 0, turn = Infinity }, { width, height, yaw = 0 }) {
  const aspect = width / Math.max(height, 1), wide = aspect >= 1;
  camera.fov = wide ? fov[0] : fov[1];
  camera.aspect = aspect;
  const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const shift = wide ? Math.min(80, width * .1) : 0;
  const view = () => {
    if (shift) camera.setViewOffset(width, height, -shift, 0, width, height);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
  };
  if (eye) {
    camera.position.fromArray(eye);
    camera.rotation.set(pitch, -yaw, 0, 'YXZ');
    view();
    return { distance: 0, limit: turn, across: 2 * Math.atan(half * aspect) };
  }
  const side = half * (aspect - 2 * shift / height); // half the width in sight, beside the box, per unit of distance
  const distance = Math.max(fit[1] / half, fit[0] / side);
  const aim = new THREE.Vector3(...target);
  camera.position.set(...direction).normalize().multiplyScalar(distance).add(aim);
  camera.lookAt(aim);
  if (yaw) camera.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), -yaw);
  view();
  const limit = Math.min(yawLimit, Math.max(.1, Math.atan((spread ?? fit[0] * 1.5) / distance) - Math.atan(side)));
  return { distance, limit, across: 2 * Math.atan(half * aspect) };
}

/** The white box: its own little stage, drawn by the same renderer inside the button's frame. */
function createBox(THREE) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .1, 100), turn = new THREE.Group();
  scene.background = new THREE.Color(0xfffdf8);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb9c4dc, 2.4), turn);
  const sun = new THREE.DirectionalLight(0xfff2d8, 2.4);
  sun.position.set(-3, 6, 6);
  scene.add(sun);
  let age = 0, angle = 0;
  function empty() {
    for (const child of [...turn.children]) {
      child.traverse(node => { if (node.isInstancedMesh) node.dispose(); });
      child.removeFromParent();
    }
  }
  return {
    show(item) {
      empty(); age = 0; angle = -.5;
      if (!item) return;
      const stand = new THREE.Group(), copy = copyVisible(item.piece.model);
      stand.quaternion.copy(item.holder.quaternion);
      stand.add(copy); turn.add(stand);
      turn.rotation.set(0, 0, 0); turn.scale.setScalar(1);
      turn.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(stand, true), size = box.getSize(new THREE.Vector3());
      stand.position.sub(box.getCenter(new THREE.Vector3()));
      const radius = Math.max(size.y, Math.hypot(size.x, size.z)) / 2, distance = radius / Math.sin(Math.PI / 12);
      camera.position.set(0, .32, 1).normalize().multiplyScalar(distance);
      camera.lookAt(0, 0, 0);
      camera.near = distance * .05; camera.far = distance * 3;
      camera.updateProjectionMatrix();
    },
    update(dt, calm) {
      age += dt; angle += dt * (calm ? .15 : .7);
      turn.rotation.y = angle;
      turn.scale.setScalar(.6 + .4 * smooth(age / .35));
    },
    render(renderer, rect, width, height, filled = true) {
      if (!(rect.width > 0 && rect.height > 0)) return;
      const y = height - rect.top - rect.height;
      turn.visible = filled; // empty while its item is out
      camera.aspect = rect.width / rect.height; camera.updateProjectionMatrix();
      try {
        renderer.setViewport(rect.left, y, rect.width, rect.height);
        // The viewport stays exact (the object and drag center do not move).
        // The background clear extends under the opaque CSS rim to hide seams.
        renderer.setScissor(rect.left - BOX_BLEED, y - BOX_BLEED, rect.width + 2 * BOX_BLEED, rect.height + 2 * BOX_BLEED);
        renderer.setScissorTest(true);
        renderer.render(scene, camera);
      } finally {
        renderer.setScissorTest(false);
        renderer.setViewport(0, 0, width, height);
      }
    },
    dispose: empty,
  };
}

/**
 * config: { scene, camera (see framePuzzle, with yawLimit), snapPixels,
 *   pieces: [{ id, model, position, rotation, size, act({ together, first }), reset(), out, moved(k, height) }],
 *   covers: [Object3D], shuffle, random(), update(dt, time), celebrate(), reset(), dispose(), reducedMotion() }.
 * With `shuffle` the box holds the items in a new random order each time.
 * `model` is the live model: the story animates it in `update`, whether it is placed or not.
 * `covers` are the scenery that may stand in front of a silhouette: it then hides that part.
 * `out` ([x, y, z]) is where an item that hid jumps to once placed, and stays; `moved` tells
 * the story how far it is (0 to 1) and how high it jumps. `act` is `first` when it is placed.
 */
export function openPuzzle({ THREE, root, view, config, onClose }) {
  const canvas = view.renderer.domElement;
  const originalParent = canvas.parentNode, originalNext = canvas.nextSibling;
  const oldStyle = canvas.getAttribute('style');
  const element = (tag, style, label) => {
    const node = document.createElement(tag);
    Object.assign(node.style, style);
    if (label) node.setAttribute('aria-label', label);
    return node;
  };
  const overlay = element('section', { position: 'fixed', inset: '0', zIndex: '10000', touchAction: 'none', background: '#16456b', overflow: 'hidden' }, t('puzzle.title'));
  const surface = element('div', { position: 'absolute', inset: '0', touchAction: 'none' }, t('puzzle.look'));
  const corner = element('div', { position: 'absolute', left: 'calc(16px + env(safe-area-inset-left))', bottom: 'calc(16px + env(safe-area-inset-bottom))',
    display: 'flex', flexDirection: 'column', alignItems: 'center', pointerEvents: 'none' });
  const tray = element('button', { width: 'clamp(150px,40vmin,230px)', height: 'clamp(150px,40vmin,230px)', boxSizing: 'border-box', padding: '0', background: 'transparent',
    border: '11px solid white', borderRadius: '26px', boxShadow: '0 6px 22px #06284a66', touchAction: 'none', pointerEvents: 'auto', cursor: 'grab' }, t('puzzle.drag'));
  const progress = element('div', { position: 'relative', zIndex: '1', marginBottom: '-14px', background: 'white', color: '#1d3557', borderRadius: '18px', padding: '4px 16px', font: 'bold 20px sans-serif', boxShadow: '0 3px 10px #06284a44' });
  const back = element('button', { position: 'absolute', top: 'calc(12px + env(safe-area-inset-top))', left: 'calc(12px + env(safe-area-inset-left))', width: '56px', height: '56px',
    padding: '14px', borderRadius: '50%', color: '#1d3557', background: 'white', border: '0', boxShadow: '0 3px 10px #06284a44' }, t('puzzle.back'));
  // Play again: an icon only, beside Back (user, 2027-01-01).
  const replay = element('button', { position: 'absolute', top: 'calc(12px + env(safe-area-inset-top))', left: 'calc(80px + env(safe-area-inset-left))', width: '56px', height: '56px',
    padding: '14px', borderRadius: '50%', color: '#1d3557', background: 'white', border: '0', boxShadow: '0 3px 10px #06284a44' }, t('puzzle.again'));
  for (const [button, name] of [[back, 'back'], [replay, 'replay']]) {
    const icon = element('img', { display: 'block', width: '28px', height: '28px', pointerEvents: 'none' });
    icon.src = siteUrl(`assets/icons/navigation/${name}.webp`); icon.alt = ''; icon.draggable = false;
    button.append(icon);
  }
  const logo = element('img', { position: 'absolute', right: 'calc(12px + env(safe-area-inset-right))', bottom: 'calc(12px + env(safe-area-inset-bottom))', width: 'clamp(78px,11vw,118px)', maxHeight: '46px',
    objectFit: 'contain', opacity: '.82', pointerEvents: 'none', userSelect: 'none' });
  // Shown while a held item belongs outside the view: that way (user, 2027-01-01).
  const arrows = [-1, 1].map(side => {
    const arrow = element('div', { position: 'absolute', top: '50%', [side < 0 ? 'left' : 'right']: side < 0 ? 'calc(10px + env(safe-area-inset-left))' : 'calc(10px + env(safe-area-inset-right))',
      width: '0', height: '0', borderStyle: 'solid', borderWidth: '20px', borderColor: 'transparent', [side < 0 ? 'borderRightColor' : 'borderLeftColor']: 'white',
      filter: 'drop-shadow(0 2px 5px #06284a99)', pointerEvents: 'none', opacity: '0' });
    arrow.setAttribute('aria-hidden', 'true');
    return arrow;
  });
  logo.src = siteUrl('assets/harboot-story-logo.webp'); logo.alt = 'Harboot Interactive Story'; logo.draggable = false;
  replay.hidden = true;
  corner.append(progress, tray);

  const scene = config.scene, calm = () => Boolean(config.reducedMotion?.());
  const camera = new THREE.PerspectiveCamera(40, 1, .1, 100);
  let frame = 0, observer = null, closed = false, mounted = false, glow = null, box = null, inertStates = [];
  let items = [], index = 0, drag = null, press = null, yaw = 0, aimYaw = 0, last = 0, time = 0, finished = -1, celebrated = false;
  let width = 1, height = 1, limit = 0, across = 1, trayRect = { left: 0, top: 0, width: 0, height: 0 };
  const point = new THREE.Vector3();
  const onPageHide = () => cleanup(true);

  function cleanup(notify) {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(frame); observer?.disconnect(); window.removeEventListener('pagehide', onPageHide);
    glow?.dispose(); box?.dispose();
    try { config.dispose?.(); } finally {
      if (scene) disposeObjectTree(scene);
      if (mounted) {
        originalParent.insertBefore(canvas, originalNext);
        if (oldStyle === null) canvas.removeAttribute('style'); else canvas.setAttribute('style', oldStyle);
        overlay.remove();
        for (const [node, wasInert] of inertStates) node.inert = wasInert;
        view.resize(true); view.sceneChanged();
      }
      if (notify) onClose?.();
    }
  }

  try {
    if (!scene?.isScene || !Array.isArray(config.pieces) || !config.pieces.length) throw new TypeError('Invalid puzzle configuration');
    glow = createPuzzleGlow(THREE);
    box = createBox(THREE);
    items = config.pieces.map(piece => {
      const placed = placePiece(THREE, scene, piece), mask = new THREE.MeshBasicMaterial({ color: 0xff0000, side: THREE.DoubleSide, fog: false, toneMapped: false,
        polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 8 }); // behind its own item, once that is in place
      placed.silhouette.traverse(node => {
        if (!node.isMesh) return;
        node.material = mask; node.layers.set(SILHOUETTE_LAYER);
        if (node.isInstancedMesh) node.instanceColor = null; // or the colors of its parts would show in the flat shape
      });
      // Only its solid parts hide a silhouette behind it; not its light beams or hit areas.
      const solid = [];
      piece.model.traverse(node => { if (node.isMesh && shown(node) && ![node.material].flat().some(m => m.transparent)) solid.push(node); });
      // From the hiding place to where it jumps, in the holder's own space.
      const leap = new THREE.Vector3();
      if (piece.out) placed.holder.worldToLocal(leap.fromArray(piece.out).sub(point.fromArray(piece.position)).add(placed.holder.position));
      return { piece, ...placed, mask, solid, leap, out: 0, covers: false, placedAt: -1, returning: -1, from: new THREE.Vector3(), fromScale: 1 };
    });

    Object.assign(canvas.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', visibility: 'visible', pointerEvents: 'none' });
    mounted = true;
    overlay.append(canvas, surface, logo, back, corner, replay, ...arrows); root.append(overlay);
    inertStates = Array.from(root.children).filter(node => node !== overlay).map(node => [node, node.inert]);
    for (const [node] of inertStates) node.inert = true;
    window.addEventListener('pagehide', onPageHide);

    const pose = () => {
      const shot = framePuzzle(THREE, camera, config.camera, { width, height, yaw }), { distance } = shot, haze = config.camera.fog;
      ({ limit, across } = shot);
      aimYaw = clamp(aimYaw, -limit, limit);
      if (scene.fog && haze) { scene.fog.near = distance + haze[0]; scene.fog.far = distance + haze[1]; } // equally clear on every screen
    };
    const measureBox = () => {
      const r = tray.getBoundingClientRect(), o = overlay.getBoundingClientRect();
      trayRect = { left: r.left - o.left + tray.clientLeft, top: r.top - o.top + tray.clientTop, width: tray.clientWidth, height: tray.clientHeight };
    };
    const resize = () => {
      width = Math.max(1, overlay.clientWidth); height = Math.max(1, overlay.clientHeight);
      view.renderer.setSize(width, height, false);
      const buffer = view.renderer.getDrawingBufferSize(new THREE.Vector2());
      glow.resize(buffer.x, buffer.y);
      measureBox();
      pose();
    };

    const setCovers = (item, on) => {
      if (item.covers === on) return;
      item.covers = on;
      for (const node of item.solid) { if (on) node.layers.enable(MODEL_LAYER); else node.layers.disable(MODEL_LAYER); }
    };
    for (const cover of config.covers ?? []) cover.traverse(node => { if (node.isMesh && shown(node) && ![node.material].flat().some(m => m.transparent)) node.layers.enable(MODEL_LAYER); });
    function next() {
      progress.textContent = index + ' / ' + items.length;
      tray.hidden = index >= items.length;
      box.show(items[index]);
      measureBox();
    }
    function reset() {
      if (config.shuffle) { // the box must not follow the order of the places
        const random = config.random ?? Math.random;
        for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; }
      }
      index = 0; drag = null; finished = -1; celebrated = false; replay.hidden = true;
      config.reset?.();
      for (const item of items) {
        item.piece.reset?.();
        item.placedAt = item.returning = -1;
        item.out = 0; item.piece.moved?.(0, 0);
        item.carrier.visible = false;
        item.carrier.position.set(0, 0, 0); item.carrier.scale.setScalar(1); item.carrier.rotation.y = 0;
        setCovers(item, false);
      }
      next();
    }

    const normal = new THREE.Vector3(), plane = new THREE.Plane(), ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    const aim = (x, y) => { ndc.set(x / width * 2 - 1, 1 - y / height * 2); ray.setFromCamera(ndc, camera); };
    const middle = (item, target) => item.holder.localToWorld(target.copy(item.center));
    // Where the carrier goes so the item shows at (x, y) on the screen, held near the camera.
    function carryTo(item, x, y, scale, target) {
      aim(x, y);
      if (config.camera.eye) { // all round: its place may be behind the camera, and it turns to face the front
        const turn = headingTo(target.subVectors(middle(item, point), camera.position)) - headingTo(ray.ray.direction);
        item.carrier.rotation.y = Math.atan2(Math.sin(turn), Math.cos(turn));
        target.copy(ray.ray.direction).multiplyScalar(camera.position.distanceTo(point) * DRAG_DEPTH).add(camera.position);
        return item.holder.worldToLocal(target).sub(point.copy(item.center).multiplyScalar(scale).applyAxisAngle(UP, item.carrier.rotation.y));
      }
      camera.getWorldDirection(normal);
      plane.setFromNormalAndCoplanarPoint(normal, middle(item, point));
      if (!ray.ray.intersectPlane(plane, target)) return target.set(0, 0, 0);
      target.sub(camera.position).multiplyScalar(DRAG_DEPTH).add(camera.position);
      return item.holder.worldToLocal(target).sub(point.copy(item.center).multiplyScalar(scale));
    }
    const headingTo = direction => Math.atan2(direction.x, -direction.z);
    const UP = new THREE.Vector3(0, 1, 0);
    // In front of the camera, and where on the screen (-1 to 1 across).
    const inView = item => { middle(item, point); if (point.applyMatrix4(camera.matrixWorldInverse).z >= 0) return { front: false, side: point.x }; point.applyMatrix4(camera.projectionMatrix); return { front: true, side: point.x }; };
    const screenOf = event => { const r = canvas.getBoundingClientRect(); return [event.clientX - r.left, event.clientY - r.top]; };
    function dragTo(event) {
      if (!drag || drag.id !== event.pointerId) return;
      [drag.x, drag.y] = screenOf(event);
      if (event.pointerType === 'touch') drag.y -= 26; // above the finger, so it stays in sight
    }
    tray.addEventListener('pointerdown', event => {
      if (index >= items.length || drag) return;
      event.preventDefault(); tray.setPointerCapture(event.pointerId);
      const item = items[index];
      drag = { id: event.pointerId, x: 0, y: 0 };
      item.returning = -1;
      dragTo(event);
      carryTo(item, drag.x, drag.y, DRAG_DEPTH, item.carrier.position);
      item.carrier.scale.setScalar(DRAG_DEPTH);
      item.carrier.visible = true;
    });
    tray.addEventListener('pointermove', dragTo);
    function finish(event, accept) {
      if (!drag || drag.id !== event.pointerId) return;
      // Judge the drop only on release: no glow, magnetic preview or other clue
      // while searching for the right silhouette.
      if (accept && Number.isFinite(event.clientX) && Number.isFinite(event.clientY)) dragTo(event);
      const item = items[index];
      let placed = false;
      if (accept && inView(item).front) {
        middle(item, point).project(camera);
        placed = Math.hypot(drag.x - (point.x + 1) * width / 2, drag.y - (1 - point.y) * height / 2) < (config.snapPixels ?? 90);
      }
      drag = null;
      if (!placed) { // glides back into the box
        item.returning = 0; item.from.copy(item.carrier.position); item.fromScale = item.carrier.scale.x;
        return;
      }
      item.placedAt = time;
      index++;
      item.piece.act?.({ together: false, first: true });
      if (index === items.length) finished = time;
      next();
    }
    tray.addEventListener('pointerup', event => finish(event, true));
    for (const type of ['pointercancel', 'lostpointercapture']) tray.addEventListener(type, event => finish(event, false));

    // The free part of the screen: a drag looks a little to the left or right, a tap plays a placed item again.
    surface.addEventListener('pointerdown', event => {
      if (press || drag) return;
      event.preventDefault(); surface.setPointerCapture(event.pointerId);
      press = { id: event.pointerId, x: event.clientX, y: event.clientY, start: aimYaw, moved: false };
    });
    surface.addEventListener('pointermove', event => {
      if (press?.id !== event.pointerId) return;
      const dx = event.clientX - press.x;
      if (Math.hypot(dx, event.clientY - press.y) > 10) press.moved = true;
      if (press.moved) aimYaw = clamp(press.start - dx * across / width, -limit, limit);
    });
    const hitPoint = new THREE.Vector3(), reach = new THREE.Box3();
    const boundsOf = item => reach.copy(item.bounds).translate(point.fromArray(item.piece.out ?? item.piece.position).sub(hitPoint.fromArray(item.piece.position)).multiplyScalar(item.out));
    surface.addEventListener('pointerup', event => {
      if (press?.id !== event.pointerId) return;
      const tap = !press.moved;
      press = null;
      if (!tap) return;
      aim(...screenOf(event));
      let best = null, nearest = Infinity;
      for (const item of items) {
        if (item.placedAt < 0 || !ray.ray.intersectBox(boundsOf(item), hitPoint)) continue;
        const distance = hitPoint.distanceTo(camera.position);
        if (distance < nearest) { nearest = distance; best = item; }
      }
      best?.piece.act?.({ together: false });
    });
    for (const type of ['pointercancel', 'lostpointercapture']) surface.addEventListener(type, event => { if (press?.id === event.pointerId) press = null; });
    replay.addEventListener('click', reset);
    back.addEventListener('click', () => cleanup(true));

    const goal = new THREE.Vector3();
    function moveItem(item, dt) {
      const { carrier } = item;
      if (drag && item === items[index]) {
        const k = 1 - Math.exp(-dt * 30);
        carryTo(item, drag.x, drag.y, DRAG_DEPTH, goal);
        carrier.position.lerp(goal, k);
        carrier.scale.setScalar(DRAG_DEPTH);
      } else if (item.returning >= 0) {
        item.returning += dt / PUZZLE_TIMES.returning;
        const k = smooth(item.returning), scale = item.fromScale * (1 - .7 * k);
        carryTo(item, trayRect.left + trayRect.width / 2, trayRect.top + trayRect.height / 2, scale, goal);
        carrier.position.lerpVectors(item.from, goal, k);
        carrier.scale.setScalar(scale);
        if (item.returning >= 1) { item.returning = -1; carrier.visible = false; }
      } else if (item.placedAt >= 0) {
        const age = time - item.placedAt, k = 1 - Math.exp(-dt * 16);
        const pop = 1 + .1 * Math.sin(Math.PI * clamp(age / PUZZLE_TIMES.fade));
        carrier.scale.setScalar(carrier.scale.x + (pop - carrier.scale.x) * k);
        // It grows round its middle, not out of the ground.
        goal.copy(item.center).multiplyScalar(1 - carrier.scale.x);
        if (item.piece.out) { // first home into its silhouette, then out of its hiding place in one jump
          const jump = clamp((age - PUZZLE_TIMES.hide) / PUZZLE_TIMES.jump), up = Math.sin(Math.PI * jump);
          item.out = smooth(jump);
          goal.addScaledVector(item.leap, item.out);
          goal.y += up * .45 / item.holder.scale.y;
          item.piece.moved?.(item.out, up);
        }
        carrier.position.lerp(goal, k);
        carrier.rotation.y *= 1 - k; // it turns home the short way
      }
      // The silhouette melts away behind its item, which now covers what is behind it.
      const fade = item.placedAt < 0 ? 1 : 1 - clamp((time - item.placedAt) / PUZZLE_TIMES.fade);
      const held = Boolean(drag) && item === items[index];
      item.silhouette.visible = fade > 0;
      item.mask.color.setRGB(fade, 0, 0);
      setCovers(item, held || item.placedAt >= 0);
    }

    /** A held item near the edge turns the camera; an arrow shows the way to a place out of sight. */
    function lookAlong(dt) {
      const item = drag && items[index];
      let way = 0;
      if (item && limit > 0) {
        const overBox = drag.x < trayRect.left + trayRect.width && drag.y > trayRect.top, zone = width * EDGE;
        const push = overBox ? 0 : clamp(1 - (width - drag.x) / zone) - clamp(1 - drag.x / zone);
        aimYaw = clamp(aimYaw + push * (Number.isFinite(limit) ? limit * 1.1 : 1.3) * dt, -limit, limit);
        const { front, side } = inView(item);
        way = front && Math.abs(side) <= .94 ? 0 : Math.sign(side) || 1;
        // With an end to the turn, the only way there is not always the shorter one round the back.
        if (way && config.camera.turn) way = Math.sign(headingTo(middle(item, point).sub(camera.position)) - yaw) || way;
      }
      arrows.forEach((arrow, i) => { arrow.style.opacity = way === i * 2 - 1 ? String(calm() ? .9 : .65 + .3 * Math.sin(time * 4)) : '0'; });
    }

    function step(dt) {
      time += dt;
      lookAlong(dt);
      if (yaw !== aimYaw) {
        yaw += (aimYaw - yaw) * (1 - Math.exp(-dt * 9));
        if (Math.abs(aimYaw - yaw) < 1e-4) yaw = aimYaw;
        pose();
      }
      config.update?.(dt, time);
      for (const item of items) moveItem(item, dt);
      box.update(dt, calm());
      if (finished < 0) return;
      const age = time - finished;
      if (!celebrated && age >= PUZZLE_TIMES.celebrate) {
        celebrated = true;
        config.celebrate?.();
        for (const item of items) item.piece.act?.({ together: true });
      }
      if (age >= PUZZLE_TIMES.replay) replay.hidden = false;
    }

    function animate(now) {
      if (closed) return;
      step(Math.min(.05, last ? (now - last) / 1000 : 0));
      last = now;
      const { renderer } = view, showing = items.some(item => item.silhouette.visible);
      if (showing) glow.mask(renderer, scene, camera);
      if (view.render(scene, true, camera, true)) {
        const auto = renderer.autoClear;
        try {
          renderer.autoClear = false;
          if (showing) glow.draw(renderer);
          if (index < items.length) box.render(renderer, trayRect, width, height, !drag && items[index].returning < 0);
        } finally { renderer.autoClear = auto; }
      }
      frame = requestAnimationFrame(animate);
    }

    reset();
    observer = new ResizeObserver(resize); observer.observe(overlay); resize();
    frame = requestAnimationFrame(animate);
    return { close: () => cleanup(true) };
  } catch (error) {
    cleanup(false);
    throw error;
  }
}
