// The page of a music video (story.harboot.com/music): apart from the stories and from Watch
// mode (user, 2027-01-01). It draws the film at the second that is heard.
import * as THREE from '../vendor/three.module.min.js';
import { createGraphicsQuality } from '../core/graphics-quality.js';
import { initLanguage, t, translatePage } from '../core/i18n.js';
import { createFilm } from './kimci/film.js';
import { CLIP, FILM, POSTER, SONG, lineAt } from './kimci/song.js';
import { createSounds } from './kimci/sounds.js';
import { createPlayer } from './player.js';
import { createScreen } from './screen.js';

const SHOW_CONTROLS = 2600;

function start(root) {
  initLanguage();
  translatePage(document.body);
  const $ = id => document.getElementById(id), canvas = $('picture'), words = $('words'), seek = $('seek'), toggle = $('toggle'), notice = $('notice');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let sounds = null;
  const effects = () => (sounds ??= createSounds());
  const player = createPlayer({ clip: FILM, song: CLIP, effects, createContext: () => new (window.AudioContext ?? window.webkitAudioContext)(), onChange: show });
  seek.min = FILM.from;
  seek.max = FILM.to;
  seek.value = FILM.from;
  let last = 0, hide = 0, dirty = true, dragging = false, line = '', rehearsed = 0;

  function controls() {
    root.toggleAttribute('data-controls', root.hasAttribute('data-started'));
    clearTimeout(hide);
    hide = setTimeout(() => { if (player.state === 'playing' && !dragging && !$('controls').contains(document.activeElement?.matches(':focus-visible') ? document.activeElement : null)) root.removeAttribute('data-controls'); }, SHOW_CONTROLS);
  }
  function show(state) {
    root.dataset.state = state;
    if (state === 'playing') root.setAttribute('data-started', '');
    $('start').disabled = state !== 'ready';
    notice.textContent = ['loading', 'starting'].includes(state) ? t('music.loading') : ['soon', 'failed'].includes(state) ? t(`music.${state}`) : '';
    toggle.setAttribute('aria-label', t(state === 'playing' ? 'music.pause' : 'music.play'));
    dirty = true;
    controls();
  }
  show('loading');

  let renderer, film, screen;
  try {
    const touch = window.matchMedia('(pointer: coarse)').matches;
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !touch || (window.devicePixelRatio || 1) < 2, powerPreference: 'high-performance' });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    film = createFilm();
    screen = createScreen(renderer);
    const graphics = createGraphicsQuality({ touch, nativeRatio: window.devicePixelRatio || 1 });
    const resize = () => {
      if (!canvas.clientWidth || !canvas.clientHeight) return;
      graphics.setDevicePixelRatio(window.devicePixelRatio || 1);
      renderer.setDrawingBufferSize(canvas.clientWidth, canvas.clientHeight, graphics.pixelRatio);
      dirty = true;
    };
    new ResizeObserver(resize).observe(canvas);
    resize();
    canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); player.pause(); });
    canvas.addEventListener('webglcontextrestored', () => { resize(); rehearsed = 0; dirty = true; });
    renderer.setAnimationLoop(stamp => {
      const dt = Math.min(.1, Math.max(0, (stamp - last) / 1000)), playing = player.state === 'playing';
      last = stamp;
      if (graphics.sample(stamp, playing)) resize();
      const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
      // Every shot is drawn once under the still picture, so nothing has to be prepared at a cut.
      if (!playing && rehearsed < film.rehearsal.length) { screen.draw(film, film.rehearsal[rehearsed++], aspect); dirty = true; }
      if (!playing && !dirty) return;
      dirty = false;
      const time = player.time(dt), next = root.hasAttribute('data-started') ? lineAt(time) : '';
      screen.draw(film, root.hasAttribute('data-started') ? time : POSTER, aspect, { calm: calm.matches });
      if (next !== line) words.textContent = line = next;
      if (!dragging) seek.value = time;
    });
  } catch (error) {
    console.error(error);
    player.fail('failed');
    return;
  }

  $('start').addEventListener('click', () => player.play());
  const flip = () => (player.state === 'playing' ? player.pause() : player.play());
  toggle.addEventListener('click', flip);
  $('replay').addEventListener('click', async () => { await player.seek(FILM.from); player.play(); });
  // While the finger drags, the picture follows in silence; the song goes on from where it is let go.
  let resume = false;
  seek.addEventListener('input', () => {
    if (!dragging) { dragging = true; resume = player.state === 'playing'; player.pause(); }
    player.seek(Number(seek.value));
    dirty = true;
  });
  seek.addEventListener('change', () => { dragging = false; if (resume) player.play(); resume = false; controls(); });
  canvas.addEventListener('pointerdown', () => { if (root.hasAttribute('data-controls') && player.state === 'playing') root.removeAttribute('data-controls'); else controls(); });
  $('controls').addEventListener('pointerdown', controls);
  window.addEventListener('keydown', event => { if (event.key === ' ' && root.hasAttribute('data-started') && !event.target.closest?.('button')) { event.preventDefault(); flip(); } controls(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) player.pause(); });
  calm.addEventListener('change', () => { dirty = true; });

  setTimeout(effects, 300); // made before the first press, so that the press is answered at once

  // The song is published only when the user says so: without the file the page says it is coming.
  fetch(new URL(SONG.src, document.baseURI)).then(async response => {
    if (response.status === 404) player.fail('soon');
    else if (!response.ok) player.fail('failed');
    else player.ready(await response.arrayBuffer());
  }).catch(() => player.fail('failed'));
}

const root = globalThis.document?.getElementById('music');
if (root) start(root);
