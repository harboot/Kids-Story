import * as THREE from '../../vendor/three.module.min.js';
import { initLanguage, translatePage, t } from '../../core/i18n.js';
import { createRenderLoop } from '../../core/render-loop.js';
import { configureStoryRenderer, nativeAntialias } from '../../core/render-profile.js';
import { createGameAudio } from '../shared/audio.js';
import { applyPose, createCinema, FOV } from '../shared/cinema.js';
import { createStars } from '../shared/stars.js';
import { BENCH, DEMO, demoAt, FILMS, handAt, poses, trayX } from './films.js';
import { createFeedingGame, FOODS, ROUND_SECONDS, STARS } from './game.js';
import { buildAnimalScene } from './scene.js';
import { BARN_DINNER, SCALE, SOUNDS } from './sounds.js';

initLanguage(); translatePage(document);
document.title = t('animals.title') + ' | HARBOOT';
const $ = id => document.getElementById(id);
const canvas = $('picture'), game = $('game'), cover = $('cover'), start = $('start'), timer = $('timer'), sound = $('sound');
const audio = createGameAudio({ sounds: SOUNDS, tune: BARN_DINNER, onChange: updateSound });
const FOOD_WORDS = { greens: 'animals.greens', grain: 'animals.grain', grass: 'animals.grass', fish: 'animals.fish' };
let failed = false;
function updateSound() {
  const words = t(audio.muted ? 'sound.unmute' : 'sound.mute');
  sound.setAttribute('aria-pressed', String(audio.muted)); sound.setAttribute('aria-label', words); sound.title = words;
}
sound.addEventListener('click', () => audio.toggle()); updateSound();
function fail() {
  failed = true; cover.hidden = false; for (const id of ['how', 'skip', 'hand']) $(id).hidden = true;
  $('medal').textContent = '🐾'; $('heading').textContent = t('animals.title'); $('message').textContent = t('display.failed');
  start.disabled = true; audio.pause();
}
try {
  const renderer = new THREE.WebGLRenderer({ canvas, powerPreference: 'high-performance', antialias: nativeAntialias({ touch: matchMedia('(pointer:coarse)').matches, nativeRatio: devicePixelRatio,
    width: canvas.clientWidth, height: canvas.clientHeight, memory: navigator.deviceMemory, cores: navigator.hardwareConcurrency }) });
  configureStoryRenderer(THREE, renderer);
  const world = buildAnimalScene(THREE);
  const camera = new THREE.PerspectiveCamera(FOV, 1, .5, 420), hand = $('hand'), caption = $('watch-caption'), skip = $('skip'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  let streak = 0, ending = null, learned = false;
  const stars = createStars({ name: 'animals', goals: STARS, onStar() { audio.play('sparkle'); world.event('cheer'); } });
  const state = createFeedingGame({ on(name, { visitor }) {
    if (name === 'hello') audio.play(visitor.kind);
    if (name === 'right') { world.event('right'); audio.play('yum' + (streak % SCALE.length + 1)); streak++; }
    if (name === 'wrong') { audio.play('toss'); audio.play('nope'); streak = 0; }
  } });
  const cinema = createCinema(camera, { films: FILMS, poses, calm: () => calm.matches,
    onCaption(key) { caption.hidden = !key; if (key) caption.textContent = t(key); },
    onCue(name) { audio.play(name); world.event(name); },
    onEnd(kind) {
      skip.hidden = true; hand.hidden = true;
      if (kind === 'intro') begin();
      else if (kind !== 'back') { ending = { kind, time: cinema.time }; showResult(); }
    } });
  // A food goes off as soon as a finger touches it: small hands often slide before they let go.
  const buttons = FOODS.map(food => {
    const el = document.createElement('button'); el.type = 'button'; el.className = 'target'; el.disabled = true; el.setAttribute('aria-label', t(FOOD_WORDS[food]));
    el.addEventListener('pointerdown', event => { if (event.button === 0) state.feed(food); });
    el.addEventListener('click', event => { if (event.detail === 0) state.feed(food); }); // keyboard and screen readers
    $('targets').append(el); return el;
  });
  const p = new THREE.Vector3();
  const screen = (x, y, z) => { p.set(x, y, z).project(camera); return { x: (p.x * .5 + .5) * canvas.clientWidth, y: (.5 - p.y * .5) * canvas.clientHeight }; };
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    camera.aspect = w / h; camera.updateProjectionMatrix();
    renderer.setDrawingBufferSize(w, h, Math.min(devicePixelRatio || 1, 1.5)); renderer.shadowMap.needsUpdate = true;
    // Tap areas belong to the playing pose, whatever a film shows right now, and touch each other.
    applyPose(camera, poses(camera.aspect).play);
    buttons.forEach((button, i) => {
      const x = trayX(i), a = screen(x - BENCH.step / 2, BENCH.y + 1.35, BENCH.z), b = screen(x + BENCH.step / 2, -.25, BENCH.z + .7);
      Object.assign(button.style, { left: a.x + 'px', top: a.y + 'px', width: (b.x - a.x) + 'px', height: (b.y - a.y) + 'px' });
    });
    cinema.frame(camera.aspect); placeHand();
    if (!document.hidden && !failed) draw(0);
  }
  function placeHand() {
    const pose = cinema.kind === 'intro' ? handAt(cinema.time) : null;
    hand.hidden = !pose?.visible; if (hand.hidden) return;
    const { x, y } = screen(trayX(FOODS.indexOf(DEMO)), BENCH.y + .5, BENCH.z + .4);
    hand.style.left = x + 'px'; hand.style.top = y + 'px'; hand.style.setProperty('--press', pose.press.toFixed(3));
  }
  function syncHud() {
    stars.show(state.fed);
    const left = String(Math.ceil(ROUND_SECONDS - state.time)); if (timer.textContent !== left) timer.textContent = left;
    const off = state.state !== 'playing'; for (const button of buttons) if (button.disabled !== off) button.disabled = off;
  }
  function draw(dt) {
    const film = cinema.kind === 'won' || cinema.kind === 'lost' ? { kind: cinema.kind, time: cinema.time } : ending;
    world.update(cinema.kind === 'intro' ? demoAt(cinema.time) : state, dt, film);
    renderer.render(world.scene, camera);
  }
  function film(kind) { audio.duck(kind !== 'back'); ending = null; game.dataset.phase = kind; cover.hidden = true; skip.hidden = kind === 'back'; cinema.play(kind); }
  function begin() { state.start(); world.reset(); streak = 0; ending = null; game.dataset.phase = 'play'; audio.duck(false); syncHud(); }
  function showResult() {
    cover.hidden = false; $('how').hidden = false; stars.result(state.fed);
    $('action').textContent = t('minigame.replay'); $('start-icon').src = '../../assets/icons/navigation/replay.webp';
    start.disabled = false; start.focus({ preventScroll: true });
  }
  const loop = createRenderLoop({
    rate: () => !document.hidden && !failed && (state.state === 'playing' || cinema.kind) ? 60 : 0,
    frame(stamp, dt) {
      if (cinema.kind) { cinema.update(dt); placeHand(); }
      // The camera's short way back to the playing pose runs while the game has begun.
      if (state.state === 'playing') { state.step(dt); syncHud(); if (state.state !== 'playing') film(state.state); }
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
