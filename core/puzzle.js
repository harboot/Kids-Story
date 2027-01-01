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
export const PUZZLE_TIMES = Object.freeze({ fade: .45, returning: .3, celebrate: 1.8, replay: 4.4 });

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
 * the target) is visible, with a wider view on an upright screen. `yaw` turns the camera
 * round the target. `fog` ([near, far]) counts from the target. On a wide screen the picture moves right, clear of the box.
 */
export function framePuzzle(THREE, camera, { direction, target, fit, fov = [38, 56] }, { width, height, yaw = 0 }) {
  const aspect = width / Math.max(height, 1), wide = aspect >= 1;
  camera.fov = wide ? fov[0] : fov[1];
  camera.aspect = aspect;
  const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const shift = wide ? Math.min(70, width * .075) : 0;
  const distance = Math.max(fit[1] / half, fit[0] / (half * (aspect - 2 * shift / height)));
  const aim = new THREE.Vector3(...target);
  camera.position.set(...direction).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw).multiplyScalar(distance).add(aim);
  camera.lookAt(aim);
  if (shift) camera.setViewOffset(width, height, -shift, 0, width, height);
  else camera.clearViewOffset();
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
  return distance;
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
      const radius = Math.max(size.y, Math.hypot(size.x, size.z)) / 2, distance = radius / Math.sin(Math.PI / 12) * 1.04;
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
        renderer.setScissor(rect.left, y, rect.width, rect.height);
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
 *   pieces: [{ id, model, position, rotation, size, act({ together }), reset() }],
 *   update(dt, time), celebrate(), reset(), dispose(), reducedMotion() }.
 * `model` is the live model: the story animates it in `update`, whether it is placed or not.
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
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', pointerEvents: 'none' });
  const tray = element('button', { width: 'clamp(124px,35vmin,200px)', height: 'clamp(124px,35vmin,200px)', boxSizing: 'border-box', padding: '0', background: 'transparent',
    border: '9px solid white', borderRadius: '28px', boxShadow: '0 6px 22px #06284a66', touchAction: 'none', pointerEvents: 'auto', cursor: 'grab' }, t('puzzle.drag'));
  const progress = element('div', { background: 'white', color: '#1d3557', borderRadius: '18px', padding: '4px 16px', font: 'bold 20px sans-serif', boxShadow: '0 3px 10px #06284a44' });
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
  logo.src = siteUrl('assets/harboot-story-logo.webp'); logo.alt = 'Harboot Interactive Story'; logo.draggable = false;
  replay.hidden = true;
  corner.append(progress, tray);

  const scene = config.scene, calm = () => Boolean(config.reducedMotion?.());
  const camera = new THREE.PerspectiveCamera(40, 1, .1, 100);
  let frame = 0, observer = null, closed = false, mounted = false, glow = null, box = null, inertStates = [];
  let items = [], index = 0, drag = null, press = null, yaw = 0, aimYaw = 0, last = 0, time = 0, finished = -1, celebrated = false;
  let width = 1, height = 1, trayRect = { left: 0, top: 0, width: 0, height: 0 };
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
      const placed = placePiece(THREE, scene, piece), mask = new THREE.MeshBasicMaterial({ color: 0xff0000, side: THREE.DoubleSide, fog: false,
        polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 8 }); // behind its own item, once that is in place
      placed.silhouette.traverse(node => {
        if (!node.isMesh) return;
        node.material = mask; node.layers.set(SILHOUETTE_LAYER);
        if (node.isInstancedMesh) node.instanceColor = null; // or the colors of its parts would show in the flat shape
      });
      // Only its solid parts hide a silhouette behind it; not its light beams or hit areas.
      const solid = [];
      piece.model.traverse(node => { if (node.isMesh && shown(node) && ![node.material].flat().some(m => m.transparent)) solid.push(node); });
      return { piece, ...placed, mask, solid, covers: false, placedAt: -1, returning: -1, from: new THREE.Vector3(), fromScale: 1 };
    });

    Object.assign(canvas.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', visibility: 'visible', pointerEvents: 'none' });
    mounted = true;
    overlay.append(canvas, surface, logo, back, corner, replay); root.append(overlay);
    inertStates = Array.from(root.children).filter(node => node !== overlay).map(node => [node, node.inert]);
    for (const [node] of inertStates) node.inert = true;
    window.addEventListener('pagehide', onPageHide);

    const pose = () => {
      const distance = framePuzzle(THREE, camera, config.camera, { width, height, yaw }), haze = config.camera.fog;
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
      glow.resize(buffer.x, buffer.y, buffer.y / height);
      measureBox();
      pose();
    };

    const setCovers = (item, on) => {
      if (item.covers === on) return;
      item.covers = on;
      for (const node of item.solid) { if (on) node.layers.enable(MODEL_LAYER); else node.layers.disable(MODEL_LAYER); }
    };
    function next() {
      progress.textContent = index + ' / ' + items.length;
      tray.hidden = index >= items.length;
      box.show(items[index]);
      measureBox();
    }
    function reset() {
      index = 0; drag = null; finished = -1; celebrated = false; replay.hidden = true;
      config.reset?.();
      for (const item of items) {
        item.piece.reset?.();
        item.placedAt = item.returning = -1;
        item.carrier.visible = false;
        item.carrier.position.set(0, 0, 0); item.carrier.scale.setScalar(1);
        setCovers(item, false);
      }
      next();
    }

    const point = new THREE.Vector3(), normal = new THREE.Vector3(), plane = new THREE.Plane(), ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    const aim = (x, y) => { ndc.set(x / width * 2 - 1, 1 - y / height * 2); ray.setFromCamera(ndc, camera); };
    const middle = (item, target) => item.holder.localToWorld(target.copy(item.center));
    // Where the carrier goes so the item shows at (x, y) on the screen, held near the camera.
    function carryTo(item, x, y, scale, target) {
      aim(x, y);
      camera.getWorldDirection(normal);
      plane.setFromNormalAndCoplanarPoint(normal, middle(item, point));
      if (!ray.ray.intersectPlane(plane, target)) return target.set(0, 0, 0);
      target.sub(camera.position).multiplyScalar(DRAG_DEPTH).add(camera.position);
      return item.holder.worldToLocal(target).sub(point.copy(item.center).multiplyScalar(scale));
    }
    const screenOf = event => { const r = canvas.getBoundingClientRect(); return [event.clientX - r.left, event.clientY - r.top]; };
    function dragTo(event) {
      if (!drag || drag.id !== event.pointerId) return;
      const item = items[index];
      [drag.x, drag.y] = screenOf(event);
      if (event.pointerType === 'touch') drag.y -= 26; // above the finger, so it stays in sight
      middle(item, point).project(camera);
      drag.near = Math.hypot(drag.x - (point.x + 1) * width / 2, drag.y - (1 - point.y) * height / 2) < (config.snapPixels ?? 90);
    }
    tray.addEventListener('pointerdown', event => {
      if (index >= items.length || drag) return;
      event.preventDefault(); tray.setPointerCapture(event.pointerId);
      const item = items[index];
      drag = { id: event.pointerId, near: false, x: 0, y: 0, age: 0 };
      item.returning = -1;
      dragTo(event);
      carryTo(item, drag.x, drag.y, DRAG_DEPTH, item.carrier.position);
      item.carrier.scale.setScalar(DRAG_DEPTH);
      item.carrier.visible = true;
    });
    tray.addEventListener('pointermove', dragTo);
    function finish(event, accept) {
      if (!drag || drag.id !== event.pointerId) return;
      const item = items[index], placed = accept && drag.near;
      drag = null;
      if (!placed) { // glides back into the box
        item.returning = 0; item.from.copy(item.carrier.position); item.fromScale = item.carrier.scale.x;
        return;
      }
      item.placedAt = time;
      index++;
      item.piece.act?.({ together: false });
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
      const dx = event.clientX - press.x, limit = config.camera.yawLimit ?? 0;
      if (Math.hypot(dx, event.clientY - press.y) > 10) press.moved = true;
      if (press.moved) aimYaw = clamp(press.start - dx * 1.2 / width, -limit, limit);
    });
    const hitPoint = new THREE.Vector3();
    surface.addEventListener('pointerup', event => {
      if (press?.id !== event.pointerId) return;
      const tap = !press.moved;
      press = null;
      if (!tap) return;
      aim(...screenOf(event));
      let best = null, nearest = Infinity;
      for (const item of items) {
        if (item.placedAt < 0 || !ray.ray.intersectBox(item.bounds, hitPoint)) continue;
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
        drag.age += dt;
        const scale = drag.near ? 1 : DRAG_DEPTH, k = 1 - Math.exp(-dt * (drag.near ? 14 : 30));
        if (drag.near) goal.set(0, 0, 0); else carryTo(item, drag.x, drag.y, DRAG_DEPTH, goal);
        carrier.position.lerp(goal, k);
        carrier.scale.setScalar(carrier.scale.x + (scale - carrier.scale.x) * k);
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
        carrier.position.lerp(goal, k);
      }
      // The silhouette melts away behind its item, which now covers what is behind it.
      const fade = item.placedAt < 0 ? 1 : 1 - clamp((time - item.placedAt) / PUZZLE_TIMES.fade);
      const held = Boolean(drag) && item === items[index];
      item.silhouette.visible = fade > 0;
      item.mask.color.setRGB(fade, held ? fade : 0, 0);
      setCovers(item, held || item.placedAt >= 0);
    }

    function step(dt) {
      time += dt;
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
        progress.textContent = t('puzzle.done');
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
          if (showing) glow.draw(renderer, calm() ? .6 : .6 + .4 * Math.sin(time * 5));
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
