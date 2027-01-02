import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { wonderPlan } from '../../core/story-stage.js';
import { stage } from './cast.js';
import { createFishActor } from './golden-fish.js';
import { bankX, createHighlands, riverGround, WATER } from './highlands.js';
import { createButterflyFlowers, createCrab, createFrog, createKingfisher } from './riverside.js';

// Scene 1, "The Golden Fish": Toba lives alone. One misty morning he walks to the river with his
// rod and his basket, waits with a frog for company, and lands a golden fish. A tap on him: the
// fish hops back into the river, and he has to catch it all over again.
export const fishingGround = riverGround;
const clamp01 = v => Math.max(0, Math.min(1, v));
export const FISHING_LAYOUT = Object.freeze({ toba: Object.freeze({ x: .3, z: .9, yaw: 1.5 }), float: Object.freeze([2.75, 1.05]), basket: Object.freeze([.2, 2.05]), fishing: 1.5 });
const L = FISHING_LAYOUT, [FX, FZ] = L.float, [BX, BZ] = L.basket, INSIDE = .3, LYING = Math.atan2(-(BZ - FZ), BX - FX);
export const FISHING_POSE = Object.freeze({ position: [4.5, 2.75, 6.5], target: [.55, 1, 1] });
/** The film's chapters, in seconds. */
export const FISHING_FILM = Object.freeze({ walk: 0, arrive: 7, lift: 14, cast: 20, wait: 27, nibble: 34, bite: 40, land: 46, kneel: 54, marvel: 61, care: 68, end: 76 });
const F = FISHING_FILM;
// Flights of the fish: river to basket, 1.3 s; the wonder starts with one the other way.
const LANDS = [F.land + .6, F.land + 1.9];
const W = Object.freeze({ out: [.5, 1.6], fling: [2.1, 3.1], dunk: 4.6, lands: [5.6, 6.9], end: 9.6 });
export const CATCH_REPLAY = wonderPlan(W.end, { t: 1.2, look: [1.1, .8, 1.3], angle: .55, distance: 5, height: 1.5 }, { t: 4.4, look: [1.3, .9, 1.1], angle: .75, distance: 5, height: 1.4 }, { t: 7, look: [.5, 1.05, 1.4], angle: .6, distance: 4, height: 1 }, { t: 8.6, look: [.35, 1.15, 1.4], angle: .55, distance: 3.9, height: .9 });

const FILM = {
  end: F.end, captions: [F.walk, F.arrive, F.lift, F.cast, F.wait, F.nibble, F.bite, F.land, F.kneel, F.marvel, F.care],
  shots: [
    [F.walk, [-.1, 1.15, -2.8], .5, 6.6, 1.5], [F.arrive, [.45, 1.05, .9], .85, 4.5, 1], [F.lift, [.35, 1.4, .9], 1.15, 3.4, .5], [F.cast, [1.1, 1.1, .9], .45, 5.8, 1.5], [F.wait, [.95, .75, .45], .75, 4.5, 1.2],
    [F.nibble, [2.6, -.35, 1.1], .5, 3, 1.5], [F.bite, [1.15, .85, .9], .6, 4.6, 1.2], [F.land, [1, .95, 1.4], .7, 4.8, 1.2], [F.kneel, [.2, .8, 1.55], .95, 3.1, .8], [F.marvel, [.25, .75, 1.7], 1.25, 2.6, .8], [F.care, [.25, .85, 1.55], .6, 3.4, .8],
  ],
  marks: { toba: [
    { at: 0, x: bankX(-7.5, .95), z: -7.5, yaw: .1 }, { at: .1, to: 7.4, x: bankX(-1.1, .85), z: -1.1, yaw: .2, via: [[bankX(-5, .95), -5], [bankX(-3, .95), -3]] },
    { at: F.arrive, x: bankX(-.9, .8), z: -.9, yaw: .25 }, { at: F.arrive + .1, to: F.arrive + 2.7, x: L.toba.x, z: L.toba.z, yaw: .2 }, { at: F.arrive + 5, yaw: 1.1 },
    { at: F.lift, x: L.toba.x, z: L.toba.z, yaw: L.fishing }, { at: F.kneel, x: .1, z: 1.3, yaw: .25 },
  ] },
  poses: { toba: {
    shoulder: [[-2, F.arrive + 5.4, .9]], kneel: [[F.arrive + 2.7, F.arrive + 4.9, .8, .75], [F.kneel + .5, F.end + 2, 1]], gaze: [[F.arrive + 5.3, F.lift, .8, .4]], look: [[2, 5.4, 1, .6], [F.wait + 1.6, F.wait + 5.6, .9, -.55]],
    rod: [[F.lift - 2, F.kneel, .7]], fling: [[F.lift + 2.4, F.cast + 1.1, .55, .45], [F.cast - .4, F.cast + 1.6, .6]], pull: [[F.bite + .8, LANDS[0] + .5, .5]], wow: [[F.bite + .7, F.bite + 4], [LANDS[1], F.kneel + 3], [F.marvel, F.marvel + 3]],
    joy: [[F.wait + 2, F.nibble], [F.kneel + 3, F.marvel], [F.marvel + 3, F.end + 1]], sad: [[F.arrive + 5, F.lift + 1]], lean: [[F.nibble, F.bite + .6, .8, .5], [F.kneel + 1.5, F.care, 1, .8]], talk: [[F.marvel + 1.4, F.marvel + 5.8, .5], [F.care + .8, F.care + 5.5, .5]], heart: [[F.care + 1.2, F.care + 5.6, .8]], nod: [[F.care + 4, F.end, .7, .6]],
  } },
  cues: [[2, 'songbirds'], [F.arrive + 3, 'greet'], [F.cast + 1.7, 'paddle'], [F.cast + 2.9, 'puddle'], [F.wait + 1.4, ({ set }) => set.frog.hop()], [F.wait + 4.2, ({ set }) => { if (!set.bird.dive.active) set.bird.dive.start(); }], [F.nibble + .8, 'puddle'], [F.nibble + 3, 'puddle'], [F.bite + .4, 'splash'], [LANDS[0], 'splash'], [LANDS[1], 'magic'], [F.marvel + 1, 'lotus'], [F.care + 1.2, 'promise'],
    ...[0, 2.6, F.marvel - F.land, F.care - F.land + 2].map(at => [LANDS[1] + (at < 5 ? at : at - 1.9), ({ sparkle }) => sparkle(BX, .6, BZ, { amount: 13, spread: .55, tint: 0xffd873 })])],
};

/** Rod, line, float, basket and the fish, all told by one state. */
function createTackle({ THREE, scene, kit, sound, actors: { toba }, sparkle }) {
  const { mesh, round, matte } = kit, V = () => new THREE.Vector3();
  const float = addGroup(THREE, scene, 'Fishing float', FX, WATER, FZ), red = matte(0xe0483c), cream = matte(0xfff0cc);
  mesh(round, red, 0, .14, 0, .12, .1, .12, float); mesh(round, cream, 0, .06, 0, .128, .085, .128, float); mesh(new THREE.CylinderGeometry(.014, .014, .2, 5), matte(0x5a4230), 0, .27, 0, 1, 1, 1, float);
  const basket = addGroup(THREE, scene, 'Toba’s fish basket', BX, 0, BZ), straw = [0xd0a262, 0xb07f46, 0xe0bb7c];
  mesh(new THREE.CylinderGeometry(.43, .33, .4, 16, 1, true), new THREE.MeshLambertMaterial({ color: straw[0], side: THREE.DoubleSide, flatShading: true }), 0, .21, 0, 1, 1, 1, basket); mesh(new THREE.CylinderGeometry(.33, .33, .03, 16), matte(straw[1]), 0, .02, 0, 1, 1, 1, basket); mesh(new THREE.CylinderGeometry(.385, .385, .02, 16), matte(0x6fb6bc), 0, .24, 0, 1, 1, 1, basket);
  for (let i = 0; i < 4; i++) mesh(new THREE.TorusGeometry(.345 + i * .028, .022, 5, 18), matte(straw[i % 2 ? 1 : 2]), 0, .06 + i * .115, 0, 1, 1, 1, basket).rotation.x = Math.PI / 2;
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rib = mesh(kit.box, matte(straw[1]), Math.sin(a) * .385, .21, Math.cos(a) * .385, .03, .4, .016, basket); rib.rotation.set(.25, a, 0, 'YXZ'); }
  for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(.1, .018, 5, 10, Math.PI), matte(straw[1]), s * .43, .4, 0, 1, 1, 1, basket).rotation.y = Math.PI / 2;
  const rod = addGroup(THREE, scene, 'Bamboo fishing rod'), N = 6, LONG = 2.5, tones = [0xcdb26c, 0xb89a55].map(matte);
  const sections = Array.from({ length: N }, (_, i) => { const r = .032 - i * .0042, shaft = mesh(new THREE.CylinderGeometry(r - .004, r, 1, 7), tones[i % 2], 0, 0, 0, 1, 1, 1, rod); shaft.name = 'Bamboo rod section'; return shaft; });
  const points = new Float32Array(12 * 3), lineShape = new THREE.BufferGeometry(); lineShape.setAttribute('position', new THREE.BufferAttribute(points, 3).setUsage(THREE.DynamicDrawUsage));
  const line = new THREE.Line(lineShape, new THREE.LineBasicMaterial({ color: 0x5b5545 })); line.name = 'Fishing line'; line.frustumCulled = false; scene.add(line);
  const fish = createFishActor(THREE, scene), ring = (i, mat) => { const one = mesh(new THREE.TorusGeometry(1, .035, 4, 26).rotateX(Math.PI / 2), mat, FX, WATER + .02, FZ, .1, 1, .1, scene); one.name = `Fishing ripple ${i}`; return one; };
  const foam = new THREE.MeshBasicMaterial({ color: 0xeefaf4, transparent: true, opacity: .6, depthWrite: false }), rings = [0, 1, 2].map(i => ring(i, foam));
  const drops = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xc4eef0 }), 16), dummy = new THREE.Object3D(); drops.name = 'Splash droplets'; drops.frustumCulled = false; scene.add(drops);
  const back = V(), front = V(), dir = V(), lay = V(), from = V(), to = V(), step = V(), tip = V(), end = V(), up = new THREE.Vector3(0, 1, 0), hooked = V();

  /** `s`: { grip 0..1 (hands on the rod), rest (the rod lies on the bank), bend, reel 0..1 (the float hangs at the tip), flight -1..1, splash, dunk, catch } */
  function show(s, time) {
    scene.updateMatrixWorld(true); toba.rightHand.getWorldPosition(back); toba.leftHand.getWorldPosition(front); const yaw = toba.object.rotation.y;
    dir.subVectors(front, back).normalize(); lay.set(-.25 * Math.sin(yaw), .62, -.25 * Math.cos(yaw)).normalize().lerp(dir, s.grip).normalize(); dir.copy(lay);
    if (s.rest) { back.set(-.55, .06, -.35); dir.set(.16, .012, .98).normalize(); }
    rod.position.copy(back); from.copy(dir).multiplyScalar(-.3); const start = from.clone();
    sections.forEach((shaft, i) => { const u = (i + 1) / N; to.copy(start).addScaledVector(dir, LONG * u); to.y -= s.bend * u * u; if (!s.rest) { to.x += .25 * s.bend * u * u * Math.sin(yaw); } step.subVectors(to, from); shaft.scale.y = step.length(); shaft.quaternion.setFromUnitVectors(up, step.normalize()); shaft.position.copy(from).lerp(to, .5); from.copy(to); }); tip.copy(back).add(to);
    // The fish: unseen below, flying in an arc (`flight` 0..1 into the basket), or lying in the basket.
    const u = s.flight, flying = u > 0 && u < 1; fish.object.visible = u > 0;
    if (u < 1) { fish.object.position.set(FX + (BX - FX) * u, WATER - .25 + (INSIDE - WATER + .25) * u + 2.5 * 4 * u * (1 - u) * .55, FZ + (BZ - FZ) * u); const slope = (INSIDE - WATER + .25) + 5.5 * (1 - 2 * u), lying = smooth((u - .7) / .3); fish.object.rotation.set(0, LYING + (s.way < 0 ? Math.PI * smooth((1 - u) * 1.5) : 0) + .1 * Math.sin(time * .8) * lying, (s.way < 0 ? -1 : 1) * .8 * Math.atan(slope / 2.7) * (1 - lying) + .22 * lying); }
    else { fish.object.position.set(BX, INSIDE + .07 + .05 * Math.sin(time * 2) + .28 * Math.abs(Math.sin(s.flop * Math.PI * 3)) * (1 - s.flop) * (s.flop > 0), BZ); fish.object.rotation.set(0, LYING + .1 * Math.sin(time * .8), .22 + .25 * Math.sin(s.flop * Math.PI * 6) * (1 - s.flop)); }
    fish.pose(time, { flap: flying ? 1 : s.flop > 0 ? 1 : .15, curl: flying ? .5 * Math.sin(time * 14) : .12 * Math.sin(time * 1.7) });
    // The float on the water, swinging out on the line, or pulled along by the fish.
    const bob = .03 * Math.sin(time * 2.6), hang = end.set(tip.x, Math.max(.55, tip.y - .75), tip.z + .06 * Math.sin(time * 2));
    float.position.set(FX, WATER + bob - .24 * s.dunk - .09 * s.nibble, FZ); hooked.copy(fish.object.position).y += .5;
    if (flying && s.way > 0) float.position.lerp(hooked, smooth(Math.min(1, u * 4)));
    if (s.reel > 0) { const r = s.reel; float.position.lerp(hang, r); float.position.y += .9 * Math.sin(Math.PI * r) * (s.throwing ? 1 : .2); }
    float.rotation.set(.12 * Math.sin(time * 1.7) + .5 * s.nibble, 0, .14 * Math.sin(time * 2.1) - .3 * s.dunk); float.visible = line.visible = !s.rest;
    end.copy(float.position).y += .34; const slack = .3 * (1 - Math.min(1, s.bend * 2.5)) * (1 - s.reel);
    for (let i = 0; i < 12; i++) { const k = i / 11; points[i * 3] = tip.x + (end.x - tip.x) * k; points[i * 3 + 1] = tip.y + (end.y - tip.y) * k - slack * Math.sin(Math.PI * k); points[i * 3 + 2] = tip.z + (end.z - tip.z) * k; } lineShape.attributes.position.needsUpdate = true;
    rings.forEach((one, i) => { const v = clamp01(s.splash / 1.5 - i * .17); one.visible = v > 0 && v < 1; one.scale.set(.12 + .85 * v, 1, .12 + .85 * v); });
    for (let i = 0; i < 16; i++) { const v = clamp01(s.splash / .85 - .01 * i), a = i * 2.4, r = v * (.35 + .12 * (i % 4)), size = s.small ? .4 : 1; dummy.position.set(FX + Math.sin(a) * r, WATER + Math.sin(Math.PI * v) * (.5 + .2 * (i % 3)) * size, FZ + Math.cos(a) * r); dummy.scale.setScalar(v > 0 && v < 1 ? .05 * size * (1.1 - v * .5) : .0001); dummy.updateMatrix(); drops.setMatrixAt(i, dummy.matrix); } drops.instanceMatrix.needsUpdate = true;
  }
  return { show, float, basket, fish, targets: [
    { id: 'float', object: float, hit: createHitBox(THREE, float, { radius: .45, y: .1 }) }, { id: 'golden-fish', object: basket, hit: createHitBox(THREE, basket, { radius: .55, y: .3 }) },
  ], shine: () => { sound('magic'); sparkle(BX, .6, BZ, { amount: 12, spread: .5, tint: 0xffd873 }); } };
}
const since = (t, ...starts) => starts.reduce((best, at) => (t >= at ? t - at : best), -1);

export function createFishingScene(tools) {
  return stage(tools, {
    id: 'fishing', hero: 'toba', pose: FISHING_POSE, ground: fishingGround, homes: { toba: L.toba }, view: { lookUpLimit: 60 }, profile: 'daylight',
    actors: { toba: { look: { reactions: [['nod', 'greet'], ['joy', 'greet']] } } },
    lighting: { sky: 0xe9dfca, fog: [13, 62], fogColor: 0xecdfc8, hemisphere: [0xfff0da, 0x8a9a72, 1.85], sun: { color: 0xffdcae, intensity: 2.1, position: [-10, 9, -1] } },
    shadow: { center: [.5, .5], half: 9 },
    build(ctx) {
      const { THREE, scene } = ctx;
      const walk = (x, z) => Math.abs(x - bankX(z, .9)) < .42 + .1 * Math.sin(z * 2) && z < 3.4, land = createHighlands(THREE, scene, { mood: 'mist', mist: 7, path: walk, clear: (x, z) => (z > -9 && z < 3.2 && x > bankX(z, 1.7) && x < bankX(z, 0)) || Math.hypot(x - 3.6, z - 6) < 2.6 && x < bankX(z, 0),
        plants: { bamboo: [[-3.9, -3.4, 5.4], [-5.2, -1.6, 6], [7.4, -3.2, 5.6]], palm: [[-4.6, 3.6, 6.2], [8.6, 1.4, 6.8]], banana: [[-3.1, 1.4, 2.5], [-3.5, .5, 2.9], [6.5, -.9, 2.7]], reed: [[6, 2.2, 1.1], [5.7, 2.7, .9]] }, near: [[-6.4, .6, 5.2], [-5.4, -6.4, 5.8], [8.2, -6, 6], [9.5, 4.6, 5]] });
      const tackle = createTackle(ctx), flowers = createButterflyFlowers(ctx, -1.35, 2.5), crab = createCrab(ctx, .55, 3.35, .5), bird = createKingfisher(ctx, 5.4, -.9), frog = createFrog(ctx, [bankX(-.35, .26), -.35], [1.95, -.5]), friends = [flowers, crab, bird, frog];
      let dip = -1, flop = -1; const s = {};
      const [float, basket] = tackle.targets; float.onTap = () => { dip = 0; ctx.sound('splash'); }; basket.onTap = () => { flop = 0; tackle.shine(); };
      return { ...tackle, frog, bird, targets: [float, basket, ...friends.map(one => one.target)],
        update(dt, { t, w, time }) {
          land.update(dt); for (const one of friends) one.update(dt);
          if (dip >= 0 && (dip += dt) > 1.6) dip = -1; if (flop >= 0 && (flop += dt) > 1.5) flop = -1;
          Object.assign(s, { grip: 1, rest: false, bend: .12, reel: 0, throwing: false, flight: 1, way: 1, splash: dip, small: true, dunk: dip >= 0 ? .7 * Math.sin(Math.PI * clamp01(dip / 1.2)) : 0, nibble: 0, flop: flop >= 0 ? flop / 1.5 : 0 });
          basket.object.visible = true; basket.object.position.set(BX, 0, BZ);
          if (t >= 0) {
            s.grip = smooth(span(t, [F.lift - 1, F.lift])); s.flight = clamp01(span(t, LANDS)); s.rest = t >= F.kneel; s.reel = 1 - smooth(span(t, [F.cast + 1.5, F.cast + 2.8])); s.throwing = t > F.cast + 1; if (t > F.cast + 2.8) s.reel = 0;
            s.nibble = hold(t, [F.nibble + .7, F.nibble + 1.1], .2) + hold(t, [F.nibble + 2.9, F.nibble + 3.3], .2) + hold(t, [F.nibble + 4, F.nibble + 4.4], .2); s.dunk = hold(t, [F.bite + .4, LANDS[0]], .3) * (.8 + .2 * Math.sin(t * 9)); s.bend = .12 + .85 * hold(t, [F.bite + .5, LANDS[0] + .2], .5);
            s.splash = since(t, F.cast + 2.8, F.nibble + .8, F.nibble + 3, F.bite + .4, F.bite + 2.4, LANDS[0] + .05); s.small = t < F.bite; s.flop = t > LANDS[1] ? clamp01(span(t, [LANDS[1], LANDS[1] + 1.5])) % 1 : 0;
            if (t < F.arrive + 4.2) { // carried at his side, then set down where he kneels
              const hand = ctx.actors.toba.leftHand.getWorldPosition(basket.object.position), down = smooth(span(t, [F.arrive + 3, F.arrive + 4.2])); hand.y -= .42; hand.set(hand.x + (BX - hand.x) * down, Math.max(0, hand.y * (1 - down)), hand.z + (BZ - hand.z) * down);
            }
          } else if (w >= 0) {
            const leaving = w < W.out[1]; s.way = leaving ? -1 : 1; s.flight = leaving ? 1 - clamp01(span(w, W.out)) : clamp01(span(w, W.lands)); s.reel = smooth(span(w, [1.5, 2.3])) * (1 - smooth(span(w, [3, 3.9]))); s.throwing = w > 2.8;
            s.dunk = hold(w, [W.dunk, W.lands[0]], .3); s.bend = .12 + .85 * hold(w, [W.dunk + .1, W.lands[0] + .2], .4); s.splash = since(w, W.out[1] - .1, 3.9, W.dunk, W.lands[0] + .05); s.small = w > 3.8 && w < W.dunk; s.flop = w > W.lands[1] ? clamp01(span(w, [W.lands[1], W.lands[1] + 1.5])) % 1 : 0;
          }
          tackle.show(s, time);
        },
        reset() { dip = flop = -1; land.reset(); for (const one of friends) one.reset(); } };
    },
    idle({ actors: { toba }, time }) { toba.travel.rod = 1; toba.travel.look = .5 * Math.max(0, Math.sin(time * .35)) - .4 * Math.max(0, Math.sin(time * .35 + 2.6)); },
    film: FILM,
    wonder: { end: W.end, plan: CATCH_REPLAY, poses: { toba: { rod: [[-2, W.end + 2]], wow: [[.7, 2.2, .4]], look: [[.3, 1.5, .5, -.8]], fling: [[W.fling[0], W.fling[1], .6]], pull: [[W.dunk + .1, W.lands[0] + .4, .5]], joy: [[W.lands[1], W.end]], nod: [[W.lands[1] + .4, W.end - .7, .7]] } },
      cues: [[W.out[0], 'splash'], [W.out[1] - .1, 'splash'], [3.1, 'paddle'], [3.9, 'puddle'], [W.dunk, 'splash'], [W.lands[1], ({ set }) => set.shine()]] },
    closeUps: {
      float: [[FX, WATER + .2, FZ], .55, 2.6, 1.5], 'golden-fish': [[BX, .4, BZ], .75, 2.3, 1.25], 'frog-stone': [[1.35, 0, -.4], .6, 2.7, 1.25, { stay: 3.4 }], 'juggling-crab': [[.55, .4, 3.35], .5, 2.3, .9],
      'butterfly-flowers': [[-1.35, .7, 2.5], .6, 2.9, 1], kingfisher: [[4.5, .6, -.6], .1, 4, 1.3, { stay: 3.2 }],
    },
  });
}
