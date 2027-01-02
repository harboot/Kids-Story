import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { wonderPlan } from '../../core/story-stage.js';
import { betweenHands, stage } from './cast.js';
import { createHen } from './farmyard.js';
import { createHomeYard, pathZ, yardGround } from './home-yard.js';
import { createHearth, createParcel, createSteam } from './kitchen.js';
import { createJar } from './props.js';
import { createYardGags } from './yard-gags.js';

// Scene 4, "A Lunch for Father": in the same yard, now a work place, Ibu cooks, wraps the rice in a
// banana leaf and sends Samosir to his father. He promises not to nibble, and waves to the
// neighbours on the way. A tap on him: the steam makes him float off his feet with hunger.
export const lunchGround = yardGround;
const TABLE = Object.freeze({ x: -.15, z: .2, top: .66 }), HEARTH = Object.freeze([2, -1]);
export const LUNCH_LAYOUT = Object.freeze({
  samosir: Object.freeze({ x: 1, z: .55, yaw: -.45 }), woman: Object.freeze({ x: -.25, z: -.5, yaw: -.1 }),
  winnower: Object.freeze({ x: 6.1, z: .75, yaw: .35 }), sweeper: Object.freeze({ x: 8.1, z: 1, yaw: .1 }), carrier: Object.freeze({ x: 10.2, z: 1.15, yaw: -.35 }),
});
const L = LUNCH_LAYOUT;
export const LUNCH_POSE = Object.freeze({ position: [-2.5, 2.35, 5.7], target: [.45, 1, .1] });
/** The film's chapters, in seconds. */
export const LUNCH_FILM = Object.freeze({ cook: 0, leaf: 7, fold: 14, call: 21, sniff: 28, give: 35, warn: 42, promise: 49, go: 56, hello: 63, rumble: 70, end: 77 });
const F = LUNCH_FILM, GIVE = [F.give + 2.2, F.give + 3.4], W = { end: 8.4, up: [1.4, 5.6] };
export const LUNCH_REPLAY = wonderPlan(W.end, { t: 1.4, look: [.45, 1.15, .4], angle: -.3, distance: 3.9, height: .7 }, { t: 4.4, look: [.5, 1.3, .4], angle: -.1, distance: 3.9, height: .5 }, { t: 7.3, look: [.4, 1.1, .3], angle: -.28, distance: 4, height: .6 });

const FILM = {
  end: F.end, captions: [F.cook, F.leaf, F.fold, F.call, F.sniff, F.give, F.warn, F.promise, F.go, F.hello, F.rumble],
  shots: [
    [F.cook, [1.45, 1.05, -.75], -.35, 4.5, 1], [F.leaf, [-.15, 1, -.05], -.15, 3, .9], [F.fold, [-.15, .8, .1], .2, 2.3, 1], [F.call, [1, 1.05, .4], -.3, 5.8, 1.2], [F.sniff, [.25, .95, .2], .25, 3, .5], [F.give, [0, 1, 1], .1, 3.7, .6],
    [F.warn, [-.1, 1.15, 1], .55, 3.2, .4], [F.promise, [.25, 1, 1], -.5, 2.9, .4], [F.go, [2.2, 1.05, 1.5], 1, 5.6, 1], [F.hello, [7.9, 1.1, 1.8], .1, 6, 1], [F.rumble, [10.9, .9, 2.7], .2, 2.9, .5],
  ],
  marks: {
    woman: [{ at: 0, x: 1.15, z: -.55, yaw: 1.5 }, { at: F.leaf, x: -.2, z: -.5, yaw: 0 }, { at: F.call, x: -.25, z: -.5, yaw: .9 }, { at: F.sniff, x: -.45, z: -.45, yaw: .5 }, { at: F.give, x: -.5, z: 1, yaw: 1.25 }, { at: F.go + 1.2, yaw: 1 }],
    samosir: [{ at: 0, x: 4.4, z: 2, yaw: -1 }, { at: F.call + 1.9, to: F.call + 5.4, x: .95, z: .5, yaw: -1.1, via: [[2.6, 1.5]] }, { at: F.sniff, x: .78, z: .35, yaw: -.75 }, { at: F.give, x: .48, z: 1, yaw: -1.25 }, { at: F.go + .8, to: F.hello + 2, x: 5.6, z: pathZ(5.6), yaw: 1.5, via: [[1.6, 1.55], [3, pathZ(3)]] },
      { at: F.hello, x: 5.1, z: pathZ(5.1) + .1, yaw: 1.45 }, { at: F.hello + .1, to: F.rumble + .5, x: 9.9, z: pathZ(9.9) + .1, yaw: 1.4 }, { at: F.rumble, x: 10.9, z: 2.75, yaw: .25 }],
    carrier: [{ at: 0, ...L.carrier }, { at: F.rumble, x: 13.6, z: 1, yaw: -.35 }],
  },
  poses: {
    woman: { sweep: [[-1, F.leaf, .7, .8]], lean: [[2.5, 6, .8, .5]], joy: [[0, F.warn], [F.promise, F.end + 1]], carry: [[F.leaf + .4, F.call - .6, .7, .75], [F.give - 1, GIVE[1], .7]], talk: [[F.call + .5, F.call + 2.4, .4], [F.give + .5, F.give + 5.5, .5], [F.warn + .6, F.warn + 5.6, .5]], wave: [[F.call + .4, F.call + 3, .7], [F.go + 1.4, F.hello + 1, .8]], look: [[F.sniff, F.give, .8, .2]], clap: [[F.sniff + 3.6, F.sniff + 6, .7]], shake: [[F.warn + 2.6, F.warn + 5.6, .7, .7]], offer: [[F.warn + .5, F.warn + 5.4, .8]], nod: [[F.promise + 2.5, F.promise + 5, .7]] },
    samosir: { run: [[F.call + 1.9, F.call + 5, .5, .8]], joy: [[0, F.warn], [F.promise, F.rumble]], cheer: [[F.call + .6, F.call + 1.9, .5, .7]], lean: [[F.sniff + .6, F.sniff + 5.6, .8, .9], [F.rumble + 3, F.end + 1, .8, .7]], sit: [], receive: [[F.give + .8, GIVE[1], .7, .6]], carry: [[GIVE[0] + .4, F.end + 1, .8, .85]], nod: [[F.promise + .6, F.promise + 5, .7]], talk: [[F.promise + .6, F.promise + 4, .5], [F.hello + 1, F.hello + 4, .5]], look: [[F.hello + .5, F.rumble, .8, .9]], sad: [[F.rumble + 1, F.rumble + 3.4, .6]] },
    winnower: { nod: [[F.hello + 1, F.hello + 3.4, .7]] }, sweeper: { nod: [[F.hello + 3, F.hello + 6, .7]] }, carrier: { wave: [[F.hello + 3.4, F.rumble, .8]] },
  },
  cues: [[.8, 'wrap'], [F.leaf + 1, 'sniff'], [F.fold + .8, 'wrap'], [F.fold + 3.9, 'magic'], [F.call + .6, 'greet'], [F.call + 2, 'giggle'], [F.sniff + 1, 'sniff'], [F.sniff + 3.4, 'sniff'], [GIVE[0], 'greet'], [F.warn + 1, 'warning'], [F.promise + .8, 'promise'], [F.go + 1.4, 'songbirds'], [F.hello + 1, 'greet'], [F.hello + 4, 'greet'], [F.rumble + 1.2, 'frog'], [F.rumble + 3.4, 'sniff']],
};

export function createLunchScene(tools) {
  return stage(tools, {
    id: 'lunch', hero: 'samosir', pose: LUNCH_POSE, ground: lunchGround, homes: L, view: { lookUpLimit: 60 }, profile: 'daylight',
    lighting: { sky: 0xcfe6e6, fog: [40, 112], fogColor: 0xe0ece0, hemisphere: [0xfff3da, 0x90a56c, 1.95], sun: { color: 0xffe6b8, intensity: 2.25, position: [-9, 11, 7] } },
    shadow: { center: [2.6, .2], half: 10 },
    build(ctx) {
      const { THREE, scene, kit, actors, sound } = ctx, { mesh, matte } = kit, yard = createHomeYard(ctx, { petals: [2.4, -2.6, 2], clear: (x, z) => Math.hypot(x + 2.4, z - 5.6) < 3.4 || Math.hypot(x - 7.8, z - 6) < 3.6 });
      const table = addGroup(THREE, scene, 'Work table', TABLE.x, 0, TABLE.z); for (let i = 0; i < 5; i++) mesh(kit.box, matte(i % 2 ? 0xb98557 : 0xa87549), 0, .62, -.28 + i * .14, 1.35, .08, .135, table); for (const x of [-.58, .58]) { for (const z of [-.24, .24]) mesh(new THREE.CylinderGeometry(.05, .04, .6, 7), matte(0x7b543a), x, .3, z, 1, 1, 1, table); mesh(kit.box, matte(0x7b543a), x, .5, 0, .07, .08, .55, table); }
      const bowl = createPainter(THREE); bowl.add(new THREE.CylinderGeometry(.17, .1, .12, 14), 0xb8633f, { at: [-.45, .72, .05] }).add(new THREE.IcosahedronGeometry(1, 1), 0xfffaf0, { at: [-.45, .78, .05], scale: [.14, .06, .14] }); for (let i = 0; i < 4; i++) bowl.add(new THREE.OctahedronGeometry(1, 0), i % 2 ? 0x4f9a3e : 0x77b84e, { at: [.47, .68 + i * .012, -.1 + i * .05], turn: [0, i * .7, 0], scale: [.16, .012, .06] }); bowl.mesh('Bowl and leaves', table, { flatShading: true });
      const basket = addGroup(THREE, scene, 'Rice basket', -1.5, 0, .75); mesh(new THREE.CylinderGeometry(.3, .24, .34, 14), matte(0xc4935a), 0, .17, 0, 1, 1, 1, basket); for (const y of [.08, .2, .33]) mesh(new THREE.TorusGeometry(.255 + y * .14, .02, 4, 16), matte(0xe0bb7c), 0, y, 0, 1, 1, 1, basket).rotation.x = Math.PI / 2;
      const holder = addGroup(THREE, scene, 'Water jar holder', -2.35, 0, -.5); createJar({ THREE, scene: holder, kit }, 0, 0, .74, 'Kitchen jar');
      const gags = createYardGags(THREE, scene, kit, { basket, jar: holder, homeX: .35, yardZ: 1.35 }, sound), hearth = createHearth(ctx, ...HEARTH), hen = createHen(ctx, { id: 'yard-hen', x: 2.3, z: 2.9, yaw: -.8, chicks: 2 }), parcel = createParcel(ctx), steam = createSteam(ctx, 8);
      const tray = createPainter(THREE); tray.add(new THREE.CylinderGeometry(.34, .3, .05, 16), 0xd8b070).add(new THREE.CylinderGeometry(.3, .3, .03, 16), 0xf5e3b0, { at: [0, .025, 0] }); const dish = tray.mesh('Winnowing tray', scene), grains = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.018, 0), new THREE.MeshLambertMaterial({ color: 0xfff0bd }), 14), dummy = new THREE.Object3D(); grains.name = 'Tossed grain'; grains.frustumCulled = false; scene.add(grains);
      const hers = new THREE.Vector3(), his = new THREE.Vector3(), other = new THREE.Vector3(); let peep = -1;
      return {
        targets: [{ id: 'lunch-parcel', object: parcel.object, hit: createHitBox(THREE, parcel.object, { radius: .34, y: .1 }), onTap() { peep = 0; sound('sniff'); } }, hearth.target, hen.target, ...gags.targets],
        update(dt, { t, w, time }) {
          yard.update(dt); gags.update(dt); hearth.amount = t >= 0 && t < F.leaf ? 1 : .35; hearth.update(dt); hen.update(dt); if (peep >= 0 && (peep += dt) > 3) peep = -1; scene.updateMatrixWorld(true);
          const on = parcel.object; on.position.set(TABLE.x, TABLE.top, TABLE.z); on.rotation.set(0, 0, 0); let scent = .45 + .5 * (peep >= 0 ? Math.sin(Math.PI * peep / 3) : 0), wrap = 0;
          if (t >= 0) {
            wrap = smooth(span(t, [F.fold + 1.2, F.fold + 4])); scent = t < F.fold ? .6 : .9 * hold(t, [F.sniff + .5, F.sniff + 5.5], 1) + .8 * hold(t, [F.rumble + 2.6, F.end + 1], 1);
            if (t >= F.give) { const given = smooth(span(t, GIVE)); betweenHands(actors.woman, hers, other); betweenHands(actors.samosir, his, other); hers.y += .04; his.y += .03; on.position.copy(hers).lerp(his, given); on.rotation.y = actors.woman.object.rotation.y * (1 - given) + actors.samosir.object.rotation.y * given; }
          } else if (w >= 0) scent = .45 + .55 * hold(w, [.4, 6.4], .8);
          parcel.fold(wrap); steam.show(on.position.x, on.position.y + .16, on.position.z, scent, time, 1 + .5 * scent);
          const toss = .5 + .5 * Math.sin(time * 3.2); betweenHands(actors.winnower, dish.position, other); dish.position.y += .05 + .05 * toss; dish.rotation.set(-.16 + .2 * toss, L.winnower.yaw, 0);
          for (let i = 0; i < 14; i++) { const a = i * 2.4, r = .06 + .018 * i; dummy.position.set(dish.position.x + Math.sin(a) * r, dish.position.y + .05 + .26 * Math.max(0, Math.sin(time * 3.2 - .8 - i * .06)), dish.position.z + Math.cos(a) * r); dummy.updateMatrix(); grains.setMatrixAt(i, dummy.matrix); } grains.instanceMatrix.needsUpdate = true;
        },
        reset() { peep = -1; yard.reset(); gags.reset(); hearth.reset(); hen.reset(); },
      };
    },
    idle({ actors: { winnower, sweeper } }) { winnower.travel.carry = 1; sweeper.travel.sweep = 1; },
    film: { ...FILM, act(t, dt, { actors: { winnower, sweeper } }) { winnower.travel.carry = 1; sweeper.travel.sweep = 1; } },
    wonder: { end: W.end, plan: LUNCH_REPLAY, poses: { samosir: { lean: [[.4, 1.8, .6, .8]], gaze: [[1.8, 5, .8, .5]], joy: [[0, W.end]], cheer: [[2, 4.8, .9, .6]], heart: [[6.2, 7.9, .6]] }, woman: { look: [[.4, 7, .8, .5]], wow: [[2, 4.6]], clap: [[5.2, 7.6, .6]], joy: [[4.6, W.end]] } }, cues: [[.5, 'sniff'], [2, 'flutter'], [3.6, 'sniff'], [5.9, 'giggle'], [2.2, ({ sparkle }) => sparkle(1, .5, .55, { amount: 10, spread: .6, tint: 0xfff0c0 })]] },
    // Lifted by the smell: his feet leave the ground for a moment.
    after(actor, { w }) { if (actor.id === 'samosir' && w >= 0) actor.object.position.y += .42 * hold(w, W.up, 1.1) * (1 + .12 * Math.sin(w * 3)); },
    closeUps: {
      woman: [[-.25, 1.25, -.5], -.25, 3.1, .5], 'lunch-parcel': [[TABLE.x, .75, TABLE.z], -.2, 2.1, .95], 'hearth-pot': [[HEARTH[0], .7, HEARTH[1]], -.3, 2.8, .9], 'yard-hen': [[2.3, .35, 2.9], -.3, 2.5, 1], 'rice-basket': [[-1.5, .4, .75], -.3, 2.1, .9], 'water-jar': [[-2.3, .5, -.45], -.1, 2.4, .9], 'rice-mortar': [[3.03, .6, -.09], -.3, 2.6, .9],
      winnower: [[6.1, 1.2, .8], .05, 3.3, .6], sweeper: [[8.1, 1.2, 1], .1, 3.3, .6], carrier: [[10.2, 1.35, 1.15], 0, 3.4, .5],
    },
  });
}
