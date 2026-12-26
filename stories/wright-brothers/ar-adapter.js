import { createKit } from './props.js';
// The Wright brothers in AR, opened from the closing page: the little flying toy turns into a
// kite, then the glider, then the Flyer, each flying a small circle over the brothers' heads,
// who face the camera and turn their heads after it
// ("it all began with one little toy"). Silent and automatic (no taps; user, 2026-12-26:
// idea 1, with a small flying circle).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createDot } from './dot.js';
import { createFlyer } from './flyer.js';
import { createFlyingToy } from './flying-toy.js';
import { createKite } from './kite.js';
import { createPerson } from './people.js';
import { GLIDER, createTwistKite } from './twist.js';

export const AR_SCALE = .075; // metres for one unit of the model
export const AR_DOT = .2;
export const AR_FLIGHT = Object.freeze({ radius: 3.2, height: 4.4, stage: 6, turn: .7, grow: .7 });
export const AR_LOOK = Object.freeze({ turn: 1.2, up: .7, eyes: 2.1 });
export const AR_STAGES = Object.freeze(['toy', 'kite', 'glider', 'flyer']);
const F = AR_FLIGHT, TAU = Math.PI * 2;
const smooth = k => { const u = Math.max(0, Math.min(1, k)); return u * u * (3 - 2 * u); };

export function createWrightAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(); object.name = 'AR first flights';
  const world = addGroup(THREE, object, 'AR world'), kit = createKit(THREE, object), { mesh, round, matte } = kit;
  const unlink = thing => { thing.hit.removeFromParent(); thing.hit.geometry.dispose(); thing.hit.material.dispose(); return thing; }; // no taps here, and it must not affect the size

  // The two brothers stand still on the floor, facing the camera (user, 2026-12-26: no grass, no turning).
  const watch = addGroup(THREE, world, 'AR brothers');
  const wilbur = unlink(createPerson(THREE, watch, kit, 'camper', { x: -.55 })), orville = unlink(createPerson(THREE, watch, kit, 'mate', { x: .55 }));
  const looks = [wilbur, orville].map(person => ({ person, head: person.joint('head') }));

  // The four things that fly, one after another, each in its own group on the circle.
  const slot = name => addGroup(THREE, world, `AR ${name}`);
  const slots = AR_STAGES.map(slot), [toySlot, kiteSlot, gliderSlot, flyerSlot] = slots, sizes = [3, 1.1, .5, .46];
  const toy = unlink(createFlyingToy(THREE, toySlot, kit, { at: [0, -.4, 0] }));
  const kite = unlink(createKite(THREE, kiteSlot, kit, { paper: 'sun' }));
  const glider = unlink(createTwistKite(THREE, gliderSlot, kit, { name: 'Glider', size: GLIDER }));
  const flyer = unlink(createFlyer(THREE, flyerSlot, kit));
  const pilot = unlink(createPerson(THREE, addGroup(THREE, flyer.object, 'AR pilot place', -.35, -.57, -1.15), kit, 'pilot', { lying: true }));
  const dot = unlink(createDot(THREE, world, kit, {}));
  dot.object.scale.setScalar(AR_DOT); // much smaller than in the scenes (user, 2026-12-26)

  let time = 0;
  function update(dt) {
    const step = dt > 0 ? dt : 0, slow = reducedMotion() ? .4 : 1;
    time += step;
    const a = time * F.turn * slow, total = F.stage * AR_STAGES.length, t = time % total;
    slots.forEach((group, i) => {
      // Each grows while the one before it shrinks away.
      const u = (t - i * F.stage + total) % total, shown = smooth(u / F.grow) * (1 - smooth((u - F.stage) / F.grow));
      const size = sizes[i] * Math.max(.001, shown);
      group.visible = shown > .001; group.scale.setScalar(size);
      group.position.set(Math.sin(a) * F.radius, F.height + .18 * Math.sin(time * 1.7), Math.cos(a) * F.radius);
      // The toy stands upright, the kite shows its face, the machines point the way they go.
      group.rotation.set(0, i < 2 ? a : a + Math.PI / 2, i < 2 ? 0 : -.2, 'YXZ');
    });
    toy.spin = 1; toy.update(step);
    kite.update(step, { at: [0, 0, 0] });
    glider.update(step, { at: [0, 0, 0], yaw: 0, twist: .15 * Math.sin(time * 1.3) });
    flyer.spin = 1; flyer.update(step); pilot.update(step);
    // They wave when something new appears.
    const u = t % F.stage, wave = smooth((u - .8) / .8) * (1 - smooth((u - 3) / .8));
    wilbur.travel.wave = wave; orville.travel.cheer = wave;
    wilbur.update(step); orville.update(step);
    // Their heads follow whatever flies past in front of them, and look ahead again while it is behind.
    const fx = Math.sin(a) * F.radius, fz = Math.cos(a) * F.radius;
    for (const { person, head } of looks) {
      const dx = fx - person.object.position.x, far = Math.hypot(dx, fz), front = smooth((fz / far + .25) / .75);
      head.rotation.order = 'YXZ'; // turn first, then look up (the rig resets it every frame)
      head.rotation.y += front * Math.max(-AR_LOOK.turn, Math.min(AR_LOOK.turn, Math.atan2(dx, fz)));
      head.rotation.x -= front * Math.min(AR_LOOK.up, Math.atan2(F.height - AR_LOOK.eyes, far));
    }
    const behind = a - .7;
    dot.fly = 1; dot.object.position.set(Math.sin(behind) * (F.radius + .4), F.height - .2 + .25 * Math.sin(time * 2.2), Math.cos(behind) * (F.radius + .4)); dot.object.rotation.y = behind + Math.PI / 2; dot.update(step);
  }
  update(0);
  mergeRigidParts(THREE, object);
  object.scale.setScalar(AR_SCALE);
  createSoftShadow(THREE, object, { radius: 2.6, opacity: .4, y: .004 / AR_SCALE, name: 'AR flight shadow' }).mesh.renderOrder = -1;
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update };
}
