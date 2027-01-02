import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createShadowClock } from '../../core/shadow-clock.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createMaker } from '../shared/maker.js';
import { clamp, ease, span } from '../shared/cinema.js';
import { BOOP, BOX_Z, boxX, demoAt, demoToy, PARTY, puppySpot, stripZ, tidyAt } from './films.js';
import { KINDS, kindOf, SIZES, TOYS } from './game.js';
import { BOX, buildRoom, createBox, createPuppy, SIGN_TOP } from './room.js';
import { createToy } from './toys.js';

const mix = (a, b, k) => a + (b - a) * k, INSIDE = .6; // a toy is smaller in its box
export const LIFT = 2.5; // the height of a toy in the hand, above every heap
// Places in a box: four below, four on top.
const SLOTS = [[-.38, 0, -.26], [.38, 0, -.24], [-.36, 0, .28], [.38, 0, .28], [-.4, .56, -.1], [.4, .58, -.14], [0, .6, .3], [0, 1.0, -.12]];

export function buildCleanupScene(THREE) {
  const scene = new THREE.Scene(), kit = createSceneKit(THREE, scene), make = createMaker(THREE, kit);
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0xbfe3ee, hemisphere: [0xfffcf4, 0xd9b690, 2.2], sun: { color: 0xfff0d4, intensity: 2.1, position: [-6, 20, 13] } });
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 12, bottom: -13, near: .1, far: 60 });
  const room = new THREE.Group(); room.name = 'Bedroom'; scene.add(room); buildRoom(THREE, make, room);
  const boxes = KINDS.map((_, kind) => createBox(THREE, make, scene, kind)), puppy = createPuppy(THREE, make, scene);
  const toys = Array.from({ length: TOYS }, (_, toy) => createToy(THREE, make, scene, toy));
  for (const root of [room, puppy.root, ...boxes, ...toys]) mergeColoredParts(THREE, root, { faces: true });
  const sparkles = createSparkles(THREE, scene, { count: 110, fog: false }), shadows = createShadowClock(scene, sun);
  // Per toy: how it moves now. `fly` is an arc from where it was let go.
  const moves = toys.map(() => ({ fall: 0, fly: null })), bounce = KINDS.map(() => 1), shake = KINDS.map(() => 1), hand = new THREE.Vector3();
  let tall = false, time = 0, game = null, demo = 0, helping = null, look = 0;
  const before = new THREE.Vector3();

  /** Where a toy lies in its box, as the middle of its foot. */
  function slotAt(toy, slot) { const kind = kindOf(toy), [x, y, z] = SLOTS[slot]; return { x: boxX(kind, tall) + x, y: BOX.floor + y, z: BOX_Z + z, yaw: (slot % 3 - 1) * .35, lean: slot > 3 ? (slot % 2 ? -.22 : .22) : 0, scale: INSIDE }; }
  const home = toy => game.stored[toy] === null ? { ...game.spot(toy, tall), scale: 1 } : slotAt(toy, game.stored[toy]);
  function put(toy, p) { const t = toys[toy]; t.position.set(p.x, p.y, p.z); t.rotation.set(0, p.yaw, p.lean, 'YXZ'); t.scale.setScalar(p.scale); }
  /** An arc from a to b, `high` over the higher one. */
  function arc(a, b, k, high) { const e = k * (2 - k) * .35 + k * .65; return { x: mix(a.x, b.x, e), z: mix(a.z, b.z, e), y: mix(a.y, b.y, k) + 4 * high * k * (1 - k), yaw: mix(a.yaw, b.yaw, k), lean: mix(a.lean, b.lean, k), scale: mix(a.scale, b.scale, ease(k)) }; }
  const now = toy => { const t = toys[toy]; return { x: t.position.x, y: t.position.y, z: t.position.z, yaw: t.rotation.y, lean: t.rotation.z, scale: t.scale.x }; };

  /** Lays everything where the game says, at once. */
  function reset(state = game) {
    game = state; demo = demoToy(game); helping = null; time = look = 0; bounce.fill(1); shake.fill(1); sparkles.clear(); shadows.reset();
    for (const m of moves) { m.fall = 0; m.fly = null; }
    toys.forEach((_, toy) => put(toy, home(toy))); seat(0);
  }
  /** Upright and wide screens have a layout of their own. */
  function place(upright) {
    tall = upright; boxes.forEach((box, kind) => box.position.set(boxX(kind, tall), 0, BOX_Z));
    if (!game) return;
    for (const m of moves) m.fly = null;
    toys.forEach((_, toy) => put(toy, home(toy))); seat(0); shadows.reset();
  }
  function seat(dt) {
    const { x, z, yaw } = puppySpot(tall), held = game.held;
    const goal = held === null ? .25 * Math.sin(time * .7) : clamp(Math.atan2(toys[held].position.x - x, toys[held].position.z - z + 8) * .8 + (tall ? 0 : -.3), -.7, .7);
    look += (goal - look) * Math.min(1, dt * 5); puppy.root.position.set(x, 0, z); puppy.root.rotation.y = yaw; puppy.pose(time, { sit: 1, look, happy: bounce.some(b => b < 1) ? .6 : 0 });
  }
  function rest(dt) {
    toys.forEach((t, toy) => {
      const m = moves[toy];
      if (game.held === toy) {
        const k = 1 - Math.exp(-26 * dt); before.copy(t.position); t.position.lerp(hand, k);
        const swing = dt > 0 ? clamp((before.x - t.position.x) / dt * .03, -.35, .35) : 0;
        t.rotation.z += (swing - t.rotation.z) * Math.min(1, dt * 10); t.rotation.y += (0 - t.rotation.y) * Math.min(1, dt * 8); t.scale.setScalar(t.scale.x + (1.08 - t.scale.x) * Math.min(1, dt * 12)); m.fall = 0; return;
      }
      const goal = home(toy);
      if (m.fly) { m.fly.age += dt; const k = clamp(m.fly.age / m.fly.seconds); put(toy, arc(m.fly.from, goal, k, m.fly.high)); if (k >= 1) m.fly = null; return; }
      // What lay under it is gone: it drops; something came back below: it rises.
      let y = t.position.y;
      if (y > goal.y + .001) { m.fall += 16 * dt; y = Math.max(goal.y, y - m.fall * dt); } else { m.fall = 0; y += (goal.y - y) * Math.min(1, dt * 12); }
      put(toy, { ...goal, y });
    });
  }
  /** In an ending: what was still on its way arrives. */
  function settled(t, dt) { if (t > .8) for (const m of moves) m.fly = null; rest(dt); }
  function hop(k, high) { return high * Math.abs(Math.sin(Math.PI * k)); }
  /** A win: the rest of the toys hops into the boxes, then the puppy dances on the tidy floor. */
  function tidy(t, dt) {
    const left = toys.map((_, toy) => toy).filter(toy => game.stored[toy] === null).sort((a, b) => game.spot(b, tall).y - game.spot(a, tall).y), filled = KINDS.map((_, kind) => game.stored.filter((slot, toy) => slot !== null && kindOf(toy) === kind).length);
    settled(t, dt);
    left.forEach((toy, i) => { const from = { ...game.spot(toy, tall), scale: 1 }; const at = tidyAt(i, left.length), to = slotAt(toy, filled[kindOf(toy)]++); if (t >= at) put(toy, arc(from, to, span(t, at, at + .7), 2.2)); });
    const a = puppySpot(tall), to = { x: 0, z: tall ? 3 : 2.2 }, k = ease(span(t, PARTY - .2, PARTY + 1)), walk = Math.sin(Math.PI * k), dance = span(t, PARTY + 1, PARTY + 1.3) * (1 - span(t, 6.9, 7.4)), yaw = Math.atan2(to.x - a.x, to.z - a.z);
    puppy.root.position.set(mix(a.x, to.x, k), hop((t - PARTY - 1) * 1.7, .55) * dance, mix(a.z, to.z, k));
    puppy.root.rotation.y = k <= 0 ? a.yaw : mix(mix(a.yaw, yaw, span(t, PARTY - .3, PARTY)), tall ? Math.PI * 2 * Math.sign(yaw) : 0, ease(span(t, PARTY + .7, PARTY + 1.3))) ;
    puppy.pose(t, { sit: (1 - span(t, PARTY - .4, PARTY)), walk, phase: k * 16, happy: span(t, .2, .6) });
  }
  /** The toy that the puppy helps with after a loss: on top, and nearest to the front. */
  function helped() { const free = toys.map((_, toy) => toy).filter(toy => game.stored[toy] === null), at = toy => game.spot(toy, tall); return free.reduce((a, b) => at(b).z + at(b).y > at(a).z + at(a).y ? b : a); }
  /** A loss: the puppy runs along the front and nudges one more toy into its box. */
  function help(t, dt) {
    const toy = helped(), from = { ...game.spot(toy, tall), scale: 1 }; settled(t, dt); helping = toy;
    if (t >= BOOP) put(toy, arc(from, slotAt(toy, game.stored.filter((slot, i) => slot !== null && kindOf(i) === kindOf(toy)).length), span(t, BOOP, BOOP + .9), 2.6));
    const a = puppySpot(tall), z = stripZ(tall), end = { x: from.x, z: Math.max(z - .2, from.z + 1.5) }, turn = { x: a.x, z }, first = Math.hypot(turn.x - a.x, turn.z - a.z), all = first + Math.hypot(end.x - turn.x, end.z - turn.z), gone = ease(span(t, 2.1, BOOP - .3)) * all;
    const one = gone < first, k = one ? gone / Math.max(first, 1e-6) : (gone - first) / Math.max(all - first, 1e-6), p = one ? a : turn, q = one ? turn : end;
    const nudge = Math.sin(Math.PI * span(t, BOOP - .3, BOOP + .25)), cheer = span(t, BOOP + .5, BOOP + .8) * (1 - span(t, 7.2, 7.8)), way = end.x < a.x ? -1 : 1;
    puppy.root.position.set(mix(p.x, q.x, k), .25 * nudge + hop((t - BOOP - .5) * 1.6, .35) * cheer, mix(p.z, q.z, k) - .35 * nudge);
    const side = way * Math.PI / 2, facing = way * Math.PI, start = first > .5 ? 0 : side;
    puppy.root.rotation.y = mix(mix(mix(a.yaw, start, ease(span(t, 1.8, 2.1))), side, one ? 0 : ease(clamp((gone - first) / .8))), facing, ease(span(t, BOOP - .6, BOOP - .25))) + (way * .9 * ease(span(t, BOOP + .7, BOOP + 1.2)));
    puppy.pose(t, { sit: 1 - span(t, 1.7, 2.1), walk: span(t, 2.1, 2.4) * (1 - span(t, BOOP - .6, BOOP - .3)), phase: gone * 4.2, sad: span(t, .1, .5) * (1 - span(t, 1.5, 2)), happy: span(t, BOOP + .5, BOOP + .9) });
  }
  /** The opening: one toy is carried to its box, and hops out again for the child. */
  function show(t) {
    const { lift, carry, fall, out } = demoAt(t), from = { ...game.spot(demo, tall), scale: 1 }, over = { x: boxX(kindOf(demo), tall), y: LIFT, z: BOX_Z + .9, yaw: 0, lean: 0, scale: 1.08 }, inside = slotAt(demo, 2);
    const up = { ...from, y: LIFT, yaw: 0, lean: 0, scale: 1.08 };
    if (out > 0) put(demo, arc(inside, from, out, 2)); else if (fall > 0) put(demo, arc(over, inside, fall, .5)); else if (carry > 0) put(demo, { ...over, x: mix(up.x, over.x, carry), z: mix(up.z, over.z, carry) });
    else put(demo, { x: from.x, y: mix(from.y, LIFT, lift), z: from.z, yaw: mix(from.yaw, 0, lift), lean: mix(from.lean, 0, lift), scale: mix(1, 1.08, lift) });
  }

  /** film: null, or { kind, time } of a film. */
  function update(dt, film = null) {
    time += dt;
    bounce.forEach((b, i) => { bounce[i] = Math.min(1, b + dt / .45); shake[i] = Math.min(1, shake[i] + dt / .5); const k = Math.sin(Math.PI * bounce[i]); boxes[i].scale.set(1 + .06 * k, 1 - .09 * k, 1 + .06 * k); boxes[i].rotation.y = .1 * Math.sin(shake[i] * Math.PI * 5) * (1 - shake[i]); });
    if (film?.kind === 'won') tidy(film.time, dt); else if (film?.kind === 'lost') help(film.time, dt); else { rest(dt); seat(dt); if (film?.kind === 'intro') show(film.time); }
    sparkles.update(dt); shadows.update(dt);
  }
  function glitter(x, y, z, amount = 12) { sparkles.emit({ x, y, z }, { amount, sphere: 2, size: .15, life: .9, tint: 0xffd34d }); }
  /** What the game or a film leaves behind at one moment. */
  function event(name, { toy = demo, box = kindOf(toy) } = {}) {
    if (name === 'take') { moves[toy].fly = null; hand.copy(toys[toy].position); }
    if (name === 'store') { bounce[box] = 0; glitter(boxX(box, tall), BOX.h + .6, BOX_Z + .2); }
    if (name === 'store' || name === 'back' || name === 'wrong') moves[toy].fly = { from: now(toy), age: 0, seconds: name === 'store' ? .42 : .5, high: name === 'store' ? .5 : .9 };
    if (name === 'wrong') shake[box] = 0;
    if (/^store\d/.test(name)) { const kind = kindOf(helping ?? demo); bounce[kind] = 0; glitter(boxX(kind, tall), BOX.h + .6, BOX_Z + .2); } // in a film
    if (name === 'cheer') boxes.forEach((_, i) => glitter(boxX(i, tall), 2.4, BOX_Z + .6, 9));
    if (name === 'sparkle') for (const x of [-2, 0, 2]) glitter(x, 2.6, tall ? 3 : 2, 10);
  }
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -LIFT), point = new THREE.Vector3(), screen = new THREE.Vector2();
  /** The toy under a place of the picture (-1 to 1 each way), or the nearest one within a finger's width. */
  function pick(x, y, camera) {
    ray.setFromCamera(screen.set(x, y), camera);
    const free = toys.map((_, toy) => toy).filter(toy => game.stored[toy] === null);
    const hit = ray.intersectObjects(free.map(toy => toys[toy]), true)[0];
    if (hit) return toys.findIndex(t => { for (let o = hit.object; o; o = o.parent) if (o === t) return true; return false; });
    let best = null, reach = .42;
    for (const toy of free) { const { r, h } = SIZES[kindOf(toy)]; const gap = ray.ray.distanceToPoint(point.copy(toys[toy].position).setY(toys[toy].position.y + h / 2)) - Math.min(r, h / 2); if (gap < reach) { reach = gap; best = toy; } }
    return best;
  }
  /** Moves the hand: the toy hangs just above the finger, so it stays in sight. */
  function carry(x, y, camera) {
    ray.setFromCamera(screen.set(x, y), camera); if (!ray.ray.intersectPlane(plane, point)) return;
    hand.set(clamp(point.x, -12, 12), LIFT - .2, clamp(point.z, BOX_Z - 1, 14));
  }
  /** The box under a place of the picture: the whole column from its foot to above its sign. */
  function boxUnder(x, y, camera) {
    const half = (boxX(1, tall) - boxX(0, tall)) / 2;
    for (let box = 0; box < KINDS.length; box++) {
      const low = point.set(boxX(box, tall), 0, BOX_Z + BOX.d / 2).project(camera), cx = low.x, foot = low.y, wide = Math.abs(point.set(boxX(box, tall) + half, 0, BOX_Z + BOX.d / 2).project(camera).x - cx), top = point.set(boxX(box, tall), SIGN_TOP + 1.3, BOX_Z - 1).project(camera).y;
      if (Math.abs(x - cx) < wide && y > foot && y < top) return box;
    }
    return null;
  }
  return { scene, toys, boxes, puppy, sun, reset, place, update, event, pick, carry, boxUnder, get demo() { return demo; } };
}
