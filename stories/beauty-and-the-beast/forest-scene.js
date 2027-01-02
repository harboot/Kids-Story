import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { castle } from './castle.js';
import { createFireflies } from './fireflies.js';
import { createSky } from './sky.js';
import { stage, wonderPlan } from './stage.js';
import { createOwl, createWoods } from './woods.js';

// Scene 2, "Lost in the Forest": dusk falls, Father takes the wrong turn and comes back to the same
// sign; an owl, then fireflies show him the way to a castle whose doors open by themselves.
// A tap on him: the fireflies draw a rose of light, because he thinks of Belle's wish.
export const TRAIL = Object.freeze({ sign: Object.freeze([-2.4, -1.5]), owl: Object.freeze([3.4, -3]), castle: -27, door: -24.2 });
const T = TRAIL, LANE = 4.8;
const road = (x, z) => (Math.abs(x - .7 * Math.sin(z * .35)) < 1.25 && z > -26) || (x > 0 && x < 20 && Math.abs(z + 1.2 + .5 * Math.sin(x * .4)) < .95);
const clear = (x, z) => (Math.abs(x) < LANE && z < 0 && z > -28) || (Math.abs(x) < 13 && z < -18 && z > -40);
export function trailGround(x, z) {
  if (Math.hypot(x - T.owl[0], z - T.owl[1]) < .7) return 4.4;
  if (Math.hypot(x - T.sign[0], z - T.sign[1]) < .6) return 1.2;
  if (z < -26 && z > -40 && Math.abs(x) < 11) return 14;
  return Math.hypot(x, z) > 11 && !(Math.abs(x) < LANE - 1.2 && z < 0) && !(z < -17.5 && Math.abs(x) < 11) ? 9 : 0;
}
export const FOREST_POSE = Object.freeze({ position: [.75, 3.1, 6.8], target: [0, 1.25, -.3] });
export const FOREST_FILM = Object.freeze({ dusk: 0, fork: 7, turn: 14, again: 21, lost: 28, owl: 35, lights: 42, follow: 49, castle: 56, hello: 63, doors: 69, end: 77 });
const F = FOREST_FILM;
export const FOREST_REPLAY = wonderPlan(8, { t: 1.5, look: [0, 1.5, 0], angle: .1, distance: 4.2, height: .9 }, { t: 4.4, look: [0, 2.15, .1], angle: -.1, distance: 5, height: .3 }, { t: 6.6, look: [0, 1.5, 0], angle: .15, distance: 4.3, height: .8 });

function createTrail({ THREE, scene, kit, sound, sun, actors }) {
  const { mesh, box, round, matte } = kit;
  const hemisphere = scene.children.find(node => node.isHemisphereLight), sky = createSky(THREE, scene, { top: 0x4c4a86, horizon: 0xf6a983, below: 0x8d6d90, cloud: 0xe8a7a6, sun: { direction: [-.75, .17, -.62], color: 0xffd8a0, glow: 0xff9e70, size: 5.5 } });
  createWoods(THREE, scene, { season: 'dusk', road, clear, count: 470, tall: 1.6, near: [[-4.6, -6.5, 8, 'pine'], [5.2, -7.5, 9, 'pine'], [-6.8, 1.5, 7.5, 'pine'], [7.4, 2.4, 8, 'pine']] });
  const keep = castle(THREE, scene, kit, T.castle); keep.object.scale.setScalar(1.2);
  // The sign at the fork: two arrows that swing round when the wind blows.
  const post = addGroup(THREE, scene, 'Fork marker', T.sign[0], 0, T.sign[1], .35), wood = matte(0x76543f), plank = matte(0xcf9a62);
  mesh(box, wood, 0, 1.05, 0, .16, 2.1, .16, post); mesh(new THREE.ConeGeometry(.16, .2, 4), wood, 0, 2.2, 0, 1, 1, 1, post).rotation.y = Math.PI / 4; for (const [x, z, r] of [[.18, .1, .2], [-.16, .12, .16], [0, -.18, .18]]) mesh(round, matte(0x7f9188), x, .07, z, r, r * .7, r, post);
  const arrows = [-1, 1].map(s => { const arrow = addGroup(THREE, post, `Arrow ${s}`, 0, 1.62 + s * .2, .02); mesh(box, plank, s * .32, 0, .09, 1, .27, .06, arrow); mesh(new THREE.ConeGeometry(.24, .34, 4, 1).rotateY(Math.PI / 4).scale(1, 1, .18), plank, s * .96, 0, .09, 1, 1, 1, arrow).rotation.z = -s * Math.PI / 2; for (const x of [.05, .55]) mesh(round, matte(0x5a4034), s * x, 0, .125, .025, .025, .012, arrow); return arrow; });
  // An old bent tree with an owl.
  const tree = addGroup(THREE, scene, 'Owl tree', T.owl[0], 0, T.owl[1]), bark = matte(0x6a5050), limb = (a, b, r, r2) => { const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b), part = mesh(new THREE.CylinderGeometry(r2, r, from.distanceTo(to), 8), bark, ...from.clone().add(to).multiplyScalar(.5).toArray(), 1, 1, 1, tree); part.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.sub(from).normalize()); };
  limb([0, 0, 0], [.12, 1.4, 0], .36, .27); limb([.12, 1.35, 0], [-.06, 2.7, .05], .27, .19); limb([0, 2.15, .05], [-1.05, 2.42, .42], .14, .08); limb([-.06, 2.6, .05], [.55, 3.6, -.1], .17, .07); limb([.05, 2, 0], [.95, 2.75, .2], .12, .05); for (const a of [0, 1.6, 3.1, 4.6]) limb([0, .18, 0], [Math.sin(a) * .6, .02, Math.cos(a) * .6], .15, .06); for (const [x, y, z, r] of [[.62, 3.85, -.1, .62], [1.05, 3, .2, .46], [.15, 3.4, .1, .5], [.35, 4.3, 0, .42]]) mesh(round, matte(0x5f8d78), x, y, z, r, r * .7, r, tree);
  const owl = createOwl(THREE, tree, kit, [-.72, 2.42, .3], -.55, sound);
  // Father's lantern.
  const lantern = addGroup(THREE, actors.father.joint('leftWrist'), 'Lantern', 0, -.14, .04), flame = new THREE.MeshLambertMaterial({ color: 0xffe4a0, emissive: 0xffb04a, emissiveIntensity: .9 }), iron = matte(0x3f4450);
  mesh(new THREE.TorusGeometry(.07, .012, 5, 14), iron, 0, .0, 0, 1, 1, 1, lantern); mesh(new THREE.ConeGeometry(.1, .08, 6), iron, 0, -.11, 0, 1, 1, 1, lantern); mesh(new THREE.CylinderGeometry(.075, .075, .16, 6), flame, 0, -.22, 0, 1, 1, 1, lantern); mesh(new THREE.CylinderGeometry(.095, .1, .035, 6), iron, 0, -.315, 0, 1, 1, 1, lantern);
  const flies = createFireflies(THREE, scene), warm = scene.fog.color.clone(), cool = new THREE.Color(0x6f6c9c), white = new THREE.Color(0xffffff), night = new THREE.Color(0x8f8fc4), glade = { at: [1.5, 2, -2], gather: 0, rose: 0, spot: [0, 3.1, .1] };
  const clocks = { sign: 9, flies: 9, castle: 9 };
  return { owl, glade, clocks, doors: 0,
    targets: [
      { id: 'sign', object: post, hit: createHitBox(THREE, post, { radius: .9, y: 1.4 }), onTap() { clocks.sign = 0; sound('wind'); } }, { id: 'owl', object: owl.object, hit: createHitBox(THREE, owl.object, { radius: .6, y: .35 }), onTap: () => owl.hoot() },
      { id: 'fireflies', object: flies.object, hit: createHitBox(THREE, scene, { radius: .8, y: 0, name: 'Firefly hit area' }), onTap() { clocks.flies = 0; sound('glimmer'); } }, { id: 'castle', object: keep.object, hit: createHitBox(THREE, keep.object, { radius: 7, y: 6 }), onTap() { clocks.castle = 0; sound('door'); } },
    ],
    update(dt, { t, w, time }) {
      for (const name in clocks) clocks[name] += dt; const filming = t >= 0, swing = hold(clocks.sign, [0, 2], .8), lit = hold(clocks.castle, [0, 2.6], .9), near = hold(clocks.flies, [0, 2.6], 1);
      arrows.forEach((arrow, i) => { arrow.rotation.y = (i ? .12 : -.1) + swing * (i ? 1 : -1) * (.9 + .25 * Math.sin(clocks.sign * 5)) + .03 * Math.sin(time * 1.4 + i); });
      owl.update(dt, filming ? .55 * hold(t, [F.again, F.lost], 1) : 0);
      if (!filming) { glade.gather = Math.max(near, w >= 0 ? hold(w, [.4, 6.8], 1.2) : 0); glade.rose = w >= 0 ? hold(w, [1.8, 5.8], 1.5) : 0; glade.at[0] = near > .01 ? 1.5 : 0; glade.at[1] = 2; glade.at[2] = near > .01 ? -1 : .3; }
      flies.show(dt, glade);
      const dark = filming ? smooth(span(t, [2, 52])) : .38; scene.fog.color.copy(warm).lerp(cool, dark); sky.dome.material.color.copy(white).lerp(night, dark * .85); sky.sun.position.y = 15 - 16 * dark; for (const cloud of sky.clouds) cloud.material.color.copy(white).lerp(night, dark * .7); sun.intensity = 1.75 - .8 * dark; hemisphere.intensity = 1.6 - .2 * dark;
      keep.light(Math.max(.5 * dark, lit, filming ? hold(t, [F.castle, F.end + 2], 2) : 0)); keep.door(Math.max(filming ? this.doors : 0, lit * .8)); flame.emissiveIntensity = .9 + .12 * Math.sin(time * 7) * Math.sin(time * 3.1); sky.update(dt);
    },
    reset() { for (const name in clocks) clocks[name] = 9; owl.reset(); flies.reset(); sky.reset(); this.doors = glade.gather = glade.rose = 0; } };
}

const FILM = {
  end: F.end,
  shots: [
    [F.dusk, [.5, 1.35, 3.4], 3.3, 5.4, .9], [F.fork, [-1.6, 1.5, -.9], -.75, 4.4, .7], [F.turn, [1.5, 1.35, -1], .85, 5.4, .9], [F.again, [-1.8, 1.45, -.8], .25, 5, .8], [F.lost, [-.2, 1.45, .4], .4, 3.5, .5], [F.owl, [2.1, 2, -2.6], .2, 4.7, .5],
    [F.lights, [.2, 1.75, -1.3], .1, 4.6, .6], [F.follow, [.25, 1.45, -5.9], 2.85, 6.6, .8], [F.castle, [0, 6, -22], .08, 15.5, -3.2, { drift: .06 }], [F.hello, [0, 1.75, -23.6], .85, 5, .7], [F.doors, [0, 2.1, -25], .22, 7, .7],
  ],
  marks: { father: [
    { at: 0, x: .8, z: 6.6, yaw: Math.PI }, { at: .1, to: 7, x: .3, z: 2.4, yaw: Math.PI }, { at: F.fork, x: -.6, z: .6, yaw: -2.3 }, { at: F.fork + .1, to: F.fork + 2, x: -1.15, z: -.35, yaw: -2.3 }, { at: F.turn, x: -.5, z: -1, yaw: 1.4 }, { at: F.turn + 2.6, to: F.turn + 7.1, x: 4.2, z: -1.6, yaw: 1.6 },
    { at: F.again, x: -4.6, z: .9, yaw: 1.9 }, { at: F.again + .1, to: F.again + 3.6, x: -1.2, z: -.1, yaw: -2 }, { at: F.lost, x: -.2, z: .4, yaw: .4 }, { at: F.owl, x: 1.25, z: -2.35, yaw: .6 }, { at: F.owl + 1.3, yaw: 1.55 }, { at: F.lights, x: .2, z: -1.4, yaw: .3 }, { at: F.lights + 5, yaw: .05 },
    { at: F.follow, x: .2, z: -2.6, yaw: Math.PI }, { at: F.follow + .1, to: F.follow + 7.1, x: .1, z: -7.8, yaw: Math.PI }, { at: F.castle, x: -.9, z: -13.4, yaw: 3 }, { at: F.castle + .1, to: F.castle + 4.6, x: -.5, z: -17, yaw: 3 }, { at: F.hello, x: .2, z: -20.8, yaw: Math.PI }, { at: F.hello + .1, to: F.hello + 2.6, x: 0, z: -23.1, yaw: Math.PI }, { at: F.doors, x: 0, z: -23.1, yaw: Math.PI }, { at: F.doors + 4.4, to: F.end + .6, x: 0, z: -25.6, yaw: Math.PI },
  ] },
  poses: { father: {
    talk: [[F.turn + .6, F.turn + 3, .5], [F.lost + 1, F.lost + 4.5, .5], [F.hello + 3, F.hello + 5.8, .5]], gaze: [[1.5, 5.6, 1, .5], [F.owl + 1.8, F.owl + 6.6, .9, .75], [F.castle + 2, F.castle + 7, 1, .7], [F.lights + 1, F.lights + 5, .9, .4]], lean: [[F.fork + 2, F.fork + 6.6, .9, .6]], look: [[F.fork + 2.4, F.fork + 4.4, .8, -.5], [F.fork + 4.4, F.fork + 6.6, .8, .5], [1, 3, .8, .5], [3.4, 5.6, .8, -.5], [F.lost + 1, F.lost + 3, .8, .4]],
    point: [[F.turn + .4, F.turn + 2.9, .7, .8]], gasp: [[F.again + 3.6, F.again + 6.4, .7]], wow: [[F.again + 3.4, F.lost], [F.lights + .8, F.lights + 3], [F.castle + 3, F.hello], [F.doors + .8, F.doors + 4]], droop: [[F.lost + .8, F.owl, 1, .8]], sad: [[F.lost, F.owl + 1.5]], joy: [[F.lights + 2.4, F.castle + 3], [F.doors + 4, F.end + 1]],
    wave: [[F.hello + 3, F.hello + 5.8, .8]], nod: [[F.owl + 4.4, F.owl + 6.4, .7]], reach: [[F.lights + 2, F.lights + 5.4, 1, .55]], bow: [[F.doors + 2.6, F.doors + 4.6, .8]],
  } },
  cues: [[.4, 'steps'], [3, 'cricket'], [F.fork + .8, 'wind'], [F.fork + .8, ({ set }) => { set.clocks.sign = 0; }], [F.turn + .7, 'father'], [F.turn + 3.2, 'steps'], [F.again + .6, 'steps'], [F.again + 3.6, 'wind'], [F.again + 3.4, ({ set }) => { set.clocks.sign = 0; }], [F.lost + 1, 'sigh'], [F.owl + .9, ({ set }) => set.owl.hoot()], [F.lights + .5, 'glimmer'], [F.lights + 3.6, 'glimmer'], [F.follow + .5, 'steps'], [F.follow + 3, 'glimmer'], [F.castle + .8, 'dream'], [F.hello + 3, 'father'], [F.doors + .5, 'door'], [F.doors + 4.6, 'steps']],
  act(t, dt, { set, actors: { father } }) {
    const lead = smooth(span(t, [F.follow, F.follow + 1])), { x, z } = father.travel, g = set.glade;
    g.gather = hold(t, [F.lights + .3, F.end], 2.6); g.rose = 0; g.at[0] = x + .2 * Math.sin(t); g.at[1] = 2.1 + .5 * hold(t, [F.castle, F.hello], 1); g.at[2] = z + .5 - 3 * lead; set.doors = smooth(span(t, [F.doors + .5, F.doors + 4]));
  },
};

export const createForestScene = tools => stage(tools, {
  id: 'lost-in-the-forest', hero: 'father', pose: FOREST_POSE, ground: trailGround, homes: { father: { x: 0, z: 0, yaw: .1 } }, view: { lookUpLimit: 60 },
  lighting: { sky: 0xe6a09d, fog: [22, 92], fogColor: 0xd7939a, hemisphere: [0xffd0c8, 0x5d5480, 1.6], sun: { color: 0xffbd88, intensity: 1.75, position: [-9, 8, -6] } },
  shadow: { center: [0, -.6], half: 8 },
  after({ object }) { object.position.y += .25 * smooth((-23.5 - object.position.z) / .9); }, // the steps of the castle
  build: createTrail, film: FILM,
  wonder: { end: 8, plan: FOREST_REPLAY, poses: { father: { gaze: [[1.4, 6.2, 1.1, .8]], wow: [[1.4, 3.4]], joy: [[3, 8]], reach: [[2.6, 5.6, 1, .6]], wave: [[6, 7.9, .7]] } }, cues: [[.3, 'glimmer'], [1.9, 'dream'], [3, ({ sparkle }) => sparkle(0, 3.3, .1, { amount: 18, ring: .8, tint: 0xffe08a })], [5.8, 'glimmer']] },
  closeUps: { sign: [[-2.4, 1.6, -1.5], .3, 3.6, .5], owl: [[2.7, 2.8, -2.7], -.2, 2.9, .3], fireflies: [[1.5, 2, -1], .2, 4, .4], castle: [[0, 7.5, -25], .05, 16, -4.6, { stay: 3 }] },
});
