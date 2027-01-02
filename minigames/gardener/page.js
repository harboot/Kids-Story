import * as THREE from '../../vendor/three.module.min.js';
import { initLanguage, translatePage, t } from '../../core/i18n.js';
import { createRenderLoop } from '../../core/render-loop.js';
import { configureStoryRenderer, nativeAntialias } from '../../core/render-profile.js';
import { createGameAudio } from '../shared/audio.js';
import { applyPose, createCinema, createPush, FOV } from '../shared/cinema.js';
import { createStars } from '../shared/stars.js';
import { createGardenGame, ROUND_SECONDS, STARS, tapsNeeded } from './game.js';
import { buildGardenScene } from './scene.js';
import { DEMO, demoAt, FILMS, handAt, poses, TAP_PUSH, TAPS } from './films.js';
import { SOUNDS, SUNNY_GARDEN } from './sounds.js';

initLanguage(); translatePage(document);
document.title = t('gardener.title') + ' | HARBOOT';
const $ = id => document.getElementById(id);
const canvas = $('picture'), game = $('game'), cover = $('cover'), start = $('start'), timer = $('timer'), sound = $('sound');
const state = createGardenGame(), audio = createGameAudio({ sounds: SOUNDS, tune: SUNNY_GARDEN, onChange: updateSound });
let broken = false;
function updateSound() {
  const words = t(audio.muted ? 'sound.unmute' : 'sound.mute');
  sound.setAttribute('aria-pressed', String(audio.muted)); sound.setAttribute('aria-label', words); sound.title = words;
}
sound.addEventListener('click', () => audio.toggle()); updateSound();
function fail() {
  broken = true; cover.hidden = false; for (const id of ['how', 'skip', 'hand']) $(id).hidden = true;
  $('medal').textContent = '🌻'; $('heading').textContent = t('gardener.title'); $('message').textContent = t('display.failed');
  start.disabled = true; audio.pause();
}
try {
  const renderer = new THREE.WebGLRenderer({ canvas, powerPreference: 'high-performance', antialias: nativeAntialias({ touch: matchMedia('(pointer:coarse)').matches,
    nativeRatio: devicePixelRatio, width: canvas.clientWidth, height: canvas.clientHeight, memory: navigator.deviceMemory, cores: navigator.hardwareConcurrency }) });
  configureStoryRenderer(THREE, renderer);
  const world = buildGardenScene(THREE), { scene, anchors } = world;
  const camera = new THREE.PerspectiveCamera(FOV, 1, .5, 260), hand = $('hand'), count = $('count'), caption = $('watch-caption'), skip = $('skip');
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const show = Array(9).fill(0); // what a film draws
  let ending = null;
  const cinema = createCinema(camera, { films: FILMS, poses, calm: () => calm.matches,
    onCaption(key) { caption.hidden = !key; if (key) caption.textContent = t(key); },
    onCue(name) { audio.play(name); world.effect(name); },
    onEnd(kind) {
      skip.hidden = true; hand.hidden = true;
      if (kind === 'intro') begin();
      else if (kind !== 'back') { ending = { kind, time: cinema.time }; showResult(); }
    } });
  function draw() {
    if (scene.userData.liveShadows) renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
  }
  const stars = createStars({ name: 'gardener', goals: STARS, onStar() { audio.play('sparkle'); world.effect('sparkle'); } });
  const push = createPush({ amount: TAP_PUSH, calm: () => calm.matches }), playSpot = new THREE.Vector3();
  const buttons = anchors.map((_, i) => {
    const el = document.createElement('button'); el.type = 'button'; el.className = 'target'; el.disabled = true;
    el.addEventListener('click', () => {
      const what = state.tap(i); if (!what) return;
      world.react(i, what); push.to(anchors[i], playSpot);
      audio.play(what === 'happy' ? 'giggle' : ['bloom', 'pour2', 'pour1'][tapsNeeded(state.dry[i])]);
      syncHud();
    });
    $('targets').append(el); return el;
  });
  const before = Array(9).fill(0);
  function gameSound() {
    state.dry.forEach((dry, i) => {
      if (dry && !before[i]) audio.play('thirsty');
      if (dry >= 1 && before[i] < 1 && state.state === 'playing') audio.play('wither');
      before[i] = dry;
    });
  }
  const p = new THREE.Vector3();
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    const aspect = w / h;
    camera.aspect = aspect; camera.updateProjectionMatrix();
    renderer.setDrawingBufferSize(w, h, Math.min(devicePixelRatio || 1, 1.5));
    world.place(aspect);
    placeTargets();
    cinema.frame(aspect); placeHand();
    if (!document.hidden && !broken) draw();
  }
  // Tap areas belong to the playing pose, whatever a film shows right now, and follow the flowers while
  // a tap holds the camera closer. Each one reaches exactly to its neighbours, so a tap between two
  // flowers still waters one. Leaves the camera there.
  function placeTargets() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    applyPose(camera, poses(camera.aspect).play); playSpot.copy(camera.position);
    camera.position.add(push.offset); camera.updateMatrixWorld();
    const at = anchors.map(anchor => { p.copy(anchor).project(camera); return { x: (p.x * .5 + .5) * w, y: (.5 - p.y * .5) * h }; });
    buttons.forEach((button, i) => {
      const row = Math.floor(i / 3) * 3, column = i % 3;
      Object.assign(button.style, { left: at[i].x + 'px', top: at[i].y + 'px',
        width: (at[row + 1].x - at[row].x) + 'px', height: ((at[column + 6].y - at[column].y) / 2) + 'px' });
    });
  }
  function placeHand() {
    const press = cinema.kind === 'intro' ? handAt(cinema.time) : null;
    hand.hidden = !press?.visible; if (hand.hidden) return;
    const { x, y } = p.copy(anchors[DEMO]).project(camera);
    hand.style.left = ((x * .5 + .5) * canvas.clientWidth) + 'px'; hand.style.top = ((.5 - y * .5) * canvas.clientHeight) + 'px';
    hand.style.setProperty('--press', press.press.toFixed(3));
    const label = press.count === TAPS.length && cinema.time > TAPS.at(-1) + .35 ? '✓' : press.count ? String(press.count) : '';
    if (count.textContent !== label) { count.textContent = label; count.hidden = !label; count.style.animation = 'none'; void count.offsetWidth; count.style.animation = ''; }
  }
  function syncHud() {
    const secs = String(Math.ceil(ROUND_SECONDS - state.time));
    if (timer.textContent !== secs) timer.textContent = secs;
    stars.show(state.revived);
    buttons.forEach((button, i) => {
      const needs = tapsNeeded(state.dry[i]), disabled = state.state !== 'playing';
      if (button.disabled !== disabled) button.disabled = disabled;
      if (button.dataset.needs !== String(needs)) { button.dataset.needs = needs; button.setAttribute('aria-label', t(needs ? 'gardener.thirsty' : 'gardener.target', { number: i + 1, count: needs })); }
    });
  }
  function film(kind) {
    audio.duck(kind !== 'back'); ending = null; game.dataset.phase = kind; cover.hidden = true; skip.hidden = kind === 'back'; cinema.play(kind);
  }
  function begin() {
    state.start(); world.reset(); show.fill(0); before.fill(0); ending = null; game.dataset.phase = 'play'; audio.duck(false); syncHud();
  }
  function showResult() {
    cover.hidden = false; $('how').hidden = false; stars.result(state.revived);
    $('action').textContent = t('minigame.replay'); $('start-icon').src = '../../assets/icons/navigation/replay.webp';
    start.disabled = false; start.focus({ preventScroll: true });
  }
  const loop = createRenderLoop({
    rate: () => !document.hidden && !broken && (state.state === 'playing' || cinema.kind) ? 60 : 0,
    frame(stamp, dt) {
      if (cinema.kind) {
        cinema.update(dt);
        if (cinema.kind === 'intro') { show[DEMO] = demoAt(cinema.time); placeHand(); }
      }
      if (state.state === 'playing') {
        // The short glide back to the playing pose gives no time away.
        if (!cinema.kind) state.step(dt);
        syncHud(); gameSound();
        if (state.state !== 'playing') {
          // The film of a round that missed its goal always has a few thirsty flowers for the rain.
          state.dry.forEach((dry, i) => { show[i] = state.state === 'lost' && i % 3 === 1 ? Math.max(dry, .7) : dry; });
          push.release(); film(state.state);
        }
      }
      if (push.update(dt)) {
        placeTargets();
        // A film that is running keeps its own camera, with the rest of the push on top.
        if (cinema.kind) { cinema.frame(camera.aspect); camera.position.add(push.offset); camera.updateMatrixWorld(); }
      }
      const closing = cinema.kind === 'won' || cinema.kind === 'lost' ? { kind: cinema.kind, time: cinema.time } : ending;
      world.update(state.state === 'playing' ? state.dry : show, dt, closing);
      draw();
    },
  });
  // The opening plays before the first game and from How to play; a replay starts at once.
  let learned = false;
  function launch(intro) {
    audio.unlock(); state.reset(); world.reset(); show.fill(0); push.reset(); placeTargets(); learned = true;
    if (intro) film('intro'); else { film('back'); begin(); }
    syncHud(); loop.resetClock(); loop.sync();
  }
  start.addEventListener('click', () => launch(!learned));
  $('how').addEventListener('click', () => launch(true));
  skip.addEventListener('click', () => {
    cinema.skip();
    // The loop rests behind the result card: draw the last picture of the film.
    if (ending) { for (let i = 0; i < 12; i++) world.update(show, .1, ending); draw(); }
  });
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); fail(); loop.stop(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) audio.pause(); else audio.resume(); loop.sync(); });
  window.addEventListener('pagehide', () => { loop.stop(); audio.pause(); });
  window.addEventListener('pageshow', () => { audio.resume(); loop.sync(); });
  new ResizeObserver(resize).observe(canvas);
  cinema.frame(1, 'wide'); renderer.shadowMap.needsUpdate = true; world.update(show, .016); resize(); syncHud(); start.disabled = false;
  audio.prepare();
} catch (error) { console.error(error); fail(); }
