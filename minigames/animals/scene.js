import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createMaker } from '../shared/maker.js';
import { clamp, ease, span } from '../shared/cinema.js';
import { createAnimal, createFood } from './animals.js';
import { buildBench, buildFarm, SLOTS } from './farm.js';
import { BASKET, BENCH, GATHER, trayX } from './films.js';
import { FLY, FOODS, KINDS, LEAVE, LINE } from './game.js';

const mix = (a, b, k) => a + (b - a) * k, TAU = Math.PI * 2, TRAY_Y = BENCH.y + .2, HELD = .8;
const CRUMBS = { greens: 0x8fd050, grain: 0xffd34d, grass: 0x5cb548, fish: 0x8cc8f2 };
/** Where everyone stands in the two endings: x, z and the way they look. */
const PARTY = { rabbit: [-4.15, .9, .12], chicken: [-2.15, 1.1, .05], tortoise: [0, 1.9, 0], duck: [2.15, 1.1, -.05], cat: [4.15, .9, -.12], cow: [-3, -2.4, .1], heron: [0, -1.5, 0], sheep: [3, -2.4, -.1] };
const MEAL = { chicken: [-3.45, 1, 1.05], rabbit: [-2.15, -1.35, .6], cow: [0, -2.1, 0], cat: [2.15, -1.35, -.6], duck: [3.45, 1, -1.05] };
const MEAL_SPOT = { x: 0, z: 1.5 };

export function buildAnimalScene(THREE) {
  const scene = new THREE.Scene(), kit = createSceneKit(THREE, scene);
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0xe2f5fb, hemisphere: [0xfffaf0, 0xa5c98a, 2.1], sun: { color: 0xfff1d6, intensity: 2.4, position: [11, 24, 19] } });
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 22, bottom: -20, near: .1, far: 80 }); sun.shadow.bias = -.0003; sun.shadow.normalBias = .04;
  const make = createMaker(THREE, kit), farm = new THREE.Group(); farm.name = 'Farm'; scene.add(farm);
  buildFarm(THREE, make, scene, farm); buildBench(THREE, make, farm); mergeColoredParts(THREE, farm);
  // What moves casts no real shadow (shadows are drawn once); a soft disc on the ground follows it.
  const shade = new THREE.MeshBasicMaterial({ color: 0x4a3c1c, transparent: true, opacity: .24, depthWrite: false }), disc = new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2);
  const baked = group => { mergeColoredParts(THREE, group); group.traverse(m => { m.castShadow = false; }); return group; };
  const copies = (source, n) => Array.from({ length: n }, (_, i) => { const g = i ? source.clone(true) : source; g.visible = false; scene.add(g); return g; });

  // Two of every kind: the same animal may be leaving while the next one already waits.
  const actors = KINDS.flatMap(kind => {
    const made = createAnimal(THREE, make, kind), { size, wide, mouth } = made; baked(made);
    const spot = new THREE.Mesh(disc, shade); spot.name = 'Shadow'; spot.position.y = .075 / size; spot.scale.set(wide, 1, wide * 1.05); spot.renderOrder = 1; made.add(spot);
    return copies(made, 2).map((root, i) => {
      const parts = name => { const found = []; root.traverse(o => { if (o.name === name) found.push(o); }); return found; };
      return { kind, root, mouth, size, body: parts('Body')[0], head: parts('Head')[0], jaw: parts('Jaw')[0], tail: parts('Tail')[0], arms: parts('Arm'), cheeks: parts('Cheek').map(m => [m, m.scale.clone()]),
        headY: made.head.position.y, offset: KINDS.indexOf(kind) * 1.7 + i * .9, used: null };
    });
  });
  const foods = {};
  for (const name of FOODS) { const [tray, air, thought, shared] = copies(baked(createFood(THREE, make, name)), 4); foods[name] = { tray, air, thought, shared, x: trayX(FOODS.indexOf(name)), pop: 1 }; }
  // The bubble above the first animals shows what they like.
  const bubble = new THREE.Group(); bubble.name = 'Bubble'; scene.add(bubble);
  const cloud = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x6a747a });
  for (const [x, y, r] of [[0, 0, 1.02], [-.72, -.1, .7], [.74, -.06, .72], [-.38, .5, .66], [.42, .5, .68], [0, -.5, .62], [-1.15, -1.25, .24], [-1.5, -1.68, .14]]) make.ball(r, r * .92, r * .5, x, y, 0, cloud, bubble);
  baked(bubble);
  // The big basket that everybody shares when a round stays short.
  const basket = new THREE.Group(); basket.name = 'Basket'; scene.add(basket);
  const weave = make.lathe([[0, 0], [1, 0], [1.18, .35], [1.34, .8], [1.22, .8], [1.05, .3], [0, .3]], 0, 0, 0, 0xd39a55, basket); weave.scale.z = .8;
  for (const [y, r, color] of [[.14, 1.08, 0xb97c3b], [.42, 1.22, 0xe6b673], [.78, 1.3, 0xef8a6a]]) { const band = make.ring(r, .075, 0, y, 0, color, basket); band.rotation.x = Math.PI / 2; band.scale.y = .8; }
  baked(basket);
  const crumbs = createSparkles(THREE, scene, { count: 40, name: 'Crumbs', fog: false }), sparkles = createSparkles(THREE, scene, { count: 80, fog: false });

  let time = 0, ending = null, chewed = 0;
  const at = new THREE.Vector3(), lips = new THREE.Vector3(), held = new Map();
  /** The actor of a visitor; it keeps it until the visitor is gone. */
  function actorOf(visitor) {
    let actor = held.get(visitor.id);
    if (!actor) { actor = actors.find(a => a.kind === visitor.kind && !a.used) ?? actors.find(a => a.kind === visitor.kind); actor.used = visitor; held.set(visitor.id, actor); }
    return actor;
  }
  function release(ids) { for (const [id, actor] of held) if (!ids.has(id)) { held.delete(id); actor.used = null; actor.root.visible = false; } }
  /** One pose from numbers: hop height, squash, head turns, open mouth (0 to 1), arms up, chewing. */
  function pose(actor, { x, z, yaw = 0, hop = 0, squash = 0, lean = 0, nod = 0, turn = 0, tilt = 0, open = 0, arms = 0, puff = 0, wag = 1 }) {
    const { root, body, head, jaw, tail } = actor, breath = Math.sin(time * 1.9 + actor.offset);
    root.visible = true; root.position.set(x, 0, z); root.rotation.y = yaw;
    body.position.y = hop / actor.size; body.rotation.z = lean; body.scale.set(1 + squash * .6, 1 - squash + .012 * breath, 1 + squash * .6);
    head.rotation.set(nod + .03 * breath, turn, tilt); jaw.rotation.x = .5 * open;
    tail.rotation.set(0, .16 * wag * Math.sin(time * 4.2 + actor.offset), .06 * wag * Math.sin(time * 4.2 + actor.offset));
    actor.arms.forEach((arm, i) => { const side = i ? 1 : -1; arm.rotation.z = side * (.05 + .03 * breath + arms * 1.5); arm.rotation.x = -.5 * arms; });
    for (const [cheek, rest] of actor.cheeks) cheek.scale.copy(rest).multiplyScalar(1 + .7 * puff);
  }
  const slot = s => { const i = Math.min(SLOTS.length - 2, Math.floor(s)), k = s - i, [a, b] = [SLOTS[i], SLOTS[i + 1]]; return [mix(a[0], b[0], k), mix(a[1], b[1], k), Math.atan2(a[0] - b[0], a[1] - b[1])]; };
  const mouthOf = actor => { actor.root.updateWorldMatrix(true, true); return actor.head.localToWorld(lips.copy(actor.mouth)); };
  function carry(name, k, mouth, size, up = 1.5) {
    const { air, x } = foods[name];
    air.visible = size > .02; air.scale.setScalar(Math.max(.001, size));
    air.position.set(mix(x, mouth.x, k), mix(TRAY_Y, mouth.y - .4 * size, k) + up * 4 * k * (1 - k), mix(BENCH.z, mouth.z + .1, k)); air.rotation.set(0, 0, -TAU * k);
  }

  /** The animal in front, from the phase of the game and its clock. */
  function front(actor, { phase, clock: t, length, food }, part) {
    const [x, z] = SLOTS[0];
    if (phase === 'ask') {
      // It looks at the foods, opens its mouth and waves for something to eat.
      const on = ease(clamp(t / .3)), beat = .5 - .5 * Math.cos(t * 4.4);
      pose(actor, { x, z, open: on * (.25 + .6 * beat), nod: .12 * on, turn: .22 * on * Math.sin(t * 1.5), tilt: .1 * on * Math.sin(t * 2.2), arms: .35 * on * beat, hop: .1 * on * beat, wag: 1.6 });
      return;
    }
    if (phase === 'no') {
      const off = span(t, FLY, FLY + .5), shake = Math.sin(Math.PI * span(t, FLY + .02, length));
      pose(actor, { x, z, open: 1 - ease(span(t, FLY * .8, FLY + .08)), turn: .62 * shake * Math.sin((t - FLY) * 19), lean: .05 * shake * Math.sin((t - FLY) * 19), nod: -.06 * shake });
      const mouth = mouthOf(actor);
      if (t < FLY) carry(food, ease(t / FLY), mouth, mix(1, HELD, t / FLY)); else if (off < 1) carry(food, 1 - off, mouth, mix(HELD, 1, off), 1.1);
      return;
    }
    // Eating: snap, chew with full cheeks, then a jump for joy.
    const k = clamp((t - FLY) / (length - FLY)), chew = span(k, 0, .68), joy = Math.sin(Math.PI * span(k, .66, 1)), bite = t < FLY ? 0 : Math.abs(Math.cos((t - FLY) * 15)), full = Math.sin(Math.PI * clamp(chew * 1.05));
    pose(actor, { x, z, open: t < FLY ? ease(t / FLY) : Math.max(bite * .75 * (1 - span(chew, .9, 1)), .8 * joy), puff: full * (.55 + .45 * bite), nod: .1 * full * (bite - .5), tilt: .09 * full * Math.sin((t - FLY) * 7.5),
      squash: .07 * full * bite - .05 * joy, hop: .9 * joy, arms: .25 * full + joy, lean: .1 * joy * Math.sin(k * 30), wag: 1 + 1.5 * joy });
    const mouth = mouthOf(actor);
    if (t < FLY) carry(food, ease(t / FLY), mouth, mix(1, HELD, t / FLY));
    else if (chew < 1) carry(food, 1, mouth, HELD * (1 - Math.ceil(chew * 3) / 3.4) * (chew > .7 ? 1 - span(chew, .7, .95) : 1));
    const bites = Math.floor(chew * 3.2); if (t >= FLY && bites !== chewed && chew < 1) { chewed = bites; if (part) crumbs.emit({ x: mouth.x, y: mouth.y, z: mouth.z + .2 }, { amount: 7, sphere: 1.9, size: .1, life: .45, tint: CRUMBS[food] }); }
  }
  /** Everyone in the line, and the one that hops away. */
  function queue(view, dt) {
    const { line, phase, clock, length, gone } = view; if (phase !== 'eat' || clock < FLY) chewed = -1;
    release(new Set([...line, ...(gone ? [gone.visitor] : [])].map(v => v.id)));
    const k = phase === 'come' ? ease(clamp(clock / length)) : 1;
    line.forEach((visitor, i) => {
      const actor = actorOf(visitor);
      if (i === 0 && phase !== 'come') { front(actor, view, dt > 0); return; }
      const s = i + 1 - k, [x, z, way] = slot(s), walk = Math.sin(Math.PI * k) ** .5, rest = i ? .42 : 0;
      pose(actor, { x, z, yaw: mix(mix(rest, .42, 1 - k), way, Math.min(1, walk * 1.2)), hop: .42 * walk * Math.abs(Math.sin(k * TAU)), lean: .09 * walk * Math.sin(k * TAU * 2), arms: .25 * walk, turn: (1 - walk) * .25 * Math.sin(time * 1.1 + actor.offset) * (i ? 1 : 0), open: i ? 0 : .2 * k });
      actor.root.visible = s < LINE - 1;
    });
    if (gone) {
      const t = gone.time / LEAVE, [x, z] = [16 * (.35 * t + .65 * t * t), -2.1 * t];
      pose(actorOf(gone.visitor), { x, z, yaw: 1.5 * ease(span(t, 0, .22)), hop: .75 * Math.abs(Math.sin(t * Math.PI * 4)), lean: 0, arms: .8, open: .5, wag: 2 });
    }
  }
  // The endings come from the time of the film alone, and from where everybody stood when it began.
  function begin(kind, view) {
    queue(view, 0); const cast = kind === 'won' ? PARTY : MEAL, stars = new Map(), rest = [];
    for (const actor of held.values()) if (actor.root.visible) { if (cast[actor.kind] && !stars.has(actor.kind)) stars.set(actor.kind, actor); else rest.push(actor); }
    for (const name of Object.keys(cast)) if (!stars.has(name)) { const actor = actors.find(a => a.kind === name && !rest.includes(a)), side = cast[name][0] > 0 || (cast[name][0] === 0 && name !== 'cow') ? 1 : -1; actor.root.position.set(side * 15, 0, cast[name][1] - 1); stars.set(name, actor); }
    held.clear(); for (const actor of actors) { actor.used = null; actor.root.visible = false; }
    const from = actor => ({ actor, x: actor.root.position.x, z: actor.root.position.z });
    ending = { kind, cast: [...stars].map(([name, actor]) => ({ ...from(actor), to: cast[name] })), rest: rest.map(from) };
  }
  function finale(t) {
    const party = ending.kind === 'won';
    ending.rest.forEach(({ actor, x, z }, i) => { const k = span(t, .05 * i, 1.5); pose(actor, { x: mix(x, 16, k * (.4 + .6 * k)), z: mix(z, z - 1.2, k), yaw: 1.5 * ease(span(k, 0, .2)), hop: .6 * Math.abs(Math.sin(k * Math.PI * 4)) }); if (k >= 1) actor.root.visible = false; });
    ending.cast.forEach(({ actor, x, z, to: [tx, tz, face] }, i) => {
      const k = ease(span(t, .04 * i, GATHER)), go = Math.hypot(tx - x, tz - z) > .2 ? Math.sin(Math.PI * k) : 0, on = span(t, GATHER, GATHER + .4) * (1 - span(t, party ? 6.1 : 6.6, party ? 6.9 : 7.1)), way = Math.atan2(tx - x, tz - z);
      const base = { x: mix(x, tx, k), z: mix(z, tz, k), yaw: mix(mix(0, face, k), way, Math.min(1, go * 1.6)) };
      if (party) {
        const beat = t * 5.2 + (i % 2) * Math.PI / 2, up = Math.abs(Math.sin(beat));
        pose(actor, { ...base, yaw: base.yaw + TAU * ease(span(t, 3.3 + .1 * i, 4.3 + .1 * i)), hop: .6 * go * Math.abs(Math.sin(k * Math.PI * 4)) + .5 * on * up, arms: on * (.4 + .6 * up) + .2, lean: .12 * on * Math.sin(beat), open: on * .7 * up, tilt: .12 * on * Math.sin(beat), wag: 2 });
      } else {
        // They look into the basket and munch together.
        const eat = ease(span(t, BASKET + .4, BASKET + .9)) * (1 - ease(span(t, 6.3, 6.9))), bite = .5 - .5 * Math.cos(t * 11 + i * 1.3);
        pose(actor, { ...base, hop: .6 * go * Math.abs(Math.sin(k * Math.PI * 4)), nod: eat * (.22 + .12 * bite), open: eat * bite * .8, puff: eat * (.5 + .4 * bite), arms: .2 * eat, tilt: .05 * eat * Math.sin(t * 3 + i), wag: 1 + eat });
      }
    });
    if (party) return;
    const pop = span(t, BASKET - .25, BASKET + .25); basket.visible = pop > 0; basket.position.set(MEAL_SPOT.x, 0, MEAL_SPOT.z); basket.scale.setScalar(Math.max(.001, ease(pop) * (1 + .18 * Math.sin(Math.PI * pop))));
    FOODS.forEach((name, i) => { const { shared } = foods[name]; shared.visible = pop > .3; shared.scale.setScalar(Math.max(.001, .92 * ease(span(pop, .3, 1)))); shared.position.set((i - 1.5) * .52, .5 * ease(pop) + .05 * (i % 2), MEAL_SPOT.z + (i % 2 ? -.22 : .25)); shared.rotation.y = i * .8; });
  }
  function reset() {
    release(new Set()); ending = null; chewed = -1; time = 0;
    for (const actor of actors) actor.root.visible = false;
    for (const food of Object.values(foods)) { food.air.visible = food.thought.visible = food.shared.visible = false; food.pop = 1; }
    bubble.visible = basket.visible = false; crumbs.clear(); sparkles.clear();
  }
  /** view: the game's own state { line, phase, clock, length, food, gone }. film: null, or { kind, time } of an ending. */
  function update(view, dt, film = null) {
    time += dt;
    for (const { air, thought } of Object.values(foods)) air.visible = thought.visible = false;
    bubble.visible = false;
    if (film?.kind === 'won' || film?.kind === 'lost') { if (ending?.kind !== film.kind) begin(film.kind, view); finale(film.time); }
    else {
      queue(view, dt);
      const asks = view.line[0];
      if (asks?.hint && (view.phase !== 'come' || view.clock > view.length * .7)) {
        const grow = view.phase === 'come' ? ease(span(view.clock / view.length, .7, 1)) : view.phase === 'eat' ? 1 - ease(clamp(view.clock / FLY)) : 1;
        if (grow > .01) {
          const float = .07 * Math.sin(time * 2.1), { thought } = foods[asks.food];
          bubble.visible = thought.visible = true; bubble.scale.setScalar(grow); bubble.position.set(2.25, 4.15 + float, 0);
          thought.scale.setScalar(1.18 * grow); thought.position.set(2.25, 4.15 + float - .5 * grow, .62); thought.rotation.set(0, 0, .08 * Math.sin(time * 2.6));
        }
      }
    }
    for (const [name, food] of Object.entries(foods)) {
      food.pop = Math.min(1, food.pop + dt / .3); const away = food.air.visible; if (away) food.pop = 0;
      food.tray.visible = !away; food.tray.position.set(food.x, TRAY_Y, BENCH.z); food.tray.scale.setScalar(Math.max(.01, mix(.3, 1, ease(food.pop)) * (1 + .14 * Math.sin(Math.PI * food.pop) + (view.phase === 'ask' && !film ? .025 * Math.sin(time * 3 + food.x) : 0))));
      food.tray.rotation.y = .06 * Math.sin(time * 1.3 + food.x);
    }
    crumbs.update(dt); sparkles.update(dt);
  }
  /** What the game or a film leaves behind at one moment. */
  function event(name) {
    if (name === 'right') sparkles.emit({ x: 0, y: 3, z: .9 }, { amount: 12, sphere: 2.2, size: .15, life: .9, tint: 0xffd34d });
    if (name === 'cheer') for (const x of [-2.8, 0, 2.8]) sparkles.emit({ x, y: 4, z: .4 }, { amount: 12, sphere: 2.3, size: .18, life: 1.3, tint: 0xffd34d });
    if (name === 'sparkle') sparkles.emit({ x: 0, y: ending?.kind === 'lost' ? 1.4 : 3.6, z: 1.6 }, { amount: 18, sphere: 2.3, size: .16, life: 1.1, tint: 0xffd34d });
  }
  reset();
  return { scene, actors, foods, bubble, basket, reset, update, event, actorOf, mouthOf };
}
