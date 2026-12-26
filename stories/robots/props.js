import { addGroup } from '../../core/geometry.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';

// Small helpers shared by the sets and the figures of "Meet the Robots".
export const TAU = Math.PI * 2;
export const clamp01 = v => Math.max(0, Math.min(1, v));
export const lerp = (a, b, k) => a + (b - a) * k;

/**
 * The scene kit of core/scene-kit.js with a few shape builders. `shapes(object)` returns
 * box, ball, pipe, cone and ring functions that add their parts to `object`.
 */
export function createKit(THREE, scene) {
  const kit = createSceneKit(THREE, scene, { flatShading: true }), { mesh, matte, box, round } = kit;
  const cache = new Map(), shared = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };
  const smooth = new THREE.SphereGeometry(1, 20, 14);
  const shapes = object => ({
    orb: (tint, x, y, z, a, b = a, c = a) => mesh(smooth, matte(tint), x, y, z, a, b, c, object), // a finer ball
    box: (tint, x, y, z, w, h, d) => mesh(box, matte(tint), x, y, z, w, h, d, object),
    ball: (tint, x, y, z, a, b = a, c = a) => mesh(round, matte(tint), x, y, z, a, b, c, object),
    pipe: (tint, x, y, z, top, bottom, height, sides = 12) => mesh(shared(`p${top}/${bottom}/${height}/${sides}`, () => new THREE.CylinderGeometry(top, bottom, height, sides)), matte(tint), x, y, z, 1, 1, 1, object),
    cone: (tint, x, y, z, radius, height, sides = 10) => mesh(shared(`c${radius}/${height}/${sides}`, () => new THREE.ConeGeometry(radius, height, sides)), matte(tint), x, y, z, 1, 1, 1, object),
    ring: (tint, x, y, z, radius, tube, sides = 24, arc = TAU) => mesh(shared(`r${radius}/${tube}/${sides}/${arc}`, () => new THREE.TorusGeometry(radius, tube, 6, sides, arc)), matte(tint), x, y, z, 1, 1, 1, object),
  });
  return { THREE, kit, mesh, matte, box, round, shapes, group: (parent, name, x, y, z, yaw) => addGroup(THREE, parent, name, x, y, z, yaw) };
}

/** A tap reaction for a prop: `step(dt)` returns an amount 0..1 that swells and fades; it eases, so nothing jumps. */
export function createReaction(onStart, { duration = 2.4 } = {}) {
  let amount = 0, wanted = 0;
  const tap = createTapReaction({ duration, apply(t) { wanted = hold(t * duration, [.02, duration - .8], .6); }, rest() { wanted = 0; } });
  return {
    get active() { return tap.active; },
    onTap() { onStart(tap.trigger()); },
    step(dt) { tap.update(dt); amount += Math.max(-dt * 2.4, Math.min(dt * 2.4, wanted - amount)); return amount; },
    reset() { tap.reset(); amount = wanted = 0; },
  };
}

/**
 * The tappable things of a room. `prop(id, name, [x, z], yaw, hit, cue, build)` adds one:
 * `build(object)` models it and returns `draw(amount, time, phase)`, called every frame.
 */
export function createPropSet(THREE, parent, sound) {
  const targets = [], moving = [];
  return {
    targets,
    prop(id, name, [x, z], yaw, { y, radius }, cue, build) {
      const object = addGroup(THREE, parent, name, x, 0, z, yaw), react = createReaction(() => sound(cue)), draw = build(object);
      targets.push({ id, object, hit: createHitBox(THREE, object, { y, radius, name: `${name} hit area` }), onTap: react.onTap });
      let time = 0, phase = 0;
      moving.push({ update(dt) { const amount = react.step(dt); time += dt; phase += dt * 6; draw(amount, time, phase); }, reset() { react.reset(); time = phase = 0; draw(0, 0, 0); } });
    },
    update(dt) { for (const thing of moving) thing.update(dt); },
    reset() { for (const thing of moving) thing.reset(); },
  };
}
