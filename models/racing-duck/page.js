// racing-duck.html: only the model on an empty ground, turned with a finger or the mouse.
import * as THREE from '../../vendor/three.module.min.js';
import { createRacingDuck } from './model.js';
import { createTurntable, fitDistance } from './turntable.js';

export const VIEW = { fov: 32, target: [0, 2.15, -.45], radius: 2.8, half: 2.65, yaw: -.6, pitch: .13 };
const GROUND = 0xc9d3dc;

function start(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(VIEW.fov, 1, .5, 80);
  scene.background = new THREE.Color(GROUND);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9a8f88, .7));
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.6);
  sun.position.set(-5, 9, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 2, far: 24 });
  sun.target.position.set(0, 1.5, -.3);
  const rim = new THREE.DirectionalLight(0xcfe4ff, .9);
  rim.position.set(6, 5, -7);
  scene.add(sun, sun.target, rim);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: 0x2b3a4c, opacity: .32 }));
  ground.receiveShadow = true;
  scene.add(ground);
  const duck = createRacingDuck(THREE);
  scene.add(duck.object);

  // A small bright room for the metal to mirror; made again when the graphics were lost.
  function reflect() {
    const room = new THREE.Scene(), box = new THREE.BoxGeometry();
    const wall = (color, at, size) => {
      const mesh = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(...color), side: THREE.DoubleSide }));
      mesh.position.set(...at);
      mesh.scale.set(...size);
      room.add(mesh);
    };
    wall([.42, .46, .52], [0, 0, 0], [20, 20, 20]);
    wall([.26, .24, .23], [0, -8, 0], [19, .2, 19]);
    wall([4, 3.8, 3.4], [0, 9, 2], [9, .2, 6]);
    wall([2.6, 2.4, 2.1], [-9, 3, 4], [.2, 7, 5]);
    wall([1.5, 1.8, 2.3], [9, 2, -3], [.2, 6, 5]);
    const maker = new THREE.PMREMGenerator(renderer), target = maker.fromScene(room, .03);
    scene.environment?.dispose();
    scene.environment = target.texture;
    scene.environmentIntensity = .75;
    maker.dispose();
    room.traverse(node => node.material?.dispose());
    box.dispose();
  }
  reflect();
  canvas.addEventListener('webglcontextrestored', reflect);

  const table = createTurntable(VIEW);
  let distance = 10;
  function resize() {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    distance = fitDistance(VIEW.fov, camera.aspect, VIEW.radius, VIEW.half);
    camera.far = distance * 2 + 40;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  const fingers = new Map();
  let moved = 0;
  const spread = () => { const [a, b] = fingers.values(); return Math.hypot(a.x - b.x, a.y - b.y); };
  canvas.addEventListener('pointerdown', event => {
    canvas.setPointerCapture(event.pointerId);
    fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    moved = event.timeStamp;
    table.grab();
  });
  canvas.addEventListener('pointermove', event => {
    const last = fingers.get(event.pointerId);
    if (!last) return;
    const before = fingers.size === 2 ? spread() : 0, dx = event.clientX - last.x, dy = event.clientY - last.y;
    last.x = event.clientX;
    last.y = event.clientY;
    if (before) table.scale(before / Math.max(1, spread()));
    else if (fingers.size === 1) table.drag(dx, dy, Math.min(canvas.clientWidth, 700), (event.timeStamp - moved) / 1000);
    moved = event.timeStamp;
  });
  const lift = event => { if (fingers.delete(event.pointerId) && !fingers.size) table.release(event.timeStamp - moved > 80); };
  canvas.addEventListener('pointerup', lift);
  canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener('wheel', event => { event.preventDefault(); table.scale(Math.exp(Math.max(-60, Math.min(60, event.deltaY)) * .002)); }, { passive: false });
  const KEYS = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] };
  window.addEventListener('keydown', event => { if (KEYS[event.key]) { event.preventDefault(); table.turn(...KEYS[event.key]); } });

  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let last = 0, time = 0;
  renderer.setAnimationLoop(stamp => {
    const dt = Math.min(.05, Math.max(0, (stamp - last) / 1000));
    last = stamp;
    if (!calm.matches) duck.update(time += dt);
    table.update(dt);
    camera.position.set(...table.position(VIEW.target, distance));
    camera.lookAt(...VIEW.target);
    renderer.render(scene, camera);
  });
}

const canvas = globalThis.document?.getElementById('model');
if (canvas) start(canvas);
