import { createView } from './renderer.js';
import { createAudio } from './audio.js';
import { createFadeTransition } from './cinematic.js';
import { createInteractiveSceneManager } from './interactive-scenes.js';
import { createTapInteractions } from './tap-interactions.js';
import { createFrameMeter, isFpsView } from './frame-meter.js';
import { createSceneOrbit } from './scene-orbit.js';
import { createSceneLoader } from './scene-loader.js';

const KEY_TURN = Math.PI / 8;

/** Story player: one story, one scene at a time, finger-drag rotation and tap reactions. */
export async function createStoryShell({ root, loadThree, stories, defaultStory }) {
  const $ = selector => root.querySelector(selector);
  const canvas = $('#view'), fadeLayer = $('#scene-fade'), notice = $('#notice');
  const card = $('#story-card'), cardTitle = $('#story-title'), cardText = $('#story-text'), cardToggle = $('#story-card-toggle');
  const nav = $('#scene-navigation'), prev = $('#scene-prev'), next = $('#scene-next'), counter = $('#scene-position');
  const url = new URL(location.href);
  const storyId = stories[url.searchParams.get('story')] ? url.searchParams.get('story') : defaultStory;
  const story = stories[storyId];
  const reducedMotion = () => matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const touchDevice = matchMedia?.('(pointer: coarse)').matches ?? false;

  root.dataset.state = 'loading';
  const [THREE, module] = await Promise.all([loadThree(), story.loadModule()]);
  const definition = module.default;
  const { sceneFactories } = definition.load();
  if (!Array.isArray(sceneFactories) || sceneFactories.length !== definition.scenes.length)
    throw new TypeError(`Story ${storyId} scene factories must match its metadata`);
  document.title = `${definition.title} · Kids Story`;
  canvas.setAttribute('aria-label', definition.canvasLabel ?? definition.title);

  const view = createView(THREE, { game: root, canvas, fullscreen: $('#fullscreen'), touchDevice,
    contextLost: () => fail('The display stopped working. Reload the page to continue.') });
  const audio = createAudio($('#sound'));
  const meter = createFrameMeter($('#fps-meter'));
  meter.setActive(isFpsView(url));
  const loader = createSceneLoader(THREE, { services: { audio, reducedMotion } });
  let orbit = null, active = null, frameId = 0, last = 0;

  const fade = createFadeTransition({ setOpacity(value) {
    fadeLayer.style.opacity = String(value);
    fadeLayer.hidden = value <= 0;
  } });

  function poseCamera() {
    if (!orbit) return;
    const { position, target } = orbit.pose();
    view.camera.position.set(...position);
    view.camera.lookAt(...target);
    view.camera.updateMatrixWorld();
  }

  const manager = createInteractiveSceneManager({
    fade,
    resolveScene: (entry, index) => loader.load(entry, index),
    applyCamera(scene) {
      view.setSceneFrame(scene.config.framing);
      orbit = createSceneOrbit({ position: scene.position, target: scene.target });
      poseCamera();
    },
    onChange(scene, index, count) {
      active = scene;
      taps.setScene(scene?.id ?? null, scene?.tapTargets ?? []);
      view.sceneChanged();
      if (!scene) return;
      cardTitle.textContent = scene.config.title;
      cardText.textContent = scene.config.text;
      nav.hidden = count < 2;
      counter.value = counter.textContent = `${index + 1} / ${count}`;
      const nextURL = new URL(location.href);
      nextURL.searchParams.set('story', storyId);
      nextURL.searchParams.set('scene', scene.id);
      history.replaceState(null, '', nextURL);
    },
    onError(error) { console.error(error); fail('This scene could not be opened.'); },
  });

  const taps = createTapInteractions(THREE, {
    canvas,
    camera: view.camera,
    enabled: () => Boolean(active) && !fade.active,
    runAction(target, hit) {
      audio.unlock();
      target.onTap(hit);
    },
    onPan(dx) { if (orbit?.drag(dx, canvas.clientWidth)) root.dataset.turned = 'true'; },
    onMiss() { audio.unlock(); },
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(name, () => orbit?.release());

  function fail(message) {
    root.dataset.state = 'error';
    notice.hidden = false;
    notice.textContent = message;
    cancelAnimationFrame(frameId);
  }

  function frame(stamp) {
    frameId = requestAnimationFrame(frame);
    const dt = last ? Math.min(.1, (stamp - last) / 1000) : 0;
    last = stamp;
    fade.update(dt);
    if (orbit?.update(dt)) poseCamera();
    active?.update?.(dt);
    if (active) view.render(active.scene, true);
    meter.sample(stamp, view.readMetrics, active?.scene);
  }

  cardToggle.addEventListener('click', () => {
    const open = card.dataset.collapsed === 'true';
    card.dataset.collapsed = String(!open);
    cardToggle.setAttribute('aria-expanded', String(open));
    cardToggle.setAttribute('aria-label', open ? 'Hide story' : 'Show story');
  });
  prev.addEventListener('click', () => manager.navigate(-1));
  next.addEventListener('click', () => manager.navigate(1));
  addEventListener('keydown', event => {
    if (event.target.closest?.('button, input, textarea')) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      orbit?.nudge(event.key === 'ArrowLeft' ? KEY_TURN : -KEY_TURN);
      poseCamera();
    } else if (event.key === 'PageUp' || event.key === 'PageDown') manager.navigate(event.key === 'PageUp' ? -1 : 1);
  });

  const requested = sceneFactories.findIndex(entry => entry.id === url.searchParams.get('scene'));
  manager.mount(sceneFactories, Math.max(0, requested));
  if (!active) return { manager };
  root.dataset.state = 'playing';
  notice.hidden = true;
  frameId = requestAnimationFrame(frame);
  return { manager, view, get scene() { return active; }, get orbit() { return orbit; }, audio };
}
