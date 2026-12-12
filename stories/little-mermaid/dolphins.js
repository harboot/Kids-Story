import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

// Scene 3's dolphins: they circle the scene, rolling over the waves now and then.
// Taps alternate: a high leaping arc with a splash at each end, then a leap with a
// full roll. Models face +Z.
const TAU = Math.PI * 2;

function buildDolphin({ THREE, kit }, parent, name, color) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, parent, name);
  const body = addGroup(THREE, root, `${name} body`);
  const skin = matte(color), belly = matte(0xdde8ef);
  mesh(kit.round, skin, 0, 0, 0, .34, .36, 1.05, body);
  mesh(kit.round, belly, 0, -.12, .15, .27, .22, .8, body);
  mesh(kit.round, skin, 0, .02, .95, .16, .14, .3, body); // melon
  mesh(new THREE.ConeGeometry(.08, .36, 5).rotateX(Math.PI / 2), skin, 0, -.04, 1.28, 1, 1, 1, body); // beak
  for (const side of [-1, 1]) {
    mesh(kit.round, matte(0x14202b), side * .17, .1, .88, .04, .04, .04, body); // eyes
    mesh(new THREE.ConeGeometry(.12, .45, 4).rotateZ(side * Math.PI / 2), skin, side * .38, -.18, .25, 1, 1, .4, body).rotation.y = side * .5; // flippers
  }
  mesh(new THREE.ConeGeometry(.16, .5, 4), skin, 0, .45, -.05, .35, 1, 1, body).rotation.x = -.5; // dorsal fin
  const tail = addGroup(THREE, body, `${name} tail`, 0, 0, -.95);
  mesh(kit.round, skin, 0, 0, -.12, .12, .12, .3, tail);
  for (const side of [-1, 1]) mesh(new THREE.ConeGeometry(.14, .5, 4).rotateZ(side * Math.PI / 2), skin, side * .26, 0, -.32, 1, .3, 1, tail).rotation.y = side * -.4; // flukes
  return { root, body, tail };
}

export function createDolphin(ctx, { id, radius, speed, phase = 0, color = 0x5f84a8, center = { x: 0, z: 0 }, size = .75 }) {
  const { THREE, scene, sea, splash, sound = () => {}, reducedMotion = () => false } = ctx;
  const holder = addGroup(THREE, scene, `Dolphin ${id}`);
  const dolphin = buildDolphin(ctx, holder, `Dolphin ${id} model`, color);
  dolphin.root.rotation.order = 'YXZ';
  dolphin.body.scale.setScalar(size); // .75: about 2.2 long: smaller than the Little Mermaid
  const hit = createHitBox(THREE, dolphin.root, { radius: 1, name: `${id} hit area` });
  let angle = phase, roll = 0, rollRate = 0, hop = 0, pitch = 0, swim = phase, kick = 0, splashes = 0;
  const duration = 2.4;
  const reaction = createTapReaction({ duration, variations: 2,
    apply(t, variation) {
      const calm = reducedMotion() ? .3 : 1;
      hop = pulse(t) * 2.4 * calm;
      pitch = -Math.cos(Math.PI * t) * .85 * calm * Math.min(1, t * 6, (1 - t) * 6); // nose up as it leaves the water, down as it dives back
      rollRate = variation ? TAU * pulse(t) * Math.PI / (2 * duration) * calm : 0;
      kick = pulse(t);
      while (splashes < 2 && t >= [0, .88][splashes]) { splashes++; splashAt(); }
    },
    rest() { hop = 0; pitch = 0; rollRate = 0; kick = 0; } });
  const at = new THREE.Vector3();
  function splashAt() {
    dolphin.root.getWorldPosition(at);
    splash?.emit({ x: at.x, y: sea.height(at.x, at.z), z: at.z }, { amount: 14, speed: 2.4, spread: .6 });
  }
  return {
    id, root: holder, object: dolphin.root, hit,
    onTap() { splashes = 0; sound(reaction.trigger() ? 'dolphinSpin' : 'dolphin'); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion() ? .4 : 1;
      angle += speed * dt * calm;
      swim += dt * 1.1;
      roll += rollRate * dt;
      const x = center.x + Math.sin(angle) * radius, z = center.z + Math.cos(angle) * radius;
      // Idle: it swims just under the surface and rolls up over a wave now and then.
      const surfacing = Math.max(0, Math.sin(swim)) ** 2;
      const y = sea.height(x, z) - .45 + surfacing * .55 + hop;
      dolphin.root.position.set(x, y, z);
      const heading = angle + Math.sign(speed) * Math.PI / 2;
      dolphin.root.rotation.set(pitch - Math.cos(swim) * .25 * (1 - kick), heading, roll);
      dolphin.tail.rotation.x = Math.sin(swim * 5) * .3;
    },
    reset() { reaction.reset(); roll = 0; },
  };
}

/**
 * A few dolphins far out at sea (beyond the camera), leaping over the waves one
 * after another on their own: life on the horizon. Not tap targets.
 */
export function createDistantDolphins(ctx, spots) {
  const { THREE, scene, sea, splash, reducedMotion = () => false } = ctx;
  const leapers = spots.map(({ x, z, heading, delay }, i) => {
    const holder = addGroup(THREE, scene, `Distant dolphin ${i + 1}`, x, 0, z, heading);
    const dolphin = buildDolphin(ctx, holder, `Distant dolphin ${i + 1} model`, i % 2 ? 0x6f93b5 : 0x5f84a8);
    dolphin.root.rotation.order = 'YXZ';
    return { x, z, dolphin, clock: -delay, swim: i, last: 0 };
  });
  const cycle = 4.8, air = 1.6, at = new THREE.Vector3();
  return {
    update(dt) {
      const calm = reducedMotion() ? .4 : 1;
      for (const leaper of leapers) {
        leaper.clock += dt * calm;
        leaper.swim += dt * 5;
        const t = ((leaper.clock % cycle) + cycle) % cycle, k = t / air, flying = leaper.clock >= 0 && k < 1;
        const { root, tail } = leaper.dolphin;
        root.visible = flying;
        if (!flying) { leaper.last = 0; continue; }
        // A leaping arc moving forward, nose up on the way out, down on the way in.
        root.position.set(0, sea.height(leaper.x, leaper.z) - .3 + pulse(k) * 1.9, (k - .5) * 3.2);
        root.rotation.set(-Math.cos(Math.PI * k) * .8, 0, 0);
        tail.rotation.x = Math.sin(leaper.swim) * .25;
        // A splash as it leaves the water and as it dives back in.
        if ([.05, .92].some(mark => leaper.last < mark && k >= mark)) {
          root.getWorldPosition(at);
          splash?.emit({ x: at.x, y: sea.height(at.x, at.z), z: at.z }, { amount: 8, speed: 2, spread: .5 });
        }
        leaper.last = k;
      }
    },
  };
}
