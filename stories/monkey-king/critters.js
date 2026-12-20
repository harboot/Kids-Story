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
  const white = matte(0xf6f4ee), black = matte(0x2a2a2e), red = matte(0xd8283a), leg = matte(0x4a4a50), beak = matte(0xc8b07a), grey = matte(0xdcdad2);
  const object = addGroup(THREE, scene, 'Crane', x, ground, z, yaw);
  object.scale.setScalar(1.1);
  const body = addGroup(THREE, object, 'Crane body', 0, 1.05, 0);
  // A teardrop body that tips up at the chest, with a bushy black "tail" (the folded wing tips).
  mesh(round, white, 0, 0, .02, .22, .22, .36, body).rotation.x = -.15;
  mesh(round, white, 0, .06, .26, .14, .15, .16, body);
  for (const s of [-1, 0, 1]) mesh(facet, black, s * .07, .02 - Math.abs(s) * .03, -.4, .09, .09, .2, body).rotation.x = .35;
  // An S-curved neck: black throat in two segments, white nape behind the head.
  const neck = addGroup(THREE, body, 'Crane neck', 0, .12, .3);
  mesh(round, black, 0, .17, .02, .055, .2, .055, neck).rotation.x = -.25;
  const neck2 = addGroup(THREE, neck, 'Crane neck top', 0, .34, .06);
  mesh(round, black, 0, .13, -.01, .045, .15, .045, neck2).rotation.x = .2;
  mesh(round, white, 0, .1, -.035, .035, .12, .03, neck2);
  const head = addGroup(THREE, neck2, 'Crane head', 0, .28, 0);
  mesh(round, white, 0, 0, 0, .065, .065, .085, head);
  mesh(round, black, 0, -.02, .04, .05, .045, .05, head);
  mesh(round, red, 0, .055, .01, .045, .022, .05, head);
  for (const s of [-1, 1]) mesh(round, black, s * .055, .015, .035, .012, .014, .01, head);
  mesh(new THREE.ConeGeometry(.022, .2, 5), beak, 0, -.01, .16, 1, 1, 1, head).rotation.x = Math.PI / 2;
  // Wings folded along the body at rest; a tap opens them wide (white with black tips).
  const wings = [-1, 1].map(s => {
    const wing = addGroup(THREE, body, 'Crane wing', s * .2, .08, .12);
    mesh(round, grey, 0, 0, -.22, .05, .1, .3, wing);
    const tip = addGroup(THREE, wing, 'Crane wing tip', 0, 0, -.42);
    mesh(round, white, s * .2, 0, .2, .28, .03, .2, tip);
    mesh(round, black, s * .46, 0, .14, .14, .03, .16, tip);
    tip.visible = false;
    return { wing, tip, s };
  });
  // Thin legs with backward "knees", and long toes.
  for (const s of [-1, 1]) {
    mesh(box, leg, s * .08, .78, -.02, .03, .44, .03, object);
    mesh(round, leg, s * .08, .55, -.02, .025, .025, .025, object);
    mesh(box, leg, s * .08, .28, .01, .025, .54, .025, object);
    for (const toe of [-.5, 0, .5]) mesh(box, leg, s * .08 + Math.sin(toe) * .06, .01, .06 * Math.cos(toe) + .01, .015, .015, .13, object).rotation.y = toe;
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
      neck.rotation.x = 1.25 * peck - .15 * spread;
      neck2.rotation.x = .5 * peck;
      head.rotation.x = .3 * peck - .3 * spread;
      wings.forEach(({ wing, tip, s }) => {
        tip.visible = spread > .04;
        tip.scale.set(spread, 1, 1);
        wing.rotation.z = s * spread * (.35 + .15 * Math.sin(clock * 5));
      });
      body.position.y = 1.05 + .3 * spread * Math.abs(Math.sin(clock * 2.6));
    },
    reset() { clock = x + z; tap.reset(); spread = 0; },
  };
}

/** A spotted deer with small antlers. It grazes; a tap lifts its head, flicks its ears and makes a little hop. */
export function createDeer(THREE, scene, kit, { x = 0, z = 0, yaw = 0, ground = 0, sound = () => {} } = {}) {
  const { mesh, matte, round, box } = kit;
  const coat = matte(0xb8763e), belly = matte(0xf1dcc0), dark = matte(0x3a2618), antler = matte(0xe2d2b0), nose = matte(0x2a1a14), shine = matte(0xffffff);
  const object = addGroup(THREE, scene, 'Deer', x, ground, z, yaw);
  const body = addGroup(THREE, object, 'Deer body', 0, .82, 0);
  // A rounded barrel body with a high chest and rump, cream belly and white spots.
  mesh(round, coat, 0, 0, 0, .22, .23, .46, body);
  mesh(round, coat, 0, .04, .3, .2, .23, .2, body);
  mesh(round, coat, 0, .03, -.32, .2, .21, .18, body);
  mesh(round, belly, 0, -.13, 0, .16, .1, .38, body);
  for (let i = 0; i < 8; i++) mesh(round, belly, (i % 2 ? 1 : -1) * (.12 + (i % 3) * .03), .15 - (i % 3) * .03, -.34 + i * .09, .03, .022, .03, body);
  // White rump patch and a short upturned tail.
  mesh(round, belly, 0, .04, -.48, .1, .11, .04, body);
  const tail = addGroup(THREE, body, 'Deer tail', 0, .17, -.48);
  mesh(round, coat, 0, .04, -.02, .04, .07, .03, tail);
  // A tapered neck leaning forward, a long head with a dark nose and big ears.
  const neck = addGroup(THREE, body, 'Deer neck', 0, .12, .38);
  mesh(round, coat, 0, .2, .05, .09, .26, .1, neck).rotation.x = .35;
  mesh(round, belly, 0, .14, .12, .05, .16, .04, neck).rotation.x = .35;
  const head = addGroup(THREE, neck, 'Deer head', 0, .44, .14);
  mesh(round, coat, 0, 0, 0, .1, .1, .12, head);
  mesh(round, coat, 0, -.035, .13, .065, .065, .1, head);
  mesh(round, belly, 0, -.06, .15, .05, .035, .07, head);
  mesh(round, nose, 0, -.02, .23, .032, .026, .02, head);
  for (const s of [-1, 1]) {
    mesh(round, dark, s * .07, .025, .06, .022, .026, .018, head);
    mesh(round, shine, s * .077, .033, .074, .007, .007, .004, head);
  }
  const ears = [-1, 1].map(s => {
    const ear = addGroup(THREE, head, 'Deer ear', s * .08, .07, -.03);
    mesh(round, coat, s * .07, .02, 0, .08, .035, .045, ear).rotation.z = s * .3;
    mesh(round, belly, s * .07, .022, .015, .055, .02, .025, ear).rotation.z = s * .3;
    return { ear, s };
  });
  // Small branching antlers.
  for (const s of [-1, 1]) {
    const a = addGroup(THREE, head, 'Deer antler', s * .045, .08, -.02);
    a.rotation.z = -s * .35;
    mesh(round, antler, 0, .1, 0, .016, .1, .016, a);
    mesh(round, antler, 0, .14, .04, .012, .06, .012, a).rotation.x = .9;
    mesh(round, antler, 0, .2, -.02, .012, .05, .012, a).rotation.x = -.5;
  }
  // Slim legs with knees, darker shins and hooves.
  const legs = [[-.12, .36], [.12, .36], [-.12, -.34], [.12, -.34]].map(([lx, lz]) => {
    const leg = addGroup(THREE, object, 'Deer leg', lx, .74, lz);
    mesh(round, coat, 0, -.14, 0, .06, .16, .075, leg);
    mesh(round, coat, 0, -.44, 0, .032, .27, .036, leg);
    mesh(round, coat, 0, -.3, .01, .045, .05, .05, leg);
    mesh(round, dark, 0, -.7, .015, .04, .035, .05, leg);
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
      tail.rotation.x = .5 * alert + .15 * Math.sin(clock * 2);
      ears.forEach(({ ear, s }) => { ear.rotation.z = s * (.2 * Math.sin(clock * 3) * alert + .1 * Math.sin(clock * .7)); });
      body.position.y = .82 + .18 * alert * Math.abs(Math.sin(clock * 3));
      legs.forEach((leg, i) => { leg.rotation.x = .25 * alert * Math.sin(clock * 3 + i); });
    },
    reset() { clock = x * 2 + z; tap.reset(); alert = 0; },
  };
}
