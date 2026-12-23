// Scene 6 in AR: the IT engineer with a laptop, and a little robot that dances beside her
// (user, 2026-12-23). She types, bright bits of code fly from the laptop to the robot, and
// off it goes: a twirl, later a swaying dance back the other way, while she nods along and
// cheers. Silent and automatic (no taps).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { hold } from '../../core/story-timeline.js';
import { createBonePointer } from './ar-bones.js';
import { createFloaters } from './ar-floaters.js';
import { LOOKS } from './cast.js';
import { createPerson } from './people.js';
import { DANCES, createRobot } from './robot.js';
import { starGeometry } from './teddy.js';

export const AR_ENGINEER_HEIGHT = .8; // meters; the robot reaches to her chest
export const AR_ROBOT_CYCLE = 29; // seconds until the program starts again
export const AR_ROBOT_STEPS = Object.freeze({ hello: [1, 4.2], type: [5, 9.4], send: [7.6, 9.8], dance: [9.6, 15.4],
  typeAgain: [16.8, 20.4], sendAgain: [18.6, 20.8], danceAgain: [20.6, 27] });
const S = AR_ROBOT_STEPS;
const during = (t, [a, b], edge = .8) => hold(t, [a, b - edge], edge);
const ENGINEER = Object.freeze({ x: -.55, yaw: .12 }), ROBOT = Object.freeze({ x: .8, scale: .8, sway: .16 });
const BITS = 14;

/** A laptop, open toward +z's back: the hinge lies at +z, the keys face up, the origin under its middle. */
function createLaptop(THREE, parent, kit) {
  const { mesh, box, matte } = kit, silver = matte(0xc8d0dc), dark = matte(0x24305e), teal = matte(0x4ae0d0), sun = matte(0xffd24a), white = matte(0xffffff);
  const object = addGroup(THREE, parent, 'AR laptop');
  mesh(box, silver, 0, .015, 0, .56, .03, .36, object);
  mesh(box, dark, 0, .033, .04, .5, .008, .2, object);
  mesh(box, white, 0, .033, -.11, .16, .008, .08, object);
  const lid = addGroup(THREE, object, 'AR laptop lid', 0, .03, .18);
  lid.rotation.x = .28; // leaning away from her
  mesh(box, silver, 0, .17, 0, .56, .34, .022, lid);
  const screen = mesh(box, new THREE.MeshBasicMaterial({ color: 0x1c2550 }), 0, .175, -.013, .5, .28, .006, lid);
  screen.name = 'AR laptop screen';
  [[.1, .27, .2, teal], [.05, .21, .26, sun], [.12, .15, .16, white], [.02, .09, .3, teal]].forEach(([x, y, w, m]) => mesh(box, m, x, y, -.018, w, .022, .006, lid));
  // On its back, for the viewer: < / >
  for (const [x, y, turn] of [[-.09, .2, .75], [-.09, .14, -.75], [0, .17, -.35], [.09, .2, -.75], [.09, .14, .75]]) {
    mesh(box, sun, x, y, .014, turn === -.35 ? .02 : .1, turn === -.35 ? .15 : .022, .008, lid).rotation.z = turn;
  }
  return object;
}

export function createRobotAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group();
  object.name = 'AR Engineer and robot';
  const figure = addGroup(THREE, object, 'AR robot dance', 0, 0, 0); // the scene's units, the feet at 0
  const kit = createSceneKit(THREE, figure, { flatShading: true });
  const engineer = createPerson(THREE, figure, kit, LOOKS['it-engineer'], { x: ENGINEER.x, yaw: ENGINEER.yaw });
  const small = addGroup(THREE, figure, 'AR small robot', ROBOT.x, 0, 0);
  small.scale.setScalar(ROBOT.scale);
  const robot = createRobot(THREE, small, kit, { yaw: -.12 });
  // The invisible story tap targets must not affect the AR size.
  for (const hit of [engineer.hit, robot.hit]) {
    hit.removeFromParent();
    hit.geometry.dispose();
    hit.material.dispose();
  }
  const laptop = createLaptop(THREE, engineer.object, kit);

  const bits = new THREE.InstancedMesh(new THREE.BoxGeometry(.06, .06, .06), new THREE.MeshLambertMaterial({ emissive: 0x303030 }), BITS);
  bits.name = 'AR code bits';
  bits.frustumCulled = false;
  figure.add(bits);
  const tint = new THREE.Color(), piece = new THREE.Object3D();
  for (let i = 0; i < BITS; i++) bits.setColorAt(i, tint.set([0x4ae0d0, 0xffd24a, 0xff8ab8, 0x6cc8ff][i % 4]));
  const stars = createFloaters(THREE, figure, { name: 'AR dance stars', count: 18, colors: [0xffd23a, 0xff8ab8, 0x4ae0d0], geometry: starGeometry(THREE, 2, .4),
    material: new THREE.MeshLambertMaterial({ emissive: 0x403418, flatShading: true }) });

  const scale = AR_ENGINEER_HEIGHT / LOOKS['it-engineer'].height;
  figure.scale.setScalar(scale);
  createSoftShadow(THREE, figure, { radius: .66, opacity: .55, x: ENGINEER.x, z: .1, y: .003 / scale, name: 'AR engineer shadow' });
  const shadow = createSoftShadow(THREE, figure, { radius: .56, opacity: .6, x: ROBOT.x, y: .005 / scale, name: 'AR robot shadow' });

  const point = createBonePointer(THREE, figure), from = new THREE.Vector3(), to = new THREE.Vector3(), robotBody = robot.object.getObjectByName('Robot body');
  const arm = (side, upper, fore, hand, amount = 1) => { [['Shoulder', upper], ['Elbow', fore], ['Wrist', hand]].forEach(([part, way]) => point(engineer.joint(side + part), way, amount)); };
  let clock = 0, wait = 0;
  function update(dt) {
    clock = (clock + dt) % AR_ROBOT_CYCLE;
    const t = clock, calm = reducedMotion(), dances = [during(t, S.dance), during(t, S.danceAgain)], dance = Math.max(...dances);
    const typing = Math.max(during(t, S.type), during(t, S.typeAgain)), wave = during(t, S.hello), cheer = Math.max(during(t, [S.dance[0] + 1.6, S.dance[1]]), during(t, [S.danceAgain[0] + 2, S.danceAgain[1]]));
    const part = ([a, b]) => Math.max(0, Math.min(1, (t - a) / (b - a)));

    // One whole twirl, and the second dance turns it back again.
    robot.dance = dance * (calm ? .5 : 1);
    robot.twirl = calm ? 0 : DANCES[0](part(S.dance)) + DANCES[2](part(S.danceAgain));
    robot.spot.x = calm ? 0 : ROBOT.sway * Math.sin((t - S.danceAgain[0]) * 2.5) * dances[1];
    robot.update(dt);
    shadow.mesh.position.x = ROBOT.x + robot.spot.x * ROBOT.scale;
    shadow.setHeight(robotBody.position.y * 2);

    engineer.update(dt);
    const head = engineer.joint('head');
    head.rotation.x += .22 * typing + .07 * dance * Math.sin(t * 5);
    head.rotation.y += .45 * dance;
    figure.updateWorldMatrix(true, true);
    // Her left hand carries the laptop, the right one types, waves and cheers.
    arm('left', [.12, -1, .35], [-.12, -.12, 1], [-.12, 0, 1]);
    const tapping = .09 * typing * Math.sin(t * 13), up = Math.max(wave, cheer), swing = Math.sin(t * 6);
    arm('right', [-.16, -1, .32], [.42, .24 + tapping, 1], [.2, -.22 + tapping * 2, 1]);
    arm('right', [-.85, .35, .25], [-.35 + .3 * swing, 1, .2], [-.3 + .4 * swing, 1, .15], up);
    engineer.object.worldToLocal(engineer.joint('leftWrist').getWorldPosition(from));
    laptop.position.set(0, from.y + .05, from.z + .08);

    // The code flies in an arc from the laptop to the robot's head.
    figure.worldToLocal(laptop.getWorldPosition(from));
    figure.worldToLocal(robotBody.getWorldPosition(to));
    from.y += .3; to.y += 1.45 * .9 * ROBOT.scale;
    const flow = Math.max(during(t, S.send, .5), during(t, S.sendAgain, .5));
    for (let i = 0; i < BITS; i++) {
      const u = (t * .8 + i / BITS) % 1, size = flow * Math.min(1, u * 6, (1 - u) * 6);
      piece.position.lerpVectors(from, to, u);
      piece.position.y += .5 * 4 * u * (1 - u);
      piece.rotation.set(t * 2 + i, t * 3 + i, 0);
      piece.scale.setScalar(Math.max(0, size));
      piece.updateMatrix();
      bits.setMatrixAt(i, piece.matrix);
    }
    bits.instanceMatrix.needsUpdate = true;
    wait -= dt;
    if (dance > .8 && wait <= 0) { wait = calm ? .9 : .4; stars.emit(to, { size: .07, life: 1.8, rise: .35, out: .4 }); }
    stars.update(dt);
  }
  update(0);
  mergeRigidParts(THREE, figure);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update }; // both face the viewer
}
