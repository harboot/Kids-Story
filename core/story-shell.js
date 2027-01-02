import { checkARSupport, createAREngine } from './ar/ar-engine.js';
import { createARPlacement, SIZE_PRESSES } from './ar/ar-placement.js';
import { createARGuide, guideText } from './ar/ar-guide.js';
import { createStoryDescription } from './story-description.js';
import { renderReading } from './story-reading.js';
import { createView } from './renderer.js';
import { createAudio } from './audio.js';
import { createFadeTransition } from './cinematic.js';
import { createInteractiveSceneManager } from './interactive-scenes.js';
import { createSceneHitPicker, createTapInteractions } from './tap-interactions.js';
import { createFrameMeter, isFpsView } from './frame-meter.js';
import { createRenderLoop, storyFrameRate, ACTIVE_FPS } from './render-loop.js';
import { afterPaint } from './scene-preparation.js';
import { createSceneOrbit } from './scene-orbit.js';
import { createCinematicGuide, createFreeOrbit, nearFocus } from './free-orbit.js';
import { createStoryIntro } from './story-intro.js';
import { createTapFocus, focusAmount } from './tap-focus.js';
import { createSceneLoader } from './scene-loader.js';
import { createSceneBadge } from './scene-badge.js';
import { createDroneView } from './drone-view.js';
import { adaptStoryFraming } from './story-framing.js';
import { createStoryGallery } from './story-picker.js';
import { recentStory, rememberStory, visibleStoryIds } from './story-preloader.js';
import { createDisplayRecovery } from './display-recovery.js';
import { getLanguage, initLanguage, onLanguageChange, t, translatePage } from './i18n.js';
import { createWatchNarration } from './narration.js';
import { sceneText, storyText } from './story-text.js';
import { captionAt, captionSchedule, CUT, cutShade, shotPose, watchSeriesScenes } from './story-watch.js';

const KEY_TURN = Math.PI / 8;

/**
 * Story player. `start` is what the reader chose on the homepage: 'read', 'ar', 'coloring' or 'puzzle'
 * (`activities` lists the stories and scenes of the last three). Starts with "Choose Story"
 * (unless ?story= names one), then plays
 * one story, one scene at a time, with finger-drag rotation and tap reactions.
 * Works in landscape and portrait.
 */
export async function createStoryShell({ root, loadThree, stories, preloader, activities = {}, counts = {}, games = {}, start = 'read', onHome = null }) {
  const $ = selector => root.querySelector(selector);
  initLanguage();
  const canvas = $('#view'), fadeLayer = $('#scene-fade'), notice = $('#notice');
  const card = $('#story-card'), cardTitle = $('#story-title'), cardText = $('#story-text'), cardToggle = $('#story-card-toggle');
  const description = createStoryDescription({ text: cardText, controls: $('#story-description-pages'),
    previous: $('#story-description-prev'), next: $('#story-description-next'), counter: $('#story-description-position') });
  const readingPanel = $('#story-reading'), readingContent = $('#reading-content');
  const nav = $('#scene-navigation'), prev = $('#scene-prev'), next = $('#scene-next'), counter = $('#scene-position');
  const replayButton = $('#replay-cinematic'), humanBack = $('#human-view-back');
  const picker = $('#story-picker'), pickerList = $('#story-list'), pickerClose = $('#story-picker-close'), chooseButton = $('#choose-story');
  const pickerTitle = $('#story-picker-title'), homeButton = $('#go-home');
  const url = new URL(location.href);
  const reducedMotion = () => matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const touchDevice = matchMedia?.('(pointer: coarse)').matches ?? false;

  root.dataset.state = 'choosing';
  // What the lists and cards are for now, and what the open story was opened for.
  let purpose = start, openedFor = 'read', arRan = false;
  /** Nothing plays behind Choose Story, nor behind the homepage (the story is inert there). */
  let puzzleOpen = false, activityEntry = null;
  const activityCover = $('#activity-opening'), activityMessage = $('#activity-opening-message');
  const activityContinueAR = $('#activity-continue-ar'), activityBack = $('#activity-opening-back');
  const menuOpen = () => picker.open || root.inert || puzzleOpen || Boolean(root.dataset.activityOpening);
  let loop, pageSuspended = false, audioPlaying = false;
  const threeReady = loadThree();
  const THREE = await threeReady;
  const view = createView(THREE, { game: root, canvas, touchDevice,
    contextLost() { display.contextLost(); syncPlayback(); ar.stop(); },
    contextRestored() {
      display.contextRestored();
      if (stateBeforeFail && root.dataset.state === 'error') {
        root.dataset.state = stateBeforeFail;
        stateBeforeFail = null;
        notice.hidden = true;
      }
      syncPlayback();
    } });
  let stateBeforeFail = null; // set while the display error is shown
  const display = createDisplayRecovery({ onGiveUp() {
    if (root.dataset.state !== 'error') stateBeforeFail = root.dataset.state;
    fail(t('display.failed'));
  } });
  const drone = url.searchParams.get('view') === 'drone' ? createDroneView(THREE, {
    canvas, controls: $('#drone-controls'), coordinates: $('#drone-coordinates'),
    startButton: $('#drone-start'), mapButton: $('#drone-map'), marker: $('#drone-marker'),
    copyButton: $('#drone-copy'), copyStatus: $('#drone-copy-status'),
  }) : null;
  const audio = createAudio($('#sound'));
  const meter = createFrameMeter($('#fps-meter'));
  const debugFPS = isFpsView(url);
  meter.setActive(debugFPS);
  let sceneMetrics = null, firstRenderedScene = null;
  const badge = createSceneBadge($('#scene-badge'));
  const loader = createSceneLoader(THREE, { services: { audio, reducedMotion, badge } });
  const intro = createStoryIntro();
  const moment = createStoryIntro(); // a tap cinematic (a target's `cinematic()` plan), played over the orbit
  const focus = createTapFocus();
  const guide = createCinematicGuide(THREE); // only for a scene with a free orbit
  const focusPoint = new THREE.Vector3(), focusBox = new THREE.Box3(), focusSphere = new THREE.Sphere();
  let focusSize = null; // { radius, distance } of what is in focus, for a double tap
  let orbit = null, active = null, story = null, storyId = null, loading = null;

  const arButton = $('#enter-ar'), arOverlay = $('#ar-overlay'), arMessage = $('#ar-message'), arStatus = $('#ar-status');
  // Watch mode (core/story-watch.js): { clock, captions } while the scene's film plays.
  const watchButton = $('#watch-story'), watchCaption = $('#watch-caption');
  const seriesControls = $('#watch-series-controls'), seriesToggle = $('#watch-series-toggle');
  const seriesNumbers = $('#watch-series-scenes'), seriesBack = $('#watch-series-back');
  let watching = null, series = null;
  let seriesHideTimer = null;
  // A single inactivity timer belongs to the complete movie, not to each film.
  // Only user activity resets it; automatic chapter changes do not flash the UI.
  function showSeriesControls(autoHide = Boolean(series?.playing)) {
    clearTimeout(seriesHideTimer);
    seriesHideTimer = null;
    root.removeAttribute('data-watch-series-controls-hidden');
    if (!autoHide || !series) return;
    const run = series;
    seriesHideTimer = setTimeout(() => {
      seriesHideTimer = null;
      if (series !== run || !run.playing || root.dataset.state !== 'playing' || picker.open || root.inert) return;
      root.setAttribute('data-watch-series-controls-hidden', '');
    }, 5000);
  }

  // A whole story uses the same films and the same single-scene loader. The
  // intent to play survives a fade; the incoming film starts beneath the fade-in.
  function labelSeries() {
    if (!series) return;
    const running = series.playing;
    const label = t(running ? 'watch.seriesPause' : 'watch.seriesPlay');
    seriesToggle.setAttribute('aria-label', label);
    seriesToggle.title = label;
    seriesToggle.dataset.playing = String(running);
    const busy = fade.active || root.dataset.state !== 'playing';
    seriesToggle.disabled = busy;
    for (const [index, button] of [...seriesNumbers.children].entries()) {
      button.setAttribute('aria-label', t('watch.seriesScene', { number: index + 1 }));
      if (series.ids[index] === active?.id) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
      button.disabled = busy;
    }
  }
  function openSeries(id) {
    const ids = watchSeriesScenes(stories[id]);
    if (!ids.length) return false;
    series = { ids, playing: true };
    showSeriesControls(false);
    root.setAttribute('data-watch-series', '');
    seriesControls.hidden = seriesBack.hidden = false;
    seriesNumbers.replaceChildren(...ids.map((sceneId, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = String(index + 1);
      button.addEventListener('click', () => jumpSeries(sceneId));
      return button;
    }));
    labelSeries();
    return true;
  }
  function pauseSeries() {
    if (!series) return;
    series.playing = false;
    showSeriesControls(false);
    fade.cancel();
    const wasWatching = Boolean(watching);
    stopWatching(true);
    if (!wasWatching && active?.watch) playIntro();
    fadeBack = 0;
    shadeWatch(0);
    labelSeries();
    syncPlayback();
  }
  function leaveSeries() {
    if (!series) return;
    pauseSeries();
    series = null;
    root.removeAttribute('data-watch-series');
    seriesControls.hidden = seriesBack.hidden = true;
    seriesNumbers.replaceChildren();
    labelWatch();
    syncPlayback();
  }
  function playSeries() {
    if (!series || !active?.watch) return;
    series.playing = true;
    showSeriesControls();
    labelSeries();
    syncPlayback();
    startWatching();
  }
  function jumpSeries(id, auto = false) {
    if (!series || fade.active || root.dataset.state !== 'playing' || !series.ids.includes(id)) return;
    audio.unlock();
    if (active?.id === id) { playSeries(); return; }
    const index = story.scenes.findIndex(scene => scene.id === id);
    if (index < 0) return;
    series.playing = true;
    if (!auto) showSeriesControls();
    // Stop the outgoing voice immediately. Keep its final image still during
    // the fade, rather than returning to the interactive camera for a frame.
    stopWatching(false);
    if (auto) shadeWatch(1);
    fade.start(() => {
      if (!series || !manager.select(index, 'watch-series') || !active?.watch) {
        if (series) series.playing = false;
        fail(t('scene.failed'));
      }
    });
    labelSeries();
    syncPlayback();
  }
  seriesToggle.addEventListener('click', () => {
    if (!series || fade.active || root.dataset.state !== 'playing') return;
    audio.unlock();
    if (series.playing) pauseSeries();
    else playSeries();
  });
  seriesBack.addEventListener('click', openPicker);
  for (const control of [seriesControls, seriesBack]) {
    control.addEventListener('pointerdown', () => { if (series) showSeriesControls(); });
    control.addEventListener('focusin', () => { if (series) showSeriesControls(); });
  }
  // Only a newly mounted Watch scene may request the short visual hint. Playback
  // resets, language changes and returning from a menu do not queue it again.
  let watchHintPending = false;
  function cancelWatchHint() {
    replayButton.removeAttribute('data-watch-hint');
  }
  replayButton.addEventListener('animationend', event => {
    if (event.animationName === 'watch-button-pulse') cancelWatchHint();
  });
  const narrationNotice = document.createElement('p');
  narrationNotice.id = 'watch-narration-notice';
  narrationNotice.setAttribute('role', 'status');
  narrationNotice.hidden = true;
  root.append(narrationNotice);
  let narrationNoticeTimer = null;
  function clearNarrationNotice() {
    clearTimeout(narrationNoticeTimer);
    narrationNoticeTimer = null;
    narrationNotice.hidden = true;
    narrationNotice.textContent = '';
  }
  const watchNarration = createWatchNarration({
    onClear: clearNarrationNotice,
    onDucking: audio.setMusicDuck,
    getVolume: audio.narrationVolume,
    onMissing() {
      if (!watching) return;
      clearNarrationNotice();
      narrationNotice.textContent = t('watch.downloadNarration');
      narrationNotice.hidden = false;
      narrationNoticeTimer = setTimeout(clearNarrationNotice, 5000);
    },
  });
  audio.onVolumeChange(() => watchNarration.refreshMute());
  const watchShade = $('#watch-shade');
  let fadeBack = 0; // seconds left of coming back from dark after a film
  function watchCaptions(watch) {
    const { text, narration } = sceneText(story, active);
    const lines = narration?.map(line => ({ at: 0, text: line })) ?? captionSchedule(text, watch.duration);
    return watch.captionTimes ? lines.map((line, i) => ({ ...line, at: watch.captionTimes[i] ?? line.at })) : lines;
  }
  function shadeWatch(value) {
    watchShade.hidden = value <= 0;
    watchShade.style.opacity = String(value);
  }
  // While a film plays, a button stops it. On a scene with a film the cinematic button
  // on the story card starts it.
  function labelWatch() {
    watchButton.hidden = !watching || Boolean(series);
    const stopLabel = t('watch.stop');
    watchButton.setAttribute('aria-label', stopLabel);
    watchButton.title = stopLabel;
    const replay = t(active?.watch ? 'watch.start' : 'story.replay');
    replayButton.setAttribute('aria-label', replay);
    replayButton.title = replay;
  }
  /** Leaves Watch mode; the scene is put back as it opened. */
  function stopWatching(replay) {
    if (!watching) return;
    watching = null;
    watchNarration.stop();
    root.removeAttribute('data-watch');
    watchCaption.hidden = true;
    watchCaption.textContent = '';
    shadeWatch(0);
    labelWatch();
    if (replay) playIntro();
  }
  function startWatching() {
    if (!active?.watch || drone || ar.busy) return;
    watchHintPending = false;
    cancelWatchHint();
    watching = { clock: 0, captions: [] };
    root.setAttribute('data-watch', '');
    watchCaption.hidden = false;
    fadeBack = 0;
    labelWatch();
    taps.cancel();
    playIntro();
    watchNarration.start(storyId, active.id, getLanguage(), () => watching?.clock ?? 0);
  }
  watchButton.addEventListener('click', () => {
    audio.unlock();
    if (!fade.active && root.dataset.state === 'playing') stopWatching(true);
  });
  function updateWatch(dt) {
    if (!watching) {
      if (fadeBack > 0) { fadeBack = Math.max(0, fadeBack - dt); shadeWatch(fadeBack / CUT); }
      return;
    }
    if (!active.watch) return;
    watching.clock += dt;
    watchNarration.sync(watching.clock);
    active.watch.update(dt);
    const caption = captionAt(watching.captions, watching.clock);
    if (watchCaption.textContent !== caption) watchCaption.textContent = caption;
    const { duration, shots } = active.watch;
    // The last picture fades out, so putting the scene back is never seen.
    shadeWatch(Math.max(cutShade(shots, watching.clock), 1 - (duration - watching.clock) / CUT));
    poseCamera();
    if (watching.clock < duration) return;
    if (series) {
      const nextId = series.ids[series.ids.indexOf(active.id) + 1];
      if (nextId) jumpSeries(nextId, true);
      else {
        pauseSeries(); // last chapter, never the reading page or a wrap
        fadeBack = CUT;
        shadeWatch(1);
      }
      return;
    }
    stopWatching(true);
    fadeBack = CUT;
    shadeWatch(1);
  }

  let arSupported = false, arStatusTimer, arModels = {}, arText = {}, arId = null; // `arId`: the scene whose model AR shows
  // A story with a model per scene words each one by its scene id.
  const arWords = () => {
    const words = storyText(story)?.ar ?? arText;
    return words[arId ?? active?.id] ?? words;
  };
  function showARStatus(message) {
    clearTimeout(arStatusTimer);
    arStatus.textContent = message;
    arStatus.hidden = false;
    arStatusTimer = setTimeout(() => { arStatus.hidden = true; }, 6000);
  }
  const arScene = new THREE.Scene();
  // Keep the real-world camera background transparent; light the virtual model only.
  arScene.add(new THREE.HemisphereLight(0xfff6df, 0x788b87, 2.1));
  const arLight = new THREE.DirectionalLight(0xfff4e4, 2.0);
  arLight.position.set(3, 5, 4);
  arScene.add(arLight);
  const placementMessages = {
    get placed() { return arWords().placed ?? t('ar.placed'); }, // a model that takes taps says so
    get error() { return t('ar.modelError'); },
  };
  const arGuide = $('#ar-guide');
  const arHint = createARGuide({ onStep(step) {
    arGuide.hidden = !step;
    if (!step) { delete arGuide.dataset.step; delete arOverlay.dataset.guideStep; return; }
    arOverlay.dataset.guideStep = step;
    arGuide.dataset.step = step;
    arMessage.textContent = guideText(step, { character: arWords().character, moving: placement.moving });
  } });
  const controls = $('#ar-controls'), cancelMove = $('#ar-cancel-move'), arBack = $('#ar-back');
  const placementControls = $('#ar-placement-controls'), placeButton = $('#ar-place'), debugPanel = $('#ar-debug');
  const placeLabel = $('#ar-place-label');
  const debugAR = url.searchParams.get('arDebug') === '1';
  let debugTimer;
  function refreshARDebug() {
    const d = placement.debug;
    debugPanel.hidden = !debugAR || ar.state !== 'active' || cleanView;
    if (!debugPanel.hidden) debugPanel.textContent =
      `AR: ${d.status} | hits: ${d.hits} | age: ${d.age ?? '-'} ms | stable: ${d.stable} ms | model: ${d.model} | method: ${d.method || '-'}${d.error ? ' | error: ' + d.error : ''}`;
  }
  let cleanView = false;
  function syncARControls() {
    const placed = placement.status === 'placed' && ar.state === 'active';
    controls.hidden = !placed || cleanView;
    const scanning = ar.state === 'active' && ['scanning', 'ready'].includes(placement.status);
    placementControls.hidden = !scanning;
    placeButton.disabled = placement.status !== 'ready';
    placeLabel.textContent = placement.moving ? t('ar.moveHere') : arWords().place ?? t('ar.place');
    cancelMove.hidden = !placement.moving || !scanning;
    arOverlay.toggleAttribute('data-placement', scanning);
    arHint.sync(ar.state === 'active' ? placement.status : null);
    $('#ar-smaller').disabled = placement.sizeStep <= -SIZE_PRESSES;
    $('#ar-bigger').disabled = placement.sizeStep >= SIZE_PRESSES;
    arBack.hidden = cleanView;
    arOverlay.toggleAttribute('data-clean', cleanView);
    if (debugAR) refreshARDebug();
  }
  function setCleanView(value) {
    cleanView = value;
    arMessage.hidden = value;
    if (!value) arMessage.textContent = placementMessages.placed;
    syncARControls();
  }
  const placement = createARPlacement({ THREE, scene: arScene,
    createContent: () => arModels[arId]({ THREE, reducedMotion, audio }), onStatus(status) {
    if (placementMessages[status]) arMessage.textContent = placementMessages[status];
    syncARControls();
  } });
  const ar = createAREngine({
    renderer: view.renderer, scene: arScene, camera: new THREE.PerspectiveCamera(), placement,
    overlay: arOverlay,
    onState(state) {
      const busy = state !== 'idle';
      clearInterval(debugTimer);
      if (state !== 'active') cleanView = false;
      else if (debugAR) debugTimer = setInterval(refreshARDebug, 250);
      arMessage.hidden = false;
      root.toggleAttribute('data-ar', busy);
      arOverlay.hidden = !busy;
      arOverlay.dataset.sessionState = state;
      // While AR searches, the guide writes the message (syncARControls).
      if (state !== 'active') arMessage.textContent = t(state === 'ending' ? 'ar.closing' : 'ar.opening');
      else if (placementMessages[placement.status]) arMessage.textContent = placementMessages[placement.status];
      syncARControls();
      syncPlayback();
      if (state === 'active') arRan = true;
      if (!busy) {
        view.resize(true); applyFraming(); arButton.focus({ preventScroll: true });
        if (arRan && purpose === 'ar' && !pageSuspended) openPicker(); // back to the AR list
        arRan = false;
      }
    },
    onError(error) {
      console.warn('AR is unavailable', error);
      const message = t('ar.openError');
      if (ar.busy) arMessage.textContent = message;
      else showARStatus(message);
    },
  });
  // A puzzle may be opened from the closing page or directly from the homepage list.
  const puzzleButton = $('#enter-puzzle');
  async function openStoryPuzzle() {
    const create = story?.puzzle?.[active?.id];
    if (!create || puzzleOpen || ar.busy || picker.open || fade.active || root.dataset.state !== 'playing') return false;
    puzzleOpen = true; syncPlayback();
    const closePuzzle = () => {
      puzzleOpen = false;
      syncPlayback();
      puzzleButton.focus({ preventScroll: true });
    };
    try {
      const { openPuzzle } = await import('./puzzle.js');
      const config = create({ THREE, audio, reducedMotion });
      openPuzzle({ THREE, root, view, config, onClose() {
        if (purpose === 'puzzle' && !pageSuspended) {
          puzzleOpen = false;
          openPicker();
        } else closePuzzle();
      } });
      return true;
    } catch (error) { closePuzzle(); console.error(error); showARStatus(t('puzzle.failed')); return false; }
  }
  puzzleButton.addEventListener('click', openStoryPuzzle);
  // Coloring factories are keyed by scene, and load their shared screen on first use.
  const colorButton = $('#enter-coloring');
  let colorPages = {}, coloring = null, colorLoading = false;
  async function openColoring() {
    const create = colorPages[active?.id], id = `${storyId}/${active?.id}`;
    if (!create || colorLoading || coloring?.mode || ar.busy || picker.open || fade.active || root.dataset.state !== 'playing') return false;
    colorLoading = true;
    try {
      const { createColoringScreen } = await import('./coloring/coloring-screen.js');
      coloring ??= createColoringScreen({ THREE, root, view, reducedMotion, onClose() {
        colorButton.focus({ preventScroll: true });
        if (purpose === 'coloring') openPicker();
      } });
      if (active && id === `${storyId}/${active.id}` && !ar.busy && !picker.open && !fade.active) return await coloring.open(id, create, coloringChoice(active.id));
      return false;
    } catch (error) {
      console.error(error);
      showARStatus(t('coloring.failed'));
      return false;
    } finally { colorLoading = false; }
  }
  colorButton.addEventListener('click', openColoring);
  // A story with a drawing per scene: ‹ and › on the coloring page change the drawing.
  function coloringChoice(sceneId) {
    const ids = (story?.scenes ?? []).map(scene => scene.id).filter(id => typeof colorPages[id] === 'function');
    if (ids.length < 2) return null;
    let at = ids.indexOf(sceneId);
    return {
      label: () => `${storyText(story)?.scenes?.[ids[at]]?.title ?? story.scenes.find(scene => scene.id === ids[at]).title} (${at + 1}/${ids.length})`,
      turn(step) { at = (at + step + ids.length) % ids.length; return [`${storyId}/${ids[at]}`, colorPages[ids[at]]]; },
    };
  }
  function refreshARButton() {
    puzzleButton.hidden = !active || Boolean(drone) || typeof story?.puzzle?.[active.id] !== 'function';
    colorButton.hidden = !active || Boolean(drone) || typeof colorPages[active.id] !== 'function';
    arButton.hidden = !active || Boolean(drone)
      || typeof arModels[active.id] !== 'function';
    arStatus.hidden = true;
  }
  checkARSupport().then(supported => { arSupported = supported; });
  function openAR() {
    if (ar.busy || picker.open || fade.active || root.dataset.state !== 'playing' || arButton.hidden) return false;
    if (!arSupported) {
      showARStatus(t('ar.unsupported'));
      return false;
    }
    arStatus.hidden = true;
    // After a slow download the browser asks for a fresh tap before it opens the camera.
    if (globalThis.navigator?.userActivation?.isActive === false) { showARStatus(t('ar.tapButton')); return false; }
    audio.unlock();
    arId = active.id;
    labelARModel();
    return ar.start();
  }
  // A story with a model per scene: ‹ and › bring the next one to the same place on the floor.
  const arModelIds = () => (story?.scenes ?? []).map(scene => scene.id).filter(id => typeof arModels[id] === 'function');
  function labelARModel() {
    const ids = arModelIds();
    $('#ar-models').hidden = ids.length < 2;
    const title = storyText(story)?.scenes?.[arId]?.title ?? (arId === 'full-story' ? t('reading.cardTitle') : story.scenes.find(scene => scene.id === arId).title);
    $('#ar-model-name').textContent = `${title} (${ids.indexOf(arId) + 1}/${ids.length})`;
  }
  function showARModel(step) {
    if (ar.state !== 'active') return;
    const ids = arModelIds(), next = ids[(ids.indexOf(arId) + step + ids.length) % ids.length];
    if (!placement.swap(() => arModels[next]({ THREE, reducedMotion, audio }))) return;
    audio.resetTransient();
    arId = next;
    labelARModel();
    arMessage.textContent = placementMessages.placed;
  }
  $('#ar-model-prev').addEventListener('click', () => showARModel(-1));
  $('#ar-model-next').addEventListener('click', () => showARModel(1));
  arButton.addEventListener('click', openAR);
  $('#ar-back').addEventListener('click', () => ar.stop());
  addEventListener('pagehide', () => { pageSuspended = true; syncPlayback(); ar.stop(); });
  addEventListener('pageshow', () => { pageSuspended = false; syncPlayback(); });
  for (const element of [arBack, controls, placementControls]) {
    element.addEventListener('beforexrselect', event => event.preventDefault());
  }
  placeButton.addEventListener('click', () => placement.place('button'));
  $('#ar-move').addEventListener('click', () => placement.move());
  cancelMove.addEventListener('click', () => placement.cancelMove());
  $('#ar-smaller').addEventListener('click', () => { placement.resize(-1); syncARControls(); });
  $('#ar-bigger').addEventListener('click', () => { placement.resize(1); syncARControls(); });
  $('#ar-rotate').addEventListener('click', () => placement.rotate());
  $('#ar-clean-view').addEventListener('click', () => {
    if (ar.state === 'active' && placement.status === 'placed') setCleanView(true);
  });
  arOverlay.addEventListener('beforexrselect', event => {
    if (cleanView || (event.target === arOverlay && arOverlay.hasAttribute('data-placement'))) event.preventDefault();
  });
  arOverlay.addEventListener('click', event => {
    if (event.target !== arOverlay) return;
    if (cleanView) setCleanView(false);
    else if (ar.state === 'active' && arOverlay.hasAttribute('data-placement')) placement.place('screen-tap');
  });

  // A scene's `humanView`: { targetId, object, position, target }, or `targetIds` and `objects`
  // when several figures share one view (all of them are hidden while it is open).
  let savedOrbit = null, humanObjects = [];
  function leaveHumanView(restore = true) {
    for (const object of humanObjects) object.visible = true;
    humanObjects = [];
    if (savedOrbit && restore) orbit = savedOrbit;
    savedOrbit = null;
    if (humanBack) humanBack.hidden = true;
  }
  const HUMAN_VIEW_FADE = { fadeOut: .48, fadeIn: .62 };
  function switchHumanCamera(change) {
    if (fade.active || picker.open) return false;
    taps.cancel();
    orbit?.release();
    if (reducedMotion()) { change(); return true; }
    return fade.start(change, HUMAN_VIEW_FADE);
  }
  function enterHumanView() {
    const human = active?.humanView;
    if (!human || savedOrbit || drone) return;
    switchHumanCamera(() => {
      if (active?.humanView !== human) return;
      intro.stop(); moment.stop(); focus.stop(); guide.snap(0); focusSize = null;
      orbit?.nudge(0); // Keep the exact previous orbit instead of resuming inertia.
      savedOrbit = orbit;
      humanObjects = human.objects ?? [human.object];
      for (const object of humanObjects) object.visible = false; // The camera is inside their head.
      orbit = createSceneOrbit({ position: human.position, target: human.target,
        rotateInPlace: true, lookUpLimit: 87, lookDownLimit: 75, turnPerWidth: Math.PI * 2 });
      if (humanBack) humanBack.hidden = false;
      applyFraming();
    });
  }

  const fade = createFadeTransition({ deferSwitch: true, setOpacity(value) {
    fadeLayer.style.opacity = String(value);
    fadeLayer.hidden = value <= 0;
    loop?.sync(); // also wakes navigation from a paused reading page
  } });

  function poseCamera() {
    if (!orbit) return;
    const film = watching && active?.watch?.shots;
    if (film) {
      const { position, target } = shotPose(film, watching.clock, active.watch.duration, orbit.distanceScale, reducedMotion());
      view.camera.up.set(0, 1, 0);
      view.camera.position.set(...position);
      view.camera.lookAt(...target);
      view.camera.updateMatrixWorld();
      return;
    }
    const planned = moment.apply(intro.apply(orbit.home?.() ?? orbit.pose(), orbit.distanceScale), orbit.distanceScale);
    const pose = orbit.home ? guide.apply(orbit, planned) : planned;
    const { position, target } = focus.apply(pose);
    view.camera.up.set(...(pose.up ?? [0, 1, 0]));
    view.camera.position.set(...position);
    view.camera.lookAt(...target);
    view.camera.updateMatrixWorld();
  }

  // Landscape keeps the scene's framing; portrait widens the view and steps back.
  function applyFraming() {
    if (!active || active.reading || ar.busy) return;
    const { framing, distanceScale } = adaptStoryFraming(active.config.framing, canvas.clientWidth / canvas.clientHeight, { subjectFraming: !savedOrbit && !drone });
    root.dataset.orientation = canvas.clientWidth < canvas.clientHeight ? 'portrait' : 'landscape';
    view.setSceneFrame(framing);
    orbit?.setDistanceScale(drone || savedOrbit ? 1 : distanceScale);
    savedOrbit?.setDistanceScale(distanceScale);
    drone?.resize();
    poseCamera();
  }
  new ResizeObserver(applyFraming).observe(canvas);

  const manager = createInteractiveSceneManager({
    fade,
    resolveScene(entry, index) {
      const started = debugFPS ? performance.now() : 0;
      const value = loader.load(entry, index);
      sceneMetrics = debugFPS ? { buildMs: performance.now() - started } : null;
      return value;
    },
    applyCamera(scene) {
      leaveHumanView(false);
      guide.snap(0);
      if (scene.reading) { orbit = null; return; }
      if (scene.config?.freeOrbit) {
        orbit = createFreeOrbit({ position: scene.position, target: scene.target, freeOrbit: scene.config.freeOrbit });
        return;
      }
      orbit = createSceneOrbit({
        position: scene.position,
        target: scene.target,
        turnLimit: scene.config?.turnLimit ?? null,
        turnRange: scene.config?.turnRange,
        rotateInPlace: scene.config?.rotateInPlace,
        lookUpLimit: scene.config?.lookUpLimit,
        lookDownLimit: scene.config?.lookDownLimit,
        orbitGround: scene.config?.orbitGround,
        tiltUp: scene.config?.tiltUp,
      });
    },
    onChange(scene, index, count, reason) {
      if (active?.ambient) audio.setListener(null);
      active = scene;
      firstRenderedScene = null;
      cancelWatchHint();
      watchHintPending = !series && Boolean(scene?.watch && !scene.reading && !drone && !reducedMotion());
      view.sceneChanged(); // also release old render lists when entering reading or clearing
      refreshARButton();
      badge.hide();
      taps.setScene(scene?.id ?? null, scene?.tapTargets ?? []);
      root.toggleAttribute('data-reading', Boolean(scene?.reading));
      readingPanel.hidden = !scene?.reading;
      stopWatching(false);
      fadeBack = 0;
      shadeWatch(0);
      labelWatch();
      if (!scene) { audio.setScore(null); syncPlayback(); return; }
      audio.setScore(scene.music ?? null);
      focus.stop();
      moment.stop();
      intro.setIntro(scene.config.intro);
      if (scene.reading) {
        intro.stop();
        readingPanel.scrollTop = 0;
        readingPanel.focus({ preventScroll: true });
      } else {
        readingContent.replaceChildren();
        applyFraming();
        if (drone) {
          drone.open(scene);
          root.dataset.drone = 'map';
        }
        if (series?.playing && reason === 'watch-series' && scene.watch) startWatching();
        else playIntro();
        const started = debugFPS ? performance.now() : 0;
        const prepared = !document.hidden && !pageSuspended && !ar.busy && !display.lost &&
          view.prepareScene(scene.scene, drone?.mapping ? drone.camera : null);
        if (debugFPS && sceneMetrics) sceneMetrics.shaderMs = prepared ? performance.now() - started : null;
      }
      showWords();
      nav.hidden = count < 2;
      counter.value = counter.textContent = `${index + 1} / ${count}`;
      const sceneUrl = new URL(location.href);
      sceneUrl.searchParams.set('story', storyId);
      sceneUrl.searchParams.set('scene', scene.id);
      if (sceneUrl.href !== location.href) history.replaceState(history.state, '', sceneUrl);
      labelSeries();
      syncPlayback();
    },
    onError(error) { console.error(error); fail(t('scene.failed')); },
  });

  // The story's own words, in the current language.
  function showWords() {
    if (story) {
      document.title = `${storyText(story)?.title ?? story.title} · Kids Story`;
      canvas.setAttribute('aria-label', storyText(story)?.canvasLabel ?? story.canvasLabel ?? story.title);
    }
    if (!active) return;
    const words = sceneText(story, active);
    cardTitle.textContent = words.title;
    // Description pages are opt-in scene data and do not navigate the scene.
    description.setScene(words.text, words.descriptionPages);
    if (words.reading) renderReading(readingContent, words.reading);
  }

  const pickHit = createSceneHitPicker(THREE, view.camera);
  const taps = createTapInteractions(THREE, {
    canvas,
    camera: view.camera,
    enabled: () => root.dataset.state === 'playing' && !document.hidden && !pageSuspended && !display.lost && !watching && !series && !ar.busy && Boolean(active) && !active.reading && !fade.active && !menuOpen() && !drone?.mapping,
    runAction(target, hit) {
      loop.boost();
      audio.unlock();
      const react = () => target.onTap(hit);
      if (!drone && (active?.humanView?.targetIds ?? [active?.humanView?.targetId]).includes(target.id)) { enterHumanView(); return; }
      // Human View keeps a fixed eye position, even when a dinosaur reacts.
      if (active?.directTap || savedOrbit) { intro.hurry(); react(); return; }
      // A target with a tap cinematic (`cinematic()` returns a plan, or null for a plain tap)
      // plays it from the current camera pose and back, while the reaction starts at once.
      const plan = reducedMotion() ? null : target.cinematic?.();
      if (plan && !drone) { intro.hurry(); focus.stop(); moment.setIntro(plan); moment.play(); react(); return; }
      // During the opening cinematic or with reduced motion the reaction starts at once.
      if (drone || intro.active || reducedMotion()) { intro.hurry(); react(); return; }
      // Otherwise the camera moves 30% toward the object (more for a small one), the
      // reaction plays, the camera goes back.
      const point = tapPoint(hit);
      focusOn(point, sizeOf(target.object, point), react);
    },
    onPan(dx, dy) { if (watching) return; loop.boost(); intro.hurry(); moment.hurry(); focus.release(); orbit?.drag(dx, canvas.clientWidth, dy, canvas.clientHeight); },
    // A tap on anything else in the scene (a tree, a house, the ground) still moves the
    // camera toward it, as for a tap target, only without a reaction.
    onMiss(tap) {
      loop.boost();
      intro.hurry();
      audio.unlock();
      if (!active || active.directTap || savedOrbit || drone || intro.active || moment.active || reducedMotion()) return;
      const hit = pickHit(active.scene, tap.bounds, tap.x, tap.y);
      if (hit) focusOn(hit.point, sizeOf(hit.object, hit.point));
    },
    // A double tap zooms in further (50%, more for a small object) on what the first
    // tap focused, without a second reaction. During a tap cinematic it does nothing
    // (no replay); otherwise (the opening, reduced motion, nothing in focus) it is a tap.
    onDoubleTap() {
      loop.boost();
      if (!active || active.directTap || savedOrbit || drone || reducedMotion()) return false;
      if (moment.active) return true;
      if (intro.active || !focus.active || !focusSize) return false;
      return focus.deepen(focusAmount({ ...focusSize, double: true }));
    },
  });
  canvas.addEventListener('pointerdown', () => {
    if (root.dataset.state !== 'playing' || picker.open) return;
    if (series) showSeriesControls();
    loop.boost();
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(name, () => orbit?.release());

  function fail(message) {
    if (series) { series.playing = false; showSeriesControls(false); }
    root.dataset.state = 'error';
    notice.hidden = false;
    notice.textContent = message;
    syncPlayback();
  }

  function syncPlayback() {
    const playing = root.dataset.state === 'playing' && !document.hidden && !pageSuspended &&
      !menuOpen() && !ar.busy && !display.lost;
    if (!playing) cancelWatchHint();
    const soundPlaying = playing && (!series || series.playing);
    if (audioPlaying !== soundPlaying) {
      audioPlaying = soundPlaying;
      audio.setPlaying(soundPlaying);
      watchNarration.setPlaying(soundPlaying);
      if (playing && !active?.reading) loop?.boost();
      if (!soundPlaying) {
        taps.cancel();
        orbit?.release();
        active?.ambient?.update(0, false);
      }
    }
    // AR and the puzzle own their render loop: keep their tap cues, but never gallery/hidden cues.
    audio.setARActive((ar.state === 'active' || puzzleOpen) && !document.hidden && !pageSuspended);
    loop?.sync();
  }

  function frame(stamp, dt, fps) {
    if (puzzleOpen) return;
    const before = active;
    const fading = fade.active;
    fade.update(dt);
    if (fading && !fade.active && series) {
      labelSeries();
      if (root.dataset.state === 'playing' && series.playing && active?.watch && !watching) { startWatching(); dt = 0; }
    }
    if (before !== active || fade.waitingForSwitch || !active || active.reading || root.dataset.state !== 'playing') return;
    const firstFrame = active !== firstRenderedScene;
    if (firstFrame) dt = 0;
    const turned = orbit?.update(dt), flying = intro.update(dt), moving = moment.update(dt), focusing = focus.update(dt);
    const guided = Boolean(orbit?.home) && guide.update(dt, intro.active || moment.active, orbit.atHome);
    if (turned || flying || moving || focusing || guided) poseCamera();
    updateWatch(dt);
    active?.update?.(dt);
    if (active?.ambient) {
      const listening = !document.hidden && !menuOpen() && root.dataset.state === 'playing' && (!series || series.playing);
      if (listening) {
        const camera = drone?.mapping ? drone.camera : view.camera;
        const elements = camera.matrixWorld.elements;
        audio.setListener(camera.position, {x: elements[0], z: elements[2]});
      }
      active.ambient.update(dt, listening);
    }
    const started = firstFrame && debugFPS ? performance.now() : 0;
    if (view.render(active.scene, true, drone?.mapping ? drone.camera : null)) {
      if (firstFrame) {
        firstRenderedScene = active;
        if (sceneMetrics) sceneMetrics.firstRenderMs = performance.now() - started;
        // Don't fast-forward a new scene after its cold build/first GPU upload.
        loop.resetClock();
        meter.reset();
        view.resetGraphicsSamples();
      }
      // Wait until the freshly rendered scene is fully revealed. The CSS delay
      // starts here, not while a scene is still loading or covered by a fade.
      if (watchHintPending && !fade.active && !watching && !menuOpen()) {
        watchHintPending = false;
        if (!reducedMotion()) replayButton.setAttribute('data-watch-hint', '');
      }
      meter.sample(stamp, view.readMetrics, active.scene, fps, sceneMetrics);
      view.sampleGraphics(stamp, fps === ACTIVE_FPS && !fade.active);
    }
  }

  loop = createRenderLoop({
    rate: boosted => storyFrameRate({
      playing: root.dataset.state === 'playing', visible: !document.hidden && !pageSuspended,
      menu: menuOpen(), ar: ar.busy, lost: display.lost, scene: Boolean(active),
      reading: active?.reading, transition: fade.active,
      busy: boosted || Boolean(watching) || fadeBack > 0 || intro.active || moment.active || focus.active || orbit?.moving || (orbit?.home && guide.level > 0),
    }),
    frame, onPause: () => { meter.reset(); view.resetGraphicsSamples(); },
  });

  async function openStory(id, sceneId = null) {
    if (ar.busy || !Object.hasOwn(stories, id)) return false;
    stopWatching(false);
    preloader?.pause();
    picker.close();
    if (id === storyId && root.dataset.state === 'playing' && (!sceneId || active?.id === sceneId)) { syncPlayback(); return true; }
    const request = loading = {};
    root.dataset.state = 'loading';
    syncPlayback();
    notice.hidden = false;
    notice.textContent = t('story.opening');
    const painted = afterPaint();
    try {
      const definition = (await (preloader ? preloader.loadStory(id) : stories[id].loadModule())).default;
      await painted;
      if (request !== loading) return false;
      const { sceneFactories } = definition.load();
      if (!Array.isArray(sceneFactories) || sceneFactories.length !== definition.scenes.length)
        throw new TypeError(`Story ${id} scene factories must match its metadata`);
      storyId = id;
      story = definition;
      arModels = definition.arModels ?? {};
      colorPages = definition.coloring ?? {};
      arText = definition.arText ?? {};
      const requested = sceneFactories.findIndex(entry => entry.id === sceneId);
      manager.mount(sceneFactories, Math.max(0, requested));
      if (!active || root.dataset.state === 'error') return false;
      rememberStory(id);
      root.dataset.state = 'playing';
      notice.hidden = true;
      syncPlayback();
      return true;
    } catch (error) {
      if (request !== loading) return false;
      console.error(error);
      fail(t('story.failed'));
      return false;
    }
  }

  function focusOn(point, size, action) {
    if (point && orbit?.home) ({ point, size } = nearFocus(view.camera.position.toArray(), point, size));
    focusSize = point ? size : null;
    focus.focus(point, action, { amount: focusAmount(size ?? {}) });
  }

  // How big a tapped object is (the radius around it) and how far the camera is from it.
  function sizeOf(object, point) {
    if (!object || !point) return null;
    focusBox.setFromObject(object);
    if (focusBox.isEmpty()) return null;
    const radius = focusBox.getBoundingSphere(focusSphere).radius;
    return { radius, distance: view.camera.position.distanceTo(focusPoint.fromArray(point)) };
  }

  // The center of what was tapped (its hit area or mesh), else the hit point.
  function tapPoint(hit) {
    if (orbit?.home && hit?.point) return hit.point.toArray(); // a free orbit stays outside what it turns round
    const object = hit?.object;
    const sphere = object?.geometry && (object.geometry.boundingSphere ?? (object.geometry.computeBoundingSphere(), object.geometry.boundingSphere));
    if (sphere) focusPoint.copy(sphere.center).applyMatrix4(object.matrixWorld);
    else if (hit?.point) focusPoint.copy(hit.point);
    else return null;
    return focusPoint.toArray();
  }

  // The opening cinematic: on every scene start and from the button on the story card.
  function playIntro() {
    taps.cancel();
    orbit?.release();
    leaveHumanView();
    focus.stop();
    focusSize = null;
    moment.stop();
    guide.snap(0);
    if (active?.reading) return;
    loop.boost();
    audio.resetTransient();
    active?.reset?.(); // the scene's own opening (its story actions) starts again with the camera
    if (active?.watch) { // a scene with a film has no opening cinematic
      intro.stop();
      orbit?.reset();
      if (watching) {
        active.watch.start();
        Object.assign(watching, { clock: 0, captions: watchCaptions(active.watch) });
        watchCaption.textContent = captionAt(watching.captions, 0);
        shadeWatch(0);
      }
      poseCamera();
      return;
    }
    intro.setIntro(active?.config.intro);
    if (drone || reducedMotion()) { intro.stop(); poseCamera(); return; }
    orbit?.reset();
    intro.play();
    guide.snap(1);
    poseCamera();
  }

  function warmGallery(preferred = null) {
    if (!preloader || !picker.open || purpose === 'games' || document.hidden || root.dataset.state === 'loading') { preloader?.pause(); return; }
    const visible = visibleStoryIds(pickerList);
    preloader.warm([preferred, storyId === null ? recentStory(stories) : null, ...visible].filter(id => id && id !== storyId));
  }
  // Keep the story fully covered and its playback suspended throughout a direct
  // activity launch. The same underlying scene remains available for its factory.
  function showActivityCover(entry) {
    activityEntry = entry;
    root.dataset.activityOpening = entry.mode;
    activityCover.hidden = false;
    activityMessage.textContent = t('activity.title') + '…';
    activityContinueAR.hidden = activityBack.hidden = true;
    syncPlayback();
  }
  function hideActivityCover(entry) {
    if (activityEntry !== entry) return;
    activityEntry = null;
    activityCover.hidden = true;
    delete root.dataset.activityOpening;
    syncPlayback();
  }
  function activityProblem(entry, words, retryAR = false) {
    if (activityEntry !== entry) return;
    activityMessage.textContent = t(words);
    activityContinueAR.hidden = !retryAR;
    activityBack.hidden = false;
    (retryAR ? activityContinueAR : activityBack).focus({ preventScroll: true });
  }
  async function launchActivity(entry) {
    if (activityEntry !== entry || entry.launching) return;
    entry.launching = true;
    showActivityCover(entry);
    try {
      if (entry.mode === 'ar') {
        if (!arSupported) arSupported = await checkARSupport();
        if (!arSupported) { activityProblem(entry, 'ar.unsupported'); return; }
        // WebXR may need a fresh user gesture after a cold story download; ask
        // for it on the activity cover, never expose the Complete Story page.
        if (globalThis.navigator?.userActivation?.isActive === false) {
          activityProblem(entry, 'activity.tapAR', true); return;
        }
        if (!await openAR()) { activityProblem(entry, 'ar.openError', true); return; }
      } else if (entry.mode === 'coloring') {
        const opened = await openColoring();
        if (!opened && !coloring?.mode) { activityProblem(entry, 'coloring.failed'); return; }
      } else if (entry.mode === 'puzzle') {
        if (!await openStoryPuzzle()) { activityProblem(entry, 'puzzle.failed'); return; }
        // The shared canvas has moved into the puzzle; let it draw before uncovering.
        await afterPaint();
      }
      hideActivityCover(entry);
    } catch (error) {
      console.error(error);
      activityProblem(entry, ({ ar: 'ar.openError', coloring: 'coloring.failed', puzzle: 'puzzle.failed' })[entry.mode] ?? 'story.failed', entry.mode === 'ar');
    } finally { entry.launching = false; }
  }
  activityContinueAR.addEventListener('click', () => { if (activityEntry) launchActivity(activityEntry); });
  activityBack.addEventListener('click', () => {
    const entry = activityEntry;
    if (!entry || entry.launching) return;
    openPicker(); // modal covers the story before the loading screen is removed
    hideActivityCover(entry);
  });
  /** A card opens its story; on the activity lists also what the reader came for. */
  async function choose(id) {
    if (activityEntry) return;
    // A mini game is a page of its own (minigames/catalog.js).
    if (purpose === 'games') { location.assign(new URL(games[id].page, location.href)); return; }
    audio.unlock();
    const wanted = purpose;
    if (wanted === 'watch') {
      if (!activities.watch?.[id] || !openSeries(id)) return;
      const run = series;
      const opened = await openStory(id, run.ids[0]);
      if (run !== series || !opened || purpose !== 'watch' || picker.open || root.inert) {
        if (run === series) leaveSeries();
        return;
      }
      if (!active?.watch) { leaveSeries(); fail(t('scene.failed')); return; }
      openedFor = wanted;
      playSeries();
      return;
    }
    leaveSeries();
    const scene = activities[purpose]?.[id];
    const entry = scene && wanted !== 'read' ? { mode: wanted, launching: false } : null;
    if (entry) showActivityCover(entry);
    // Reading a story that was only open for an activity starts at the beginning.
    const opened = await openStory(id, scene ?? (openedFor === 'read' ? null : stories[id].scenes[0].id));
    if (!opened || wanted !== purpose || picker.open || root.inert) {
      if (entry) {
        if (picker.open || root.inert || wanted !== purpose) hideActivityCover(entry);
        else activityProblem(entry, 'story.failed');
      }
      return;
    }
    openedFor = wanted;
    if (entry) await launchActivity(entry);
  }
  const gallery = createStoryGallery({
    list: pickerList, previous: $('#category-prev'), next: $('#category-next'), label: $('#story-category'),
    stories, games, current: () => storyId, select: choose, purpose: () => purpose, offers: () => (activities[purpose] ? Object.keys(activities[purpose]) : null),
    // On the activity lists a card with more than one says how many.
    note: id => {
      const count = counts[purpose]?.[id];
      return count ? t(`picker.${({ ar: 'models', coloring: 'pictures', puzzle: 'puzzles' })[purpose]}`, { count }) : null;
    },
    onRender: () => warmGallery(),
  });
  // Words written by the shell follow a new language; the page's own words are data-i18n.
  onLanguageChange(() => {
    translatePage(root);
    labelCardToggle();
    labelWatch();
    labelSeries();
    if (watching && active?.watch) {
      watching.captions = watchCaptions(active.watch);
      watchNarration.start(storyId, active.id, getLanguage(), () => watching?.clock ?? 0);
    }
    if (picker.open) gallery.render();
    showWords();
  });
  translatePage(root);
  labelCardToggle();
  function openPicker() {
    if (ar.busy || picker.open) return;
    if (series) pauseSeries();
    else stopWatching(true); // never leave a film half played behind the list
    pickerTitle.dataset.i18n = { watch: 'home.watch', ar: 'home.ar', coloring: 'home.coloring', puzzle: 'home.puzzle', games: 'home.minigames' }[purpose] ?? 'picker.title';
    pickerTitle.textContent = t(pickerTitle.dataset.i18n);
    picker.dataset.purpose = purpose;
    const focus = gallery.render();
    pickerClose.hidden = storyId === null; // The first choice cannot be skipped.
    taps.cancel();
    picker.showModal();
    syncPlayback();
    (focus ?? $('#category-next')).focus();
    warmGallery();
  }
  if (drone) {
    const selecting = () => Boolean(active && !active.reading && drone.mapping && !fade.active && !picker.open && root.dataset.state === 'playing');
    canvas.addEventListener('click', event => {
      if (selecting()) drone.choose(event.clientX, event.clientY);
    });
    canvas.addEventListener('keydown', event => {
      if (event.key !== 'Enter' || !selecting()) return;
      const bounds = canvas.getBoundingClientRect();
      drone.choose(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2);
      if (!$('#drone-start').hidden) $('#drone-start').focus();
    });
    $('#drone-copy').addEventListener('click', () => {
      if (selecting()) drone.copyCoordinates(navigator.clipboard);
    });
    $('#drone-start').addEventListener('click', () => {
      if (!selecting()) return;
      const start = drone.start();
      if (!start) return;
      orbit = createSceneOrbit(start);
      root.dataset.drone = 'camera';
      poseCamera();
    });
    $('#drone-map').addEventListener('click', () => {
      if (!active || active.reading || fade.active || picker.open) return;
      taps.cancel();
      drone.open(active);
      root.dataset.drone = 'map';
      canvas.focus();
    });
  }
  // Story simulation, drawing and sound follow the same foreground lifecycle.
  document.addEventListener('visibilitychange', syncPlayback);

  // Category changes, scroll and actual focus/hover replace (not append to)
  // the idle queue. A playing story never starts a speculative load.
  pickerList.addEventListener('scroll', () => warmGallery(), { passive: true });
  pickerList.addEventListener('focusin', event => warmGallery(event.target.closest?.('[data-story]')?.dataset.story));
  pickerList.addEventListener('pointerover', event => {
    if (event.pointerType === 'mouse') warmGallery(event.target.closest?.('[data-story]')?.dataset.story);
  });
  picker.addEventListener('close', () => { if (!picker.open) { preloader?.pause(); syncPlayback(); } });
  document.addEventListener('visibilitychange', () => warmGallery());
  picker.addEventListener('cancel', event => { if (storyId === null) event.preventDefault(); });
  pickerClose.addEventListener('click', () => picker.close());
  chooseButton.addEventListener('click', openPicker);
  homeButton.hidden = !onHome;
  homeButton.addEventListener('click', () => { picker.close(); onHome(); });
  /** Back from the homepage, for `next`: 'read', 'watch', 'ar', 'coloring', 'puzzle' or 'games'. */
  function enter(next) { if (next !== 'watch') leaveSeries(); purpose = next; openPicker(); }

  // The book button hides or shows the story text; the card keeps its buttons.
  cardToggle.addEventListener('click', () => {
    const open = card.dataset.collapsed === 'true';
    card.dataset.collapsed = String(!open);
    cardToggle.setAttribute('aria-expanded', String(open));
    labelCardToggle();
  });
  function labelCardToggle() {
    const label = t(card.dataset.collapsed === 'true' ? 'story.show' : 'story.hide');
    cardToggle.setAttribute('aria-label', label);
    cardToggle.title = label;
  }
  humanBack?.addEventListener('click', () => {
    if (savedOrbit) switchHumanCamera(() => { leaveHumanView(); applyFraming(); });
  });
  replayButton.addEventListener('click', () => {
    audio.unlock();
    if (root.dataset.state !== 'playing' || !active || fade.active) return;
    if (active.watch && !drone) startWatching();
    else playIntro();
  });
  function navigateScene(direction) {
    if (manager.navigate(direction)) { watchHintPending = false; cancelWatchHint(); taps.cancel(); orbit?.release(); }
  }
  prev.addEventListener('click', () => { if (!ar.busy && root.dataset.state === 'playing') navigateScene(-1); });
  next.addEventListener('click', () => { if (!ar.busy && root.dataset.state === 'playing') navigateScene(1); });
  addEventListener('blur', () => orbit?.release());
  addEventListener('keydown', event => {
    if (puzzleOpen) return;
    if (series) {
      if (!picker.open && !root.inert) {
        if (event.key === 'Escape') { event.preventDefault(); openPicker(); }
        else showSeriesControls();
      }
      return;
    }
    if (watching) { if (event.key === 'Escape') stopWatching(true); return; }
    if (root.dataset.state !== 'playing' || document.hidden || pageSuspended || display.lost || ar.busy || menuOpen() || fade.active || active?.reading || event.target.closest?.('button, input, textarea')) return;
    if (drone?.mapping && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      taps.cancel();
      loop.boost();
      intro.hurry();
      focus.release();
      orbit?.nudge(event.key === 'ArrowLeft' ? KEY_TURN : -KEY_TURN);
      poseCamera();
    } else if ((event.key === 'ArrowUp' || event.key === 'ArrowDown') && orbit?.home) {
      taps.cancel();
      loop.boost();
      intro.hurry();
      focus.release();
      orbit.nudge(0, event.key === 'ArrowUp' ? KEY_TURN : -KEY_TURN);
      poseCamera();
    } else if (event.key === 'PageUp' || event.key === 'PageDown') navigateScene(event.key === 'PageUp' ? -1 : 1);
  });

  // Deep links (?story=little-mermaid&scene=under-the-sea) skip the picker and resume the linked scene.
  const linked = url.searchParams.get('story');
  if (purpose === 'read' && Object.hasOwn(stories, linked)) await openStory(linked, url.searchParams.get('scene'));
  else { notice.hidden = true; openPicker(); }

  return {
    manager, view, audio, openStory, openPicker, enter,
    get storyId() { return storyId; }, get scene() { return active; }, get orbit() { return orbit; }, intro, focus, playIntro,
  };
}
