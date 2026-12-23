import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth } from '../../core/story-timeline.js';
import { createReaction } from './ambient.js';

// The helper robot of scene 6, the bug from its code, and the rocket that flies out of the screen.
const lerp = (a, b, k) => a + (b - a) * k;

/** The robot on wheels. The scene sets `spot`, `mood` (0 mixed up and red, 1 happy and green), `dance` 0..1 and `twirl`. */
export function createRobot(THREE, scene, kit, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Robot', x, 0, z, yaw), body = addGroup(THREE, object, 'Robot body'), white = matte(0xffffff), blue = matte(0x5ab8f8), dark = matte(0x24305e), sun = matte(0xffd24a), violet = matte(0x7a68d0);
  object.scale.setScalar(.9);
  const lamp = new THREE.MeshLambertMaterial({ color: 0x5ad88a, emissive: 0x2a8a50, flatShading: true }), red = new THREE.Color(0xff4a3a), green = new THREE.Color(0x5af09a);
  for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(.2, .2, .14, 14).rotateZ(Math.PI / 2), dark, s * .3, .2, 0, 1, 1, 1, body); mesh(new THREE.CylinderGeometry(.09, .09, .16, 10).rotateZ(Math.PI / 2), sun, s * .3, .2, 0, 1, 1, 1, body); } mesh(box, violet, 0, .28, 0, .5, .16, .42, body);
  mesh(round, white, 0, .68, 0, .38, .42, .33, body); mesh(new THREE.CylinderGeometry(.385, .385, .07, 18), blue, 0, .62, 0, 1, 1, .87, body); mesh(round, lamp, 0, .84, .28, .09, .09, .05, body).name = 'Robot chest lamp'; mesh(new THREE.CylinderGeometry(.1, .1, .14, 10), violet, 0, 1.1, 0, 1, 1, 1, body);
  const head = addGroup(THREE, body, 'Robot head', 0, 1.14, 0); mesh(box, blue, 0, .25, 0, .74, .48, .5, head); mesh(box, white, 0, .25, 0, .66, .54, .44, head); mesh(box, dark, 0, .25, .24, .6, .36, .05, head); for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.11, .11, .1, 12).rotateZ(Math.PI / 2), sun, s * .41, .25, 0, 1, 1, 1, head);
  mesh(new THREE.CylinderGeometry(.02, .02, .2, 6), dark, 0, .6, 0, 1, 1, 1, head); mesh(round, lamp, 0, .73, 0, .085, .085, .085, head).name = 'Robot lamp';
  const eyes = [-1, 1].map(s => { const eye = mesh(round, lamp, s * .14, .3, .27, .07, .09, .02, head); eye.name = 'Robot eye'; return eye; }), mouth = mesh(new THREE.TorusGeometry(.1, .022, 5, 12, Math.PI), lamp, 0, .2, .27, 1, 1, 1, head); mouth.name = 'Robot mouth';
  const arms = [-1, 1].map(s => { const arm = addGroup(THREE, body, 'Robot arm', s * .4, .86, 0); mesh(round, sun, 0, 0, 0, .1, .1, .1, arm); mesh(new THREE.CylinderGeometry(.05, .06, .36, 8), white, s * .03, -.2, 0, 1, 1, 1, arm); mesh(round, violet, s * .03, -.42, 0, .1, .1, .1, arm); return { arm, s }; });
  const tap = createReaction(() => sound('robot')); let time = 0;
  const robot = {
    id: 'robot', object, hit: createHitBox(THREE, object, { radius: .75, y: .9, name: 'Robot hit area' }), onTap: tap.onTap, spot: { x, z, yaw }, mood: 1, dance: 0, twirl: 0,
    update(dt) {
      time += dt; const d = Math.max(robot.dance, tap.step(dt)), upset = 1 - robot.mood, beat = Math.sin(time * 5), { spot } = robot;
      object.position.set(spot.x, 0, spot.z); object.rotation.y = spot.yaw + robot.twirl; body.position.y = .12 * d * beat ** 2; body.rotation.z = .16 * d * beat; body.rotation.x = 0;
      head.rotation.set(0, .12 * Math.sin(time * .8) * (1 - d), -.14 * d * beat + .2 * upset * Math.sin(time * 4)); for (const { arm, s } of arms) { arm.rotation.x = -1.3 * d + .45 * d * Math.sin(time * 5 + (s > 0 ? Math.PI : 0)) - .5 * upset * Math.sin(time * 3 + s); arm.rotation.z = s * (.12 + .5 * upset + .35 * d); }
      lamp.color.copy(red).lerp(green, robot.mood); lamp.emissive.copy(lamp.color).multiplyScalar(.6 + .2 * Math.sin(time * 4)); const blink = time % 3.4 < .16 ? .15 : 1; for (const eye of eyes) eye.scale.y = .09 * blink; mouth.rotation.z = lerp(0, Math.PI, smooth(robot.mood)); mouth.position.y = lerp(.1, .2, robot.mood);
    },
    reset() { tap.reset(); time = 0; Object.assign(robot, { spot: { x, z, yaw }, mood: 1, dance: 0, twirl: 0 }); robot.update(0); },
  };
  robot.reset();
  return robot;
}

/** The friendly bug. Its home is on the plant; `at` is where the scene wants it, `size` 0..1; a tap plays hide and seek. */
export function createBug(THREE, scene, kit, { home, sound = () => {} }) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, scene, 'Code bug', ...home), shell = new THREE.MeshLambertMaterial({ color: 0xff5a7a, emissive: 0x8a1a3a, flatShading: true }), dark = matte(0x2a2348), white = matte(0xffffff);
  mesh(round, shell, 0, 0, 0, .21, .17, .24, object); mesh(round, dark, 0, .02, .2, .14, .13, .12, object); for (const [x, y, z] of [[.1, .13, .02], [-.1, .13, .02], [0, .15, -.12]]) mesh(round, dark, x, y, z, .045, .03, .045, object);
  for (const s of [-1, 1]) { mesh(round, white, s * .06, .07, .29, .045, .055, .03, object); mesh(round, dark, s * .06, .07, .318, .02, .028, .012, object); mesh(new THREE.CylinderGeometry(.01, .01, .18, 4), dark, s * .07, .2, .22, 1, 1, 1, object).rotation.z = -s * .4; mesh(round, matte(0xffe07a), s * .11, .29, .22, .035, .035, .035, object); }
  const wings = [-1, 1].map(s => { const wing = addGroup(THREE, object, 'Bug wing', s * .08, .14, -.04); mesh(round, matte(0xd8f4ff), s * .19, 0, -.05, .2, .015, .12, wing); return { wing, s }; });
  const tap = createReaction(() => sound('giggle'), { duration: 4 }); let time = 0;
  const bug = {
    id: 'bug', object, hit: createHitBox(THREE, object, { radius: .55, y: .1, name: 'Code bug hit area' }), onTap: tap.onTap, home, at: [...home], size: 1, yaw: .3,
    update(dt) {
      time += dt; const k = smooth(tap.step(dt)), [x, y, z] = bug.at;
      object.position.set(x + .55 * Math.sin(k * Math.PI) + .04 * Math.sin(time * 1.7), y - 1.3 * k + .35 * Math.sin(k * Math.PI) + .05 * Math.sin(time * 2.3), z - .75 * k); object.rotation.set(0, bug.yaw + .25 * Math.sin(time * 1.1), 0); object.visible = bug.size > .01; object.scale.setScalar(Math.max(.01, bug.size));
      for (const { wing, s } of wings) wing.rotation.z = s * (.35 + .4 * Math.sin(time * 9));
    },
    reset() { tap.reset(); time = 0; bug.at = [...home]; bug.size = 1; bug.update(0); },
  };
  bug.reset();
  return bug;
}

/** A little rocket along +z with a flame. */
export function createRocket(THREE, scene, kit) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Hologram rocket'), red = matte(0xf2604a), white = matte(0xffffff);
  mesh(new THREE.CylinderGeometry(.24, .24, .7, 12).rotateX(Math.PI / 2), white, 0, 0, 0, 1, 1, 1, object); mesh(new THREE.ConeGeometry(.24, .42, 12).rotateX(Math.PI / 2), red, 0, 0, .56, 1, 1, 1, object); mesh(round, matte(0x5ab8f8), 0, .2, .12, .12, .08, .12, object); for (let i = 0; i < 3; i++) { const fin = addGroup(THREE, object, 'Rocket fin', 0, 0, -.3); fin.rotation.z = i * Math.PI * 2 / 3; mesh(box, red, 0, .3, 0, .05, .26, .3, fin); }
  const flame = mesh(new THREE.ConeGeometry(.17, .5, 8).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xffb03a, emissive: 0xc86a10 }), 0, 0, -.6, 1, 1, 1, object); flame.name = 'Rocket flame';
  return { object, show(size, time) { object.visible = size > .01; object.scale.setScalar(Math.max(.01, size)); flame.scale.z = 1 + .3 * Math.sin(time * 14); } };
}
/** The robot's three dances: how far it has turned at `u` 0..1 of the dance. */
export const DANCES = Object.freeze([u => Math.PI * 2 * smooth(u), u => .8 * Math.sin(u * Math.PI * 4) * hold(u, [0, .8], .2), u => -Math.PI * 2 * smooth(u)]);
