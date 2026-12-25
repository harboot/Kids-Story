// "Christopher Columbus" in AR, opened from the closing page: the Santa María, as old paintings
// show her (red crosses on the sails, red pennants), rocking on a small round slab of sea on
// the real floor (user, 2026-12-25: rocking on the waves, no shouting). By itself a big wave
// comes, and a dolphin leaps beside her. Silent, no taps.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { hold, span } from '../../core/story-timeline.js';
import { createCaravel } from './caravel.js';
import { TAU, chance, createInstances, lambert, shapesOf } from './props.js';

export const AR_SHIP_LENGTH = 1; // metres, from the stern to the tip of the bowsprit
export const AR_SHIP_CYCLE = 24; // seconds until the program starts again
export const AR_SHIP_STEPS = Object.freeze({ wave: [5.5, 12], leap: [14, 17], again: [18.5, 21.5] });
const S = AR_SHIP_STEPS, SEA = .75, RX = 4.5, RZ = 2.7;
export function createShipAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(); object.name = 'AR ship';
  const kit = createSceneKit(THREE, object, { flatShading: true }), { mesh } = kit, both = color => lambert(THREE, color, { side: THREE.DoubleSide });
  const ride = addGroup(THREE, object, 'AR Santa Maria', 0, SEA, 0);

  const caravel = createCaravel(THREE, kit, ride);

  // The sea: an oval slab of water whose top rolls in waves.
  const water = addGroup(THREE, object, 'AR sea'), RINGS = 10, ROUND = 48;
  const top = new THREE.RingGeometry(0, 1, ROUND, RINGS).rotateX(-Math.PI / 2), at = top.attributes.position, tints = [0x2f86c4, 0x3a98d0, 0x2a7ab8, 0x48a8d8].map(hex => new THREE.Color(hex)), colors = [];
  for (let i = 0; i < at.count; i++) { const c = tints[Math.floor(chance(i + 7) * 4)]; colors.push(c.r, c.g, c.b); }
  top.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const surface = mesh(top, new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, specular: 0x88b8d8, shininess: 40, side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, water); surface.name = 'AR waves';
  const flat = Float32Array.from({ length: at.count * 2 }, (_, i) => (i % 2 ? at.getZ((i - 1) / 2) * RZ : at.getX(i / 2) * RX));
  const side = new THREE.CylinderGeometry(1, .93, 1, ROUND, 1, true).translate(0, .5, 0), rim = side.attributes.position, round = Float32Array.from({ length: rim.count * 3 }, (_, i) => rim.array[i]);
  mesh(side, both(0x1f6aa0), 0, 0, 0, 1, 1, 1, water).name = 'AR sea side';
  const foam = createInstances(THREE, water, 'AR foam', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xf4fbff, { emissive: 0x404a50 }), 46);
  const dolphin = addGroup(THREE, object, 'AR dolphin'), d = shapesOf(THREE, kit)(dolphin), BLUE = 0x6f9fc4; dolphin.scale.setScalar(.85);
  d.ball(BLUE, 0, 0, 0, .7, .27, .26); d.ball(0xe8f0f6, .08, -.1, 0, .55, .17, .21); d.ball(BLUE, .72, -.02, 0, .22, .08, .09); d.cone(BLUE, -.08, .32, 0, .13, .34, 4);
  for (const s of [-1, 1]) { d.ball(0x2a1f22, .48, .06, s * .19, .035); d.ball(BLUE, -.72, 0, s * .2, .13, .04, .22); }

  let clock = 0, time = 0;
  const height = (x, z, swell) => SEA + swell * (.075 * Math.sin(x * 1.5 + time * 2) + .055 * Math.sin(z * 2.3 - time * 1.6) + .03 * Math.sin((x + z) * 3 + time * 3));
  function update(dt) {
    time += dt; clock = (clock + dt) % AR_SHIP_CYCLE; const t = clock, move = reducedMotion() ? .35 : 1;
    const big = hold(t, S.wave, 2) * move, swell = move * (1 + 1.3 * big);
    for (let i = 0; i < at.count; i++) { const x = flat[2 * i], z = flat[2 * i + 1]; at.setXYZ(i, x, height(x, z, swell), z); }
    at.needsUpdate = true; top.computeBoundingSphere();
    for (let i = 0; i < rim.count; i++) { const [x, y, z] = [round[3 * i], round[3 * i + 1], round[3 * i + 2]]; rim.setXYZ(i, x * RX, y ? height(x * RX, z * RZ, swell) : .04, z * RZ); }
    rim.needsUpdate = true; side.computeBoundingSphere();
    // She rises and falls, nods and leans.
    ride.position.y = SEA + move * (.09 * Math.sin(time * 2) + .14 * big * Math.sin(time * 2.4));
    ride.rotation.set(move * (.075 * Math.sin(time * 1.35) + .12 * big * Math.sin(time * 1.9)), 0, move * (.05 * Math.sin(time * 2 + .9) + .09 * big * Math.sin(time * 2.4 + .9)));
    caravel.flutter(time, big);
    // Foam round the hull, most at the bow.
    for (let i = 0; i < 46; i++) {
      const bow = i < 16, a = i / (bow ? 16 : 30) * TAU, x = bow ? 2.35 + .45 * chance(i) - .9 * (i % 2) * chance(i + 3) : 2.5 * Math.cos(a), z = bow ? (i % 2 ? 1 : -1) * (.15 + .6 * chance(i + 9)) : .98 * Math.sin(a);
      const pop = (time * (bow ? 1.6 : .7) + chance(i + 20)) % 1, s = (.05 + (bow ? .09 + .08 * big : .04) * Math.sin(pop * Math.PI)) * (bow ? 1 : .8);
      foam.put(i, [x, height(x, z, swell) + (bow ? .14 * Math.sin(pop * Math.PI) : .01), z], [s, s * .55, s]);
    }
    // The dolphin leaps in front of her, one way and later back.
    const first = span(t, S.leap), second = span(t, S.again), going = first > 0 && first < 1 ? first : second > 0 && second < 1 ? second : -1, back = second > 0 && second < 1;
    dolphin.visible = going >= 0 && move === 1;
    if (going >= 0) { const way = back ? -1 : 1, x = way * (-2.6 + 5.2 * going), arc = Math.sin(going * Math.PI); dolphin.position.set(x, SEA - .35 + 1.7 * arc, back ? -1.85 : 1.85); dolphin.rotation.set(0, back ? Math.PI : 0, .9 * Math.cos(going * Math.PI)); }
  }
  update(0);
  mergeRigidParts(THREE, object);

  // One metre from the rudder to the tip of the bowsprit.
  object.updateMatrixWorld(true); const length = new THREE.Box3().setFromObject(ride, true).getSize(new THREE.Vector3()).x, scale = AR_SHIP_LENGTH / length; object.scale.setScalar(scale);
  createSoftShadow(THREE, object, { radius: [RX * 1.16, RZ * 1.2], opacity: .5, y: .003 / scale, name: 'AR sea shadow' }).mesh.renderOrder = -1;
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: .85, update };
}
