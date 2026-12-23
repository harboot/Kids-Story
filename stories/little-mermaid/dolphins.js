import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { blade, creatureMesh, sideEye, taperedBody } from './creature-shapes.js';
import { blend, darker, ellipsoid, rgb, rounded, sweep } from './sculpt.js';

// Scene 3's dolphins: they circle the scene, rolling over the waves now and then.
// Taps alternate: a high leaping arc with a splash at each end, then a leap with a
// full roll. Models face +Z.
const TAU = Math.PI * 2;

function buildDolphin({ THREE }, parent, name, color) {
  const root = addGroup(THREE, parent, name);
  const body = addGroup(THREE, root, `${name} body`);
  const skin = rgb(color), back = darker(skin, .22), belly = rgb(0xe8f1f6);
  // One sleek body: dark back, a pale belly with a soft edge, a round melon and a smiling beak.
  creatureMesh(body, [
    taperedBody([[-1.08, .09, .1, 0], [-.8, .17, .19, 0], [-.35, .3, .34, 0], [.1, .345, .37, 0], [.55, .29, .32, 0], [.85, .21, .235, .01], [1.05, .13, .14, -.015], [1.13, .085, .075, -.05], [1.3, .07, .055, -.06], [1.45, .03, .025, -.055]],
      (a, z, up) => blend(blend(skin, belly, Math.max(0, Math.min(1, (-up - .12 + (z > .9 ? .35 : 0)) * 3))), back, Math.max(0, up - .3) * 1.1)),
    blade([0, .3, .06], [0, .68, -.24], .34, .035, back),
    ...[-1, 1].flatMap(s => [blade([s * .25, -.16, .34], [s * .62, -.36, .02], .24, .03, back),
      ...sideEye([s * .185, .075, .86], .052, s, { iris: 0x3f6f8f }),
      sweep([[s * .15, -.075, 1], [s * .1, -.09, 1.16], [s * .045, -.075, 1.36]], rounded(.011, .3, .3), rounded(.011, .3, .3), darker(skin, .55), { nu: 5, nv: 6 }),
      ellipsoid([s * .185, -.005, .93], [.03, .022, .03], blend(skin, rgb(0xff8fa8), .5), { nu: 6, nv: 4 })]),
  ], `${name} skin`);
  const tail = addGroup(THREE, body, `${name} tail`, 0, 0, -.95);
  creatureMesh(tail, [taperedBody([[-.4, .05, .045, 0], [-.2, .085, .08, 0], [.02, .13, .135, 0]], (a, z, up) => up > 0 ? back : skin),
    ...[-1, 1].map(s => blade([s * .02, 0, -.32], [s * .46, 0, -.5], .26, .025, back))], `${name} flukes`);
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
