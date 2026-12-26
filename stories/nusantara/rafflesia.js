import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, approach, createInstances, createReaction, lambert } from './props.js';

// The Rafflesia (Rafflesia arnoldii): five thick red-brown lobes with pale spots round a deep
// cup with a spiky disc in it. No stem and no leaves: it grows out of a vine on the forest
// floor, first as a round bud. Drawn a little larger than life (the real one is up to 1 m wide).
const LOBES = 5, FLIES = 12;

/**
 * `flower.bloom` 0 (a bud) .. 1 (wide open), `flower.smell` 0..1 (how much of it drifts up),
 * `flower.swarm` 0..1 brings the flies from the flower to `around` ({ x, y, z }).
 * `ground: false` leaves out the forest floor under it (the mound, vine and buds).
 */
export function createRafflesia(THREE, scene, kit, { x, z, sound, ground = true, size = 1 }) {
  const { mesh, round, box, matte } = kit, red = matte(0xc8402c), deep = matte(0x9a2a24), pale = matte(0xf6c8a0), dark = matte(0x4a1420), brown = matte(0x5a3a2c), moss = matte(0x5a9a48), bark = matte(0x7a5a40);
  const object = addGroup(THREE, scene, 'Rafflesia', x, 0, z);
  object.scale.setScalar(size);
  // A mossy mound with the host vine lying over it, and two small buds on the vine.
  if (ground) {
    mesh(round, moss, 0, -.12, -.1, 1.75, .5, 1.45, object); for (let i = 0; i < 9; i++) mesh(round, matte(i % 2 ? 0x6aac54 : 0x4c8a40), Math.sin(i * 2.4) * 1.35, .1, Math.cos(i * 2.4) * 1.05, .3, .16, .26, object);
    const vine = new THREE.CatmullRomCurve3([[-3.1, .05, .3], [-1.9, .24, .75], [-.7, .36, .2], [.5, .4, -.5], [1.7, .26, -.7], [2.6, .1, -1.6]].map(p => new THREE.Vector3(...p)));
    mesh(new THREE.TubeGeometry(vine, 40, .11, 7), bark, 0, 0, 0, 1, 1, 1, object);
    for (const [bx, by, bz, r] of [[-1.75, .36, .85, .26], [1.75, .36, -.45, .2]]) { mesh(round, brown, bx, by - .05, bz, r * 1.05, r * .7, r * 1.05, object); mesh(round, red, bx, by + .08, bz, r, r * .95, r, object); for (let i = 0; i < 5; i++) mesh(round, deep, bx + Math.sin(i / 5 * TAU) * r * .8, by + .1, bz + Math.cos(i / 5 * TAU) * r * .8, r * .12, r * .7, r * .12, object); }
  }

  const head = addGroup(THREE, object, 'Rafflesia flower', 0, .42, 0); head.rotation.x = .3; // tipped toward the reader
  for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * TAU; mesh(round, brown, Math.sin(a) * .42, -.02, Math.cos(a) * .42, .3, .1, .3, head); }
  const cup = addGroup(THREE, head, 'Rafflesia cup');
  mesh(new THREE.CylinderGeometry(.5, .36, .4, 20, 1, true), red, 0, .2, 0, 1, 1, 1, cup); mesh(new THREE.CylinderGeometry(.34, .34, .02, 18), dark, 0, .2, 0, 1, 1, 1, cup);
  mesh(new THREE.CylinderGeometry(.3, .52, .12, 20, 1, true), red, 0, .45, 0, 1, 1, 1, cup); mesh(new THREE.TorusGeometry(.3, .035, 6, 22).rotateX(Math.PI / 2), pale, 0, .51, 0, 1, 1, 1, cup); mesh(new THREE.CylinderGeometry(.29, .33, .28, 18, 1, true), lambert(THREE, 0x6a1c24, { side: THREE.BackSide }), 0, .36, 0, 1, 1, 1, cup);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mesh(round, pale, Math.sin(a) * .42, .47, Math.cos(a) * .42, .035, .022, .035, cup); }
  mesh(new THREE.CylinderGeometry(.2, .17, .05, 16), matte(0xe8784a), 0, .32, 0, 1, 1, 1, cup); for (let i = 0; i < 13; i++) { const r = i ? (i < 5 ? .075 : .15) : 0, a = i * 2.4; mesh(new THREE.ConeGeometry(.018, .09, 5), pale, Math.sin(a) * r, .385, Math.cos(a) * r, 1, 1, 1, cup); }
  const lobes = Array.from({ length: LOBES }, (_, i) => {
    const turn = addGroup(THREE, head, 'Lobe place', 0, .26, 0, i / LOBES * TAU), base = addGroup(THREE, turn, 'Lobe', 0, 0, .42), tip = addGroup(THREE, base, 'Lobe tip', 0, .02, .36);
    mesh(round, red, 0, 0, .2, .44, .085, .36, base); mesh(round, red, 0, 0, .1, .38, .08, .36, tip);
    for (const [px, pz, r] of [[-.2, .12, .055], [.17, .1, .06], [0, .27, .07], [-.3, .28, .045], [.3, .27, .05]]) for (const s of [-1, 1]) mesh(round, pale, px, s * .07, pz, r, .025, r, base);
    for (const [px, pz, r] of [[-.17, .12, .05], [.14, .16, .06], [0, .32, .045]]) for (const s of [-1, 1]) mesh(round, pale, px, s * .066, pz, r, .024, r, tip);
    return { base, tip, i };
  });
  // The smell, as pale green puffs, and the flies that love it.
  const puffs = createInstances(THREE, object, 'Smell', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xb8d468, { emissive: 0x4a5a20 }), 18);
  const bodies = createInstances(THREE, scene, 'Flies', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0x2a4a5a), FLIES), wings = createInstances(THREE, scene, 'Fly wings', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xf0f8ff), FLIES * 2);

  const react = createReaction(() => sound('squish'), { duration: 2.8 }), hit = createHitBox(THREE, object, { y: .75, radius: 1.35, name: 'Rafflesia hit area' });
  let time = 0, near = 0;
  const flower = {
    id: 'rafflesia', object, hit, bloom: 1, smell: .3, swarm: 0, around: { x: 0, y: 1.5, z: 0 }, onTap: react.onTap,
    update(dt) {
      time += dt; const nudge = react.step(dt), open = Math.max(0, flower.bloom - .4 * nudge), breath = .03 * Math.sin(time * 1.3);
      head.scale.setScalar(.62 + .38 * smooth(open)); cup.scale.setScalar(.8 + .2 * smooth(open));
      for (const { base, tip, i } of lobes) { // the lobes let go one after the other
        const mine = smooth(Math.max(0, Math.min(1, open * 1.5 - i * .125)));
        base.rotation.x = -1.5 * (1 - mine) + (.08 + breath) * mine; tip.rotation.x = -1.35 * (1 - mine) + (.32 + breath) * mine;
      }
      const smell = Math.min(1, flower.smell + .7 * nudge) * smooth((open - .5) * 2);
      for (let i = 0; i < 18; i++) { const u = (time * .22 + i / 18) % 1, a = i * 2.4 + time * .3, r = .15 + .8 * u; puffs.put(i, [Math.sin(a) * r, .95 + 2.3 * u, Math.cos(a) * r * .8 + .15], Math.max(.001, Math.sin(Math.PI * u) * .15 * smell)); }
      near = approach(near, flower.swarm, dt * .9); const to = smooth(near), { around } = flower, shown = smooth((flower.bloom - .6) * 2.5);
      for (let i = 0; i < FLIES; i++) {
        const a = time * (1.5 + .2 * (i % 4)) * (i % 2 ? 1 : -1) + i * 1.7, r = (.55 + .16 * (i % 5)) * (size + (1 - size) * to) + .5 * to, px = x + (around.x - x) * to + Math.sin(a) * r * (1 + .5 * to), py = 1.25 * size + (around.y - 1.25 * size) * to + .28 * Math.sin(time * 2.3 + i * 2) + .06 * (i % 6), pz = z + .2 + (around.z - z - .2) * to + Math.cos(a) * r, k = Math.max(.001, shown);
        bodies.put(i, [px, py, pz], [.035 * k, .035 * k, .055 * k], [0, a + Math.PI / 2, 0]);
        for (const s of [-1, 1]) wings.put(i * 2 + (s > 0 ? 1 : 0), [px + s * .035, py + .035, pz], [.045 * k, .008 * k, .028 * k], [0, a, s * (.5 + .5 * Math.sin(time * 26 + i))]);
      }
    },
    reset() { react.reset(); time = near = 0; flower.bloom = 1; flower.smell = .3; flower.swarm = 0; flower.update(0); },
  };
  flower.update(0);
  return flower;
}
