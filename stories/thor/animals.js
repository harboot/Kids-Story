import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { TAU, createInstances, createReaction, ease, lambert } from './props.js';

// The animals of Asgard: Thor's two goats, two ravens on a perch, and far-off birds.
export const GOATS = Object.freeze({
  tanngrisnir: Object.freeze({ name: 'Tanngrisnir', coat: 0xf1e6cf, shade: 0xd9c49c, collar: 0xb8485a }),
  tanngnjostr: Object.freeze({ name: 'Tanngnjostr', coat: 0xa9a6a8, shade: 0x7f7c84, collar: 0x2b7d88 }),
});

/** A big shaggy goat with curled horns and a bell: it chews, and hops or bleats on a tap. */
export function createGoat(THREE, scene, kit, id, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const { mesh, round, box } = kit, look = GOATS[id];
  const object = addGroup(THREE, scene, look.name, x, 0, z, yaw), body = addGroup(THREE, object, 'Goat body', 0, .82, 0);
  const coat = lambert(THREE, look.coat), shade = lambert(THREE, look.shade), horn = lambert(THREE, 0xcaa060), hoof = lambert(THREE, 0x4a3a34);
  const gold = lambert(THREE, 0xe8b23c, { emissive: 0x2a1a00 }), collar = lambert(THREE, look.collar), black = lambert(THREE, 0x2a2024), pink = lambert(THREE, 0xe0a098), amber = lambert(THREE, 0xe0a030);
  mesh(round, coat, 0, .06, 0, .31, .34, .56, body);
  mesh(round, coat, 0, .12, .34, .27, .32, .26, body);
  mesh(round, shade, 0, .3, -.05, .2, .12, .48, body);
  // Long wool: two skirts of tufts along his sides, and a short tail.
  const wool = new THREE.ConeGeometry(.095, .3, 5).rotateX(Math.PI);
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) mesh(wool, i % 2 ? shade : coat, s * (.24 + .02 * (i % 2)), -.16, -.44 + i * .125, 1, 1, 1, body).rotation.z = s * .16;
  const tail = addGroup(THREE, body, 'Goat tail', 0, .24, -.54);
  mesh(new THREE.ConeGeometry(.07, .24, 5), shade, 0, .08, -.03, 1, 1, 1, tail).rotation.x = -.6;
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([s, f]) => {
    const leg = addGroup(THREE, body, 'Goat leg', s * .17, -.16, f * .36);
    mesh(new THREE.CylinderGeometry(.09, .055, .54, 7), coat, 0, -.27, 0, 1, 1, 1, leg);
    mesh(new THREE.CylinderGeometry(.06, .075, .12, 7), hoof, 0, -.6, 0, 1, 1, 1, leg);
    return { leg, s, f };
  });
  const neck = addGroup(THREE, body, 'Goat neck', 0, .22, .46);
  mesh(new THREE.CylinderGeometry(.13, .2, .46, 9), coat, 0, .15, .08, 1, 1, 1, neck).rotation.x = .45;
  mesh(new THREE.TorusGeometry(.17, .035, 5, 14).rotateX(Math.PI / 2 + .45), collar, 0, .12, .07, 1, 1, 1, neck);
  mesh(round, gold, 0, -.01, .27, .06, .07, .06, neck);
  const head = addGroup(THREE, neck, 'Goat head', 0, .38, .2);
  mesh(round, coat, 0, .04, .02, .15, .16, .18, head);
  mesh(new THREE.CylinderGeometry(.075, .12, .24, 8).rotateX(Math.PI / 2), coat, 0, -.02, .2, 1, .9, 1, head);
  mesh(round, pink, 0, .01, .325, .045, .03, .02, head);
  const jaw = addGroup(THREE, head, 'Goat jaw', 0, -.09, .14);
  mesh(round, shade, 0, -.01, .07, .065, .035, .11, jaw);
  mesh(new THREE.ConeGeometry(.055, .24, 5).rotateX(Math.PI), shade, 0, -.14, .06, 1, 1, 1, jaw);
  for (const s of [-1, 1]) {
    mesh(round, amber, s * .115, .07, .12, .035, .04, .035, head);
    mesh(box, black, s * .142, .07, .13, .012, .018, .042, head).rotation.y = s * .35;
    // Horns: a big backward curl in three pieces, ringed with gold.
    const curl = mesh(new THREE.TorusGeometry(.19, .042, 6, 14, Math.PI * 1.15), horn, s * .1, .16, -.17, 1, 1, 1, head);
    curl.rotation.set(0, -Math.PI / 2 + s * .22, 0);
    mesh(new THREE.TorusGeometry(.05, .014, 4, 10), gold, s * .1, .17, .015, 1, 1, 1, head).rotation.x = Math.PI / 2;
    const ear = addGroup(THREE, head, 'Goat ear', s * .14, .08, 0);
    mesh(round, shade, s * .08, 0, 0, .1, .03, .05, ear);
  }
  const ears = head.children.filter(node => node.name === 'Goat ear');
  const react = createReaction(v => sound(v ? 'bleat' : 'goatBell'), { variations: 2 });
  let time = x * 1.3 + z, hop = 0, chew = 0, look2 = 0;
  const goat = {
    id, name: look.name, object, look: 0, /** 0..1: he gallops (Thor's chariot). */ run: 0,
    hit: createHitBox(THREE, object, { y: .95, radius: .85, name: `${look.name} hit area` }),
    onTap: react.onTap,
    update(dt) {
      const step = dt > 0 ? dt : 0, amount = react.step(step);
      const jumping = react.variation === 0 ? amount : 0, calling = react.variation === 1 ? amount : 0;
      time += step; hop += step * 6.2; chew += step * 5.5;
      look2 += Math.max(-1.5 * step, Math.min(1.5 * step, goat.look - look2));
      const bounce = Math.sin(hop);
      const run = goat.run, stride = hop + (id === 'tanngrisnir' ? 0 : 1.3);
      body.position.y = .82 + .3 * jumping * bounce * bounce + .008 * Math.sin(time * 1.8) + .07 * run * Math.sin(stride);
      body.rotation.x = -.16 * jumping * bounce + .07 * run * Math.cos(stride);
      for (const { leg, s, f } of legs) leg.rotation.x = f * .42 * jumping * bounce + .62 * run * (1 - .6 * jumping) * Math.sin(stride + (f > 0 ? 0 : 2.2) + s * .3);
      // Now and then he lowers his head to the grass.
      const graze = ease((Math.sin(time * .42) - .35) / .4) * (1 - amount) * (1 - run);
      neck.rotation.x = .75 * graze - .22 * calling + .03 * Math.sin(time * 1.1) + run * (.22 + .08 * Math.sin(stride + .8));
      neck.rotation.y = .3 * look2 * (1 - graze);
      head.rotation.x = -.25 * calling + .1 * graze; head.rotation.z = .08 * Math.sin(time * .7) * (1 - calling);
      jaw.rotation.x = .1 + .08 * Math.sin(chew) * (1 - calling) + .3 * calling * (.6 + .4 * Math.sin(chew * .8));
      tail.rotation.z = .3 * Math.sin(time * 3.1) * (.35 + amount * .6);
      ears.forEach((ear, i) => { ear.rotation.z = (i ? 1 : -1) * (.1 * Math.sin(time * 1.4 + i) - .25); });
    },
    reset() { react.reset(); time = x * 1.3 + z; hop = chew = look2 = 0; goat.look = goat.run = 0; goat.update(0); },
  };
  goat.update(0);
  return goat;
}

/** Two ravens on a carved perch (one tap target): one flies a round and comes back. */
export function createRavens(THREE, scene, kit, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, scene, 'Raven perch', x, 0, z, yaw);
  const wood = matte(0x7a5232), gold = lambert(THREE, 0xe8b23c, { emissive: 0x2a1a00 }), black = lambert(THREE, 0x2f3448), sheen = lambert(THREE, 0x4a5678), beak = matte(0x5a5650);
  mesh(new THREE.CylinderGeometry(.09, .14, 1.9, 8), wood, 0, .95, 0, 1, 1, 1, object);
  mesh(new THREE.CylinderGeometry(.06, .06, 1.7, 7).rotateZ(Math.PI / 2), wood, 0, 1.86, 0, 1, 1, 1, object);
  for (const h of [.35, 1.55]) mesh(new THREE.CylinderGeometry(.15, .15, .07, 8), gold, 0, h, 0, 1, 1, 1, object);
  for (const s of [-1, 1]) { mesh(round, gold, s * .87, 1.86, 0, .09, .09, .09, object); mesh(new THREE.CylinderGeometry(.035, .035, .62, 6), wood, s * .28, 1.62, 0, 1, 1, 1, object).rotation.z = -s * .85; }
  const birds = [-1, 1].map(s => {
    const bird = addGroup(THREE, object, 'Raven', s * .46, 1.92, 0);
    mesh(round, black, 0, .2, 0, .14, .16, .24, bird);
    mesh(new THREE.ConeGeometry(.1, .34, 5).rotateX(-Math.PI / 2), black, 0, .14, -.32, 1, .4, 1, bird);
    const head = addGroup(THREE, bird, 'Raven head', 0, .38, .16);
    mesh(round, sheen, 0, 0, 0, .1, .1, .11, head);
    mesh(new THREE.ConeGeometry(.04, .17, 5).rotateX(Math.PI / 2), beak, 0, -.01, .16, 1, 1, 1, head);
    for (const e of [-1, 1]) mesh(round, gold, e * .07, .03, .06, .02, .024, .02, head);
    const wings = [-1, 1].map(w => {
      const wing = addGroup(THREE, bird, 'Raven wing', w * .11, .26, 0);
      mesh(round, sheen, w * .2, 0, -.04, .24, .025, .14, wing); mesh(round, black, w * .34, -.005, -.1, .16, .02, .11, wing);
      return { wing, w };
    });
    return { bird, head, wings, s, flight: -1, out: 0 };
  });
  const FLIGHT = 3.2;
  let time = 0, flap = 0, next = 0;
  const ravens = {
    id: 'ravens', object, hit: createHitBox(THREE, object, { y: 1.7, radius: .95, name: 'Ravens hit area' }),
    onTap() { sound('raven'); const one = birds[next]; next = 1 - next; if (one.flight < 0) one.flight = 0; },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      time += step; flap += step * 7;
      for (const one of birds) {
        if (one.flight >= 0) { one.flight += step; if (one.flight >= FLIGHT) one.flight = -1; }
        const t = one.flight < 0 ? 0 : one.flight / FLIGHT, a = ease(t) * TAU, up = Math.sin(Math.PI * t), side = one.s;
        // One wide round out over the grass, back to the same place.
        one.bird.position.set(side * (.46 + 1.1 * (1 - Math.cos(a))), 1.92 + .75 * up, 1.35 * Math.sin(a));
        one.out += Math.max(-2 * step, Math.min(2 * step, (one.flight >= 0 && t < .82 ? 1 : 0) - one.out));
        one.bird.rotation.y = side * a; one.bird.rotation.x = -.15 * one.out;
        one.head.rotation.y = .5 * Math.sin(time * .8 + side * 2) * (1 - one.out);
        for (const { wing, w } of one.wings) { wing.rotation.z = w * (-1.25 * (1 - one.out) + one.out * (.15 + .6 * Math.sin(flap))); wing.rotation.y = w * .5 * (1 - one.out); }
      }
    },
    reset() { time = flap = next = 0; for (const one of birds) { one.flight = -1; one.out = 0; } ravens.update(0); },
  };
  ravens.update(0);
  return ravens;
}

/** Eagles gliding in a wide circle round Asgard (instanced, not tappable). */
export function createEagles(THREE, scene, { count = 7, radius = 25, height = 12 } = {}) {
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .3, 1, .05, -.12, 0, 0, -.3], 3)); shape.computeVertexNormals();
  const wings = createInstances(THREE, scene, 'Eagle wings', shape, new THREE.MeshBasicMaterial({ color: 0x6a5648, side: THREE.DoubleSide }), count * 2);
  let time = 0, flap = 0;
  const eagles = {
    update(dt) {
      if (dt > 0) { time += dt; flap += dt * 4.4; }
      for (let i = 0; i < count; i++) {
        const a = time * .1 + i * TAU / count + .3 * Math.sin(i * 5), r = radius + 3 * Math.sin(i * 2.1), beat = .12 + .34 * Math.sin(flap + i * 1.3);
        const at = [Math.sin(a) * r, height + 1.6 * Math.sin(i * 1.7) + .5 * Math.sin(time * .5 + i), Math.cos(a) * r];
        wings.put(i * 2, at, 1.05, [0, a + Math.PI / 2, beat]); wings.put(i * 2 + 1, at, [-1.05, 1.05, 1.05], [0, a + Math.PI / 2, -beat]);
      }
    },
    reset() { time = flap = 0; eagles.update(0); },
  };
  eagles.update(0);
  return eagles;
}
