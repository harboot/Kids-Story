import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createReaction, lambert } from './props.js';

/** The powered Flyer of 1903: how high the middle of its wings is on the rail's dolly and on its skids. */
export const FLYER = Object.freeze({ half: 3, chord: 1.3, gap: 1.2, onDolly: 1.3, onSand: .96 });

/**
 * Front is +z. Two wings, the small elevator in front, two rudders behind, the engine beside
 * the pilot and two pusher propellers turned by chains. `spin` 0..1 turns the propellers.
 * The propellers are named meshes: they turn faster than the joint limit of the tests.
 */
export function createFlyer(THREE, scene, kit, { sound = () => {}, front = true } = {}) {
  const { mesh, box, round, matte } = kit, { half, chord, gap } = FLYER, object = addGroup(THREE, scene, 'Flyer');
  const wood = matte(0x9a6a3c), cloth = matte(0xfbf2dc), rib = matte(0xe0c89a), iron = matte(0x55585e), brass = matte(0xd8a848), dark = matte(0x3a2e28), wire = matte(0x8a8f96);
  const drum = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
  object.rotation.order = 'YXZ';
  for (const s of [-1, 1]) {
    const y = s * gap / 2;
    mesh(box, cloth, 0, y, 0, half * 2, .025, chord, object); for (const z of [-1, 1]) mesh(box, wood, 0, y, z * chord / 2, half * 2 + .06, .045, .045, object);
    for (let i = 0; i < 17; i++) mesh(box, rib, (i / 16 * 2 - 1) * half, y + .018, 0, .025, .02, chord, object);
  }
  for (const z of [-1, 1]) for (let i = 0; i < 8; i++) { const x = (i / 7 * 2 - 1) * half; mesh(box, wood, x, 0, z * chord / 2, .045, gap, .045, object); if (i < 7) for (const lean of [-1, 1]) mesh(box, wire, x + half / 7, 0, z * chord / 2, .008, Math.hypot(half * 2 / 7, gap), .008, object).rotation.z = lean * Math.atan2(half * 2 / 7, gap); }
  for (const s of [-1, 1]) { // the skids, running forward to the elevator
    mesh(box, wood, s * .75, -.92, .65, .06, .05, 2.9, object); for (const z of [-.5, .55]) mesh(box, wood, s * .75, -.76, z, .05, .32, .05, object);
    if (front) { mesh(box, wood, s * .75, -.55, 1.6, .045, .045, 1.9, object).rotation.x = .38; mesh(box, wood, s * .75, -.54, 2.02, .045, .76, .045, object); }
    mesh(box, wood, s * .42, -.1, -1.45, .04, .04, 1.7, object); mesh(box, wood, s * .42, .2, -1.45, .04, .04, 1.72, object).rotation.x = .3;
  }
  const elevator = addGroup(THREE, object, 'Elevator', 0, -.2, 2.1); for (const y of [-.2, .2]) { mesh(box, cloth, 0, y, 0, 2.3, .02, .48, elevator); for (const z of [-.24, .24]) mesh(box, wood, 0, y, z, 2.34, .03, .03, elevator); }
  for (const x of [-1.1, 0, 1.1]) mesh(box, wood, x, 0, 0, .035, .42, .035, elevator);
  elevator.visible = front; // the two-seater of 1910 carries it behind instead
  if (!front) { mesh(box, cloth, 0, -.5, -2.75, 2.2, .02, .45, object); for (const s of [-1, 1]) mesh(box, wood, s * .42, -.45, -2.2, .04, .04, 1.2, object); }
  const rudders = addGroup(THREE, object, 'Rudders', 0, .05, -2.3); for (const x of [-.2, .2]) { mesh(box, cloth, x, 0, 0, .02, 1.05, .46, rudders); for (const z of [-.23, .23]) mesh(box, wood, x, 0, z, .03, 1.09, .03, rudders); }
  // The engine that Charlie Taylor built, its fuel can, and the chains to the propellers.
  mesh(box, iron, .62, -.44, 0, .5, .22, .6, object); for (let i = 0; i < 4; i++) mesh(drum(.075, .075, .2), iron, .5 + .1 * (i % 2), -.26, -.2 + .13 * i, 1, 1, 1, object); mesh(drum(.16, .16, .06, 14).rotateZ(Math.PI / 2), brass, .9, -.42, -.05, 1, 1, 1, object); mesh(drum(.07, .07, .34).rotateX(Math.PI / 2), brass, .62, .38, .1, 1, 1, 1, object); mesh(box, wire, .62, .05, .1, .015, .68, .015, object);
  const blade = new THREE.BoxGeometry(.19, .64, .035).translate(0, .36, 0), other = blade.clone().rotateZ(Math.PI);
  const both = new THREE.BufferGeometry(), pair = [blade.toNonIndexed(), other.toNonIndexed()];
  for (const key of ['position', 'normal']) { const [a, b] = pair.map(g => g.attributes[key].array), out = new Float32Array(a.length + b.length); out.set(a); out.set(b, a.length); both.setAttribute(key, new THREE.BufferAttribute(out, 3)); }
  const props = [-1, 1].map(s => {
    mesh(box, wood, s * 1.3, 0, -.66, .07, gap, .07, object); mesh(drum(.03, .03, .34).rotateX(Math.PI / 2), iron, s * 1.3, 0, -.82, 1, 1, 1, object);
    for (const lift of [-.05, .05]) mesh(box, dark, (s * 1.3 + .62) / 2, -.22 + lift, -.68, Math.hypot(s * 1.3 - .62, .44), .018, .018, object).rotation.z = Math.atan2(.44, s * 1.3 - .62);
    const prop = mesh(both, lambert(THREE, 0xc89a5a), s * 1.3, 0, -1, 1, 1, 1, object); prop.name = 'Propeller'; return { s, prop };
  });
  mesh(round, brass, -.35, -.55, .9, .05, .05, .05, object);
  const hit = createHitBox(THREE, object, { y: .35, radius: 1.7, name: 'Flyer hit area' }), react = createReaction(() => sound('engine'));
  let turn = 0, time = 0;
  const flyer = {
    id: 'flyer', object, hit, onTap: react.onTap, spin: 0,
    update(dt) { const tapped = react.step(dt); time += dt; turn += dt * 26 * Math.max(flyer.spin, tapped); for (const { s, prop } of props) prop.rotation.z = s * turn; elevator.rotation.x = .12 * flyer.spin * Math.sin(time * 4); rudders.rotation.y = .1 * flyer.spin * Math.sin(time * 2.6) + .2 * tapped * Math.sin(time * 3); },
    reset() { react.reset(); turn = time = flyer.spin = 0; flyer.update(0); },
  };
  return flyer;
}
