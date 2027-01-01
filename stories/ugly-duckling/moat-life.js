import { addGroup } from '../../core/geometry.js';
import { createActionClock, hold, smooth } from '../../core/story-timeline.js';
import { addLilyPad } from './flora.js';
import { MOAT } from './moat.js';

// The small life of the moat, shared by The Big Egg and The Best Swimmer. Each creature
// looks after its own idle movement and tap: { object, start, update(dt), reset }.

/** A dragonfly that patrols over the water; a tap sends it on a wide loop. */
export function createDragonfly(THREE, scene, kit, { x, z } = MOAT.dragonfly) {
  const { mesh, matte, round, box } = kit;
  const object = addGroup(THREE, scene, 'Dragonfly', x, 1.2, z);
  // A long ringed tail, a strong chest and two big eyes.
  for (let i = 0; i < 6; i++) mesh(round, matte(i % 2 ? 0x2f7ab8 : 0x49b0d8), 0, 0, .02 - i * .075, .032 - i * .002, .032 - i * .002, .05, object);
  mesh(round, matte(0x2c6aa4), 0, .01, .1, .055, .06, .1, object);
  mesh(round, matte(0x3a9ad0), 0, .01, .22, .05, .05, .05, object);
  for (const side of [-1, 1]) mesh(round, matte(0x7a3d2a), side * .042, .03, .235, .034, .036, .034, object);
  const film = new THREE.MeshLambertMaterial({ color: 0xdff4ff, transparent: true, opacity: .6 });
  const wings = [-1, 1].map(side => {
    const wing = addGroup(THREE, object, 'Dragonfly wing', side * .03, .03, .05);
    mesh(round, film, side * .24, 0, 0, .24, .006, .055, wing).rotation.y = side * .12;
    mesh(round, film, side * .2, 0, -.12, .2, .006, .06, wing).rotation.y = side * -.2;
    return wing;
  });
  const dart = createActionClock(2.6);
  let idle = 0, buzz = 0;
  return { object, start: dart.start, get active() { return dart.active; },
    reset() { idle = buzz = 0; dart.reset(); },
    update(dt) {
      idle += dt;
      buzz += dt * 22;
      const d = dart.update(dt), wide = d < 0 ? 0 : hold(d, [0, 1.9], .5);
      const a = idle * .6 + (d < 0 ? 0 : Math.PI * 2 * smooth(d / 2.4)); // one full loop: no jump when it ends
      object.position.set(x + Math.cos(a) * (.8 + 1.4 * wide), 1.1 + .2 * Math.sin(idle * 1.7) + .6 * wide, z + Math.sin(a) * (.8 + 1.4 * wide));
      object.rotation.y = -a;
      wings.forEach((wing, i) => { wing.rotation.z = (i ? -1 : 1) * .22 * Math.sin(buzz); });
    } };
}

// The frog sits on top of its stone (stone top about .5; moat.js addStone size .6, y -.1), not sunk into it.
const FROG_Y = .46;
/** A frog (by default the one on the moat's stone); a tap makes it leap with a full turn in the air. */
export function createFrog(THREE, scene, kit, { x: fx = MOAT.frogStone.x, y: fy = FROG_Y, z: fz = MOAT.frogStone.z, yaw = .9, parent = scene } = {}) {
  const { mesh, matte, round } = kit;
  const object = addGroup(THREE, parent, 'Frog', fx, fy, fz, yaw);
  const green = matte(0x5fa84a);
  mesh(round, green, 0, .14, 0, .24, .15, .27, object);
  mesh(round, green, 0, .2, .16, .19, .11, .15, object);
  const throat = mesh(round, matte(0xe2eeb0), 0, .11, .16, .15, .09, .15, object);
  throat.name = 'Frog throat';
  mesh(kit.box, matte(0x3f6f34), 0, .165, .305, .2, .012, .02, object);
  for (const [x, z] of [[-.1, -.12], [.08, -.02], [.02, -.2]]) mesh(round, matte(0x4a8c3a), x, .26, z, .045, .02, .05, object);
  for (const side of [-1, 1]) {
    mesh(round, green, side * .11, .29, .15, .075, .08, .075, object);
    mesh(round, matte(0xf2d84a), side * .135, .305, .185, .05, .055, .045, object);
    mesh(round, matte(0x1f2a1a), side * .15, .31, .212, .026, .034, .026, object);
    // Hind legs folded beside him, long feet, and straight little arms.
    mesh(round, green, side * .22, .11, -.1, .09, .1, .19, object).rotation.y = side * .5;
    mesh(round, matte(0x6cb654), side * .27, .03, .04, .06, .025, .16, object).rotation.y = side * .5;
    mesh(kit.trunk, green, side * .15, .08, .2, .035, .17, .035, object).rotation.z = side * .25;
    mesh(round, matte(0x6cb654), side * .18, .015, .24, .05, .018, .07, object);
  }
  let breath = 0;
  const leap = createActionClock(2.2);
  return { object, start: leap.start, reset() { breath = 0; leap.reset(); }, get active() { return leap.active; },
    update(dt) {
      breath += dt;
      throat.scale.set(.15, .09 + .025 * Math.max(0, Math.sin(breath * 3.1)) * Math.sin(breath * .7) ** 2, .15);
      const f = leap.update(dt), k = f < 0 ? 0 : hold(f, [0, 1.8], .35);
      object.position.y = fy + .7 * k * Math.sin(Math.PI * Math.min(1, Math.max(0, f / 1.8)));
      object.rotation.y = yaw + (f < 0 ? 0 : Math.PI * 2 * smooth(f / 2.2)); // a full turn in the air
    } };
}

/** Water lilies at (x, z): a tap opens the flower while a fish leaps beside it. */
export function createLilies(THREE, scene, kit, { x, z }) {
  const { mesh, matte, round, facet } = kit;
  const object = addGroup(THREE, scene, 'Water lilies', x, 0, z);
  addLilyPad(THREE, kit, object, 0, .03, 0, .6);
  addLilyPad(THREE, kit, object, .9, .03, .5, .45);
  const bloom = addGroup(THREE, object, 'Lily flower', 0, .05, 0);
  const petals = Array.from({ length: 6 }, (_, k) => {
    const petal = addGroup(THREE, bloom, 'Lily petal', 0, 0, 0, k * 1.047);
    mesh(round, matte(0xfbe4ee), 0, .06, .12, .07, .04, .13, petal);
    return petal;
  });
  mesh(round, matte(0xf6d24a), 0, .07, 0, .06, .04, .06, bloom);
  const fish = addGroup(THREE, scene, 'Leaping fish', x + .5, 0, z + 1.1, 1.2);
  mesh(round, matte(0xf29a3a), 0, 0, 0, .09, .14, .28, fish);
  mesh(facet, matte(0xf2b45a), 0, 0, -.3, .02, .12, .1, fish);
  const openUp = createActionClock(2.4);
  let idle = 0;
  return { object, start: openUp.start, get active() { return openUp.active; },
    reset() { idle = 0; openUp.reset(); },
    update(dt) {
      idle += dt;
      const o = openUp.update(dt), k = o < 0 ? 0 : hold(o, [0, 2], .5);
      petals.forEach((petal, i) => { petal.rotation.x = -.5 * k - .05 * Math.sin(idle + i); });
      bloom.scale.setScalar(1 + .4 * k);
      fish.visible = o >= 0 && o < 1.4;
      if (fish.visible) { const leap = o / 1.4; fish.position.y = -.1 + .9 * Math.sin(Math.PI * leap); fish.rotation.x = -1.2 + 2.4 * leap; }
    } };
}
