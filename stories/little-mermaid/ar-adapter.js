// The Little Mermaid in AR, opened from the last scene (The Complete Story): her scene 1 model, floating a little above
// the real floor or table, with bubbles rising round her and small fish circling
// close by. Silent and automatic (no taps), like the dinosaurs' AR models.
import { createSceneKit } from '../../core/scene-kit.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createBubbles } from '../../core/effects/bubbles.js';
import { createMermaid, MERMAIDS } from './mermaids.js';
import { buildFish } from './swimmers.js';

export const AR_MERMAID_HEIGHT = 1; // meters, from the tail fin to the top of her head
export const AR_FLOAT_GAP = .15; // meters between the surface and her tail fin
export const AR_FIRST_ACTION = 3.5;
export const AR_ACTION_INTERVAL = 7;
const ROOM_LEAD = .8, ROOM_TIME = 2.7; // the fish give way just before she spins or cheers

const TAU = Math.PI * 2;
const HERO = MERMAIDS.find(m => m.id === 'little-mermaid');

// Heights and radii in story units, from her hips (3 units are about one meter).
// `near` hugs her idle outline; `far` clears her arms and tail while she spins or cheers.
export const AR_FISH = Object.freeze([
  { kind: 'clown', y: 1.3, near: .5, far: 1.2, speed: .55, phase: 0, scale: .42 },
  { kind: 'clown', y: 1.3, near: .5, far: 1.2, speed: .55, phase: Math.PI, scale: .36 },
  { kind: 'yellow', y: .2, near: .95, far: 1.2, speed: -.6, phase: 1.2, scale: .42 },
  { kind: 'tang', y: -.35, near: .9, far: 1.7, speed: .7, phase: 2.6, scale: .45 },
  { kind: 'clown', y: -.85, near: .85, far: 1.6, speed: -.5, phase: 4, scale: .42 },
  { kind: 'puffer', y: -1.4, near: 1.1, far: 1.5, speed: .45, phase: 5.2, scale: .5 },
].map(Object.freeze));

const BUBBLES = Object.freeze({ every: .16, bottom: -1.75, top: 1.75, near: .35, spread: .45 });

function createFishRing(context, parent) {
  const fish = AR_FISH.map((spot, i) => {
    const model = buildFish(context, parent, spot.kind, `AR fish ${i + 1}`);
    model.root.scale.setScalar(spot.scale);
    return { ...model, ...spot, angle: spot.phase };
  });
  return {
    fish,
    update(dt, time, room) {
      for (const f of fish) {
        f.angle += f.speed * dt;
        const direction = Math.sign(f.speed), radius = f.near + (f.far - f.near) * room;
        f.root.position.set(Math.sin(f.angle) * radius, f.y + Math.sin(time * .9 + f.phase) * .06, Math.cos(f.angle) * radius);
        f.root.rotation.y = f.angle + direction * Math.PI / 2; // facing along the circle
        f.tail.rotation.y = Math.sin(time * 7 + f.phase) * .45;
      }
    },
  };
}

// A faint shadow on the real surface, so the gap below her tail can be seen.
function addFloorShadow(THREE, parent) {
  for (const [radius, y] of [[.2, .003], [.13, .005]]) {
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(radius, 32).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x0b2530, transparent: true, opacity: .16, depthWrite: false }));
    shadow.name = 'AR floor shadow';
    shadow.position.y = y;
    parent.add(shadow);
  }
}

export function createLittleMermaidAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group();
  object.name = 'AR Little Mermaid';
  const figure = new THREE.Group(); // story units; the origin is at her hips
  object.add(figure);

  const pool = createBubbles(THREE, figure, { count: 72, ceiling: BUBBLES.top });
  const point = new THREE.Vector3();
  // Story models emit at world points; here the bubbles live inside the placed figure.
  const bubbles = { emit: (at, options) => pool.emit(figure.worldToLocal(point.copy(at)), { ...options, speed: .8 }) };
  const hero = createMermaid({ THREE, scene: figure, bubbles, reducedMotion }, { ...HERO, x: 0, y: 0, z: 0 });
  // The invisible story tap target must not affect the AR size.
  hero.hit.removeFromParent();
  hero.hit.geometry.dispose();
  hero.hit.material.dispose();

  hero.update(0, 0);
  const bounds = new THREE.Box3().setFromObject(hero.root, true);
  const scale = AR_MERMAID_HEIGHT / (bounds.max.y - bounds.min.y);
  figure.scale.setScalar(scale);
  figure.position.y = AR_FLOAT_GAP - bounds.min.y * scale;

  const kit = createSceneKit(THREE, figure, { flatShading: true });
  const ring = createFishRing({ THREE, kit }, figure);
  for (const f of ring.fish) mergeRigidParts(THREE, f.root);
  addFloorShadow(THREE, object);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });

  let time = 0, untilAction = AR_FIRST_ACTION, acting = 0, room = 0, untilBubble = 0;
  const origin = { x: 0, y: 0, z: 0 };
  function updateBubbles(dt) {
    untilBubble -= dt;
    while (untilBubble <= 0) {
      const a = Math.random() * TAU, r = BUBBLES.near + Math.random() * BUBBLES.spread;
      origin.x = Math.sin(a) * r; origin.y = BUBBLES.bottom + Math.random() * .8; origin.z = Math.cos(a) * r;
      pool.emit(origin, { amount: 1, speed: .55, spread: 0, size: .055 });
      untilBubble += BUBBLES.every;
    }
    pool.update(dt);
  }
  function update(dt) {
    time += dt;
    untilAction -= dt;
    if (untilAction <= 0) {
      hero.onTap(); // internal action trigger only, never a user tap
      acting = ROOM_TIME;
      untilAction += AR_ACTION_INTERVAL;
    }
    acting = Math.max(0, acting - dt);
    const wide = acting > 0 || untilAction < ROOM_LEAD;
    room = Math.max(0, Math.min(1, room + (wide ? 1 : -.6) * dt / ROOM_LEAD));
    hero.update(dt, time);
    ring.update(dt, time, room * room * (3 - 2 * room));
    updateBubbles(dt);
  }
  // Bubbles are already rising all round her when she appears.
  for (let i = 0; i < 50; i++) updateBubbles(.1);
  ring.update(0, 0, 0);
  return { object, update };
}
