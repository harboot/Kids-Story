import * as THREE from '../../vendor/three.module.min.js';
import { initLanguage, translatePage, t } from '../../core/i18n.js';
import { createRenderLoop } from '../../core/render-loop.js';
import { configureStoryRenderer, nativeAntialias } from '../../core/render-profile.js';
import { createGameAudio } from '../shared/audio.js';
import { applyPose, createCinema, FOV, HALF } from '../shared/cinema.js';
import { demoAt, FILMS, handAt, perchHeight, poses } from './cinema.js';
import { CHANCES, createEggGame, GOAL } from './game.js';
import { buildEggScene } from './scene.js';
import { FARM_DAY, SCALE, SOUNDS } from './sounds.js';

initLanguage(); translatePage(document);
document.title = t('eggs.title') + ' | HARBOOT';
const $ = id => document.getElementById(id);
const canvas = $('picture'), game = $('game'), cover = $('cover'), start = $('start'), fill = $('fill'), gauge = $('gauge'), tally = $('tally'), chances = $('chances'), sound = $('sound');
const audio = createGameAudio({ sounds: SOUNDS, tune: FARM_DAY, onChange: updateSound });
let failed = false;
function updateSound() {
  const words = t(audio.muted ? 'sound.unmute' : 'sound.mute');
  sound.setAttribute('aria-pressed', String(audio.muted)); sound.setAttribute('aria-label', words); sound.title = words;
}
sound.addEventListener('click', () => audio.toggle()); updateSound();
function fail() {
  failed = true; cover.hidden = false; $('how').hidden = true; $('skip').hidden = true; $('hand').hidden = true;
  $('medal').textContent = '🥚'; $('heading').textContent = t('eggs.title'); $('message').textContent = t('display.failed');
  start.disabled = true;
}
try {
  const renderer = new THREE.WebGLRenderer({ canvas, powerPreference: 'high-performance', antialias: nativeAntialias({ touch: matchMedia('(pointer:coarse)').matches, nativeRatio: devicePixelRatio,
    width: canvas.clientWidth, height: canvas.clientHeight, memory: navigator.deviceMemory, cores: navigator.hardwareConcurrency }) });
  configureStoryRenderer(THREE, renderer);
  const world = buildEggScene(THREE);
  const camera = new THREE.PerspectiveCamera(FOV, 1, .5, 420), hand = $('hand'), caption = $('watch-caption'), skip = $('skip'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  let streak = 0, ending = null, learned = false;
  const state = createEggGame({ on(name, detail) {
    world.event(name, detail);
    if (name === 'warn') audio.play('cluck');
    if (name === 'lay') audio.play('lay');
    if (name === 'catch') { audio.play('catch' + (streak % SCALE.length + 1)); streak++; }
    if (name === 'break') { audio.play('crack'); streak = 0; }
  } });
  const cinema = createCinema(camera, { films: FILMS, poses, calm: () => calm.matches,
    onCaption(key) { caption.hidden = !key; if (key) caption.textContent = t(key); },
    onCue(name) {
      audio.play(name);
      const demo = cinema.kind === 'intro' ? demoAt(cinema.time) : null;
      if (demo && name === 'catch1') world.event('catch', { x: demo.basket }); else if (demo || name !== 'lay') world.event(name);
    },
    onEnd(kind) {
      skip.hidden = true; hand.hidden = true;
      if (kind === 'intro') begin();
      else if (kind !== 'back') { ending = { kind, time: cinema.time }; showResult(); }
    } });

  // Drag anywhere: the basket goes under the finger. A mouse moves it without pressing.
  const held = new Set();
  let perPixel = 1;
  const point = event => state.move((event.clientX - canvas.getBoundingClientRect().left - canvas.clientWidth / 2) * perPixel);
  let finger = null;
  canvas.addEventListener('pointerdown', event => { finger = event.pointerId; try { canvas.setPointerCapture(finger); } catch { /* already gone */ } point(event); });
  canvas.addEventListener('pointermove', event => { if (event.pointerType === 'mouse' || event.pointerId === finger) point(event); });
  for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, event => { if (event.pointerId === finger) finger = null; });
  const ARROWS = { ArrowLeft: -1, ArrowRight: 1 };
  addEventListener('keydown', event => { if (ARROWS[event.key] && state.state === 'playing') { event.preventDefault(); held.add(event.key); } });
  addEventListener('keyup', event => held.delete(event.key));
  addEventListener('blur', () => held.clear());

  const p = new THREE.Vector3(), rim = new THREE.Vector3();
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    const aspect = w / h;
    camera.aspect = aspect; camera.updateProjectionMatrix();
    renderer.setDrawingBufferSize(w, h, Math.min(devicePixelRatio || 1, 1.5));
    world.setHeight(perchHeight(aspect)); renderer.shadowMap.needsUpdate = true;
    // How far one pixel reaches at the basket, seen from the playing pose.
    applyPose(camera, poses(aspect).play);
    perPixel = 2 * HALF * -rim.set(0, 1, 0).applyMatrix4(camera.matrixWorldInverse).z / h;
    cinema.frame(aspect); placeHand();
    if (!document.hidden && !failed) draw(0);
  }
  function placeHand() {
    const pose = cinema.kind === 'intro' ? handAt(cinema.time) : null;
    hand.hidden = !pose?.visible; if (hand.hidden) return;
    const { x, y } = p.set(demoAt(cinema.time).basket, .45, .9).project(camera);
    hand.style.left = ((x * .5 + .5) * canvas.clientWidth) + 'px'; hand.style.top = ((.5 - y * .5) * canvas.clientHeight) + 'px';
    hand.style.setProperty('--press', pose.press.toFixed(3));
  }
  function syncHud() {
    const words = state.caught + '/' + GOAL;
    if (tally.textContent !== words) { tally.textContent = words; fill.style.width = state.caught / GOAL * 100 + '%'; gauge.setAttribute('aria-valuenow', state.caught); }
    const left = CHANCES - state.broken;
    if (chances.dataset.left !== String(left)) {
      chances.dataset.left = String(left); chances.setAttribute('aria-label', t('eggs.chances', { count: left }));
      [...chances.children].forEach((heart, i) => heart.classList.toggle('gone', i >= left));
    }
  }
  function draw(dt) {
    const film = cinema.kind === 'won' || cinema.kind === 'lost' ? { kind: cinema.kind, time: cinema.time } : ending;
    world.update(cinema.kind === 'intro' ? demoAt(cinema.time) : state, dt, film);
    renderer.render(world.scene, camera);
  }
  function film(kind) { audio.duck(kind !== 'back'); ending = null; game.dataset.phase = kind; cover.hidden = true; skip.hidden = kind === 'back'; cinema.play(kind); }
  function begin() { state.start(); world.reset(); streak = 0; held.clear(); ending = null; game.dataset.phase = 'play'; audio.duck(false); syncHud(); }
  function showResult() {
    const won = state.state === 'won';
    cover.hidden = false; $('how').hidden = false; $('medal').textContent = won ? '⭐ ⭐ ⭐' : '🐔 🥚';
    $('heading').textContent = t(won ? 'eggs.won' : 'eggs.lost'); $('message').textContent = t(won ? 'eggs.caught' : 'eggs.some', { count: state.caught });
    $('action').textContent = t('minigame.replay'); $('start-icon').src = '../../assets/icons/navigation/replay.webp';
    start.disabled = false; start.focus({ preventScroll: true });
  }
  const loop = createRenderLoop({
    rate: () => !document.hidden && !failed && (state.state === 'playing' || cinema.kind) ? 60 : 0,
    frame(stamp, dt) {
      if (cinema.kind) { cinema.update(dt); placeHand(); }
      // The camera's short way back to the playing pose runs while the game has begun.
      if (state.state === 'playing') {
        const push = [...held].reduce((sum, key) => sum + ARROWS[key], 0);
        if (push) state.move(state.goal + push * 10 * dt);
        state.step(dt); syncHud();
        if (state.state !== 'playing') film(state.state);
      }
      draw(dt);
    },
  });
  // The opening plays before the first game and from How to play; a replay starts at once.
  function launch(intro) {
    audio.unlock(); state.reset(); world.reset(); learned = true;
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
  cinema.frame(1, 'wide'); resize(); syncHud(); start.disabled = false;
  audio.prepare();
} catch (error) { console.error(error); fail(); }
