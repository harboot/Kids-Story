import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { createInstances } from './ambient.js';

// Chalk drawings that come alive (scene 9): a bird, a butterfly and a fish, each as a
// line drawing on the blackboard and as a glowing chalk creature that flies out of it.
const oval = (cx, cy, rx, ry, from = 0, to = Math.PI * 2, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = from + (to - from) * i / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
export const DRAWINGS = Object.freeze({
  bird: [oval(0, 0, .5, .3), oval(.5, .3, .22, .2), [[.7, .36], [.92, .28], [.7, .22]], [[-.46, .1], [-.95, .3], [-.86, .02], [-.98, -.16], [-.45, -.08]], [[-.1, .2], [-.35, .75], [.25, .3]], oval(.56, .34, .03, .03, 0, 6.28, 5), [[-.05, -.3], [-.08, -.52]], [[.12, -.28], [.12, -.5]]],
  butterfly: [oval(.38, .28, .38, .32), oval(-.38, .28, .38, .32), oval(.3, -.3, .28, .26), oval(-.3, -.3, .28, .26), oval(0, 0, .07, .42), [[.03, .42], [.2, .72]], [[-.03, .42], [-.2, .72]], oval(.4, .28, .14, .12, 0, 6.28, 9), oval(-.4, .28, .14, .12, 0, 6.28, 9)],
  fish: [oval(0, 0, .58, .36), [[-.55, .08], [-.98, .4], [-.88, 0], [-.98, -.38], [-.55, -.08]], oval(.32, .1, .05, .05, 0, 6.28, 6), [[0, .35], [-.12, .6], [-.3, .3]], oval(.05, 0, .16, .26, -1.4, 1.4, 8), oval(.8, .3, .07, .07, 0, 6.28, 7), oval(.95, .55, .1, .1, 0, 6.28, 8)],
});
const BEADS = 170;
/** `BEADS` points at even steps along a drawing's lines, in drawing order. */
export function chalkPoints(lines) {
  const pieces = lines.flatMap(line => line.slice(1).map((to, i) => { const from = line[i]; return { from, to, length: Math.hypot(to[0] - from[0], to[1] - from[1]) }; })), total = pieces.reduce((sum, { length }) => sum + length, 0); let at = 0, passed = 0;
  return Array.from({ length: BEADS }, (_, i) => { const s = i / (BEADS - 1) * total; while (at < pieces.length - 1 && passed + pieces[at].length < s) passed += pieces[at++].length; const { from, to, length } = pieces[at], u = Math.min(1, (s - passed) / length); return [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u]; });
}

export function createChalk(THREE, scene, kit, { x, y, z }) {
  const beads = createInstances(THREE, scene, 'Chalk drawing', new THREE.IcosahedronGeometry(.028, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), BEADS), matrix = new THREE.Matrix4(), points = Object.fromEntries(Object.entries(DRAWINGS).map(([key, lines]) => [key, chalkPoints(lines)]));
  const lit = color => new THREE.MeshLambertMaterial({ color, emissive: new THREE.Color(color).multiplyScalar(.45), flatShading: true }), white = lit(0xffffff), sky = lit(0x9ad8ff), pink = lit(0xff9ac8), sun = lit(0xffe07a), dark = kit.matte(0x33404c), { mesh, round } = kit;
  const make = name => { const object = addGroup(THREE, scene, `Chalk ${name}`); object.visible = false; return object; }, bird = make('bird'), butterfly = make('butterfly'), fish = make('fish');
  mesh(round, white, 0, 0, 0, .2, .19, .36, bird); mesh(round, white, 0, .16, .32, .16, .15, .16, bird); mesh(new THREE.ConeGeometry(.05, .18, 6).rotateX(Math.PI / 2), sun, 0, .15, .54, 1, 1, 1, bird); mesh(round, sky, 0, .04, -.44, .13, .04, .22, bird); for (const s of [-1, 1]) mesh(round, dark, s * .12, .2, .4, .025, .03, .02, bird);
  mesh(round, sun, 0, 0, 0, .07, .07, .36, butterfly); for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(.012, .012, .3, 4).rotateX(1), white, s * .06, .1, .44, 1, 1, 1, butterfly); mesh(round, pink, s * .06, .18, .56, .035, .035, .035, butterfly); }
  mesh(round, sky, 0, 0, 0, .17, .28, .42, fish); mesh(round, white, 0, -.08, .06, .15, .2, .32, fish); mesh(round, pink, 0, .28, -.04, .04, .16, .2, fish); for (const s of [-1, 1]) { mesh(round, white, s * .14, .08, .24, .06, .07, .06, fish); mesh(round, dark, s * .19, .08, .26, .025, .035, .03, fish); }
  const wing = (parent, s, parts) => { const one = addGroup(THREE, parent, 'Chalk wing', s * .06, .04, 0); for (const [material, wx, wz, w, d] of parts) mesh(round, material, s * wx, 0, wz, w, .025, d, one); return { one, s }; };
  const wings = { bird: [-1, 1].map(s => wing(bird, s, [[white, .34, 0, .34, .18], [sky, .56, -.06, .2, .12]])), butterfly: [-1, 1].map(s => wing(butterfly, s, [[pink, .38, .16, .36, .3], [sky, .32, -.24, .28, .24], [white, .42, .16, .15, .13]])), fish: [-1, 1].map(s => wing(fish, s, [[pink, .16, .08, .16, .09]])) };
  const tail = addGroup(THREE, fish, 'Fish tail', 0, 0, -.36); for (const s of [-1, 1]) { const fin = mesh(round, pink, 0, s * .15, -.18, .03, .11, .24, tail); fin.rotation.x = s * .6; }
  const creatures = { bird, butterfly, fish }; let time = 0;
  const chalk = {
    creatures, /** The picture, how much of it is drawn 0..1, how much of it is still on the board 0..1. */ picture: 'bird', drawn: 0, there: 1,
    /** Shows the living creature `size` 0..1 at a place, or hides it. */
    fly(size, position, yaw, roll = 0) { for (const [key, object] of Object.entries(creatures)) { const on = key === chalk.picture && size > .01; object.visible = on; if (on) { object.scale.setScalar(size); object.position.set(...position); object.rotation.set(0, yaw, roll); } } },
    update(dt) {
      time += dt; const list = points[chalk.picture]; for (let i = 0; i < BEADS; i++) { const s = Math.max(.001, smooth((chalk.drawn * 1.03 - i / BEADS) * 40) * smooth(chalk.there)); beads.setMatrixAt(i, matrix.makeScale(s, s, s * .5).setPosition(x + list[i][0], y + list[i][1], z)); } beads.instanceMatrix.needsUpdate = true;
      for (const { one, s } of wings.bird) one.rotation.z = s * (.15 + .55 * Math.sin(time * 7.5)); for (const { one, s } of wings.butterfly) one.rotation.z = s * (.45 + .6 * Math.sin(time * 6.5)); for (const { one, s } of wings.fish) one.rotation.z = s * (-.4 + .4 * Math.sin(time * 6)); tail.rotation.y = .5 * Math.sin(time * 6);
    },
    reset() { time = 0; Object.assign(chalk, { picture: 'bird', drawn: 0, there: 1 }); chalk.fly(0); chalk.update(0); },
  };
  chalk.reset();
  return chalk;
}
