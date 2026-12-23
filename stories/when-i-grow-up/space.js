import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createInstances, createReaction } from './ambient.js';
import { EARTH, createEarth } from './earth.js';
import { createSolarSystem } from './solar-system.js';

// Everything round the space station of scene 10: the Earth (earth.js) and the far sky
// (solar-system.js), and closer by shooting stars, a cargo rocket, a satellite and a little helper robot.
export function createSpace(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, matrix = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0), place = new THREE.Vector3(), size = new THREE.Vector3();
  const lit = color => new THREE.MeshBasicMaterial({ color, fog: false }), earth = createEarth(THREE, scene), system = createSolarSystem(THREE, scene, { sound });

  // Shooting stars: a long tail and a bright head, one after the other; `shower` brings many.
  const FALL = 12, falls = createInstances(THREE, scene, 'Shooting stars', new THREE.ConeGeometry(.09, 1, 5).translate(0, .5, 0), lit(0xfff6d0), FALL), way = new THREE.Vector3(.82, .5, 0).normalize(), tilt = new THREE.Quaternion().setFromUnitVectors(up, way);

  // A cargo rocket on its way.
  const rocket = addGroup(THREE, scene, 'Cargo rocket', 0, 13, -30), tube = (color, x, y, z, rt, rb, h, n = 12, parent = rocket) => mesh(new THREE.CylinderGeometry(rt, rb, h, n), matte(color), x, y, z, 1, 1, 1, parent); rocket.rotation.z = -Math.PI / 2 + .12;
  tube(0xffffff, 0, 0, 0, .7, .7, 2.6); tube(0xe8584a, 0, 1.9, 0, .06, .7, 1.2); tube(0xe8584a, 0, -.7, 0, .72, .72, .3); tube(0x6a7488, 0, -1.5, 0, .35, .55, .4); mesh(round, matte(0x8fd8f8), 0, .5, .62, .3, .3, .14, rocket); for (let i = 0; i < 3; i++) { const fin = mesh(box, matte(0xe8584a), Math.sin(i * 2.094) * .85, -1.1, Math.cos(i * 2.094) * .85, .1, .9, .6, rocket); fin.rotation.y = i * 2.094; }
  const flame = mesh(new THREE.ConeGeometry(.4, 1.6, 8).rotateX(Math.PI).translate(0, -.8, 0), lit(0xffb84a), 0, -1.65, 0, 1, 1, 1, rocket); flame.name = 'Rocket flame';

  // The satellite.
  const satellite = addGroup(THREE, scene, 'Satellite', -5.6, 4.9, -2.2), gold = matte(0xf0b83a), blue = matte(0x3a68c8), pale = matte(0xe8edf4); mesh(box, gold, 0, 0, 0, .7, .8, .7, satellite); mesh(box, pale, 0, .43, 0, .76, .08, .76, satellite); for (const s of [-1, 1]) { mesh(box, pale, s * .5, 0, 0, .4, .06, .06, satellite); mesh(box, blue, s * 1.25, 0, 0, 1.2, .7, .05, satellite); for (let i = 0; i < 4; i++) mesh(box, pale, s * (.8 + i * .3), 0, .03, .025, .7, .02, satellite); mesh(box, pale, s * 1.25, 0, .03, 1.2, .025, .02, satellite); }
  mesh(new THREE.SphereGeometry(.38, 12, 5, 0, Math.PI * 2, 0, 1.1).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xf4f6fa, side: THREE.DoubleSide, flatShading: true }), 0, -.05, .1, 1, 1, 1, satellite); mesh(box, pale, 0, -.05, .5, .03, .03, .4, satellite); mesh(new THREE.CylinderGeometry(.015, .015, .5, 5), pale, .2, .7, 0, 1, 1, 1, satellite); const beacon = mesh(round, new THREE.MeshLambertMaterial({ color: 0xff5a4a, emissive: 0xff2a1a, emissiveIntensity: .3 }), .2, .98, 0, .08, .08, .08, satellite); beacon.name = 'Beacon';

  // The helper robot: a floating ball with a screen for a face.
  const bot = addGroup(THREE, scene, 'Helper bot', -1.9, .75, 1.6, .25), dark = matte(0x22304c), teal = matte(0x3ac0b4), eyes = lit(0x7af4ff); mesh(round, pale, 0, 0, 0, .5, .48, .48, bot); mesh(round, dark, 0, .06, .2, .38, .27, .32, bot); mesh(new THREE.TorusGeometry(.49, .05, 6, 22).rotateX(Math.PI / 2), teal, 0, -.14, 0, 1, 1, 1, bot); for (const s of [-1, 1]) { mesh(round, eyes, s * .14, .11, .5, .055, .085, .03, bot); mesh(round, teal, s * .52, 0, 0, .1, .18, .18, bot); }
  mesh(new THREE.TorusGeometry(.09, .018, 5, 10, Math.PI).rotateZ(Math.PI), eyes, 0, .0, .52, 1, 1, 1, bot); mesh(new THREE.CylinderGeometry(.018, .018, .3, 5), pale, 0, .6, 0, 1, 1, 1, bot); mesh(round, matte(0xffd24a), 0, .77, 0, .08, .08, .08, bot); mesh(new THREE.ConeGeometry(.16, .22, 8), dark, 0, -.52, 0, 1, 1, 1, bot);
  const hands = [-1, 1].map(s => { const arm = addGroup(THREE, bot, 'Bot arm', s * .56, -.02, .05); mesh(box, pale, s * .14, 0, 0, .3, .07, .07, arm); mesh(round, teal, s * .32, 0, 0, .1, .1, .1, arm); return arm; });

  const taps = { earth: createReaction(() => sound('chime'), { duration: 5.6 }), satellite: createReaction(() => sound('radio')), 'helper-bot': createReaction(() => sound('robot')) };
  let time = 0, turn = 0, roll = 0, happy = 0;
  const target = (id, object, radius, y = 0) => ({ id, object, hit: createHitBox(THREE, object, { radius, y, name: `${object.name} hit area` }), onTap: taps[id].onTap });
  const space = {
    /** Driven by the scene: a shower of shooting stars, and the robot's joy (0..1). */
    shower: 0, joy: 0,
    targets: [target('earth', earth.object, EARTH.radius), target('satellite', satellite, 1.2), target('helper-bot', bot, .8, .1), ...system.targets],
    update(dt) {
      const k = Object.fromEntries(Object.entries(taps).map(([id, tap]) => [id, tap.step(dt)])); time += dt;
      earth.update(dt, time, k.earth); system.update(dt);
      for (let i = 0; i < FALL; i++) { const period = i < 2 ? 5.2 : 2.6, p = (time + i * (i < 2 ? 2.6 : .47)) % period, on = (i < 2 ? 1 : space.shower) * Math.max(0, Math.sin(Math.min(1, p / 1.3) * Math.PI)), lane = Math.floor((time + i * 1.3) / period) + i * 3; place.set(24 - p * 26 + lane % 4 * 5, 24 - p * 15.8 + lane % 3 * 4, -52 - lane % 5 * 3); falls.setMatrixAt(i, matrix.compose(place, tilt, size.set(.3 + on, .01 + 5 * on, .3 + on).multiplyScalar(on > .01 ? 1 : .001))); } falls.instanceMatrix.needsUpdate = true;
      rocket.position.x = (time * 1.7 + 14) % 90 - 45; rocket.position.y = 13 + rocket.position.x * .08; flame.scale.set(1, .85 + .15 * Math.sin(time * 9), 1);
      turn += dt * (.18 + 1.7 * k.satellite); satellite.rotation.set(.18 * Math.sin(time * .5), turn, .12); satellite.position.y = 4.9 + .12 * Math.sin(time * .6); beacon.material.emissiveIntensity = .3 + 1.2 * k.satellite * (Math.sin(time * 5) * .5 + .5);
      happy = Math.max(space.joy, k['helper-bot']); roll += dt * 2.6 * k['helper-bot']; bot.rotation.set(.06 * Math.sin(time * .9), .25 + roll, .08 * Math.sin(time * 1.1)); bot.position.set(-1.9 + .12 * Math.sin(time * .5), .75 + .1 * Math.sin(time * 1.2) + .3 * happy, 1.6); hands.forEach((arm, i) => { arm.rotation.z = (i ? 1 : -1) * (-.5 + .9 * happy + .25 * happy * Math.sin(time * 5)); });
    },
    reset() { for (const tap of Object.values(taps)) tap.reset(); system.reset(); time = turn = roll = happy = 0; Object.assign(space, { shower: 0, joy: 0 }); space.update(0); },
  };
  space.reset();
  return space;
}
