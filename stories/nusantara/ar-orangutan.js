// Scene 5 in AR: only the mother orangutan, sitting on the floor and being funny. She waves,
// plays peekaboo, scratches her head, drums on her belly, turns a somersault, holds a big leaf
// over her head and claps, one trick after another. Tap her for the next one (user, 2026-12-26).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { hold, smooth } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createOrangutan } from './orangutan.js';
import { TAU, approach, createKit } from './props.js';

export const AR_ORANGUTAN_SCALE = .33; // meters for one unit of the story: she sits about 55 cm high
export const AR_ORANGUTAN_TRICKS = Object.freeze(['wave', 'peekaboo', 'scratch', 'drum', 'roll', 'leaf', 'clap']);
export const AR_ORANGUTAN_TRICK = 4; // seconds for one trick
const SOUNDS = { wave: 'orangutan', peekaboo: 'giggle', roll: 'giggle', clap: 'orangutan' };
const SEAT = .03, MIDDLE = .65; // units: her seat above the floor, and the middle she rolls round
const REST = Object.freeze([-.7, .32, -.9, -.2]); // hands over her knees, clear of the floor

export function createOrangutanAR({ THREE, reducedMotion = () => false, audio } = {}) {
  const object = new THREE.Group();
  object.name = 'AR mother orangutan';
  const figure = addGroup(THREE, object, 'AR orangutan');
  figure.scale.setScalar(AR_ORANGUTAN_SCALE);
  const pivot = addGroup(THREE, figure, 'AR orangutan roll', 0, SEAT + MIDDLE, 0);
  const kit = createKit(THREE, figure), sound = createStorySound(audio);
  const ape = createOrangutan(THREE, pivot, kit, { id: 'ar-mum', name: 'AR mum', x: 0, y: -MIDDLE, z: 0, leaf: true, grounded: true });
  // The invisible story tap target must not affect the AR size.
  ape.hit.removeFromParent();
  ape.hit.geometry.dispose();
  ape.hit.material.dispose();
  const shadow = createSoftShadow(THREE, figure, { radius: 1.25, opacity: .6, y: .003 / AR_ORANGUTAN_SCALE, z: .1, name: 'AR orangutan shadow' });

  const node = name => ape.object.getObjectByName(name);
  const head = node('AR mum head');
  // getObjectByName finds the first of the two arms: collect both, her right (-x) then her left.
  const arms = [];
  ape.object.traverse(part => { if (part.name === 'AR mum arm') arms.push({ arm: part, fore: part.getObjectByName('AR mum forearm'), s: Math.sign(part.position.x) }); });

  const legs = [], shade = node('AR mum leaf');
  ape.object.traverse(part => { if (part.name === 'AR mum leg') legs.push(part); });

  // How each trick holds the arms: [shoulder forward, out, elbow forward, out] per side.
  const POSES = {
    peekaboo: (s, t) => { const hide = hold(t, [.5, 1.5], .35) + hold(t, [2.1, 3], .35); return [-.4 - .6 * hide, .7 - .8 * hide, -.7 - 1.45 * hide, .25 - .65 * hide]; },
    scratch: (s, t) => (s < 0 ? [-.2, 2.3, -.2 + .22 * Math.sin(t * 13), 1.9] : null),
    drum: (s, t) => [-.45, .25, -1.5 + .4 * Math.sin(t * 11 + (s > 0 ? Math.PI : 0)), -.75],
    roll: () => [-1.1, .15, -1.5, -.5],
    clap: (s, t) => [-1.3, .2 + .3 * Math.sin(t * 10), -.5, -.55],
  };
  const weight = Object.fromEntries(AR_ORANGUTAN_TRICKS.map(name => [name, 0]));
  const since = Object.fromEntries(AR_ORANGUTAN_TRICKS.map(name => [name, 0]));
  let index = 0, t = 0, clock = 0;

  function start(next) {
    index = next % AR_ORANGUTAN_TRICKS.length;
    t = 0;
    const name = AR_ORANGUTAN_TRICKS[index];
    since[name] = 0;
    if (SOUNDS[name]) sound(SOUNDS[name]);
  }
  function update(dt) {
    const step = dt > 0 ? dt : 0, calm = reducedMotion();
    clock += step; t += step;
    if (t >= AR_ORANGUTAN_TRICK) start(index + 1);
    const current = AR_ORANGUTAN_TRICKS[index];
    for (const name of AR_ORANGUTAN_TRICKS) {
      since[name] += step;
      weight[name] = approach(weight[name], name === current && t < AR_ORANGUTAN_TRICK - .5 ? 1 : 0, step * 1.7);
    }
    ape.wave = current === 'wave' ? hold(t, [.2, 2.6], 1.1) : 0;
    ape.lift = current === 'leaf' && t < 3 ? 1 : 0;
    ape.update(step);
    for (const { arm, fore, s } of arms) {
      // A lowered arm rests over its knee; one that waves or holds the leaf goes straight up from there.
      const up = s < 0 ? ape.wave : shade.visible ? shade.scale.x : 0, [ax, az, fx, fz] = REST;
      const high = s < 0 ? 2.2 + .35 * Math.sin(clock * 7) : 2.55;
      arm.rotation.x = ax * (1 - up);
      arm.rotation.z = s * (az + (high - az) * up);
      fore.rotation.x = fx * (1 - up);
      fore.rotation.z = s * (fz + (.35 - fz) * up);
    }
    for (const [name, pose] of Object.entries(POSES)) {
      const w = smooth(weight[name]);
      if (!w) continue;
      for (const { arm, fore, s } of arms) {
        const to = pose(s, since[name]);
        if (!to) continue;
        const [ax, az, fx, fz] = to;
        arm.rotation.x += (ax - arm.rotation.x) * w;
        arm.rotation.z += (s * az - arm.rotation.z) * w;
        fore.rotation.x += (fx - fore.rotation.x) * w;
        fore.rotation.z += (s * fz - fore.rotation.z) * w;
      }
    }
    for (const leg of legs) leg.rotation.x = -.8 * smooth(weight.roll); // tucked up to turn over
    head.rotation.z += .25 * smooth(weight.scratch) + .12 * smooth(weight.clap) * Math.sin(clock * 5);
    head.rotation.x += .12 * smooth(weight.drum);
    // One whole somersault forward, with a hop so that nothing goes under the floor.
    const u = current === 'roll' ? smooth(Math.max(0, Math.min(1, (t - .5) / 2.4))) : 0, hop = Math.sin(Math.PI * u);
    pivot.rotation.x = calm ? 0 : TAU * u;
    pivot.position.y = SEAT + MIDDLE + (calm ? .15 : .75) * hop;
    shadow.setHeight(calm ? 0 : hop * .7);
  }
  const target = new THREE.Sphere();
  /** A finger on her: the next trick (a somersault is finished first). */
  function tap(raycaster) {
    object.updateWorldMatrix(true, true);
    target.center.set(0, 1.2, 0).applyMatrix4(figure.matrixWorld);
    target.radius = 1.2 * figure.getWorldScale(new THREE.Vector3()).x;
    if (!raycaster.ray.intersectsSphere(target)) return false;
    if (AR_ORANGUTAN_TRICKS[index] !== 'roll' || t > 3) start(index + 1);
    return true;
  }
  start(0);
  update(0);
  mergeColoredParts(THREE, ape.object);
  object.traverse(part => { if (part.isMesh) { part.castShadow = false; part.receiveShadow = false; } });
  return { object, yaw: 0, update, tap }; // she faces the viewer
}
