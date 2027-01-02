import * as THREE from '../../vendor/three.module.min.js';
import { initLanguage, translatePage, t } from '../../core/i18n.js';
import { createRenderLoop } from '../../core/render-loop.js';
import { configureStoryRenderer, nativeAntialias } from '../../core/render-profile.js';
import { createGameAudio } from '../shared/audio.js';
import { applyPose, createCinema, FOV } from '../shared/cinema.js';
import { DROP, FILMS, handAt, isTall, poses } from './films.js';
import { createCleanupGame, GOAL, ROUND_SECONDS } from './game.js';
import { buildCleanupScene } from './scene.js';
import { SCALE, SOUNDS, TIDY_MARCH } from './sounds.js';

initLanguage(); translatePage(document);
document.title = t('cleanup.title') + ' | HARBOOT';
const $ = id => document.getElementById(id);
const canvas = $('picture'), game = $('game'), cover = $('cover'), start = $('start'), fill = $('fill'), gauge = $('gauge'), tally = $('tally'), timer = $('timer'), sound = $('sound');
const audio = createGameAudio({ sounds: SOUNDS, tune: TIDY_MARCH, onChange: updateSound });
let failed = false;
function updateSound() {
  const words = t(audio.muted ? 'sound.unmute' : 'sound.mute');
  sound.setAttribute('aria-pressed', String(audio.muted)); sound.setAttribute('aria-label', words); sound.title = words;
}
sound.addEventListener('click', () => audio.toggle()); updateSound();
function fail() {
  failed = true; cover.hidden = false; $('how').hidden = true; $('skip').hidden = true; $('hand').hidden = true;
  $('medal').textContent = '🧸'; $('heading').textContent = t('cleanup.title'); $('message').textContent = t('display.failed');
  start.disabled = true;
}
try {
  const renderer = new THREE.WebGLRenderer({ canvas, powerPreference: 'high-performance', antialias: nativeAntialias({ touch: matchMedia('(pointer:coarse)').matches, nativeRatio: devicePixelRatio,
    width: canvas.clientWidth, height: canvas.clientHeight, memory: navigator.deviceMemory, cores: navigator.hardwareConcurrency }) });
  configureStoryRenderer(THREE, renderer);
  const world = buildCleanupScene(THREE);
  const camera = new THREE.PerspectiveCamera(FOV, 1, .5, 420), hand = $('hand'), caption = $('watch-caption'), skip = $('skip'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  let streak = 0, ending = null, learned = false;
  const state = createCleanupGame({ on(name, detail) {
    world.event(name, detail);
    if (name === 'store') { audio.play('store' + (streak++ % SCALE.length + 1)); if (detail.saved === GOAL) { audio.play('sparkle'); world.event('cheer'); } } else audio.play(name);
    if (name === 'wrong') streak = 0;
  } });
  const cinema = createCinema(camera, { films: FILMS, poses, calm: () => calm.matches,
    onCaption(key) { caption.hidden = !key; if (key) caption.textContent = t(key); },
    onCue(name) { audio.play(name); world.event(name); },
    onEnd(kind) {
      skip.hidden = true; hand.hidden = true;
      if (kind === 'intro') begin();
      else if (kind !== 'back') { ending = { kind, time: cinema.time }; showResult(); }
    } });

  // One finger drags one toy. Let go over a box, or anywhere else and the toy goes home.
  let finger = null, x = 0, y = 0;
  function point(event) { const r = canvas.getBoundingClientRect(); x = (event.clientX - r.left) / r.width * 2 - 1; y = 1 - (event.clientY - r.top) / r.height * 2; }
  function letGo(over) { finger = null; game.dataset.holding = 'false'; state.drop(over); syncHud(); }
  canvas.addEventListener('pointerdown', event => {
    if (finger !== null || state.state !== 'playing' || event.button) return;
    point(event); const toy = world.pick(x, y, camera);
    if (toy === null || !state.take(toy)) return;
    finger = event.pointerId; game.dataset.holding = 'true'; world.carry(x, y, camera);
    try { canvas.setPointerCapture(finger); } catch { /* already gone */ }
  });
  canvas.addEventListener('pointermove', event => { if (event.pointerId === finger) { point(event); world.carry(x, y, camera); } });
  canvas.addEventListener('pointerup', event => { if (event.pointerId === finger) { point(event); letGo(world.boxUnder(x, y, camera)); } });
  for (const type of ['pointercancel', 'lostpointercapture']) canvas.addEventListener(type, event => { if (event.pointerId === finger) letGo(null); });

  const p = new THREE.Vector3();
  let upright = null;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    const aspect = w / h;
    camera.aspect = aspect; camera.updateProjectionMatrix();
    renderer.setDrawingBufferSize(w, h, Math.min(devicePixelRatio || 1, 1.5));
    if (upright !== isTall(aspect)) world.place(upright = isTall(aspect));
    cinema.frame(aspect); placeHand();
    if (!document.hidden && !failed) draw(0);
  }
  function placeHand() {
    const pose = cinema.kind === 'intro' ? handAt(cinema.time) : null;
    hand.hidden = !pose?.visible; if (hand.hidden) return;
    const at = p.copy(world.toys[world.demo].position); at.y += .5; at.project(camera);
    // Once it has let go, the hand stays over the box.
    if (cinema.time < DROP) { hand.style.left = ((at.x * .5 + .5) * canvas.clientWidth) + 'px'; hand.style.top = ((.5 - at.y * .5) * canvas.clientHeight) + 'px'; }
    hand.style.setProperty('--press', pose.press.toFixed(3));
  }
  function syncHud() {
    const words = state.saved >= GOAL ? state.saved + ' ⭐' : state.saved + '/' + GOAL;
    if (tally.textContent !== words) { tally.textContent = words; fill.style.width = Math.min(1, state.saved / GOAL) * 100 + '%'; gauge.setAttribute('aria-valuenow', Math.min(GOAL, state.saved)); }
    const left = String(Math.ceil(ROUND_SECONDS - state.time));
    if (timer.textContent !== left) { timer.textContent = left; game.dataset.hurry = String(state.state === 'playing' && left <= 5); }
  }
  function draw(dt) {
    world.update(dt, cinema.kind && cinema.kind !== 'back' ? { kind: cinema.kind, time: cinema.time } : ending);
    if (world.scene.userData.liveShadows || !dt) renderer.shadowMap.needsUpdate = true;
    renderer.render(world.scene, camera);
  }
  function film(kind) { audio.duck(kind !== 'back'); ending = null; game.dataset.phase = kind; cover.hidden = true; skip.hidden = kind === 'back'; cinema.play(kind); }
  function begin() { state.start(); world.reset(state); streak = 0; ending = null; game.dataset.phase = 'play'; audio.duck(false); syncHud(); }
  function showResult() {
    const won = state.state === 'won';
    cover.hidden = false; $('how').hidden = false; $('medal').textContent = won ? '⭐ ⭐ ⭐' : '🐶 🧸';
    $('heading').textContent = t(won ? 'cleanup.won' : 'cleanup.lost'); $('message').textContent = t(won ? 'cleanup.all' : 'cleanup.some', { count: state.saved, goal: GOAL });
    $('action').textContent = t('minigame.replay'); $('start-icon').src = '../../assets/icons/navigation/replay.webp';
    start.disabled = false; start.focus({ preventScroll: true });
  }
  const loop = createRenderLoop({
    rate: () => !document.hidden && !failed && (state.state === 'playing' || cinema.kind) ? 60 : 0,
    frame(stamp, dt) {
      if (cinema.kind) { cinema.update(dt); placeHand(); }
      if (state.state === 'playing') {
        // The short glide back to the playing pose gives no time away.
        if (!cinema.kind) state.step(dt);
        syncHud();
        if (state.state !== 'playing') { finger = null; game.dataset.holding = 'false'; film(state.state); }
      }
      draw(dt);
    },
  });
  // The opening plays before the first game and from How to play; a replay starts at once.
  function launch(intro) {
    audio.unlock(); state.reset(); world.reset(state); learned = true; finger = null;
    if (intro) film('intro'); else { film('back'); begin(); }
    syncHud(); loop.resetClock(); loop.sync();
  }
  start.addEventListener('click', () => launch(!learned));
  $('how').addEventListener('click', () => launch(true));
  skip.addEventListener('click', () => {
    cinema.skip();
    if (ending) draw(0); // the loop rests behind the result card
  });
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); fail(); loop.stop(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) audio.pause(); else audio.resume(); loop.sync(); });
  addEventListener('pagehide', () => { loop.stop(); audio.pause(); });
  addEventListener('pageshow', () => { audio.resume(); loop.sync(); });
  new ResizeObserver(resize).observe(canvas);
  cinema.frame(1, 'wide'); world.reset(state); resize(); syncHud(); start.disabled = false;
  audio.prepare();
} catch (error) { console.error(error); fail(); }
