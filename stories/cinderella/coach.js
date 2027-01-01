import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { COACH_HORSE, createHorse } from './horse.js';
import { createReaction, lambert } from './props.js';

/**
 * The stepfamily's open coach with two brown horses. It faces +z. `seats` are groups for
 * `mount` (horse.js): `left` and `right` look forward, `front` looks back at them, `box` is
 * the coachman's. The horses are the tap target `horses`; their figures sit in the coach's group.
 */
export function createCoach(THREE, scene, kit, { x = 0, y = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Family coach', x, y, z, yaw), wine = matte(0x8a3a4a), dark = matte(0x5a2a36), gold = lambert(THREE, 0xf0c444, { emissive: 0x2a1a00 }), cushion = matte(0xf0dcc0), wood = matte(0x7a4c30), black = matte(0x3a3034), glow = lambert(THREE, 0xffe08a, { emissive: 0xc08a20 });
  const drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), body = addGroup(THREE, object, 'Coach body', 0, .95, 0);
  mesh(box, dark, 0, -.24, -.15, 1.5, .14, 2.9, body); 
  // Its sides sweep up at both ends, with a golden edge, a painted door and a crest.
  const side = new THREE.Shape(); side.moveTo(-1.5, .95); side.quadraticCurveTo(-1.28, .42, -.55, .38); side.lineTo(.5, .38); side.quadraticCurveTo(.95, .42, 1.12, .82); side.quadraticCurveTo(1.22, .1, .82, -.14); side.quadraticCurveTo(-.2, -.42, -1.15, -.16); side.quadraticCurveTo(-1.6, .1, -1.5, .95); const panel = new THREE.ExtrudeGeometry(side, { depth: .09, bevelEnabled: false, curveSegments: 7 }).rotateY(-Math.PI / 2).translate(.045, 0, 0), rail = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-1.5, .97], [-1.25, .55], [-.6, .4], [.5, .4], [.93, .52], [1.13, .85]].map(([sz, sy]) => new THREE.Vector3(0, sy, sz))), 22, .035, 6);
  for (const s of [-1, 1]) { mesh(panel, wine, s * .84, 0, 0, 1, 1, 1, body); mesh(rail, gold, s * .84, 0, 0, 1, 1, 1, body); mesh(box, dark, s * .892, .1, -.05, .02, .46, .62, body); mesh(new THREE.TorusGeometry(.13, .018, 5, 16).rotateY(Math.PI / 2), gold, s * .905, .12, -.05, 1, 1, 1, body); mesh(round, gold, s * .905, .12, -.05, .02, .07, .07, body); mesh(box, gold, s * .9, .24, .2, .03, .03, .1, body); mesh(box, black, s * .98, -.42, -.05, .26, .04, .42, body); mesh(box, black, s * .88, -.33, -.05, .04, .2, .06, body); }
  mesh(box, wine, 0, .32, -1.4, 1.75, 1.1, .14, body).rotation.x = -.2; mesh(box, wine, 0, .16, 1, 1.75, .74, .12, body).rotation.x = .2; mesh(box, gold, 0, .87, -1.51, 1.8, .07, .16, body);
  for (let i = 0; i < 4; i++) mesh(drum(.12, .12, 1.8, 8).rotateZ(Math.PI / 2), i % 2 ? dark : black, 0, .72 - i * .14, -1.66 - i * .05, 1, 1, 1, body); // the folded hood
  mesh(box, cushion, 0, .02, -1.02, 1.55, .2, .6, body); for (let i = 0; i < 5; i++) for (const y of [.3, .58]) mesh(round, cushion, -.6 + i * .3, y, -1.27, .17, .16, .09, body);  mesh(box, cushion, 0, .02, .62, 1.55, .2, .5, body);
  mesh(box, wood, 0, .5, 1.42, 1.1, .16, .55, body); mesh(box, dark, 0, .15, 1.42, .9, .6, .42, body); mesh(box, wood, 0, .06, 1.95, 1.1, .08, .6, body).rotation.x = -.35;
  for (const s of [-1, 1]) { mesh(box, gold, s * .98, .62, 1.1, .2, .32, .2, body); mesh(box, glow, s * .98, .62, 1.1, .23, .22, .23, body); mesh(new THREE.ConeGeometry(.17, .16, 4).rotateY(Math.PI / 4), gold, s * .98, .86, 1.1, 1, 1, 1, body); }
  const seat = (name, sx, sy, sz) => addGroup(THREE, body, `Coach seat ${name}`, sx, sy, sz), seats = { left: seat('left', -.4, .2, -.95), right: seat('right', .4, .2, -.95), front: seat('front', 0, .2, .6), box: seat('box', 0, .68, 1.4) };
  for (const [wz, r] of [[-1.15, .66], [1.35, .5]]) { mesh(drum(.05, .05, 2, 8).rotateZ(Math.PI / 2), black, 0, r, wz, 1, 1, 1, object); for (const s of [-1, 1]) { const wheel = addGroup(THREE, object, 'Coach wheel', s * 1.06, r, wz); mesh(new THREE.TorusGeometry(r - .06, .06, 6, 22).rotateY(Math.PI / 2), gold, 0, 0, 0, 1, 1, 1, wheel); mesh(new THREE.TorusGeometry(r - .02, .022, 5, 22).rotateY(Math.PI / 2), black, 0, 0, 0, 1, 1, 1, wheel); for (let i = 0; i < 5; i++) mesh(box, dark, 0, 0, 0, .05, (r - .06) * 2, .05, wheel).rotation.x = i / 5 * Math.PI; mesh(round, gold, s * .05, 0, 0, .07, .11, .11, wheel); } }
  mesh(drum(.045, .045, 3.4, 8).rotateX(Math.PI / 2), wood, 0, .85, 3.3, 1, 1, 1, object); mesh(box, wood, 0, .8, 2.45, 1.7, .08, .08, object);
  const pair = [-.62, .62].map(hx => createHorse(THREE, object, kit, { ...COACH_HORSE, id: 'horses', x: hx, z: 3.9 }));
  for (const s of [-1, 1]) for (const out of [-.36, .36]) mesh(box, black, s * .62 + out, 1.02, 3.1, .03, .05, 1.5, object);
  const react = createReaction(() => sound('coach')), neigh = createReaction(() => { sound('neigh'); pair.forEach(horse => horse.onTap()); });
  let phase = 0, time = 0;
  const horses = { id: 'horses', object: pair[0].object, hit: createHitBox(THREE, object, { y: 1, radius: 1.5, name: 'Coach horses hit area' }), onTap: neigh.onTap }; horses.hit.position.z = 3.9;
  return {
    id: 'coach', object, seats, horses, /** 0..1: eager to go, the coach rocks. */ eager: 0, hit: createHitBox(THREE, object, { y: .9, radius: 1.5, name: 'Family coach hit area' }), onTap: react.onTap,
    update(dt) {
      const amount = Math.max(react.step(dt), .35 * this.eager); neigh.step(dt); phase += dt * 6; time += dt;
      body.rotation.z = .035 * amount * Math.sin(phase); body.position.y = .95 + .05 * amount * Math.sin(phase * .8) ** 2; pair.forEach((horse, i) => { horse.look = .5 * Math.sin(time * .5 + i * 2.2); horse.update(dt); });
    },
    reset() { react.reset(); neigh.reset(); phase = time = 0; this.eager = 0; for (const horse of pair) horse.reset(); this.update(0); },
  };
}
