import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { buildFish } from './swimmers.js';
import { createSpoonBowl } from './treasure-finish.js';

// Scene 2 "Treasures from Above": human things on the sea floor. A rusty silver
// spoon, a cracked hand mirror, an old music box, an open chest and the small
// wooden boat they fell from. Each factory returns
// { id, root, object, hit, onTap(), update(dt, time), reset() }.
// Sizes follow the story rule (no tappable thing under 1.4 units), so the
// treasures are storybook-large next to the Little Mermaid.
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
/** 0 → 1, hold, → 0: opens quickly, stays open, closes at the end. */
const plateau = (t, rise = .18, fall = .8) => smooth(t / rise) * (1 - smooth((t - fall) / (1 - fall)));
const floor = (sea, x, z) => sea.height(x, z);

/** The rusty silver spoon: rises, turns slowly and glints; then flips end over end. */
export function createSpoon({ THREE, scene, kit, sea, sparkles, finish = null, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Silver spoon', x, floor(sea, x, z) + .1, z, yaw);
  const spoon = addGroup(THREE, root, 'Spoon body');
  spoon.rotation.z = .08;
  const silver = finish ? finish.metal(0xd9e1ea, .32) : new THREE.MeshLambertMaterial({ color: 0xd9e1ea, emissive: 0x1d2630, flatShading: true });
  const rust = matte(0xa8552b), rustDark = matte(0x7a3d22);
  if (finish) {
    const handle = new THREE.CapsuleGeometry(.09, .98, 4, 12).rotateZ(-Math.PI / 2);
    mesh(handle, silver, -.25, .06, 0, 1, .46, 1, spoon);
    mesh(new THREE.CapsuleGeometry(.07, .15, 3, 10).rotateZ(-Math.PI / 2), silver, .38, .065, 0, 1, .42, 1, spoon);
    const bowl = mesh(createSpoonBowl(THREE), silver, .74, 0, 0, .38, 1, .28, spoon);
    bowl.name = 'Concave silver spoon bowl';
    mesh(kit.round, silver, -.89, .06, 0, .13, .045, .105, spoon);
  } else {
    mesh(kit.box, silver, -.25, .05, 0, 1.15, .07, .16, spoon); // handle
    mesh(kit.box, silver, -.85, .06, 0, .26, .08, .26, spoon).rotation.y = Math.PI / 4; // handle end
    mesh(kit.box, silver, .38, .06, 0, .22, .06, .1, spoon); // neck
    mesh(kit.round, silver, .74, .1, 0, .38, .1, .28, spoon); // bowl
  }
  for (const [px, pz, s, m] of [[-.6, .04, .09, rust], [.2, -.03, .07, rustDark], [.82, .1, .1, rust], [.62, -.12, .07, rustDark], [-.95, 0, .08, rust]])
    mesh(kit.facet, m, px, .1, pz, s, s * .45, s, spoon);
  const hit = createHitBox(THREE, root, { radius: .95, y: .2, name: 'spoon hit area' });
  let lift = 0, turn = 0, flip = 0, spinRate = 0, flipRate = 0;
  const duration = 2.4;
  const reaction = createTapReaction({ duration, variations: 2,
    apply(t, variation) {
      const e = pulse(t), calm = reducedMotion() ? .3 : 1;
      lift = e * .6 * calm;
      // Rates integrate to exactly one turn over the reaction (∫ pulse = 2/π).
      spinRate = variation ? 0 : TAU * e * Math.PI / (2 * duration) * calm;
      flipRate = variation ? TAU * e * Math.PI / (2 * duration) * calm : 0;
    },
    rest() { lift = 0; spinRate = 0; flipRate = 0; } });
  const glint = new THREE.Vector3();
  return {
    id: 'spoon', root, object: root, hit,
    onTap() {
      const variation = reaction.trigger();
      sound(variation ? 'spoonFlip' : 'spoon');
      sparkles.emit(root.getWorldPosition(glint).setY(glint.y + .4), { amount: 9, spread: 1.4, tint: 0xf4fbff });
    },
    update(dt, time) {
      reaction.update(dt);
      turn += spinRate * dt;
      flip += flipRate * dt;
      spoon.position.y = lift + Math.sin(time * .9 + x) * .015;
      spoon.rotation.set(flip, turn, .08 + lift * .2);
      if (reaction.active && Math.random() < dt * 5) sparkles.emit(root.getWorldPosition(glint).setY(glint.y + lift + .2), { amount: 1, spread: 1, size: .1 });
    },
    reset() { reaction.reset(); turn = flip = 0; },
  };
}

/** The cracked hand mirror, propped on a stone: it catches the light and throws glints around. */
export function createMirror({ THREE, scene, kit, sea, sparkles, finish = null, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Cracked mirror', x, floor(sea, x, z), z, yaw);
  mesh(kit.facet, matte(0x6e7c93), 0, .25, -.45, .7, .45, .55, root); // the stone it leans on
  const mirror = addGroup(THREE, root, 'Mirror', 0, .1, 0);
  mirror.rotation.x = -.42; // leaning back
  const gold = finish ? finish.metal(0xd9a441) : matte(0xd9a441), goldDark = finish ? finish.metal(0xa8772a, .66) : matte(0xa8772a);
  mesh(new THREE.CylinderGeometry(.09, .11, 1, finish ? 12 : 6).translate(0, -.5, 0), goldDark, 0, .5, 0, 1, .75, 1, mirror); // handle
  const head = addGroup(THREE, mirror, 'Mirror head', 0, 1.18, 0);
  if (finish) {
    mesh(new THREE.SphereGeometry(1, 24, 12), goldDark, 0, 0, 0, .54, .67, .092, head);
    const frame = mesh(new THREE.TorusGeometry(.50, .055, 8, 32), gold, 0, 0, .108, 1, 1.24, 1, head);
    frame.name = 'Oval brass mirror frame';
  } else mesh(kit.round, gold, 0, 0, 0, .58, .72, .1, head); // frame
  const glass = finish ? new THREE.MeshStandardMaterial({ color: 0xc9eefc, emissive: 0x2c5566, roughness: .24, metalness: .16 }) : new THREE.MeshLambertMaterial({ color: 0xc9eefc, emissive: 0x2c5566, flatShading: true });
  const pane = new THREE.Mesh(new THREE.CircleGeometry(.48, finish ? 32 : 12), glass);
  pane.scale.y = 1.24;
  pane.position.z = .1;
  head.add(pane);
  const crack = matte(0x37505c);
  if (finish) {
    // Connected branching cracks, kept inside the oval and just above the pane.
    for (const [[ax, ay], [bx, by]] of [[[.34,.37],[.08,.12]], [[.08,.12],[-.18,-.05]], [[-.18,-.05],[-.34,-.36]], [[.08,.12],[.15,-.17]], [[.15,-.17],[.29,-.35]], [[-.18,-.05],[-.34,.15]]]) {
      const line = mesh(kit.box, crack, (ax+bx)/2, (ay+by)/2, .105, Math.hypot(bx-ax,by-ay), .015, .008, head);
      line.rotation.z = Math.atan2(by-ay,bx-ax);
    }
  } else for (const [cx, cy, len, rot] of [[.05, .1, .7, .9], [-.1, -.12, .5, -.5], [.15, -.2, .35, .2]])
    mesh(kit.box, crack, cx, cy, .11, len, .025, .01, head).rotation.z = rot;
  for (let k = 0; k < 8; k++) { // little pearls round the frame
    const a = k / 8 * TAU;
    mesh(kit.round, matte(0xfff4e6), Math.sin(a) * .58, Math.cos(a) * .72, .07, .06, .06, .04, head);
  }
  // The light beam it reflects: a soft additive cone that sweeps round the sand.
  const beamMaterial = new THREE.MeshBasicMaterial({ color: 0xfff6c8, transparent: true, opacity: 0, depthWrite: false,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  const beam = new THREE.Mesh(new THREE.ConeGeometry(.9, 5, 10, 1, true).translate(0, -2.5, 0).rotateX(-Math.PI / 2), beamMaterial);
  beam.name = 'Mirror light';
  beam.renderOrder = 1;
  beam.visible = false;
  head.add(beam);
  const hit = createHitBox(THREE, root, { radius: 1, y: .9, name: 'mirror hit area' });
  let shine = 0, sweep = 0, wobble = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, variation) {
      shine = plateau(t, .15, .7);
      sweep = (variation ? -1 : 1) * Math.sin(t * Math.PI * 1.5) * (reducedMotion() ? .3 : 1.1);
      wobble = variation ? pulse(t) * .25 : 0;
    },
    rest() { shine = 0; sweep = 0; wobble = 0; } });
  const at = new THREE.Vector3();
  return {
    id: 'mirror', root, object: root, hit,
    onTap() {
      reaction.trigger();
      sound('mirror');
      head.getWorldPosition(at);
      sparkles.emit(at, { amount: 6, spread: .8, tint: 0xfff6c8 });
      sparkles.emit({ x: at.x, y: floor(sea, at.x, at.z) + .25, z: at.z }, { amount: 10, ring: 1.6, size: .14, life: 1.6, tint: 0xfff2b0 });
    },
    update(dt, time) {
      reaction.update(dt);
      glass.emissive.setRGB(.17 + shine * .6, .33 + shine * .5, .4 + shine * .4);
      beam.visible = shine > .01;
      beamMaterial.opacity = shine * .32;
      beam.rotation.set(.8, sweep, 0);
      mirror.rotation.set(-.42 + wobble * .3, Math.sin(time * .5) * .03 + wobble * Math.sin(time * 3), 0);
    },
    reset() { reaction.reset(); },
  };
}

/** The old music box: the lid opens, a tiny dancer rises and turns, a tune plays. */
export function createMusicBox({ THREE, scene, kit, sea, sparkles, finish = null, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Music box', x, floor(sea, x, z) - .05, z, yaw);
  root.rotation.z = .05;
  const wood = finish ? finish.wood(0x8a5a3c) : matte(0x8a5a3c), woodDark = finish ? finish.wood(0x6b4329) : matte(0x6b4329), gold = finish ? finish.metal(0xe0b04a) : matte(0xe0b04a), velvet = matte(0xb8325a);
  const [w, h, d] = [1.5, .72, 1];
  mesh(kit.box, wood, 0, h / 2, 0, w, h, d, root);
  mesh(kit.box, velvet, 0, h - .02, 0, w - .12, .04, d - .12, root);
  for (const y of [.12, h - .1]) mesh(kit.box, gold, 0, y, 0, w + .03, .05, d + .03, root); // gold bands
  mesh(kit.box, woodDark, 0, .03, 0, w + .1, .06, d + .1, root); // plinth
  const lid = addGroup(THREE, root, 'Music box lid', 0, h, -d / 2);
  mesh(kit.box, wood, 0, .07, d / 2, w + .04, .14, d + .04, lid);
  mesh(kit.box, gold, 0, .145, d / 2, .5, .02, .3, lid);
  mesh(kit.box, velvet, 0, -.005, d / 2, w - .12, .02, d - .12, lid);
  if (finish) {
    // A front latch and corner fittings stay on their existing moving/rigid parents.
    mesh(kit.box, gold, 0, h - .15, d / 2 + .025, .18, .20, .045, root);
    mesh(kit.round, woodDark, 0, h - .15, d / 2 + .052, .035, .055, .017, root);
    for (const x of [-.6, .6]) {
      mesh(kit.box, gold, x, .36, d / 2 + .016, .05, .43, .035, root);
      mesh(kit.box, gold, x, .07, -.01, .075, .05, .23, lid);
    }
  }
  const crank = addGroup(THREE, root, 'Music box key', w / 2 + .06, h * .5, 0);
  mesh(kit.box, gold, .08, 0, 0, .16, .05, .05, crank);
  mesh(kit.box, gold, .16, 0, 0, .04, .26, .12, crank);
  // The dancer stands on a pedestal inside and rises when the lid opens.
  const dancer = addGroup(THREE, root, 'Music box dancer', 0, h - .45, .05);
  mesh(new THREE.CylinderGeometry(.07, .09, .4, finish ? 12 : 6).translate(0, .2, 0), gold, 0, 0, 0, 1, 1, 1, dancer);
  mesh(new THREE.ConeGeometry(.2, .22, finish ? 16 : 8).translate(0, .11, 0), matte(0xffb3d1), 0, .38, 0, 1, 1, 1, dancer); // skirt
  mesh(finish ? kit.round : kit.box, matte(0xffd9e6), 0, .58, 0, .1, .18, .08, dancer); // body
  mesh(kit.round, matte(0xf1c7a5), 0, .73, 0, .07, .07, .07, dancer); // head
  if (finish) {
    for (const side of [-1,1]) {
      mesh(kit.round, matte(0xf1c7a5), side * .095, .67, 0, .085, .023, .023, dancer).rotation.z = side * .28;
      mesh(kit.round, matte(0x85583b), side * .035, .755, -.022, .04, .045, .043, dancer);
    }
  } else mesh(kit.box, matte(0xf1c7a5), 0, .67, 0, .34, .03, .03, dancer); // arms
  const hit = createHitBox(THREE, root, { radius: 1, y: .5, name: 'music box hit area' });
  let open = 0, twirl = 0, twirlRate = 0, direction = 1, held = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 2,
    apply(t, variation) {
      open = plateau(t, .16, .82);
      direction = variation ? -1 : 1;
      twirlRate = open * (reducedMotion() ? 1 : 3.2);
    },
    rest() { open = 0; twirlRate = 0; } });
  const top = new THREE.Vector3();
  return {
    id: 'music-box', root, object: root, hit,
    /** Keeps the lid open `k` (0 to 1) for as long as the story wants (Watch mode). */
    hold(k) { held = k; },
    onTap() {
      const variation = reaction.trigger();
      sound(variation ? 'musicBoxWaltz' : 'musicBox');
      sparkles.emit(root.getWorldPosition(top).setY(top.y + 1), { amount: 6, spread: .6, tint: 0xffe08a });
    },
    update(dt) {
      reaction.update(dt);
      const shown = Math.max(open, held);
      twirl += Math.max(twirlRate, held * (reducedMotion() ? .5 : 1.6)) * direction * dt;
      lid.rotation.x = -1.85 * shown;
      dancer.position.y = h - .45 + shown * .55;
      dancer.rotation.y = twirl;
      crank.rotation.x = twirl * .5;
      if (open > .5 && Math.random() < dt * 3) sparkles.emit(root.getWorldPosition(top).setY(top.y + 1.3), { amount: 1, spread: .5, size: .09, tint: 0xffe08a, speed: .5 });
    },
    reset() { reaction.reset(); twirl = 0; held = 0; },
  };
}

/** The open treasure chest: the lid bounces and the coins glitter. */
export function createChest({ THREE, scene, kit, sea, sparkles, finish = null, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Treasure chest', x, floor(sea, x, z) - .12, z, yaw);
  root.rotation.z = -.1;
  const wood = finish ? finish.wood(0x6b4329) : matte(0x6b4329), band = finish ? finish.metal(0x56606b, .62) : matte(0x56606b), coin = finish ? finish.metal(0xf2c14e, .38) : matte(0xf2c14e);
  const [w, h, d] = [1.5, .7, .95];
  mesh(kit.box, wood, 0, h / 2, 0, w, h, d, root);
  for (const bx of [-.5, .5]) mesh(kit.box, band, bx, h / 2, 0, .1, h + .02, d + .02, root);
  const lid = addGroup(THREE, root, 'Chest lid', 0, h, -d / 2);
  mesh(kit.box, wood, 0, .1, d / 2, w + .04, .2, d + .04, lid);
  mesh(kit.box, wood, 0, .24, d / 2, w + .02, .12, d * .7, lid); // a gently rounded top
  for (const bx of [-.5, .5]) mesh(kit.box, band, bx, .17, d / 2, .1, .36, d + .06, lid);
  const coinShape = new THREE.CylinderGeometry(.11, .11, .03, finish ? 14 : 8);
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4, r = (i % 4) * .14;
    mesh(coinShape, coin, Math.cos(a) * r * 1.8, h + .02 + (i % 3) * .03, Math.sin(a) * r, 1, 1, 1, root).rotation.set(.3 * (i % 2), 0, .2);
  }
  for (const [cx, cz] of [[.95, .4], [1.2, -.1], [.8, .75]]) mesh(coinShape, coin, cx, .02, cz, 1, 1, 1, root).rotation.x = .2;
  const hit = createHitBox(THREE, root, { radius: 1, y: .5, name: 'chest hit area' });
  let bounce = 0;
  const reaction = createTapReaction({ duration: 2, variations: 1,
    apply(t) { bounce = Math.sin(t * Math.PI * 2) * pulse(t) * (reducedMotion() ? .2 : .55); },
    rest() { bounce = 0; } });
  const at = new THREE.Vector3();
  return {
    id: 'chest', root, object: root, hit,
    onTap() {
      reaction.trigger();
      sound('chest');
      sparkles.emit(root.getWorldPosition(at).setY(at.y + .9), { amount: 10, spread: 1.2, tint: 0xffd75e });
    },
    update(dt) { reaction.update(dt); lid.rotation.x = -1.25 + bounce; },
    reset() { reaction.reset(); },
  };
}

/**
 * The small wooden boat the treasures fell from, half sunk in the sand. Taps
 * alternate: the planks creak and three little fish swim out of the cabin window
 * and back in; then the broken mast sways and bubbles rise from the window.
 */
export function createShipwreck(ctx, { x, z, yaw = 0 }) {
  const { THREE, scene, kit, sea, bubbles, finish = null, sound = () => {}, reducedMotion = () => false } = ctx;
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Shipwreck', x, floor(sea, x, z) - .35, z, yaw);
  const hull = addGroup(THREE, root, 'Shipwreck hull');
  const roll = .28;
  hull.rotation.set(.06, 0, roll);
  const planks = [0x7a5235, 0x8a5f3e, 0x6b4630, 0x93684a].map(c => finish ? finish.wood(c) : matte(c));
  const L = 4.6;
  mesh(kit.box, planks[2], 0, .15, 0, L, .25, 1.3, hull); // bottom
  for (const side of [-1, 1]) for (let k = 0; k < 3; k++) {
    if (side === 1 && k === 2) continue; // a missing plank
    const plank = mesh(kit.box, planks[k % 4], -.1, .4 + k * .32, side * (.7 + k * .1), L - .4 - k * .2, .3, .1, hull);
    plank.rotation.x = side * -.25;
  }
  for (const side of [-1, 1]) { // the bow narrows to a point
    const bow = mesh(kit.box, planks[1], L / 2 + .2, .65, side * .38, 1.1, .9, .1, hull);
    bow.rotation.y = side * .6;
  }
  mesh(kit.box, planks[3], -L / 2 + .1, .65, 0, .12, .95, 1.55, hull); // stern
  // The cabin with its round window toward the middle of the scene (+Z).
  const cabin = addGroup(THREE, hull, 'Shipwreck cabin', -1, .9, 0);
  mesh(kit.box, planks[0], 0, .45, 0, 1.4, .95, 1.2, cabin);
  mesh(kit.box, planks[2], 0, 1, 0, 1.6, .12, 1.4, cabin).rotation.z = .08;
  const brass = finish ? finish.metal(0xc9a14a, .62) : matte(0xc9a14a);
  mesh(new THREE.TorusGeometry(.24, .05, 5, 12), brass, 0, .5, .61, 1, 1, 1, cabin);
  mesh(new THREE.CircleGeometry(.22, 12), matte(0x0f2a3a), 0, .5, .605, 1, 1, 1, cabin);
  // The broken mast and a torn sail.
  const mast = addGroup(THREE, hull, 'Shipwreck mast', .7, .3, 0);
  mesh(new THREE.CylinderGeometry(.09, .11, 1, 6).translate(0, .5, 0), planks[1], 0, 0, 0, 1, 2.6, 1, mast);
  mast.rotation.z = -.35;
  const sail = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.1, 2, 2), new THREE.MeshLambertMaterial({ color: 0xe8dcc2, side: THREE.DoubleSide, flatShading: true }));
  sail.position.set(.6, 1.6, 0);
  sail.rotation.set(0, Math.PI / 2, .3);
  mast.add(sail);
  for (let k = 0; k < 7; k++) mesh(kit.facet, matte(0xd8d2c4), -L / 2 + .4 + k * .6, .3 + (k % 2) * .2, .82, .07, .05, .07, hull); // barnacles
  for (let k = 0; k < 4; k++) mesh(new THREE.ConeGeometry(.06, .7, 4).translate(0, .35, 0), matte(0x2c8650), -1.6 + k * 1.1, .2, (k % 2 ? 1 : -1) * .78, 1, 1, 1, hull).rotation.z = (k % 2 ? .3 : -.3);
  // Three little fish live in the cabin.
  hull.updateMatrix(); cabin.updateMatrix();
  // The window's place in the boat's own space, just outside the glass.
  const porthole = new THREE.Vector3(0, .5, .75).applyMatrix4(cabin.matrix).applyMatrix4(hull.matrix);
  const fish = ['yellow', 'clown', 'yellow'].map((kind, i) => {
    const model = buildFish(ctx, root, kind, `Wreck fish ${i + 1}`);
    model.root.scale.setScalar(.75);
    model.root.visible = false;
    return { ...model, lag: i * .12, side: i - 1 };
  });
  const hit = createHitBox(THREE, root, { radius: 2.3, y: 1, name: 'shipwreck hit area' });
  let creak = 0, creakClock = 0, swim = -1, sway = 0, swayClock = 0, wag = 0;
  const reaction = createTapReaction({ duration: 2.8, variations: 2,
    apply(t, variation) {
      creak = variation ? 0 : pulse(t);
      swim = variation ? -1 : t;
      sway = variation ? pulse(t) : 0;
    },
    rest() { creak = 0; swim = -1; sway = 0; } });
  const point = new THREE.Vector3(), next = new THREE.Vector3(), windowWorld = new THREE.Vector3(), aim = new THREE.Vector3();
  function fishAt(p, side, target) {
    // Out of the window, a loop toward the middle of the scene, and back in.
    const out = Math.sin(Math.PI * p);
    return target.set(porthole.x + Math.sin(TAU * p) * 1.2 * side + side * out * .6, porthole.y + out * .9, porthole.z + out * 2.6);
  }
  return {
    id: 'shipwreck', root, object: root, hit,
    onTap() {
      const variation = reaction.trigger();
      sound(variation ? 'wreckSway' : 'wreck');
      if (variation) bubbles.emit(root.localToWorld(windowWorld.copy(porthole)), { amount: 8, spread: .3, size: .07 });
    },
    update(dt, time) {
      reaction.update(dt);
      const calm = reducedMotion() ? .3 : 1;
      creakClock += dt * (2 + creak * 1.5);
      swayClock += dt * 1.6;
      hull.rotation.z = roll + Math.sin(creakClock) * .035 * creak * calm;
      hull.rotation.x = .06 + Math.sin(creakClock * .7) * .02 * creak * calm;
      mast.rotation.z = -.35 + Math.sin(swayClock) * .16 * sway * calm;
      sail.rotation.z = .3 + Math.sin(swayClock * 1.3 + 1) * (.05 + .2 * sway) * calm;
      wag += dt * 7;
      for (const member of fish) {
        const p = swim < 0 ? -1 : Math.min(1, Math.max(0, (swim - member.lag) / (1 - .3)));
        member.root.visible = p > .02 && p < .98;
        if (!member.root.visible) continue;
        fishAt(p, member.side || .6, point);
        fishAt(Math.min(1, p + .01), member.side || .6, next);
        member.root.position.copy(point);
        member.root.lookAt(root.localToWorld(aim.copy(next)));
        member.tail.rotation.y = Math.sin(wag + member.lag * 9) * .5;
      }
    },
    reset() { reaction.reset(); },
  };
}
