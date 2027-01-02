import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSplash } from '../../core/effects/splash.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createMaker } from '../shared/maker.js';
import { clamp, ease, span } from '../shared/cinema.js';
import { GIFT, HATCH } from './cinema.js';
import { FALLING, HENS, henX, LAND, WARN } from './game.js';
import { buildFarm, buildHenhouse, createChick, createHen } from './farm.js';

export const RIM = 1.1; // the height where the basket catches
const EXIT = -.62, REST = .36, PLAY_Z = 0, NEST = { y: .34, z: -.35 }; // below and on the henhouse floor
const mix = (a, b, k) => a + (b - a) * k;
const HEN_LOOKS = [
  { name: 'White hen', feathers: 0xfff6e6, wing: 0xf0dcc0, turn: .22 }, { name: 'Brown hen', feathers: 0xd58d54, wing: 0xb06c3a, turn: .12 },
  { name: 'Golden hen', feathers: 0xf7c95c, wing: 0xe3a93a, turn: -.12 }, { name: 'Grey hen', feathers: 0x9fb2c4, wing: 0x7d92a8, turn: -.22 },
];
// Where the eggs lie in the basket: seven, five and three.
const HEAP = [[0, 0, 1], [.54, .3, 6], [.36, .62, 5], [.25, .96, 3]].flatMap(([r, y, n], layer) => Array.from({ length: n }, (_, i) => {
  const a = i / n * Math.PI * 2 + layer * .7; return { x: r * Math.cos(a) * 1.05, y: RIM - .3 + (layer === 0 ? .28 : y), z: r * Math.sin(a) * .8, lean: .35 * Math.cos(a) };
}));
const SPOTS = [[0, 2.3], [-1.75, 1.3], [1.75, 1.3], [-2.9, .5], [2.9, .5]]; // where the chicks land

export function buildEggScene(THREE) {
  const scene = new THREE.Scene(), kit = createSceneKit(THREE, scene);
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0xdff4fb, hemisphere: [0xfffaf0, 0x9fc487, 2.1], sun: { color: 0xfff1d6, intensity: 2.4, position: [-11, 24, 19] } });
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 22, bottom: -20, near: .1, far: 80 });
  sun.shadow.bias = -.0003; sun.shadow.normalBias = .04;
  const make = createMaker(THREE, kit), { lathe, ring, tube, ball, add } = make;
  const farm = new THREE.Group(); farm.name = 'Farm'; scene.add(farm); buildFarm(THREE, make, scene, farm);
  const house = buildHenhouse(THREE, make, scene);
  // What moves casts no real shadow (shadows are drawn once); soft discs on the grass follow it.
  const still = group => group.traverse(m => { m.castShadow = false; });
  const shade = new THREE.MeshBasicMaterial({ color: 0x2f4a1c, transparent: true, opacity: .26, depthWrite: false }), disc = new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2);
  const shadow = name => { const m = new THREE.Mesh(disc, shade); m.name = name; m.position.y = .09; m.renderOrder = 1; scene.add(m); return m; };

  const hens = HEN_LOOKS.map(look => createHen(THREE, make, scene, look));
  const actors = hens.map(() => ({ squat: 0, flap: 0, sway: 0 }));
  const basket = new THREE.Group(); basket.name = 'Basket'; scene.add(basket);
  const weave = lathe([[0, 0], [.72, 0], [.84, .35], [.98, .75], [1.06, RIM], [.96, RIM], [.88, .75], [.7, .2], [0, .2]], 0, 0, 0, 0xd39a55, basket); weave.scale.z = .8;
  for (const [y, r, color] of [[.12, .78, 0xb97c3b], [.36, .87, 0xe6b673], [.6, .95, 0xb97c3b], [.84, 1.03, 0xe6b673]]) { const band = ring(r, .055, 0, y, 0, color, basket); band.rotation.x = Math.PI / 2; band.scale.y = .8; }
  const rim = ring(1.03, .1, 0, RIM, 0, 0xf27776, basket); rim.rotation.x = Math.PI / 2; rim.scale.y = .8;
  for (const side of [-1, 1]) { const handle = ring(.24, .06, side * 1.1, .78, 0, 0xb97c3b, basket); handle.rotation.x = .2; }
  const hay = tube(1, .1, 0, RIM - .32, 0, 0xf5d680, basket); hay.scale.set(.88, .1, .7);
  for (const side of [-1, 1]) ball(.055, .075, .04, side * .2, .52, .78, 0x4a3324, basket);
  ring(.11, .025, 0, .44, .79, 0x4a3324, basket, Math.PI).rotation.z = Math.PI;
  const basketShade = shadow('Basket shadow'); basketShade.scale.set(1.35, 1, 1);

  // One egg shape, pointed at the top; one colour per hen.
  const eggShape = lathe([...Array(13)].map((_, i) => { const a = Math.PI * i / 12; return [Math.sin(a) * .33 * (1 + .12 * Math.cos(a)), -Math.cos(a) * .42]; }), 0, 0, 0, 0xffffff, basket).geometry;
  basket.children.at(-1).removeFromParent();
  const shells = [0xfffaf0, 0xf2c79c, 0xffe3ad, 0xdcebf2].map(color => new THREE.MeshLambertMaterial({ color, emissive: 0x2a221a }));
  const egg = (name, parent, hen) => { const m = new THREE.Mesh(eggShape, shells[hen]); m.name = name; m.visible = false; parent.add(m); return m; };
  const falling = Array.from({ length: FALLING }, () => ({ egg: egg('Egg', scene, 0), shade: shadow('Egg shadow') }));
  const heap = HEAP.map((spot, i) => { const m = egg('Basket egg', basket, i % HENS); m.scale.setScalar(.82); m.position.set(spot.x, spot.y, spot.z); m.rotation.z = -spot.lean; return m; });
  const gift = egg('New egg', scene, 1);
  // Broken eggs, the last three: a white, a yolk and two pieces of shell on the grass.
  const splats = Array.from({ length: 3 }, () => {
    const g = new THREE.Group(); g.name = 'Broken egg'; scene.add(g);
    for (const [x, z, r] of [[0, 0, .5], [.4, .12, .28], [-.38, .16, .3], [.1, -.2, .34]]) ball(r, .05, r * .72, x, .04, z, 0xffffff, g);
    ball(.23, .15, .21, .02, .1, .04, 0xffb92e, g);
    for (const [x, lean] of [[-.62, .5], [.66, -.6]]) { const piece = add(new THREE.SphereGeometry(.24, 10, 5, 0, Math.PI * 2, 0, Math.PI * .5), new THREE.MeshLambertMaterial({ color: 0xfff1dc, side: THREE.DoubleSide }), x, .2, .12, g); piece.rotation.set(Math.PI, 0, lean); }
    g.visible = false; return g;
  });
  const chicks = SPOTS.map(() => createChick(THREE, make, scene));
  const splash = createSplash(THREE, scene, { count: 40, gravity: 8, color: 0xfff6e0, name: 'Shell bits' }), sparkles = createSparkles(THREE, scene, { count: 70, fog: false });
  // What is baked has no name; the farm's own groups (barn, mill, sails) never move.
  for (const group of [farm, house.top, basket, ...hens, ...chicks, ...splats]) mergeColoredParts(THREE, group);
  for (const group of [basket, ...hens, ...chicks, ...splats]) still(group);

  let high = 5.6, time = 0, bounce = 0, broken = 0;
  const nest = i => ({ x: henX(i), y: high + NEST.y, z: NEST.z });
  function seat() { hens.forEach((hen, i) => { const { x, y, z } = nest(i); hen.position.set(x, y, z); hen.rotation.set(0, hen.userData.turn, 0); hen.scale.setScalar(1); hen.head.rotation.set(0, 0, 0); hen.wings.forEach(w => { w.rotation.z = 0; }); }); }
  /** How high the henhouse stands; the still shadows must be drawn again afterwards. */
  function setHeight(height) { high = height; house.top.position.y = height; house.posts.scale.y = height; seat(); }
  /** The height of an egg at its way down `q` (game.js). */
  const eggHeight = q => q < 1 ? mix(high + EXIT, RIM + .1, Math.max(0, q) ** 1.6) : mix(RIM + .1, REST, clamp((q - 1) / (LAND - 1)));
  function reset() {
    time = bounce = broken = 0;
    for (const a of actors) a.squat = a.flap = a.sway = 0;
    for (const { egg, shade } of falling) egg.visible = shade.visible = false;
    for (const thing of [...heap, ...splats, ...chicks, gift]) thing.visible = false;
    gift.scale.setScalar(1); splash.clear(); sparkles.clear(); seat();
    basket.position.set(0, 0, PLAY_Z); basket.rotation.set(0, 0, 0); basket.scale.setScalar(1); basketShade.position.set(0, .09, .1);
  }
  function wave(hen, amount, stamp) { hen.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * amount * (.75 + .45 * Math.sin(stamp * 11)); }); }
  // A hen in her nest: she looks round, sits down and wriggles before an egg, and flaps after it.
  function brood(laying, dt) {
    hens.forEach((hen, i) => {
      const a = actors[i], due = laying?.hen === i ? 1 : 0;
      a.squat += (due - a.squat) * Math.min(1, dt * 9); a.flap = Math.max(0, a.flap - dt / .9); if (due) a.sway += dt;
      const flap = Math.sin(Math.PI * clamp(a.flap)), breath = Math.sin(time * 1.7 + i * 1.9);
      hen.position.y = high + NEST.y + .012 * breath + .3 * flap;
      hen.scale.set(1 + .09 * a.squat, 1 - .13 * a.squat + .03 * flap, 1 + .06 * a.squat);
      hen.rotation.set(0, hen.userData.turn, .075 * a.squat * Math.sin(a.sway * 15));
      hen.head.rotation.set(.1 * breath * (1 - a.squat) - .16 * a.squat, .42 * Math.sin(time * .6 + i * 2.3) * (1 - a.squat), 0);
      wave(hen, .1 * a.squat + 1.05 * flap, time);
    });
  }
  // Poses of the two endings, from the time of the film alone (and where the basket was).
  function hatch(t, from, caught) {
    const top = Math.min(HEAP.length, caught) - 1;
    basket.position.x = mix(from, 0, ease(span(t, .2, 1.4)));
    const shake = span(t, 1.3, 1.8) * (1 - span(t, 3.5, 4));
    heap.forEach((m, i) => { m.rotation.z = -HEAP[i].lean + .1 * shake * Math.sin(t * 13 + i * 2); });
    chicks.forEach((chick, i) => {
      const k = span(t, HATCH[i], HATCH[i] + .85), egg = HEAP[top - i], [x, z] = SPOTS[i];
      chick.visible = t >= HATCH[i]; heap[top - i].visible = !chick.visible; if (!chick.visible) return;
      const hop = k < 1 ? 0 : .3 * Math.abs(Math.sin((t - HATCH[i] - .85) * 4.2)) * (1 - span(t, 5.4, 6.3));
      chick.position.set(mix(egg.x, x, k), mix(egg.y, .05, k * k) + 1.5 * 4 * k * (1 - k) + hop, mix(egg.z, z, k));
      chick.rotation.set(0, mix(0, -x * .12, k) + .25 * Math.sin(t * 2 + i) * (k < 1 ? 0 : 1), 0); chick.scale.setScalar(mix(.7, 1.15, k));
    });
    hens.forEach((hen, i) => { const on = span(t, .3 + i * .1, .7) * (1 - span(t, 5, 6)); hen.position.y = high + NEST.y + .22 * on * Math.abs(Math.sin(t * 4 + i)); wave(hen, .75 * on, t); });
  }
  function comfort(t, from) {
    // The brown hen flutters down, sits, and steps aside from a new egg. The basket makes room.
    const side = from > 0 ? -1 : 1, hen = hens[1], home = nest(1), k = span(t, .9, 2.6), out = ease(span(t, .9, 1.5)), sit = ease(span(t, 2.8, 3.3)) * (1 - ease(span(t, GIFT, GIFT + .4))), step = ease(span(t, GIFT + .1, GIFT + .9));
    basket.position.x = mix(from, -side * Math.max(1.9, Math.abs(from) * .55), ease(span(t, .3, 1.6)));
    const spot = side * .55;
    hen.position.set(mix(home.x, spot, ease(k)) + side * 1.15 * step, mix(home.y, .06, k * k) + .5 * Math.sin(Math.PI * k) + .35 * Math.sin(Math.PI * step), mix(home.z, 2.3, out));
    hen.rotation.set(0, mix(hen.userData.turn, -side * .3, step), .07 * sit * Math.sin(t * 14)); hen.scale.set(1 + .09 * sit, 1 - .13 * sit, 1 + .06 * sit);
    hen.head.rotation.set(.25 * step * (1 - span(t, 5.6, 6.2)), -side * .5 * step, 0); wave(hen, 1.15 * Math.sin(Math.PI * k) + .8 * Math.sin(Math.PI * step), t);
    gift.visible = t >= GIFT; gift.position.set(spot, .42 * .85 + .07, 2.3); gift.scale.setScalar(.85 * mix(.6, 1, ease(span(t, GIFT, GIFT + .4)))); gift.rotation.z = .12 * Math.sin(t * 3) * (1 - span(t, 5, 6.5));
  }
  /** view: { basket, caught, laying, eggs } of the game. film: null, or { kind, time } of an ending. */
  function update(view, dt, film = null) {
    time += dt; bounce = Math.max(0, bounce - dt / .45);
    const ending = film && (film.kind === 'won' || film.kind === 'lost');
    const before = basket.position.x; basket.position.x = view.basket;
    basket.rotation.z += (clamp((before - view.basket) * .35, -.16, .16) - basket.rotation.z) * Math.min(1, dt * 12); if (ending) basket.rotation.z = 0;
    const squash = Math.sin(Math.PI * bounce); basket.scale.set(1 + .07 * squash, 1 - .1 * squash, 1 + .07 * squash);
    heap.forEach((m, i) => { m.visible = i < view.caught; });
    brood(ending ? null : view.laying, dt);
    falling.forEach(({ egg, shade }, i) => {
      const fall = ending ? null : view.eggs[i]; egg.visible = shade.visible = Boolean(fall); if (!fall) return;
      const y = eggHeight(fall.q), near = clamp(fall.q);
      egg.material = shells[fall.hen]; egg.position.set(fall.x, y, PLAY_Z); egg.rotation.z = .14 * Math.sin(fall.q * 9); egg.scale.setScalar(mix(.75, 1, clamp(fall.q / .12)));
      shade.position.set(fall.x, .1, PLAY_Z); shade.scale.setScalar(mix(.2, .5, near));
    });
    if (film?.kind === 'won') hatch(film.time, view.basket, view.caught); else if (film?.kind === 'lost') comfort(film.time, view.basket);
    basketShade.position.x = basket.position.x; splash.update(dt); sparkles.update(dt);
  }
  /** What the game or a film leaves behind at one moment. */
  function event(name, { hen = 1, x = 0 } = {}) {
    if (name === 'lay') actors[hen].flap = 1;
    if (name === 'catch') { bounce = 1; sparkles.emit({ x, y: RIM + .35, z: .3 }, { amount: 10, sphere: 1.7, size: .13, life: .8, tint: 0xffd34d }); }
    if (name === 'break') { const g = splats[broken++ % splats.length]; g.position.set(x, .06, PLAY_Z + .25 * (broken % splats.length)); g.visible = true; splash.emit({ x, y: .15, z: PLAY_Z }, { amount: 14, speed: 2.4, spread: .9, size: .07 }); }
    if (name === 'cheer') for (const at of [-2.6, 0, 2.6]) sparkles.emit({ x: at, y: 3, z: .5 }, { amount: 12, sphere: 2.2, size: .17, life: 1.3, tint: 0xffd34d });
    if (name === 'hatch') splash.emit({ x: 0, y: RIM + .5, z: .2 }, { amount: 5, speed: 2.2, spread: .7, size: .07 });
    if (name === 'sparkle') sparkles.emit(gift.visible ? { x: gift.position.x, y: .6, z: 2.3 } : { x: 0, y: 2.2, z: 1 }, { amount: 18, sphere: 2.1, size: .15, life: 1.1, tint: 0xffd34d });
  }
  setHeight(high); reset();
  return { scene, hens, basket, falling, heap, chicks, gift, splats, setHeight, eggHeight, reset, update, event };
}
