import { addStars } from '../../core/sky-dome.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { wonderPlan } from '../../core/story-stage.js';
import { stage } from './cast.js';
import { createFishActor } from './golden-fish.js';
import { createHighlands, placeAt } from './highlands.js';
import { createCrops, createFence, createFireflies, createHut, createOilLamp, nearHouse } from './homestead.js';
import { createFishBasket, createJar } from './props.js';

// Scene 2, "The Promise": at sunset Toba brings the fish home to his hut and gives it his biggest
// jar. It rises out of the water and becomes a woman, and under the first stars they make a promise.
// A tap on her: she shows her secret once more, a golden fish that swims round Toba's head.
export const HOME_PLACE = Object.freeze([-16, 5]);
const place = placeAt(HOME_PLACE, 11), HUT = Object.freeze({ x: 0, z: -4.9 }), JAR = Object.freeze({ x: 0, z: -.45 }), LAMP = Object.freeze([2.15, -1.9]);
export const PROMISE_LAYOUT = Object.freeze({ toba: Object.freeze({ x: -.66, z: .45, yaw: 1.05 }), woman: Object.freeze({ x: .66, z: .45, yaw: -1.05 }) });
const L = PROMISE_LAYOUT, clamp01 = v => Math.max(0, Math.min(1, v));
export const promiseGround = (x, z) => (nearHouse(HUT, x, z, 2.4, 2.6) ? 3.9 : Math.hypot(x - LAMP[0], z - LAMP[1]) < .5 ? 2 : place.wet(x, z));
export const PROMISE_POSE = Object.freeze({ position: [1.5, 2.45, 5.9], target: [0, 1.1, .1] });
/** The film's chapters, in seconds. */
export const PROMISE_FILM = Object.freeze({ home: 0, jar: 7, night: 14, glow: 21, rise: 28, change: 35, thanks: 42, stars: 49, ask: 56, promise: 63, dance: 70, end: 77 });
const F = PROMISE_FILM, POUR = [F.jar + 2.6, F.jar + 3.6], RISE = [F.rise + .6, F.rise + 6], CHANGE = [F.change + .5, F.change + 2.6], W = { away: [1, 1.9], swim: [1.5, 6.1], back: [5.8, 6.9], end: 8.6 };
export const CHANGE_REPLAY = wonderPlan(W.end, { t: 1.4, look: [.1, 1.3, .4], angle: .1, distance: 4.3, height: .8 }, { t: 4, look: [-.2, 1.55, .4], angle: -.12, distance: 4.3, height: .7 }, { t: 7, look: [.1, 1.3, .4], angle: .08, distance: 4, height: .6 });
// Where the fish swims in the wonder: once round Toba's head and back to where she stood.
const ring = u => { const a = Math.PI / 2 - u * Math.PI * 4, r = .62; return [L.toba.x + Math.sin(a) * r, 1.95 + .12 * Math.sin(u * 9), L.toba.z + Math.cos(a) * r]; };

const FILM = {
  end: F.end, captions: [F.home, F.jar, F.night, F.glow, F.rise, F.change, F.thanks, F.stars, F.ask, F.promise, F.dance],
  shots: [
    [F.home, [-2.3, 1.15, -.3], .35, 6, 1.3], [F.jar, [-.05, .95, -.8], .25, 3.3, 1.1], [F.night, [-.5, 1.1, -.1], .45, 4.3, .8], [F.glow, [-.25, 1.1, -.9], .1, 4, .8], [F.rise, [0, 1.35, -.1], -.25, 4.8, .5], [F.change, [.15, 1.15, .1], -.2, 4.8, .7],
    [F.thanks, [.25, 1.35, .45], -.55, 3.6, .5], [F.stars, [0, 1.15, .5], 0, 4.8, .5], [F.ask, [.1, 1.35, .45], -.4, 3.3, .45], [F.promise, [.05, 1.35, .45], .4, 3.1, .45], [F.dance, [0, 1.7, -.8], .12, 6.6, .9],
  ],
  marks: {
    toba: [{ at: 0, x: -6.4, z: 1.5, yaw: 1.7 }, { at: .1, to: 7.4, x: -1.15, z: .1, yaw: 1.2, via: [[-4, .9]] }, { at: F.jar, x: -.05, z: -1.25, yaw: 0 }, { at: F.night, x: -1, z: .1, yaw: 1.35 }, { at: F.night + 4.3, to: F.glow + .4, x: -1.2, z: -2.1, yaw: 2.9 },
      { at: F.glow, x: -1.05, z: -2, yaw: 2.9 }, { at: F.glow + 3.2, yaw: .45 }, { at: F.rise, x: -1.1, z: -.1, yaw: .95 }, { at: F.thanks, x: -.7, z: .45, yaw: 1.1 }, { at: F.stars, x: -.72, z: .75, yaw: .45 }, { at: F.ask, ...L.toba, yaw: 1.2 }, { at: F.dance, x: -.48, z: -.0, yaw: .25 }],
    woman: [{ at: 0, ...L.woman }, { at: F.change, x: .8, z: .35, yaw: -.5 }, { at: F.change + 4.2, yaw: -1.1 }, { at: F.thanks, ...L.woman, yaw: -1 }, { at: F.stars, x: .72, z: .75, yaw: -.45 }, { at: F.ask, ...L.woman, yaw: -1.15 }, { at: F.dance, x: .48, z: 0, yaw: -.25 }],
  },
  poses: {
    toba: { kneel: [[F.jar - 2, F.jar + 4.7, .8]], carry: [[F.jar - 2, POUR[1], .7, .8]], joy: [[F.jar, F.glow], [F.thanks, F.end + 1]], lean: [[F.jar + 3.8, F.jar + 6, .8, .5]], wave: [[F.night + .8, F.night + 3.4, .8]], talk: [[F.night + .8, F.night + 3.2, .5], [F.stars + 3.4, F.stars + 6.4, .5], [F.promise + .8, F.promise + 3.4, .5]],
      wow: [[F.glow + 3.4, F.thanks + 1, .5]], fear: [[F.rise + .5, F.rise + 2.6, .8, .5]], gaze: [[F.rise + 2, F.change + .6, 1, .55]], nod: [[F.thanks + 3.4, F.thanks + 5.6, .7], [F.promise + 3.4, F.promise + 5.6, .7]], sit: [[F.stars - 2, F.ask, .7]], point: [[F.stars + 3, F.stars + 5.6, .8, .9]], look: [[F.ask, F.promise, .8, .25]], heart: [[F.promise + .4, F.dance, .8]] },
    woman: { reach: [[F.change + 2, F.change + 4, .8, .4]], curtsy: [[F.change + 4.6, F.change + 6.4, .8, .8]], talk: [[F.thanks + .5, F.thanks + 5, .5], [F.stars + .6, F.stars + 3, .5], [F.ask + .6, F.ask + 6, .5]], offer: [[F.thanks + 2.6, F.thanks + 5.4, .8, .6]], kneel: [[F.stars - 2, F.ask, .7]], gaze: [[F.stars + 3.4, F.stars + 6, .9, .6]], heart: [[F.ask + .8, F.ask + 3.4, .8], [F.promise + 2.2, F.dance, .8]], shake: [[F.ask + 3.8, F.ask + 6, .7, .6]], joy: [[F.change, F.ask], [F.promise, F.end + 1]] },
  },
  hidden: { woman: [[0, CHANGE[0]]] },
  cues: [[1.5, 'songbirds'], [F.jar + 1, 'paddle'], [POUR[1], 'splash'], [F.night + 1, 'greet'], [F.glow + .6, 'magic'], [RISE[0], 'splash'], [RISE[0] + 1.4, 'lotus'], [CHANGE[0], 'magic'], [F.stars + 1, 'lullaby'], [F.ask + 1, 'greet'], [F.promise + .8, 'promise'], [F.dance + 1, 'flutter'],
    ...[0, .5, 1, 1.6].map(d => [CHANGE[0] + d, ({ sparkle }) => sparkle(.8, .5 + d * .7, .35, { amount: 14, spread: .6, tint: 0xffd873 })]), [F.promise + 1.4, ({ sparkle }) => sparkle(0, 1.5, .6, { amount: 12, spread: .7, tint: 0xffe6a6 })]],
};

export function createPromiseScene(tools) {
  return stage(tools, {
    id: 'promise', hero: 'woman', pose: PROMISE_POSE, ground: promiseGround, homes: L, view: { lookUpLimit: 60 }, profile: 'daylight',
    lighting: { sky: 0xf2b48c, fog: [22, 92], fogColor: 0xe3a594, hemisphere: [0xffdcbc, 0x7a6f86, 1.75], sun: { color: 0xffc08a, intensity: 2, position: [-8, 9, 6] } },
    shadow: { center: [0, -.8], half: 8 },
    build(ctx) {
      const { THREE, scene, actors } = ctx, yard = (x, z) => Math.hypot(x, (z + .9) * 1.15) < 3.1 + .25 * Math.sin(x * 2 + z) || (x < -2 && Math.abs(z - .55 - .11 * (-2 - x)) < .55 && x > -16);
      const corn = [], cassava = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { corn.push([4.6 + c * .85, -3.4 + r * 1.05, 1.7 + .25 * Math.sin(r * 3 + c)]); cassava.push([-4.6 - c * .9, -3.6 - r * 1.05, 1.5 + .25 * Math.cos(r * 2 + c)]); }
      const field = (x, z) => (x > 4 && x < 10.3 && z > -4 && z < .5) || (x < -4 && x > -10.7 && z < -3 && z > -7.4), clear = (x, z) => field(x, z) || nearHouse(HUT, x, z, 2.3, 3.2) || (Math.hypot(x - 1, z - 5) < 3.2 && Math.hypot(x, z) > 2), paint = (x, z, h) => (field(x, z) ? (h > .5 ? 0x8f6b47 : 0xa17a52) : null);
      const land = createHighlands(THREE, scene, { mood: 'dusk', place, path: yard, paint, clear, plants: { banana: [[3.4, -5.6, 3], [4.2, -6.4, 3.4], [-3.3, -6.2, 2.8]], bamboo: [[-6.4, -9.6, 6.2], [7.2, -8.4, 5.8]], palm: [[-8.8, 2.8, 6.8], [9.4, 3.4, 6.4], [2.4, -9.8, 7.2]] }, near: [[-3.2, -10.6, 6], [11.5, -3.6, 5.4], [-11.6, -2, 5.8]] });
      createHut(THREE, scene, { ...HUT, y: 0 }); createCrops(THREE, scene, { corn, cassava }, place.height); createFence(THREE, scene, [[3.9, .9], [10.4, .9], [10.4, -4.3]], place.height); createFence(THREE, scene, [[-3.8, -2.7], [-10.8, -2.7], [-10.8, -7.6]], place.height);
      const stars = addStars(THREE, scene), jar = createJar(ctx, JAR.x, JAR.z, 1.05), basket = createFishBasket(ctx, -1.5, -.9), fish = createFishActor(THREE, scene, { size: 1.15 }), lamp = createOilLamp(ctx, ...LAMP), flies = createFireflies(ctx, -2.7, 1.5, { y: 1.1 });
      const halo = ctx.kit.mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshBasicMaterial({ color: 0xffd76a, transparent: true, opacity: 0, depthWrite: false }), JAR.x, jar.level + .1, JAR.z, .5, .35, .5); halo.name = 'Golden light';
      const calm = new THREE.Color(0x5fa6ac), gold = new THREE.Color(0xffdc70), hand = new THREE.Vector3(); let stir = -1;
      const swim = (x, y, z, yaw, size, time, turn = 0) => { fish.object.visible = size > .02; fish.object.position.set(x, y, z); fish.object.rotation.set(0, yaw, turn); fish.object.scale.setScalar(Math.max(.01, size * 1.15)); fish.pose(time, { flap: .5, curl: .2 * Math.sin(time * 2) }); };
      return {
        targets: [{ id: 'fish-jar', object: jar.object, hit: createHitBox(THREE, jar.object, { radius: .5, y: .5 }), onTap() { stir = 0; ctx.sound('splash'); } }, lamp.target, flies.target],
        update(dt, { t, w, time }) {
          land.update(dt); lamp.update(dt); if (stir >= 0 && (stir += dt) > 2.4) stir = -1;
          let light = stir >= 0 ? Math.sin(Math.PI * clamp01(stir / 2.4)) : 0, size = 1; fish.object.visible = false; basket.position.set(-1.5, 0, -.9); basket.rotation.set(0, 0, 0); stars.material.opacity = .55; flies.up = 0;
          if (t >= 0) {
            stars.material.opacity = .1 + .85 * smooth(span(t, [F.change, F.stars + 3])); flies.up = hold(t, [F.dance + .6, F.end + 1], 2);
            if (t < F.jar) { scene.updateMatrixWorld(true); actors.toba.leftHand.getWorldPosition(hand); basket.position.set(hand.x, Math.max(0, hand.y - .42), hand.z); swim(hand.x, basket.position.y + .34, hand.z, actors.toba.object.rotation.y - 1.4, .9, time, .15); }
            else if (t < F.night) { // both hands tip the basket over the rim, then set it down
              const tip = hold(t, [POUR[0] - .5, POUR[1]], .5), down = smooth(span(t, [POUR[1] + .2, POUR[1] + 1.2])), bx = -.05, by = 1.02 + .12 * tip, bz = -1.02, u = clamp01(span(t, POUR));
              basket.position.set(bx + (-1.05 - bx) * down, by * (1 - down) + .5 * Math.sin(Math.PI * down) * .4, bz + .05 * down); basket.rotation.x = .75 * tip;
              if (u < 1) swim(bx * (1 - u), by + .34 + (jar.level - .1 - by - .34) * u * u + .5 * u * (1 - u), bz + (JAR.z - bz) * u, -Math.PI / 2, .9, time, .2 - 1.1 * u);
            }
            light = Math.max(hold(t, [F.glow + .5, RISE[1] - 2], 1.2), 0); size = clamp01(.02 + .98 * smooth(span(t, CHANGE)));
            if (t >= RISE[0] && t < CHANGE[0] + 1.2) { // up out of the jar in a wide spiral, to the place where she will stand
              const u = smooth(span(t, RISE)), a = u * Math.PI * 2.5, r = .55 * Math.sin(Math.PI * u); swim(.8 * u + Math.sin(a) * r, jar.level - .2 + 1.05 * u + .05 * Math.sin(time * 2), JAR.z + (.35 - JAR.z) * u + Math.cos(a) * r, a - .4, 1 - smooth(span(t, [CHANGE[0], CHANGE[0] + 1.2])), time, .5 * (1 - u));
            }
          } else if (w >= 0) {
            size = 1 - smooth(span(w, W.away)) + smooth(span(w, W.back)); const out = smooth(span(w, [1.5, 2.3])) * (1 - smooth(span(w, [5.3, 6.1]))), u = clamp01(span(w, W.swim)), [rx, ry, rz] = ring(u), here = smooth(span(w, [1.1, 1.8])) * (1 - smooth(span(w, [6, 6.7])));
            if (here > 0) swim(L.woman.x + (rx - L.woman.x) * out, 1.15 + (ry - 1.15) * out, L.woman.z + (rz - L.woman.z) * out, Math.PI / 2 - u * Math.PI * 4 + Math.PI, here, time);
          }
          actors.woman.object.scale.setScalar(Math.max(.02, size)); jar.water.material.color.copy(calm).lerp(gold, light); halo.material.opacity = .42 * light * (.85 + .15 * Math.sin(time * 4)); halo.visible = light > .01; halo.scale.set(.5 + .15 * light, .3 + .45 * light, .5 + .15 * light); flies.update(dt);
        },
        reset() { stir = -1; land.reset(); lamp.reset(); flies.reset(); actors.woman.object.scale.setScalar(1); },
      };
    },
    film: FILM,
    wonder: { end: W.end, plan: CHANGE_REPLAY, poses: { woman: { dance: [[0, 1.6, .5]], joy: [[0, W.end]], curtsy: [[6.9, 8, .6, .8]] }, toba: { wow: [[1.2, 6]], gaze: [[1.8, 5.6, .7, .5]], clap: [[6.9, 8, .5]] } },
      cues: [[.3, 'greet'], [1, 'magic'], [6, 'magic'], ...[1.1, 1.6, 6, 6.5].map(at => [at, ({ sparkle }) => sparkle(.66, 1, .45, { amount: 13, spread: .6, tint: 0xffd873 })])] },
    closeUps: { toba: [[-.66, 1.3, .45], .3, 3.3, .5], 'fish-jar': [[0, .75, -.45], .1, 2.4, 1.3], 'oil-lamp': [[2.15, 1.5, -1.9], .1, 2.9, .5], fireflies: [[-2.7, 1.3, 1.5], .2, 3.2, .6, { stay: 2.9 }] },
  });
}
