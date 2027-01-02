import * as THREE from '../../vendor/three.module.min.js';
import { initLanguage, translatePage, t } from '../../core/i18n.js';
import { createRenderLoop } from '../../core/render-loop.js';
import { configureStoryRenderer, nativeAntialias } from '../../core/render-profile.js';
import { applyPose, createCinema, FOV } from '../shared/cinema.js';
import { carPlace, createTrafficGame, ROUND_SECONDS, WIN_CARS } from './game.js';
import { buildTrafficScene } from './scene.js';
import { createTrafficAudio } from './audio.js';
import { DEMO, DEMO_PLAN, FILMS, handAt, poses } from './cinema.js';

initLanguage(); translatePage(document);
document.title = t('traffic.title') + ' | HARBOOT';
const $ = id => document.getElementById(id);
const canvas = $('picture'), root = $('game'), cover = $('cover'), start = $('start'), timer = $('timer'), fill = $('fill'), gauge = $('gauge'), sound = $('sound');
const game = createTrafficGame(), demo = createTrafficGame(Math.random, { plan: DEMO_PLAN });
const audio = createTrafficAudio({ onChange: updateSound });
let broken = false;
function updateSound() {
  const words = t(audio.muted ? 'sound.unmute' : 'sound.mute');
  sound.setAttribute('aria-pressed', String(audio.muted)); sound.setAttribute('aria-label', words); sound.title = words;
}
sound.addEventListener('click', () => audio.toggle()); updateSound();
function fail() {
  broken = true; cover.hidden = false; $('how').hidden = $('skip').hidden = $('hand').hidden = true; $('medal').textContent = '🚦';
  $('heading').textContent = t('traffic.title'); $('message').textContent = t('display.failed');
  start.disabled = true; audio.quiet();
}
try {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: nativeAntialias({ touch: matchMedia('(pointer:coarse)').matches, nativeRatio: devicePixelRatio, width: canvas.clientWidth, height: canvas.clientHeight, memory: navigator.deviceMemory, cores: navigator.hardwareConcurrency }), powerPreference: 'high-performance' });
  configureStoryRenderer(THREE, renderer);
  const { scene, lights, reset, update, effect } = buildTrafficScene(THREE);
  renderer.shadowMap.needsUpdate = true; // the town stands still, the cars bring their own soft shadow
  const camera = new THREE.PerspectiveCamera(FOV, 1, .5, 260), hand = $('hand'), count = $('count'), caption = $('watch-caption'), skip = $('skip');
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  // What the picture shows: the opening's own cars, or the game (also during its endings).
  let show = demo, ending = null, helper = false;
  const cinema = createCinema(camera, { films: FILMS, poses, calm: () => calm.matches,
    onCaption(key) { caption.hidden = !key; if (key) caption.textContent = t(key); },
    onCue(name) {
      if (name === 'helper') helper = true;
      else if (name === 'switch') demo.change(); // its events make the sounds
      else if (name === 'honk') { const car = show.cars.find(c => !c.gone && c.v < .5 && c.honked > 1); if (car) honk(car); }
      else { audio.play(name); effect(name); }
    },
    onEnd(kind) {
      skip.hidden = hand.hidden = true;
      if (kind === 'intro') begin();
      else if (kind !== 'back') { ending = { kind, time: cinema.time }; showResult(); }
    } });
  const buttons = lights.map((light, lane) => {
    const el = document.createElement('button'); el.type = 'button'; el.className = 'target'; el.disabled = true;
    // A tap while the crossing empties changes nothing, but the light still answers.
    el.addEventListener('click', () => { if (!game.tap(lane) && game.state === 'playing') { light.pop = 1; audio.play('switch'); } react(game); syncHud(); });
    $('targets').append(el); return el;
  });
  function honk(car) { car.honked = 0; audio.horn(car); effect('honk', carPlace(car)); }
  function react(from) {
    for (const { type, car, lane } of from.take()) {
      if (type === 'honk') honk(car);
      else if (type === 'green') { audio.play('green'); effect('green', lane); }
      else if (type === 'pass') { if (from.state === 'playing') audio.play('pass'); }
      else if (type === 'go' || type === 'switch') audio.play(type);
    }
  }
  const p = new THREE.Vector3();
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    const aspect = w / h;
    camera.aspect = aspect; camera.updateProjectionMatrix();
    renderer.setDrawingBufferSize(w, h, Math.min(devicePixelRatio || 1, 1.5));
    // Tap areas belong to the playing pose, whatever a film shows right now.
    applyPose(camera, poses(aspect).play);
    lights.forEach(({ anchor }, i) => {
      const px = h / (2 * Math.tan(FOV * Math.PI / 360) * camera.position.distanceTo(anchor));
      p.copy(anchor).project(camera);
      Object.assign(buttons[i].style, { left: (p.x * .5 + .5) * w + 'px', top: (.5 - p.y * .5) * h + 'px', width: 3.1 * px + 'px', height: 4 * px + 'px' });
    });
    cinema.frame(aspect); placeHand();
    if (!document.hidden && !broken) renderer.render(scene, camera);
  }
  function placeHand() {
    const at = cinema.kind === 'intro' ? handAt(cinema.time) : null;
    hand.hidden = !at?.visible; if (hand.hidden) return;
    const { x, y } = p.copy(lights[DEMO].anchor).project(camera);
    hand.style.left = (x * .5 + .5) * canvas.clientWidth + 'px'; hand.style.top = (.5 - y * .5) * canvas.clientHeight + 'px';
    hand.style.setProperty('--press', at.press.toFixed(3));
    const label = at.count ? '✓' : '';
    if (count.textContent !== label) { count.textContent = label; count.hidden = !label; }
  }
  function syncHud() {
    const seconds = String(Math.ceil(ROUND_SECONDS - game.time)), passed = String(game.passed), playing = game.state === 'playing';
    if (timer.textContent !== seconds) timer.textContent = seconds;
    if (gauge.getAttribute('aria-valuenow') !== passed) {
      fill.style.width = Math.min(100, game.passed / WIN_CARS * 100) + '%'; gauge.setAttribute('aria-valuenow', passed);
      $('passed').textContent = passed + '/' + WIN_CARS;
      const goal = String(game.passed >= WIN_CARS);
      if (root.dataset.goal !== goal) { root.dataset.goal = goal; if (goal === 'true' && playing) { audio.play('goal'); effect('sparkle'); } }
    }
    buttons.forEach((button, lane) => {
      const color = game.light(lane);
      if (button.disabled === playing) button.disabled = !playing;
      if (button.dataset.color !== color) { button.dataset.color = color; button.setAttribute('aria-label', t('traffic.light', { number: lane + 1 }) + ' · ' + t('traffic.' + color)); }
    });
  }
  function film(kind) {
    audio.duck(kind !== 'back');
    ending = null; root.dataset.phase = kind; cover.hidden = true; skip.hidden = kind === 'back'; cinema.play(kind);
  }
  function begin() {
    game.start(); reset(); show = game; ending = null; root.dataset.phase = 'play'; audio.duck(false); syncHud();
  }
  // The game is over: its cars drive on in the closing film, and after a win nobody has to wait.
  function result() { syncHud(); helper = game.state === 'won'; film(game.state); }
  function showResult() {
    const won = game.state === 'won';
    cover.hidden = false; cover.dataset.result = game.state; $('how').hidden = false;
    $('medal').textContent = won ? '⭐ ⭐ ⭐' : '🚗 🚕 🚙';
    $('heading').textContent = t(won ? 'traffic.won' : 'traffic.lost');
    $('message').textContent = won ? t('traffic.helped', { count: game.passed }) : t('traffic.more', { count: game.passed, goal: WIN_CARS });
    $('action').textContent = t('minigame.replay'); $('start-icon').src = '../../assets/icons/navigation/replay.webp';
    start.disabled = false; start.focus({ preventScroll: true }); audio.quiet();
  }
  const loop = createRenderLoop({
    rate: () => !document.hidden && !broken && (game.state === 'playing' || cinema.kind) ? 60 : 0,
    frame(stamp, dt) {
      if (cinema.kind) {
        cinema.update(dt); // may end the film and begin the game
        if (cinema.kind === 'intro') { demo.coast(dt, false); placeHand(); }
        else if (cinema.kind === 'won' || cinema.kind === 'lost') game.coast(dt, helper);
      }
      // The short way back to the playing pose belongs to the game: its clock runs.
      if (game.state === 'playing') { game.step(dt); syncHud(); }
      react(show);
      const closing = cinema.kind === 'won' || cinema.kind === 'lost' ? { kind: cinema.kind, time: cinema.time } : ending;
      update(show, dt, closing);
      if (ending) audio.quiet(); else audio.traffic(show.cars);
      renderer.render(scene, camera);
      if (game.state !== 'playing' && game.state !== 'ready' && !ending && !closing) result();
    },
    onPause: () => audio.quiet(),
  });
  // The opening plays before the first game and from How to play; a replay starts at once.
  let learned = false;
  function launch(intro) {
    audio.unlock(); reset(); game.reset(); delete cover.dataset.result; learned = true;
    if (intro) { demo.reset(); show = demo; film('intro'); } else { film('back'); begin(); }
    syncHud(); loop.resetClock(); loop.sync();
  }
  start.addEventListener('click', () => launch(!learned));
  $('how').addEventListener('click', () => launch(true));
  skip.addEventListener('click', () => {
    cinema.skip();
    // The loop rests behind the result card: draw the last picture of the film.
    if (ending) { update(show, 0, ending); renderer.render(scene, camera); }
  });
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); fail(); loop.stop(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { audio.quiet(); audio.pause(); } else audio.resume(); loop.sync(); });
  window.addEventListener('pagehide', () => { loop.stop(); audio.quiet(); audio.pause(); });
  window.addEventListener('pageshow', () => { audio.resume(); loop.sync(); });
  new ResizeObserver(resize).observe(canvas);
  // Behind the first card the opening's cars are already on the road.
  demo.coast(1 / 60, false); cinema.frame(1, 'wide'); update(show, 0); resize(); syncHud(); start.disabled = false;
  audio.prepare();
} catch (error) { console.error(error); fail(); }
