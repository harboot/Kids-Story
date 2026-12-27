// The coloring screen of a story's closing page: a line drawing to paint with a finger, and
// Play, which shows the same character in 3D in the child's colors. The story gives the model
// (`coloring` in its index.js); the shell loads this module on the first tap of the button.
import { onLanguageChange, t } from '../i18n.js';
import { afterPaint } from '../scene-preparation.js';
import { disposeObjectTree } from '../scene-loader.js';
import { drawPage, readFigure } from './drawing.js';
import { createPaint, ERASER, PALETTE, writePixels } from './paint.js';
import { createPaintedFigure } from './paint-texture.js';

const ERASER_ICON = '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="m4 15 9.5-10.5a2 2 0 0 1 2.9-.1l3.9 3.9a2 2 0 0 1 0 2.8L12 19.5H7.6z" fill="#fff"/><path d="m4 15 9.5-10.5a2 2 0 0 1 2.9-.1l3.9 3.9a2 2 0 0 1 0 2.8l-4.2 4.2-7-7z" fill="#ff9db0"/><path d="M12 19.5h8"/></svg>';
const CONFIRM_MS = 3000; // "clear all" asks for a second tap within this time
const TAP = 10; // pixels a finger may move in Play and still be a tap
const STAGE = { fov: 32, height: 4.3, width: 2.3 }; // figure units that fit in view while she moves

/** Where a pointer is on the page, for a canvas shown with `object-fit: contain`. */
export function pagePoint({ left, top, width, height }, page, clientX, clientY) {
  const scale = Math.min(width / page.width, height / page.height);
  return [(clientX - left - (width - page.width * scale) / 2) / scale, (clientY - top - (height - page.height * scale) / 2) / scale];
}

export function createColoringScreen({ THREE, root, view, reducedMotion = () => false, onClose = () => {}, painted = afterPaint,
  request = fn => requestAnimationFrame(fn), cancel = id => cancelAnimationFrame(id) }) {
  const $ = selector => root.querySelector(selector);
  const panel = $('#coloring'), message = $('#coloring-message'), stage = $('#coloring-stage'), back = $('#coloring-back');
  const paper = $('#coloring-paint'), lines = $('#coloring-lines'), palette = $('#coloring-palette');
  const clearButton = $('#coloring-clear'), playButton = $('#coloring-play');
  const saved = new Map(); // the paint of each page stays while the app is open
  let mode = null, opening = null, current = null, color = 1, pointer = null, clearTimer = null, loop = null, last = null;

  const swatches = [...PALETTE.keys()].map(i => i + 1).concat(ERASER).map(number => {
    const button = root.ownerDocument.createElement('button');
    button.type = 'button';
    if (number === ERASER) { button.className = 'coloring-swatch coloring-eraser'; button.innerHTML = ERASER_ICON; }
    else { button.className = 'coloring-swatch'; button.style.background = PALETTE[number - 1].color; }
    button.addEventListener('click', () => { color = number; disarm(); label(); });
    palette.append(button);
    return { number, button };
  });
  const disarm = () => { clearTimeout(clearTimer); clearTimer = null; };
  function label() {
    for (const { number, button } of swatches) {
      const words = t(number === ERASER ? 'coloring.eraser' : `color.${PALETTE[number - 1].id}`);
      button.setAttribute('aria-label', words);
      button.setAttribute('aria-pressed', String(number === color));
      button.title = words;
    }
    clearButton.textContent = t(clearTimer === null ? 'coloring.clear' : 'coloring.clearAgain');
    clearButton.toggleAttribute('data-armed', clearTimer !== null);
    back.setAttribute('aria-label', t(mode === 'play' ? 'coloring.again' : 'coloring.close'));
  }
  onLanguageChange(label);

  function setMode(next) {
    mode = next;
    panel.hidden = next === null;
    if (next === null) delete root.dataset.coloring; else root.dataset.coloring = next;
    const drawing = next === 'draw';
    stage.hidden = palette.hidden = clearButton.hidden = playButton.hidden = !drawing;
    disarm();
    label();
  }
  function say(words) { message.textContent = words ?? ''; message.hidden = !words; }

  async function open(id, create) {
    if (mode !== null) return false;
    const token = opening = {};
    setMode('loading');
    say(t('coloring.opening'));
    back.focus({ preventScroll: true });
    await painted();
    if (opening !== token) return false;
    let content = null;
    try {
      content = create({ THREE, reducedMotion });
      const figure = readFigure(THREE, content.figure, content), page = drawPage(figure);
      const paint = createPaint(page, { paint: saved.get(id) });
      saved.set(id, paint.paint);
      for (const canvas of [paper, lines]) { canvas.width = page.width; canvas.height = page.height; }
      const pen = paper.getContext('2d'), image = pen.createImageData(page.width, page.height);
      const art = lines.getContext('2d'), over = art.createImageData(page.width, page.height);
      over.data.set(page.art);
      art.putImageData(over, 0, 0);
      page.art = null; // on the canvas now
      current = { content, figure, page, paint, pen, image, show: null };
      refresh();
      say(null);
      setMode('draw');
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

  // One finger paints; the others wait until it is lifted.
  const at = event => pagePoint(stage.getBoundingClientRect(), current.page, event.clientX, event.clientY);
  stage.addEventListener('pointerdown', event => {
    if (mode !== 'draw' || pointer !== null || event.button > 0) return;
    event.preventDefault();
    pointer = event.pointerId;
    stage.setPointerCapture?.(pointer);
    if (clearTimer !== null) { disarm(); label(); }
    say(null);
    refresh(current.paint.begin(...at(event), color));
  });
  stage.addEventListener('pointermove', event => {
    if (mode !== 'draw' || event.pointerId !== pointer) return;
    const steps = event.getCoalescedEvents?.() ?? [];
    for (const step of steps.length ? steps : [event]) refresh(current.paint.move(...at(step)));
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) stage.addEventListener(name, event => {
    if (event.pointerId !== pointer) return;
    pointer = null;
    current?.paint.end();
  });
  clearButton.addEventListener('click', () => {
    if (mode !== 'draw') return;
    if (clearTimer === null) clearTimer = setTimeout(() => { clearTimer = null; label(); }, CONFIRM_MS);
    else { disarm(); current.paint.clear(); refresh(); }
    label();
  });

  function buildShow() {
    const scene = new THREE.Scene(), turntable = new THREE.Group();
    scene.background = new THREE.Color(0x2b8fb5);
    scene.add(new THREE.HemisphereLight(0xfff6df, 0x8fb4bd, 2.3), turntable);
    const light = new THREE.DirectionalLight(0xfff4e4, 1.9);
    light.position.set(2, 4, 6);
    scene.add(light);
    turntable.add(current.content.object);
    const { min, max } = current.figure.box;
    return { scene, turntable, camera: new THREE.PerspectiveCamera(STAGE.fov, 1, .1, 60), middle: (min.y + max.y) / 2, size: '',
      painted: createPaintedFigure(THREE, current.figure, current.page, current.content.parts.length) };
  }
  function frameCamera({ camera, middle }) {
    const { clientWidth: width, clientHeight: height } = view.renderer.domElement;
    const key = `${width}x${height}`;
    if (!width || !height || current.show.size === key) return;
    current.show.size = key;
    camera.aspect = width / height;
    const half = Math.max(STAGE.height, STAGE.width / camera.aspect) / 2;
    camera.position.set(0, middle, half / Math.tan(STAGE.fov * Math.PI / 360));
    camera.lookAt(0, middle, 0);
    camera.updateProjectionMatrix();
  }
  function tick(stamp) {
    loop = request(tick);
    const { show, content } = current, dt = last === null ? 0 : Math.min(.1, Math.max(0, (stamp - last) / 1000));
    last = stamp;
    frameCamera(show);
    content.update(dt);
    view.renderer.render(show.scene, show.camera);
  }
  function stopShow() {
    if (loop !== null) cancel(loop);
    loop = last = null;
    turning = null;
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
      current.show ??= buildShow();
      current.show.painted.refresh(current.paint.paint);
      current.show.turntable.rotation.y = 0;
      say(null);
      setMode('play');
      back.focus({ preventScroll: true });
      loop = request(tick);
    } catch (error) {
      console.error(error);
      stopShow();
      setMode('draw');
      say(t('coloring.failed'));
    }
  }
  playButton.addEventListener('click', play);

  // In Play a tap makes her spin or cheer, and a drag turns her round.
  let turning = null;
  panel.addEventListener('pointerdown', event => {
    if (mode === 'play' && !turning && event.target === panel) turning = { id: event.pointerId, x: event.clientX, from: event.clientX, moved: false };
  });
  panel.addEventListener('pointermove', event => {
    if (mode !== 'play' || turning?.id !== event.pointerId) return;
    turning.moved ||= Math.abs(event.clientX - turning.from) > TAP;
    if (turning.moved) current.show.turntable.rotation.y += (event.clientX - turning.x) / Math.max(1, panel.clientWidth) * Math.PI * 2;
    turning.x = event.clientX;
  });
  for (const name of ['pointerup', 'pointercancel']) panel.addEventListener(name, event => {
    if (turning?.id !== event.pointerId) return;
    if (mode === 'play' && name === 'pointerup' && !turning.moved) current.content.act();
    turning = null;
  });

  function close() {
    if (mode === null) return;
    opening = null;
    stopShow();
    pointer = null;
    if (current) {
      disposeObjectTree(current.show?.scene ?? current.content.object);
      current = null;
      view.renderer.renderLists.dispose();
    }
    for (const canvas of [paper, lines]) canvas.width = canvas.height = 0; // give the memory back
    say(null);
    setMode(null);
    onClose();
  }
  /** Play (also while it is getting ready) goes back to the drawing; the drawing to the story. */
  function goBack() {
    if (mode === 'draw' || !current) { close(); return; }
    opening = null;
    stopShow();
    say(null);
    setMode('draw');
    playButton.focus({ preventScroll: true });
  }
  back.addEventListener('click', goBack);
  panel.addEventListener('keydown', event => { if (event.key === 'Escape') { event.preventDefault(); goBack(); } });

  return { open, play, goBack, close, get mode() { return mode; }, get paint() { return current?.paint ?? null; } };
}
