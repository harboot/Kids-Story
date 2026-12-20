import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth, turnToward } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';

// Animals of the valley under the Five Elements Mountain (scene 6): a golden pheasant
// who brings Wukong fruit, and a family of rabbits. Original designs, faceted low poly.
const clamp01 = v => Math.max(0, Math.min(1, v));

/**
 * A golden pheasant with a long barred tail, a red-gold body, a golden crest and a peach
 * in its beak. It sits on its perch (x, ground, z); `bring()` (or a tap) sends it on a
 * trip: it flies to `to` ([x, z]), drops the peach there (it stays, `gift`) and flies
 * back (about 3 s). A tap during a trip queues the next one.
 */
export function createPheasant(THREE, scene, kit, { x = 0, z = 0, ground = 0, yaw = 0, to = [0, 0], sound = () => {} } = {}) {
  const { mesh, matte, round } = kit;
  const red = matte(0xd8402a), gold = matte(0xf0c040), orange = matte(0xe8862a), blue = matte(0x3a5aa0), cream = matte(0xf4e4b8), dark = matte(0x1e1e24);
  const peachMat = matte(0xf6a46a), blush = matte(0xee7f6a), leafMat = matte(0x6fa84c);
  const object = addGroup(THREE, scene, 'Golden pheasant', x, ground, z, yaw);
  const body = addGroup(THREE, object, 'Pheasant body', 0, .38, 0);
  mesh(round, red, 0, 0, 0, .2, .2, .3, body);
  mesh(round, orange, 0, .02, .15, .16, .17, .16, body);
  mesh(round, blue, 0, .08, -.12, .17, .1, .16, body);
  for (let k = 0; k < 2; k++) mesh(round, dark, 0, -.24, .05 - k * .1, .025, .14, .025, body); // legs
  const head = addGroup(THREE, body, 'Pheasant head', 0, .26, .26);
  mesh(round, gold, 0, 0, 0, .1, .11, .11, head);
  mesh(round, gold, 0, .1, -.08, .06, .1, .12, head).rotation.x = -.6;
  for (const s of [-1, 1]) mesh(round, dark, s * .07, .02, .06, .02, .02, .02, head);
  mesh(new THREE.ConeGeometry(.03, .1, 4), cream, 0, -.01, .13, 1, 1, 1, head).rotation.x = Math.PI / 2;
  const peach = addGroup(THREE, head, 'Pheasant peach', 0, -.06, .2);
  mesh(round, peachMat, 0, 0, 0, .08, .08, .08, peach);
  mesh(round, leafMat, 0, .07, 0, .04, .015, .03, peach);
  // A long tail of barred feathers (it bobs), and wings that open in flight.
  const tail = addGroup(THREE, body, 'Pheasant tail', 0, .05, -.26);
  for (let k = 0; k < 6; k++) mesh(round, k % 2 ? gold : orange, 0, -k * .03, -.12 - k * .16, .07 - k * .006, .02, .1, tail);
  const wings = [-1, 1].map(s => {
    const wing = addGroup(THREE, body, 'Pheasant wing', s * .17, .06, 0);
    mesh(round, s < 0 ? orange : orange, s * .14, 0, -.02, .18, .03, .14, wing);
    mesh(round, blue, s * .26, 0, -.04, .08, .025, .1, wing);
    return { wing, s };
  });
  // The peach it brings, left lying on the ground.
  const gift = addGroup(THREE, scene, 'Gift peach', to[0], 0, to[1]);
  mesh(round, peachMat, 0, .11, 0, .12, .11, .12, gift);
  mesh(round, blush, .05, .14, .06, .06, .05, .04, gift);
  mesh(round, leafMat, 0, .22, 0, .06, .02, .04, gift);
  gift.visible = false;
  const TRIP = 3.2;
  let trip = -1, pending = false, idle = x, flap = 0, heading = yaw;
  const home = [x, z], dist = Math.hypot(to[0] - x, to[1] - z), out = Math.atan2(to[0] - x, to[1] - z);
  const start = () => { trip = 0; sound('crane'); };
  const bird = {
    id: 'fruit-bird', name: 'Golden pheasant', object, gift,
    hit: createHitBox(THREE, object, { y: .4, radius: .6, name: 'Pheasant hit area' }),
    get busy() { return trip >= 0 || pending; },
    bring() { if (trip >= 0) { pending = true; return; } start(); },
    onTap() { bird.bring(); },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      idle += step; flap += step * 9;
      let fly = 0;
      if (trip >= 0) {
        trip += step;
        // Out (0–1.3), drop (1.3–1.7), back (1.7–3.2): a hop up, a glide, a hop down.
        const k = trip < 1.5 ? smooth(trip / 1.3) : 1 - smooth((trip - 1.7) / 1.3);
        const px = home[0] + (to[0] - home[0]) * k * (dist > 0 ? (dist - .5) / dist : 0);
        const pz = home[1] + (to[1] - home[1]) * k * (dist > 0 ? (dist - .5) / dist : 0);
        fly = hold(trip, [.05, 2.7], .4);
        object.position.set(px, ground * (1 - k) + 1.1 * Math.sin(Math.PI * k) * fly, pz);
        if (trip > 1.4 && !gift.visible) { gift.visible = true; sound('peach'); }
        peach.visible = trip < 1.4;
        if (trip >= TRIP) {
          trip = -1; object.position.set(home[0], ground, home[1]); peach.visible = true;
          if (pending) { pending = false; start(); }
        }
      }
      // It turns calmly: out toward the gift, back home, then to its own facing.
      const want = trip < 0 || trip > 2.9 ? yaw : trip < 1.45 ? out : out + Math.PI;
      heading = turnToward(heading, want, step, 4);
      object.rotation.y = heading;
      // Idle: the head pecks now and then and the tail bobs; wings beat in flight.
      head.rotation.x = .25 * Math.max(0, Math.sin(idle * 1.3)) ** 4 * (1 - fly);
      tail.rotation.x = .12 * Math.sin(idle * 2) + .25 * fly;
      for (const { wing, s } of wings) wing.rotation.z = s * fly * (.15 + .7 * (.5 + .5 * Math.sin(flap)));
    },
    reset() {
      trip = -1; pending = false; idle = x; flap = 0; heading = yaw;
      object.position.set(x, ground, z); object.rotation.y = yaw;
      peach.visible = true; gift.visible = false;
      bird.update(0);
    },
  };
  bird.update(0);
  return bird;
}

/** A family of rabbits as one tap target `id`, nibbling and twitching; a tap makes them all hop high, one after another. */
export function createRabbits(THREE, scene, kit, { id, x = 0, z = 0, yaw = 0, members, sound = () => {}, name = 'Rabbits' }) {
  const { mesh, matte, round } = kit;
  const object = addGroup(THREE, scene, name, x, 0, z, yaw);
  const pink = matte(0xf4a8b8), dark = matte(0x1e1e24), white = matte(0xffffff);
  const bunnies = members.map((m, i) => {
    const coat = matte(m.coat ?? 0xe9e2d6);
    const bunny = addGroup(THREE, object, 'Rabbit', m.dx, 0, m.dz, m.yaw ?? 0);
    bunny.scale.setScalar(m.size ?? 1);
    const body = addGroup(THREE, bunny, 'Rabbit body');
    mesh(round, coat, 0, .2, -.02, .2, .19, .26, body);
    mesh(round, coat, 0, .36, .18, .13, .13, .13, body);
    mesh(round, white, 0, .24, -.27, .08, .08, .08, body);
    for (const s of [-1, 1]) {
      mesh(round, coat, s * .1, .06, .12, .05, .05, .09, body);
      mesh(round, dark, s * .07, .4, .28, .022, .022, .02, body);
    }
    mesh(round, pink, 0, .35, .31, .025, .02, .02, body);
    const ears = [-1, 1].map(s => {
      const ear = addGroup(THREE, body, 'Rabbit ear', s * .05, .46, .14);
      mesh(round, coat, 0, .12, 0, .04, .14, .03, ear);
      mesh(round, pink, 0, .12, .015, .022, .1, .015, ear);
      return { ear, s };
    });
    return { body, ears, phase: i * 1.9 + x };
  });
  let clock = 0, hopT = -1, pending = false;
  const tap = createTapReaction({ duration: 2.4, apply(p) { hopT = p; }, rest() { hopT = -1; } });
  const spread = Math.max(...members.map(m => Math.hypot(m.dx, m.dz))) + .4;
  const group = {
    id, object, name,
    hit: createHitBox(THREE, object, { y: .3, radius: spread, name: `${name} hit area` }),
    get busy() { return tap.active || pending; },
    onTap() { if (tap.active) { pending = true; return; } tap.trigger(); sound('boing'); },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      clock += step;
      tap.update(step);
      if (pending && !tap.active) { pending = false; tap.trigger(); sound('boing'); }
      bunnies.forEach(({ body, ears, phase }, i) => {
        const h = hopT >= 0 ? clamp01((hopT - i * .15) / .45) : 0;
        body.position.y = .45 * 4 * h * (1 - h) + .015 * Math.max(0, Math.sin(clock * 3 + phase));
        body.rotation.x = -.25 * Math.sin(Math.PI * h);
        for (const { ear, s } of ears) ear.rotation.z = s * (.15 + .12 * Math.max(0, Math.sin(clock * 1.7 + phase)) ** 6) - s * .3 * Math.sin(Math.PI * h);
      });
    },
    reset() { clock = 0; hopT = -1; pending = false; tap.reset(); group.update(0); },
  };
  group.update(0);
  return group;
}

