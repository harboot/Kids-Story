import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { wonderPlan } from '../../core/story-stage.js';
import { createBanyan, createMonkey, createReedDragonfly } from './banyan.js';
import { betweenHands, stage } from './cast.js';
import { createHighlands, placeAt } from './highlands.js';
import { createParcel, createSteam } from './kitchen.js';
import { createButterflyFlowers } from './riverside.js';

// Scene 5, "Just One Bite": on the hot path to the fields Samosir rests under a big banyan. He
// remembers his promise, looks left and right, and eats until one grain is left, while a monkey
// shakes its head. A tap on him: he opens the parcel and eats it all again.
const place = placeAt([-15, 21], 10), TREE = Object.freeze([-.55, -2.35]), SEAT = Object.freeze({ x: .15, z: -.2, yaw: .2 });
const pathZ = x => 1.35 - .05 * x + .25 * Math.sin(x * .5);
export const nibbleGround = (x, z) => Math.max(place.wet(x, z), Math.hypot(x - TREE[0], z - TREE[1]) < 1.9 ? 3 : 0);
export const NIBBLE_POSE = Object.freeze({ position: [1.9, 2.15, 5.5], target: [.2, 1.1, -.3] });
/** The film's chapters, in seconds. */
export const NIBBLE_FILM = Object.freeze({ walk: 0, rest: 7, sniff: 14, remember: 21, look: 28, one: 35, more: 42, stop: 49, grain: 56, sorry: 63, on: 70, end: 77 });
const F = NIBBLE_FILM, OPEN = [F.one + .4, F.one + 1.8], BITES = [F.one + 4, F.more + 1.4, F.more + 3.8, F.stop + 1, F.stop + 3.2, F.stop + 5.2], W = { open: [.5, 1.7], bites: [3, 4.6, 6.2], close: [8.2, 9.4], end: 10.4 };
export const BITE_CINEMATIC = wonderPlan(W.end, { t: 1.5, look: [.2, .8, 0], angle: .25, distance: 3.3, height: .7 }, { t: 6.4, look: [.2, .85, 0], angle: .08, distance: 3, height: .6 }, { t: 9, look: [.2, .8, 0], angle: .22, distance: 3.3, height: .8 });

const FILM = {
  end: F.end, captions: [F.walk, F.rest, F.sniff, F.remember, F.look, F.one, F.more, F.stop, F.grain, F.sorry, F.on],
  shots: [
    [F.walk, [-2.7, 1, 1.4], .55, 5.3, 1.3], [F.rest, [0, 1.35, -.5], .15, 6, .8], [F.sniff, [.2, .8, 0], .35, 3, .6], [F.remember, [.2, .9, 0], -.05, 2.7, .45], [F.look, [.35, 1.2, -.2], .1, 4.2, .5], [F.one, [.2, .75, .05], .4, 2.8, .8],
    [F.more, [.2, .8, 0], 0, 2.8, .55], [F.stop, [.75, 1.45, -.5], .2, 5, .5], [F.grain, [.3, .6, .25], .3, 2.1, 1], [F.sorry, [.2, .85, 0], .05, 2.8, .45], [F.on, [2.5, 1, .9], .35, 5.4, 1.1],
  ],
  marks: { samosir: [{ at: 0, x: -6.4, z: pathZ(-6.4), yaw: 1.5 }, { at: .1, to: 7.2, x: -1.1, z: pathZ(-1.1), yaw: 1.5, via: [[-3.8, pathZ(-3.8)]] }, { at: F.rest, x: -1.35, z: 1.2, yaw: 1.7 }, { at: F.rest + .1, to: F.rest + 2.2, x: SEAT.x, z: SEAT.z, yaw: SEAT.yaw }, { at: F.sniff, ...SEAT }, { at: F.on, x: .6, z: .9, yaw: 1.5 }, { at: F.on + .6, to: F.end + 1, x: 4.8, z: pathZ(4.8), yaw: 1.5 }] },
  poses: { samosir: {
    carry: [[-1, F.rest + 3.2, .6, .85], [F.sniff - 1, OPEN[1], .7, .45], [F.sorry - 1, F.on - .5, .6, .4], [F.on - 1, F.end + 2, .6, .85]], lean: [[1, 6, .8, .4], [F.sniff + .8, F.remember - .5, .8, .6], [F.grain + .2, F.sorry, .7, .7], [F.on, F.end + 2, .8, .45]], sit: [[F.rest + 2.8, F.on - .6, 1.1]],
    relief: [[F.rest + 3.8, F.rest + 6, .7]], joy: [[F.sniff, F.remember], [F.more, F.grain]], think: [[F.remember + .8, F.remember + 5.6, .8]], look: [[F.look + .6, F.look + 3, .7, -1], [F.look + 3.4, F.look + 6, .7, 1], [F.sorry + 1, F.sorry + 5, .8, -.3]],
    munch: [[F.one + 2.6, F.grain - .6, .7]], talk: [[F.remember + 1, F.remember + 4, .5], [F.sorry + .8, F.sorry + 4.4, .5]], wow: [[F.grain + .3, F.sorry, .4]], sad: [[F.sorry - .6, F.end + 2, .8]], shake: [[F.sorry + 2, F.sorry + 5, .7, .6]],
  } },
  cues: [[1, 'songbirds'], [F.sniff + 1, 'sniff'], [F.sniff + 3.4, 'sniff'], [F.remember + 1, 'promise'], [F.look + 1, 'pebbles'], [OPEN[0], 'wrap'], ...BITES.map(at => [at, 'bite']), [F.grain + .4, 'warning'], [F.sorry + .6, 'mouse'], [F.on - .2, 'wrap']],
};

export function createNibbleScene(tools) {
  return stage(tools, {
    id: 'nibble', hero: 'samosir', pose: NIBBLE_POSE, ground: nibbleGround, homes: { samosir: SEAT }, view: { lookUpLimit: 60 }, profile: 'daylight', actors: { samosir: { seat: .2, look: { reactions: [['nod', 'giggle'], ['joy', 'giggle']] } } },
    lighting: { sky: 0xdcecdc, fog: [42, 116], fogColor: 0xeeeed8, hemisphere: [0xfffae6, 0xa3a46a, 1.95], sun: { color: 0xfff3d0, intensity: 2.3, position: [5, 13, 8] } },
    shadow: { center: [0, -.6], half: 9 },
    build(ctx) {
      const { THREE, scene, actors: { samosir }, sound } = ctx, path = (x, z) => Math.abs(z - pathZ(x)) < .62 + .12 * Math.sin(x * 2) && Math.abs(x) < 18, shade = (x, z) => Math.hypot(x - TREE[0], z - TREE[1]) < 3.1;
      const land = createHighlands(THREE, scene, { mood: 'noon', place, path, paint: (x, z, h) => (shade(x, z) && !path(x, z) ? (h > .5 ? 0x8a9a4c : 0x9a8f58) : null), clear: (x, z) => Math.hypot(x - TREE[0], z - TREE[1]) < 2.1 || Math.hypot(x - .2, z + .1) < .9 || (Math.hypot(x - 1.6, z - 5) < 3 && z > 2.2) || (Math.hypot(x, z) > 9 && Math.hypot(x, z) < 15 && z > 0),
        plants: { palm: [[-8.4, -5.6, 7], [9.2, -6.4, 7.4], [10.4, -5.4, 6.2]], bamboo: [[6.6, -8.8, 6.4], [-11, -3.4, 6]], banana: [[5.2, -4.6, 2.9], [6, -5.2, 3.3]] }, near: [[-7.2, -9.6, 6], [12.6, -2.4, 5.4], [3.4, -11.4, 6.4]] });
      createBanyan(THREE, scene, ...TREE); const monkey = createMonkey(ctx, [1.55, 2.5, -1.84], .15), dragonfly = createReedDragonfly(ctx, -2.6, .1), flowers = createButterflyFlowers(ctx, 2.5, 2.35, 0), steam = createSteam(ctx, 7), parcel = createParcel(ctx, { size: .95 }), friends = [monkey, dragonfly, flowers];
      const held = new THREE.Vector3(), other = new THREE.Vector3(), lap = new THREE.Vector3(); let peep = -1;
      return {
        parcel, monkey, targets: [{ id: 'nibble-parcel', object: parcel.object, hit: createHitBox(THREE, parcel.object, { radius: .33, y: .1 }), onTap() { peep = 0; sound('sniff'); } }, ...friends.map(one => one.target)],
        update(dt, { t, w, time }) {
          land.update(dt); if (peep >= 0 && (peep += dt) > 2.6) peep = -1; let fold = 1, left = 1, lying = 1, scent = peep >= 0 ? Math.sin(Math.PI * peep / 2.6) : .25; const eaten = list => at => 1 - list.filter(one => at >= one).reduce((sum, one) => sum + smooth(span(at, [one, one + .35])), 0) / list.length;
          Object.assign(monkey, { watch: .3, no: 0, hide: 0 });
          if (t >= 0) {
            fold = 1 - smooth(span(t, OPEN)) + smooth(span(t, [F.sorry + 4, F.sorry + 5.8])); left = eaten(BITES)(t); lying = smooth(span(t, [F.rest + 3, F.rest + 4.2])) * (t < F.on ? 1 : 0); scent = .2 + .8 * hold(t, [F.sniff + .4, F.remember - .6], .8) * 1 + .5 * hold(t, [OPEN[1], F.stop], .8);
            if (t > F.grain) scent = 0; Object.assign(monkey, { watch: hold(t, [F.look, F.stop + 2], 1), no: hold(t, [F.stop + 2.4, F.grain - .4], .6), hide: hold(t, [F.sorry + 1.5, F.sorry + 6], .7) });
          } else if (w >= 0) { fold = 1 - smooth(span(w, W.open)) + smooth(span(w, W.close)); left = w > W.close[1] ? 1 : eaten(W.bites)(w); scent = w < 7 ? .8 : 0; Object.assign(monkey, { watch: hold(w, [1, 6], .8), no: hold(w, [6.4, 8.6], .6) }); }
          scene.updateMatrixWorld(true); betweenHands(samosir, held, other); held.y += .02; lap.set(0, .47, .4).applyAxisAngle(THREE.Object3D.DEFAULT_UP, samosir.object.rotation.y).add(samosir.object.position); parcel.object.position.copy(held).lerp(lap, lying); parcel.object.rotation.set(.12 * lying, samosir.object.rotation.y, 0);
          parcel.fold(Math.min(1, fold)); parcel.portion(left < .02 ? 0 : left); steam.show(parcel.object.position.x, parcel.object.position.y + .14, parcel.object.position.z, scent, time, 1 + .3 * scent); for (const one of friends) one.update(dt);
        },
        reset() { peep = -1; land.reset(); for (const one of friends) one.reset(); },
      };
    },
    idle({ actors: { samosir }, time }) { Object.assign(samosir.travel, { sit: 1, carry: .45, look: .35 * Math.sin(time * .5) }); },
    film: FILM,
    wonder: { end: W.end, plan: BITE_CINEMATIC, poses: { samosir: { lean: [[1.2, 2.4, .6, .5]], munch: [[2.4, 7, .6]], joy: [[0, 7]], wow: [[7.2, 8.8, .4]], sad: [[8.8, W.end, .6]], carry: [[-2, 2.2, .6, .45], [8, W.end + 2, .6, .45]] } }, cues: [[.5, 'wrap'], [1.7, 'sniff'], ...W.bites.map(at => [at, 'bite']), [7.2, 'warning'], [8.3, 'wrap']] },
    closeUps: { 'nibble-parcel': [[.25, .6, .2], .3, 2, 1], 'banyan-monkey': [[1.62, 2.75, -1.95], .2, 2.8, -.1], dragonfly: [[-2.5, 1.1, .3], .25, 2.5, .6, { stay: 2.8 }], 'butterfly-flowers': [[2.5, .7, 2.35], .2, 2.8, 1] },
  });
}
