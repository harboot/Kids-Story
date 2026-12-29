// The coloring screen of a story's closing page: a line drawing to paint with a finger, and
// Play, which shows the same character in 3D in the child's colors. The story gives the model
// (`coloring` in its index.js); the shell loads this module on the first tap of the button.
import { onLanguageChange, t } from '../i18n.js';
import { afterPaint } from '../scene-preparation.js';
import { disposeObjectTree } from '../scene-loader.js';
import { siteUrl } from '../site-url.js';
import { drawPage, readFigure } from './drawing.js';
import { brushWidth, createPaint, ERASER, PALETTE, writePixels, partColors } from './paint.js';
import { createPaintedFigure } from './paint-texture.js';
import { createTapFocus, TAP_FOCUS } from '../tap-focus.js';
import { DOUBLE_TAP } from '../tap-interactions.js';

const CONFIRM_MS = 3000; // "clear all" asks for a second tap within this time
const TAP = 10; // pixels a finger may move in Play and still be a tap
const TALL = 2.2; // the picture fills the width, but is at most this many screens high (a story may allow more)
const THUMB = 44; // the scroll bar's round handle, in pixels (user, 2026-12-29)
export const MAX_ZOOM = 3; // how far two fingers can enlarge a picture (user, 2026-12-28)
const SECOND_FINGER = 300; // ms: a second finger this soon makes the first one's mark a mistake
const STRAY = 30; // pixels: and so does one while the first finger has hardly moved this far
const WHEEL = .0015; // zoom per wheel pixel on a computer

/** Where a pointer is on the page, for a canvas shown with `object-fit: contain`. */
export function pagePoint({ left, top, width, height }, page, clientX, clientY) {
  const scale = Math.min(width / page.width, height / page.height);
  return [(clientX - left - (width - page.width * scale) / 2) / scale, (clientY - top - (height - page.height * scale) / 2) / scale];
}

/** How large the picture is in its frame, and how far it can scroll: down (`hidden`) or sideways (`aside`). */
export function fitPage({ width, height }, page, tall = TALL) {
  const wide = page.width > page.height && width * page.height / page.width < height;
  const high = wide ? height : Math.min(width * page.height / page.width, height * tall), across = high * page.width / page.height;
  return { width: across, height: high, hidden: Math.max(0, high - height), aside: wide ? Math.max(0, across - width) : 0 };
}

export function createColoringScreen({ THREE, root, view, reducedMotion = () => false, onClose = () => {}, painted = afterPaint,
  request = fn => requestAnimationFrame(fn), cancel = id => cancelAnimationFrame(id) }) {
  const $ = selector => root.querySelector(selector);
  function actionIcon(name) {
    const image = root.ownerDocument.createElement('img');
    image.src = siteUrl(`./assets/icons/actions/${name}.webp`);
    image.alt = '';
    image.width = image.height = 28;
    return image;
  }
  const panel = $('#coloring'), message = $('#coloring-message'), frame = $('#coloring-view'), stage = $('#coloring-stage'), back = $('#coloring-back');
  const paper = $('#coloring-paint'), lines = $('#coloring-lines'), palette = $('#coloring-palette');
  // The bar on the right moves the picture up and down, the one at the bottom moves it sideways.
  const bars = [['y', '#coloring-scroll', '#coloring-thumb'], ['x', '#coloring-scroll-x', '#coloring-thumb-x']].map(([axis, track, handle]) => ({ axis, bar: $(track), thumb: $(handle) }));
  const clearButton = $('#coloring-clear'), playButton = $('#coloring-play');
  const models = $('#coloring-models'), modelName = $('#coloring-model-name');
  const saved = new Map(); // the paint of each page stays while the app is open
  let mode = null, opening = null, current = null, pages = null, color = 1, pointer = null, clearTimer = null, loop = null, last = null;

  const swatches = [...PALETTE.keys()].map(i => i + 1).concat(ERASER).map(number => {
    const button = root.ownerDocument.createElement('button');
    button.type = 'button';
    if (number === ERASER) { button.className = 'coloring-swatch coloring-eraser'; button.append(actionIcon('eraser')); }
    else { button.className = 'coloring-swatch'; button.style.background = PALETTE[number - 1].color; }
    button.addEventListener('click', () => { color = number; disarm(); label(); });
    palette.append(button);
    return { number, button };
  });
  const undoButton = root.ownerDocument.createElement('button');
  undoButton.type = 'button';
  undoButton.className = 'coloring-swatch coloring-eraser';
  undoButton.append(actionIcon('undo'));
  undoButton.addEventListener('click', () => {
    if (mode !== 'draw') return;
    pointer = null;
    disarm();
    refresh(current.paint.undo());
    label();
  });
  palette.append(undoButton, clearButton); // Clear All follows Undo
  const disarm = () => { if (clearTimer === null) return; clearTimeout(clearTimer); clearTimer = null; say(null); };
  function label() {
    for (const { number, button } of swatches) {
      const words = t(number === ERASER ? 'coloring.eraser' : `color.${PALETTE[number - 1].id}`);
      button.setAttribute('aria-label', words);
      button.setAttribute('aria-pressed', String(number === color));
      button.title = words;
    }
    undoButton.setAttribute('aria-label', t('coloring.undo'));
    undoButton.title = t('coloring.undo');
    undoButton.disabled = !current?.paint.canUndo;
    const clearWords = t(clearTimer === null ? 'coloring.clear' : 'coloring.clearAgain');
    clearButton.setAttribute('aria-label', clearWords);
    clearButton.title = clearWords;
    clearButton.toggleAttribute('data-armed', clearTimer !== null);
    back.setAttribute('aria-label', t(mode === 'play' ? 'coloring.again' : 'coloring.close'));
    modelName.textContent = pages?.label() ?? '';
  }
  onLanguageChange(label);

  function setMode(next) {
    mode = next;
    panel.hidden = next === null;
    if (next === null) delete root.dataset.coloring; else root.dataset.coloring = next;
    const drawing = next === 'draw';
    frame.hidden = palette.hidden = clearButton.hidden = playButton.hidden = !drawing;
    models.hidden = !drawing || !pages;
    disarm();
    label();
  }
  function say(words) { message.textContent = words ?? ''; message.hidden = !words; }

  /** A story with more than one drawing passes `choice`: { label(), turn(step) -> [id, create] }. */
  async function open(id, create, choice = null) {
    if (mode !== null) return false;
    pages = choice;
    const token = opening = {};
    setMode('loading');
    say(t('coloring.opening'));
    back.focus({ preventScroll: true });
    await painted();
    if (opening !== token) return false;
    let content = null;
    try {
      content = create({ THREE, reducedMotion });
      const figure = readFigure(THREE, content.figure, content), page = drawPage(figure, content.page?.height, null); // layout() draws the lines
      const paint = createPaint(page, { paint: saved.get(id) });
      saved.set(id, paint.paint);
      for (const canvas of [paper, lines]) { canvas.width = page.width; canvas.height = page.height; }
      const pen = paper.getContext('2d'), image = pen.createImageData(page.width, page.height);
      current = { content, figure, page, paint, pen, image, show: null, unit: 0 };
      refresh();
      say(null);
      sx = sy = null;
      zoom = 1;
      fingers.clear();
      pinch = null;
      setMode('draw');
      layout();
      return true;
    } catch (error) {
      console.error(error);
      if (content) disposeObjectTree(content.object);
      current = null;
      say(t('coloring.failed'));
      return false;
    }
  }

  function refresh(area) {
    if (area === null) return;
    const { page, paint, pen, image } = current, { x, y, width, height } = area ?? { x: 0, y: 0, width: page.width, height: page.height };
    writePixels(image.data, page, paint.paint, { x, y, width, height });
    pen.putImageData(image, 0, 0, x, y, width, height);
  }

  // A tall picture fills the width and a wide one the height; each bar shows while the picture is
  // larger than the stage that way. One finger paints; two fingers enlarge the picture and move it
  // any way (a computer's wheel enlarges too).
  let sx = null, sy = null, held = null, zoom = 1; // sx, sy: 0 left/top .. 1 right/bottom
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  // Upright, the stage is the whole screen, behind the buttons and the palette: the whole picture
  // first sits between them, and an enlarged one can be moved behind them. What lies beside the
  // stage (landscape) takes nothing from it.
  function insets() {
    const own = stage.getBoundingClientRect?.() ?? {};
    const over = (id, depth) => {
      const rect = $(id).getBoundingClientRect?.();
      if (!rect || (!rect.top && !rect.bottom) || rect.right <= own.left || rect.left >= own.right) return 0; // none, hidden or beside
      return Math.max(0, depth(rect) || 0);
    };
    return { top: Math.max(...['#coloring-back', '#coloring-models', '#coloring-play'].map(id => over(id, rect => rect.bottom - (own.top || 0)))),
      bottom: over('#coloring-tools', rect => own.bottom - rect.top) };
  }
  /** The picture's size in the room between them, before any zoom. */
  const fitted = inset => fitPage({ width: stage.clientWidth, height: stage.clientHeight - inset.top - inset.bottom }, current.page, current.content.page?.tall);
  /** `redraw` false leaves the lines as they are until the fingers are lifted. */
  function layout({ redraw = true } = {}) {
    if (mode !== 'draw') return;
    if (sx === null) { sx = .5; sy = 0; } // a wide picture starts at its middle, a tall one at its top
    const { clientWidth: width, clientHeight: height } = stage;
    if (!width || !height) return;
    const inset = insets(), room = height - inset.top - inset.bottom, fit = fitted(inset);
    const size = { width: fit.width * zoom, height: fit.height * zoom };
    size.aside = Math.max(0, size.width - width); size.hidden = Math.max(0, size.height - room);
    drawLines(size.width, redraw);
    for (const canvas of [paper, lines]) Object.assign(canvas.style, { width: `${size.width}px`, height: `${size.height}px`,
      left: `${size.aside ? -size.aside * sx : (width - size.width) / 2}px`,
      top: `${inset.top + (size.hidden ? -size.hidden * sy : (room - size.height) / 2)}px` });
    for (const { axis, bar, thumb } of bars) {
      const side = axis === 'x', spare = side ? size.aside : size.hidden, scrolled = side ? sx : sy;
      bar.style.visibility = spare ? '' : 'hidden';
      Object.assign(bar.style, side ? { bottom: inset.bottom ? `${inset.bottom}px` : '' }
        : { top: inset.top ? `${inset.top}px` : '', bottom: inset.bottom ? `${inset.bottom + THUMB}px` : '' });
      const travel = Math.max(1, (side ? bar.clientWidth : bar.clientHeight) - THUMB);
      Object.assign(thumb.style, side ? { left: `${travel * scrolled}px` } : { top: `${travel * scrolled}px` });
      bar.setAttribute('aria-valuenow', String(Math.round(scrolled * 100)));
    }
    return size;
  }
  /** The lines keep their width on the screen, so they are drawn for the size of the picture. */
  function drawLines(shown, redraw) {
    const { page } = current, unit = page.width / shown;
    current.paint.radius = brushWidth(panel.clientWidth, panel.clientHeight) / 2 * unit; // the same on every drawing and zoom
    if (current.unit && (!redraw || Math.abs(unit / current.unit - 1) < .1)) return;
    current.unit = unit;
    const art = lines.getContext('2d'), over = art.createImageData(page.width, page.height);
    over.data.set(page.draw(unit));
    art.putImageData(over, 0, 0);
  }
  /** Zooms to `next` keeping the point of the picture at (fx, fy, as shares of it) under (x, y) of the stage. */
  function zoomAt(next, x, y, fx, fy, options) {
    zoom = clamp(next, 1, MAX_ZOOM);
    const inset = insets(), fit = fitted(inset);
    const aside = fit.width * zoom - stage.clientWidth, hidden = fit.height * zoom - (stage.clientHeight - inset.top - inset.bottom);
    sx = aside > 0 ? clamp((fx * fit.width * zoom - x) / aside, 0, 1) : .5;
    sy = hidden > 0 ? clamp((inset.top + fy * fit.height * zoom - y) / hidden, 0, 1) : .5;
    layout(options);
  }
  /** A point of the screen, in the stage and as shares of the picture shown there. */
  function place(clientX, clientY) {
    const box = stage.getBoundingClientRect(), shown = paper.style;
    const x = clientX - box.left, y = clientY - box.top;
    return { x, y, fx: (x - parseFloat(shown.left)) / parseFloat(shown.width), fy: (y - parseFloat(shown.top)) / parseFloat(shown.height) };
  }
  if (globalThis.ResizeObserver) new ResizeObserver(() => layout()).observe(stage);
  for (const { axis, bar } of bars) {
    const side = axis === 'x';
    /** Where a finger is along this bar. */
    const along = event => side ? event.clientX - bar.getBoundingClientRect().left : event.clientY - bar.getBoundingClientRect().top;
    const travel = () => Math.max(1, (side ? bar.clientWidth : bar.clientHeight) - THUMB);
    const scrollTo = value => { if (side) sx = clamp(value, 0, 1); else sy = clamp(value, 0, 1); layout(); };
    bar.addEventListener('pointerdown', event => {
      if (!layout() || held) return;
      event.preventDefault();
      bar.setPointerCapture?.(event.pointerId);
      const y = along(event), top = travel() * (side ? sx : sy);
      // On the handle it stays under the finger; beside it, it jumps there.
      held = { bar, id: event.pointerId, grip: y >= top && y <= top + THUMB ? y - top : THUMB / 2 };
      scrollTo((y - held.grip) / travel());
    });
    bar.addEventListener('pointermove', event => {
      if (held?.bar === bar && held.id === event.pointerId) scrollTo((along(event) - held.grip) / travel());
    });
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) bar.addEventListener(name, event => { if (held?.bar === bar && held.id === event.pointerId) held = null; });
    bar.addEventListener('keydown', event => {
      const step = { ArrowUp: -.1, ArrowLeft: -.1, ArrowDown: .1, ArrowRight: .1, PageUp: -.4, PageDown: .4, Home: -1, End: 1 }[event.key];
      if (step) { event.preventDefault(); scrollTo((side ? sx : sy) + step); }
    });
  }
  frame.addEventListener('wheel', event => {
    if (mode !== 'draw' || !layout()) return;
    event.preventDefault();
    const { x, y, fx, fy } = place(event.clientX, event.clientY);
    zoomAt(zoom * Math.exp(-event.deltaY * WHEEL), x, y, fx, fy);
  }, { passive: false });

  // One finger paints. A second one beside it starts the two-finger zoom and move.
  const at = event => pagePoint(paper.getBoundingClientRect(), current.page, event.clientX, event.clientY);
  const fingers = new Map(); // where each finger on the picture is
  let started = null, pinch = null; // when and where the stroke began; the two-finger gesture
  const spread = () => {
    const [a, b] = fingers.values();
    return { apart: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  };
  stage.addEventListener('pointerdown', event => {
    if (mode !== 'draw' || event.button > 0 || fingers.size >= 2) return;
    event.preventDefault();
    const spot = { x: event.clientX, y: event.clientY };
    if (pointer !== null) {
      // A finger laid down long after a real stroke began is left alone.
      const first = fingers.get(pointer);
      if (event.timeStamp - started.time > SECOND_FINGER && Math.hypot(first.x - started.x, first.y - started.y) > STRAY) return;
      refresh(current.paint.cancel());
      pointer = null;
    } else if (fingers.size) fingers.clear(); // a lift that never arrived
    fingers.set(event.pointerId, spot);
    stage.setPointerCapture?.(event.pointerId);
    if (clearTimer !== null) { disarm(); label(); }
    say(null);
    if (fingers.size === 2) {
      const now = spread(), { fx, fy } = place(now.x, now.y);
      pinch = { apart: now.apart, zoom, fx, fy };
      return;
    }
    pointer = event.pointerId;
    started = { time: event.timeStamp, ...spot };
    refresh(current.paint.begin(...at(event), color));
  });
  stage.addEventListener('pointermove', event => {
    if (mode !== 'draw' || !fingers.has(event.pointerId)) return;
    if (event.pointerId === pointer) {
      fingers.set(pointer, { x: event.clientX, y: event.clientY });
      const steps = event.getCoalescedEvents?.() ?? [];
      for (const step of steps.length ? steps : [event]) refresh(current.paint.move(...at(step)));
    } else if (pinch) {
      fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (fingers.size < 2) return;
      const now = spread(), box = stage.getBoundingClientRect();
      zoomAt(pinch.zoom * now.apart / pinch.apart, now.x - box.left, now.y - box.top, pinch.fx, pinch.fy, { redraw: false });
    }
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) stage.addEventListener(name, event => {
    if (!fingers.delete(event.pointerId)) return;
    if (pinch) { pinch = null; layout(); return; } // the finger left behind does not paint
    if (event.pointerId !== pointer) return;
    pointer = null;
    current?.paint.end();
    label();
  });
  clearButton.addEventListener('click', () => {
    if (mode !== 'draw') return;
    if (clearTimer === null) { clearTimer = setTimeout(() => { disarm(); label(); }, CONFIRM_MS); say(t('coloring.clearAgain')); }
    else { disarm(); current.paint.clear(); refresh(); }
    label();
  });

  function buildShow() {
    const painted = createPaintedFigure(THREE, current.figure, current.page, current.content.parts.length);
    const scene = new THREE.Scene(), show = { scene, painted, angle: 0, focus: createTapFocus(), camera: new THREE.PerspectiveCamera(40, 1, .1, 115) };
    current.show = show; // released with the rest, also when the set cannot be built
    scene.add(current.content.object);
    show.view = current.content.stage(scene); // the story's own place around the character
    show.ready = true;
  }
  // `fov`, and the `width` and `height` in world units that must stay in view around `target`.
  function frameCamera({ camera, view: { target, rise, fov, width: wide, height: high }, angle, focus }) {
    const { clientWidth: width, clientHeight: height } = view.renderer.domElement;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.fov = fov;
    const distance = Math.max(high, wide / camera.aspect) / 2 / Math.tan(fov * Math.PI / 360);
    const pose = focus.apply({ position: [target[0] + Math.sin(angle) * distance, target[1] + rise, target[2] + Math.cos(angle) * distance], target });
    camera.position.set(...pose.position);
    camera.lookAt(...pose.target);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  function tick(stamp) {
    loop = request(tick);
    const { show, content } = current, dt = last === null ? 0 : Math.min(.1, Math.max(0, (stamp - last) / 1000));
    last = stamp;
    show.focus.update(dt);
    frameCamera(show);
    content.update(dt);
    view.renderer.render(show.scene, show.camera);
  }
  function stopShow() {
    if (loop !== null) cancel(loop);
    loop = last = null;
    turning = lastStageTap = null;
    current?.show?.focus.stop();
  }

  async function play() {
    if (mode !== 'draw') return;
    pointer = null;
    current.paint.end();
    const token = opening = {};
    setMode('loading');
    say(t('coloring.preparing'));
    await painted();
    if (opening !== token) return;
    try {
      if (!current.show) buildShow();
      if (!current.show.ready) throw new Error('The stage could not be built');
      current.show.painted.refresh(current.paint.paint);
      // A story whose Play model is more than the drawing colors the rest from each part's main color.
      current.content.colored?.(partColors(current.page, current.paint.paint, current.content.parts.length));
      current.show.angle = 0;
      current.show.focus.stop();
      lastStageTap = null;
      say(null);
      setMode('play');
      back.focus({ preventScroll: true });
      loop = request(tick);
    } catch (error) {
      console.error(error);
      stopShow();
      setMode('draw');
      layout();
      say(t('coloring.failed'));
    }
  }
  playButton.addEventListener('click', play);

  // In Play a tap approaches an object before its reaction; dragging releases focus.
  let turning = null, lastStageTap = null;
  panel.addEventListener('pointerdown', event => {
    if (mode !== 'play' || turning || event.target !== panel || event.button > 0 || event.isPrimary === false) return;
    turning = { id: event.pointerId, x: event.clientX, fromX: event.clientX, fromY: event.clientY, moved: false };
    panel.setPointerCapture?.(event.pointerId);
  });
  panel.addEventListener('pointermove', event => {
    if (mode !== 'play' || turning?.id !== event.pointerId) return;
    const moved = Math.hypot(event.clientX - turning.fromX, event.clientY - turning.fromY) > TAP;
    if (moved && !turning.moved) { current.show.focus.release(); lastStageTap = null; }
    turning.moved ||= moved;
    if (turning.moved) {
      const { show } = current, limit = show.view.turnLimit ?? Infinity;
      show.angle = Math.max(-limit, Math.min(limit, show.angle - (event.clientX - turning.x) / Math.max(1, panel.clientWidth) * Math.PI * 2));
    }
    turning.x = event.clientX;
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) panel.addEventListener(name, event => {
    if (turning?.id !== event.pointerId) return;
    const start = turning;
    turning = null;
    if (panel.hasPointerCapture?.(event.pointerId)) panel.releasePointerCapture?.(event.pointerId);
    if (mode === 'play' && name === 'pointerup' && !start.moved &&
        Math.hypot(event.clientX - start.fromX, event.clientY - start.fromY) <= TAP) tapStage(event);
    else lastStageTap = null;
  });

  const ray = new THREE.Raycaster(), spot = new THREE.Vector2();
  function tapStage(event) {
    const { left, top, width, height } = view.renderer.domElement.getBoundingClientRect();
    if (!width || !height) return;
    const { show, content } = current;
    const now = Number.isFinite(event.timeStamp) ? event.timeStamp : performance.now(), first = lastStageTap;
    if (!reducedMotion() && first && now - first.time >= 0 && now - first.time <= DOUBLE_TAP.time &&
        Math.hypot(event.clientX - first.x, event.clientY - first.y) <= DOUBLE_TAP.distance &&
        show.focus.deepen(TAP_FOCUS.double)) { lastStageTap = null; return; }
    lastStageTap = { time: now, x: event.clientX, y: event.clientY };
    frameCamera(show); // also works on a tap before the first rendered frame
    show.scene.updateMatrixWorld(true);
    ray.setFromCamera(spot.set((event.clientX - left) / width * 2 - 1, 1 - (event.clientY - top) / height * 2), show.camera);
    const picked = content.pick(ray);
    if (reducedMotion()) picked.react();
    else show.focus.focus(picked.point ?? show.view.target, picked.react, { amount: TAP_FOCUS.amount });
  }

  /** Puts the drawing and its set away. */
  function release() {
    opening = null;
    stopShow();
    pointer = held = null;
    if (current) {
      disposeObjectTree(current.show?.scene ?? current.content.object);
      current = null;
      view.renderer.renderLists.dispose();
    }
    for (const canvas of [paper, lines]) canvas.width = canvas.height = 0; // give the memory back
    say(null);
    setMode(null);
  }
  function close() {
    if (mode === null) return;
    release();
    onClose();
  }
  /** ‹ and ›: the next drawing takes this one's place; each keeps its paint. */
  function turnPage(step) {
    if (mode !== 'draw' || !pages) return;
    const choice = pages, [id, create] = choice.turn(step);
    release();
    return open(id, create, choice);
  }
  $('#coloring-model-prev').addEventListener('click', () => turnPage(-1));
  $('#coloring-model-next').addEventListener('click', () => turnPage(1));
  /** Play (also while it is getting ready) goes back to the drawing; the drawing to the story. */
  function goBack() {
    if (mode === 'draw' || !current) { close(); return; }
    opening = null;
    stopShow();
    say(null);
    setMode('draw');
    layout();
    playButton.focus({ preventScroll: true });
  }
  back.addEventListener('click', goBack);
  panel.addEventListener('keydown', event => { if (event.key === 'Escape') { event.preventDefault(); goBack(); } });

  return { open, play, goBack, close, get mode() { return mode; }, get paint() { return current?.paint ?? null; } };
}
