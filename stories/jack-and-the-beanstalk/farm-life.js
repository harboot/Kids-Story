import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';

// Small lives round the farm yard (scenes 1, 3, 8, 9 and 10): sheep grazing in the left
// pasture, butterflies over the flowers, and swallows high up. `update(time)` moves them.

function sheepShapes(THREE) {
  const ball = new THREE.SphereGeometry(1, 8, 6), leg = new THREE.CylinderGeometry(.034, .028, 1, 6), wool = [0xf6f2e8, 0xebe5d6, 0xfffcf4], face = 0x3f3733;
  const fleece = createPainter(THREE), head = createPainter(THREE);
  fleece.add(ball, wool[1], { at: [0, .6, 0], scale: [.3, .27, .44] });
  for (let i = 0; i < 34; i++) { // curls over the back and sides
    const up = 1 - (i + .5) / 34 * 1.7, a = i * 2.39996, r = Math.sqrt(1 - up * up);
    fleece.add(ball, wool[i % 3], { at: [Math.cos(a) * r * .28, .6 + up * .25, Math.sin(a) * r * .42], turn: [a, 0, 0], scale: [.12, .105, .12] });
  }
  for (const [x, z] of [[-.15, .27], [.15, .27], [-.15, -.27], [.15, -.27]]) fleece.add(leg, face, { at: [x, .2, z], scale: [1, .42, 1] });
  head.add(ball, wool[1], { at: [0, .02, .02], scale: [.14, .15, .16] }).add(ball, face, { at: [0, .03, .2], turn: [0, .5, 0], scale: [.09, .095, .16] }).add(ball, wool[0], { at: [0, .15, .1], scale: [.1, .07, .09] });
  for (const side of [-1, 1]) head.add(ball, face, { at: [side * .135, .07, .11], turn: [0, 0, side * -.35], scale: [.075, .024, .04] }).add(ball, 0xffffff, { at: [side * .07, .07, .25], scale: [.02, .024, .016] });
  return { fleece: fleece.geometry(), head: head.geometry() };
}

export function addFarmLife(THREE, scene) {
  const life = addGroup(THREE, scene, 'Farm life'), coat = new THREE.MeshLambertMaterial({ vertexColors: true }), { fleece, head } = sheepShapes(THREE);
  const flock = [[-11.4, 6.6, .9, 1], [-12.6, 8.1, 2.3, .95], [-10.9, 9.4, -.6, .9], [-13.9, 5.9, 1.7, .62], [-14.4, 7.4, -2, 1]].map(([x, z, yaw, size], i) => {
    const sheep = addGroup(THREE, life, 'Sheep', x, 0, z, yaw), neck = addGroup(THREE, sheep, 'Sheep head', 0, .66, .4);
    sheep.scale.setScalar(size);
    sheep.add(new THREE.Mesh(fleece, coat));
    neck.add(new THREE.Mesh(head, coat));
    return { neck, phase: i * 2.3 };
  });
  const wing = new THREE.CircleGeometry(.1, 5).rotateX(-Math.PI / 2).translate(.085, 0, 0);
  const flutter = [[0xf4a63c, 3.3, 3.1], [0xffffff, -3.2, 1.9], [0x7fa8ee, 3.1, -.6], [0xf6df72, -2.5, 4.9]].map(([color, x, z], i) => {
    const one = addGroup(THREE, life, 'Butterfly', x, .8, z), paint = new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide });
    const wings = [0, Math.PI].map(turn => { const hinge = addGroup(THREE, one, 'Butterfly wing', 0, 0, 0, turn), sheet = new THREE.Mesh(wing, paint); hinge.add(sheet); return hinge; });
    return { one, wings, x, z, phase: i * 1.9 };
  });
  const feather = new THREE.MeshLambertMaterial({ color: 0x3f4a63, side: THREE.DoubleSide }), blade = new THREE.ConeGeometry(.09, .62, 3).rotateZ(-Math.PI / 2).scale(1, .2, 1).translate(.3, 0, 0);
  const swallows = [0, 1, 2, 3].map(i => {
    const bird = addGroup(THREE, life, 'Swallow');
    const body = new THREE.Mesh(new THREE.ConeGeometry(.08, .55, 5).rotateX(Math.PI / 2), feather);
    bird.add(body);
    return { bird, wings: [0, Math.PI].map(turn => { const hinge = addGroup(THREE, bird, 'Swallow wing', 0, 0, 0, turn); hinge.add(new THREE.Mesh(blade, feather)); return hinge; }), phase: i * .45 };
  });
  const update = time => {
    for (const { neck, phase } of flock) {
      const graze = Math.min(1, Math.max(0, 1.6 * Math.sin(time * .21 + phase) + .7));
      neck.rotation.x = 1.1 * graze + .05 * graze * Math.sin(time * 5 + phase);
      neck.rotation.y = .35 * (1 - graze) * Math.sin(time * .7 + phase);
      neck.position.y = .66 - .13 * graze;
    }
    for (const { one, wings, x, z, phase } of flutter) {
      const a = time * .42 + phase;
      one.position.set(x + .7 * Math.sin(a) + .15 * Math.sin(a * 3.7), .85 + .25 * Math.sin(a * 2.3) + .05 * Math.sin(time * 7 + phase), z + .6 * Math.sin(a * 1.6));
      one.rotation.y = a * 1.3;
      wings.forEach((hinge, side) => { hinge.rotation.z = (side ? -1 : 1) * (.35 + .75 * Math.sin(time * 9 + phase)); });
    }
    for (const { bird, wings, phase } of swallows) {
      const a = time * .2 + phase, r = 12 + 3 * Math.sin(time * .13 + phase * 3);
      bird.position.set(Math.sin(a) * r, 9 + 1.5 * Math.sin(a * 2.1 + phase), Math.cos(a) * r - 9);
      bird.rotation.set(0, a + Math.PI / 2, -.3);
      wings.forEach((hinge, side) => { hinge.rotation.z = (side ? -1 : 1) * .5 * Math.sin(time * 9 + phase * 5) * Math.max(0, Math.sin(time * .9 + phase * 2)); });
    }
  };
  update(0);
  return { object: life, update };
}
