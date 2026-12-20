import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';

// Animals of the Monkey King's mountains: a red-crowned crane and a spotted deer.
// Both are larger than 1.4 (AGENTS.md), idle from phase clocks, and react calmly
// (about 2.2 s) when tapped.

/** A red-crowned crane: white body, black neck and tail, a red cap. It pecks; a tap makes it spread its wings and hop. */
export function createCrane(THREE, scene, kit, { x = 0, z = 0, yaw = 0, ground = 0, sound = () => {} } = {}) {
  const { mesh, matte, round, box, facet } = kit;
  const white = matte(0xf6f4ee), black = matte(0x2a2a2e), red = matte(0xd8283a), leg = matte(0x5a5a60), beak = matte(0xc8b888);
  const object = addGroup(THREE, scene, 'Crane', x, ground, z, yaw);
  const body = addGroup(THREE, object, 'Crane body', 0, 1.05, 0);
  mesh(round, white, 0, 0, 0, .26, .24, .42, body);
  mesh(facet, black, 0, .02, -.42, .18, .12, .2, body);
  const neck = addGroup(THREE, body, 'Crane neck', 0, .12, .3);
  mesh(box, black, 0, .3, .02, .07, .6, .07, neck);
  const head = addGroup(THREE, neck, 'Crane head', 0, .62, .04);
  mesh(round, white, 0, 0, 0, .08, .08, .1, head);
  mesh(round, red, 0, .06, 0, .05, .03, .05, head);
  mesh(new THREE.ConeGeometry(.025, .22, 4), beak, 0, -.01, .17, 1, 1, 1, head).rotation.x = Math.PI / 2;
  const wings = [-1, 1].map(s => {
    const wing = addGroup(THREE, body, 'Crane wing', s * .22, .08, 0);
    mesh(box, white, s * .3, 0, 0, .6, .04, .36, wing);
    mesh(box, black, s * .62, 0, -.1, .1, .04, .3, wing);
    return { wing, s };
  });
  for (const s of [-1, 1]) {
    mesh(box, leg, s * .08, .45, 0, .03, .9, .03, object);
  }
  let clock = x + z, spread = 0;
  const tap = createTapReaction({ duration: 2.3, apply(p) { spread = hold(p, [.05, .6], .3); }, rest() { spread = 0; } });
  return {
    id: 'crane', object, busy: false,
    hit: createHitBox(THREE, object, { y: 1, radius: .8 }),
    onTap() { tap.trigger(); sound('crane'); },
    update(dt) {
      clock += dt; tap.update(dt);
      const peck = Math.max(0, Math.sin(clock * .9)) ** 4 * (1 - spread);
      neck.rotation.x = 1.2 * peck - .2 * spread;
      head.rotation.x = .3 * peck;
      wings.forEach(({ wing, s }) => { wing.rotation.z = s * (spread * (.9 + .25 * Math.sin(clock * 5))); });
      body.position.y = 1.05 + .3 * spread * Math.abs(Math.sin(clock * 2.6));
    },
    reset() { clock = x + z; tap.reset(); spread = 0; },
  };
}

/** A spotted deer with small antlers. It grazes; a tap lifts its head, flicks its ears and makes a little hop. */
export function createDeer(THREE, scene, kit, { x = 0, z = 0, yaw = 0, ground = 0, sound = () => {} } = {}) {
  const { mesh, matte, round, box } = kit;
  const coat = matte(0xb8763e), belly = matte(0xf1dcc0), dark = matte(0x3a2618), antler = matte(0xe2d2b0);
  const object = addGroup(THREE, scene, 'Deer', x, ground, z, yaw);
  const body = addGroup(THREE, object, 'Deer body', 0, .82, 0);
  mesh(round, coat, 0, 0, 0, .24, .26, .55, body);
  mesh(round, belly, 0, -.12, 0, .18, .14, .45, body);
  for (let i = 0; i < 6; i++) mesh(round, belly, (i % 2 ? .1 : -.1), .14, -.3 + i * .12, .035, .025, .035, body);
  mesh(round, belly, 0, .08, -.56, .06, .08, .05, body);
  const neck = addGroup(THREE, body, 'Deer neck', 0, .12, .45);
  mesh(box, coat, 0, .22, .04, .13, .48, .14, neck);
  const head = addGroup(THREE, neck, 'Deer head', 0, .48, .06);
  mesh(round, coat, 0, 0, .06, .1, .11, .18, head);
  mesh(round, dark, 0, -.02, .24, .035, .03, .03, head);
  for (const s of [-1, 1]) mesh(round, dark, s * .08, .04, .1, .02, .025, .02, head);
  const ears = [-1, 1].map(s => {
    const ear = addGroup(THREE, head, 'Deer ear', s * .1, .07, 0);
    mesh(round, coat, s * .06, 0, 0, .07, .03, .04, ear);
    return { ear, s };
  });
  for (const s of [-1, 1]) {
    mesh(box, antler, s * .05, .2, -.02, .02, .2, .02, head).rotation.z = -s * .3;
    mesh(box, antler, s * .1, .26, .03, .02, .1, .02, head).rotation.x = -.6;
  }
  const legs = [[-.13, .38], [.13, .38], [-.13, -.38], [.13, -.38]].map(([lx, lz]) => {
    const leg = addGroup(THREE, object, 'Deer leg', lx, .7, lz);
    mesh(box, coat, 0, -.32, 0, .07, .64, .08, leg);
    mesh(box, dark, 0, -.67, .01, .08, .06, .09, leg);
    return leg;
  });
  let clock = x * 2 + z, alert = 0;
  const tap = createTapReaction({ duration: 2.2, apply(p) { alert = hold(p, [.03, .62], .3); }, rest() { alert = 0; } });
  return {
    id: 'deer', object, busy: false,
    hit: createHitBox(THREE, object, { y: .9, radius: .8 }),
    onTap() { tap.trigger(); sound('deer'); },
    update(dt) {
      clock += dt; tap.update(dt);
      const graze = (.5 + .5 * Math.sin(clock * .5)) * (1 - alert);
      neck.rotation.x = 1.3 * graze - .15 * alert;
      head.rotation.x = .2 * graze;
      ears.forEach(({ ear, s }) => { ear.rotation.z = s * (.2 * Math.sin(clock * 3) * alert + .1 * Math.sin(clock * .7)); });
      body.position.y = .82 + .18 * alert * Math.abs(Math.sin(clock * 3));
      legs.forEach((leg, i) => { leg.rotation.x = .25 * alert * Math.sin(clock * 3 + i); });
    },
    reset() { clock = x * 2 + z; tap.reset(); alert = 0; },
  };
}
