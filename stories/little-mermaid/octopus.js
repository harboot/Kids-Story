import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { ellipsoid, join, surface } from './sculpt.js';

// The octopus: a round head and eight jointed tentacles that curl at the tips.
// Idle: a slow wave. Tap: every tentacle waves in a travelling ripple, the head
// squashes and the skin flushes pink; every second tap it also spins around and
// flushes blue.
const TAU = Math.PI * 2;
const SEGMENTS = 5;

export function createOctopus({ THREE, scene, kit, sea, bubbles, sound = () => {}, reducedMotion = () => false }, { id = 'octopus', x, z, yaw = 0 }) {
  const skin = new THREE.Color(0xb05ad6), flushes = [new THREE.Color(0xff6fb0), new THREE.Color(0x6fd6ff)];
  const material = new THREE.MeshLambertMaterial({ color: skin, vertexColors: true, flatShading: true });
  const spotMaterial = new THREE.MeshLambertMaterial({ color: 0xe3a6f2, flatShading: true });
  const root = addGroup(THREE, scene, `Octopus`, x, sea.height(x, z), z, yaw);
  const body = addGroup(THREE, root, 'Octopus body', 0, .95, 0);
  const head = new THREE.Mesh(surface(18, 11, (u, v) => { // a tall, soft dome that narrows above the tentacles
    const a = u * TAU, f = (v * .98 + .01 - .5) * Math.PI, neck = 1 - .24 * Math.exp(-(((f + .85) / .4) ** 2));
    return [Math.cos(f) * Math.sin(a) * neck, Math.sin(f), Math.cos(f) * Math.cos(a) * neck - .12 * Math.max(0, Math.sin(f)) ** 2];
  }, [1, 1, 1], { caps: true }), material);
  head.name = 'Octopus head';
  head.scale.set(.55, .62, .52);
  head.position.y = .2;
  body.add(head);
  for (const [sx, sy, sz, r] of [[.27, .55, .24, .09], [-.3, .48, .22, .075], [.06, .74, -.2, .1], [-.18, .35, -.5, .09], [.33, .3, -.38, .07], [-.1, .74, .16, .055]])
    kit.mesh(kit.round, spotMaterial, sx, sy, sz, r, r * .8, r, body);
  // A sweet face: big shining eyes, rosy cheeks and a smile.
  const ball = (color, x, y, z, w, h, d) => kit.mesh(kit.round, kit.matte(color), x, y, z, w, h, d, body);
  for (const side of [-1, 1]) {
    ball(0xffffff, side * .2, .14, .41, .135, .16, .09);
    ball(0x5a2f8a, side * .19, .13, .47, .09, .115, .05);
    ball(0x17121f, side * .188, .13, .5, .06, .082, .035);
    ball(0xffffff, side * .188 - .03, .175, .53, .024, .028, .012);
    ball(0xff8fc0, side * .32, -.03, .37, .065, .04, .035);
  }
  const lip = new THREE.Mesh(new THREE.TorusGeometry(.075, .017, 5, 10, Math.PI), kit.matte(0x6a2787));
  lip.position.set(0, -.03, .465);
  lip.rotation.set(.2, 0, Math.PI);
  body.add(lip);

  // One piece of a tentacle with two pale suckers underneath (colours multiply the skin's).
  const segment = join([surface(8, 1, (u, v) => { const a = u * TAU, r = .1 - .022 * v; return [r * Math.sin(a), r * Math.cos(a), .35 * v - .005]; }, [1, 1, 1], { caps: true }),
    ...[.08, .23].map(z => ellipsoid([0, -.082, z], [.042, .022, .042], [1.7, 2.6, 1.25], { nu: 6, nv: 4 }))]);
  const tentacles = Array.from({ length: 8 }, (_, i) => {
    const a = i / 8 * TAU + TAU / 16;
    const base = addGroup(THREE, body, 'Octopus tentacle', Math.sin(a) * .3, -.25, Math.cos(a) * .3);
    base.rotation.set(.95, a, 0, 'YXZ');
    const joints = [];
    let parent = base;
    for (let s = 0; s < SEGMENTS; s++) {
      const joint = addGroup(THREE, parent, 'Octopus tentacle joint', 0, 0, s ? .3 : 0);
      const piece = new THREE.Mesh(segment, material);
      const taper = 1 - s * .15;
      piece.scale.set(taper, taper, 1);
      joint.add(piece);
      joints.push(joint);
      parent = joint;
    }
    return { joints, phase: i * TAU / 8 };
  });

  const hit = createHitBox(THREE, body, { radius: .9, y: 0, name: `${id} hit area` });
  let wave = 0, spin = 0, swim = 0;
  const reaction = createTapReaction({ duration: 2, variations: 2,
    apply(t, variation) {
      wave = pulse(t);
      spin = variation && !reducedMotion() ? (t < .5 ? 0 : (t - .5) * 2 * TAU) : 0;
      material.color.copy(skin).lerp(flushes[variation], pulse(t) * .7);
    },
    rest() { wave = 0; spin = 0; material.color.copy(skin); } });
  const point = new THREE.Vector3();

  return {
    id, root, object: root, hit,
    tentacles,
    onTap() {
      sound(reaction.trigger() ? 'octopusSpin' : 'octopus');
      bubbles.emit(head.getWorldPosition(point).setY(point.y + .5), { amount: 5, spread: .3 });
    },
    update(dt, time) {
      reaction.update(dt);
      const calm = reducedMotion() ? .4 : 1;
      const amplitude = (.12 + wave * .5) * calm;
      swim += dt * (1.4 + wave * 2.2); // Accumulated, so speed changes never jump the wave.
      for (const { joints, phase } of tentacles) joints.forEach((joint, s) => {
        // Tips curl up a little; the wave travels from the root to the tip.
        joint.rotation.x = (s ? -.2 - s * .04 : 0) + Math.sin(swim + phase - s * .7) * amplitude;
        joint.rotation.y = Math.cos(swim * .7 + phase - s * .5) * amplitude * .5;
      });
      body.position.y = .95 + Math.sin(time * 1.1) * .06 + wave * .25;
      body.rotation.y = spin;
      head.scale.set(.55 * (1 + wave * .12), .62 * (1 - wave * .1), .52 * (1 + wave * .12));
    },
    reset() { reaction.reset(); },
  };
}
