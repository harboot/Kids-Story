// Scene 1 in AR: five angklung in a half circle on the floor, each with its own note
// (do, re, mi, sol, la; the biggest sounds lowest). Tap one and it shakes and sings
// (user, 2026-12-26).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { modelAngklung, swingTubes } from './angklung.js';
import { createStorySound } from './audio.js';

export const AR_ANGKLUNG_HEIGHTS = Object.freeze([.32, .295, .27, .245, .22]); // meters, do to la
export const AR_ANGKLUNG_SHAKE = 1.2; // seconds
const COLORS = [0xd8503e, 0xf2c84a, 0x2a9a9a, 0xe87ab0, 0x4a7ac8];
const RADIUS = .95; // of the half circle; its middle stands farthest from the viewer

export function createAngklungAR({ THREE, reducedMotion = () => false, audio } = {}) {
  const object = new THREE.Group();
  object.name = 'AR five angklung';
  const kit = createSceneKit(THREE, object, { flatShading: true }), { mesh, matte, round } = kit;
  const sound = createStorySound(audio);
  const players = AR_ANGKLUNG_HEIGHTS.map((size, i) => {
    const turn = (i - 2) * .28, x = RADIUS * Math.sin(turn), z = RADIUS * (.72 - Math.cos(turn)) + .12;
    const spot = addGroup(THREE, object, `AR angklung ${i + 1}`, x, 0, z);
    spot.rotation.y = -turn;
    // A woven mat in the angklung's colour stays on the floor while the angklung shakes.
    mesh(new THREE.CylinderGeometry(size * .5, size * .52, .008, 24), matte(COLORS[i]), 0, .014, 0, 1, 1, 1, spot);
    const body = addGroup(THREE, spot, `AR angklung body ${i + 1}`, 0, .018, 0);
    const tubes = modelAngklung(THREE, body, kit, { size, ribbon: COLORS[i] });
    const note = addGroup(THREE, spot, `AR note ${i + 1}`);
    const ink = matte(COLORS[i]);
    mesh(round, ink, -.012, 0, 0, .022, .017, .014, note);
    mesh(new THREE.BoxGeometry(.007, .07, .007), ink, .007, .035, 0, 1, 1, 1, note);
    mesh(new THREE.BoxGeometry(.028, .012, .007), ink, .02, .065, 0, 1, 1, 1, note).rotation.z = -.5;
    note.visible = false;
    createSoftShadow(THREE, object, { radius: size * .7, x, z, name: `AR angklung ${i + 1} shadow` });
    return { size, spot, body, tubes, note, age: AR_ANGKLUNG_SHAKE, bounds: new THREE.Box3() };
  });

  let clock = 0;
  function update(dt) {
    clock += dt;
    const calm = reducedMotion() ? .4 : 1;
    players.forEach((player, i) => {
      const { size, body, tubes, note } = player;
      player.age += dt;
      const u = Math.min(1, player.age / AR_ANGKLUNG_SHAKE), shaking = player.age < AR_ANGKLUNG_SHAKE;
      const amount = shaking ? Math.min(1, player.age * 8) * (1 - u) ** .7 : 0;
      body.rotation.z = shaking ? .12 * calm * amount * Math.sin(player.age * 22) : 0;
      body.position.y = .018 + .02 * calm * Math.sin(Math.PI * Math.min(1, u * 2));
      // At rest the tubes still stir a little, as if in a breeze.
      swingTubes(tubes, .12 + .88 * amount, clock * 2 + i + amount * 14);
      note.visible = shaking;
      note.position.set(.03 * Math.sin(u * 8), size + .06 + .16 * u, 0);
      note.scale.setScalar(Math.max(.001, Math.min(1, u * 8, (1 - u) * 4)));
    });
  }
  function play(i) {
    players[i].age = 0;
    sound(`note${i + 1}`);
  }
  /** A finger on the screen: the nearest angklung under it sings. */
  function tap(raycaster) {
    const point = new THREE.Vector3();
    let best = -1, near = Infinity;
    players.forEach(({ spot, bounds, size }, i) => {
      // A box round the angklung, a little generous for a finger.
      bounds.min.set(-size * .5, 0, -size * .3);
      bounds.max.set(size * .5, size * 1.1, size * .3);
      bounds.applyMatrix4(spot.matrixWorld);
      if (!raycaster.ray.intersectBox(bounds, point)) return;
      const far = point.distanceTo(raycaster.ray.origin);
      if (far < near) { near = far; best = i; }
    });
    if (best >= 0) play(best);
    return best >= 0;
  }
  update(0);
  mergeRigidParts(THREE, object);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update, tap };
}
