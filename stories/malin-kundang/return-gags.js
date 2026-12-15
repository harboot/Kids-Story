import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createActionClock, hold } from '../../core/story-timeline.js';

export function createReturnGags(THREE, scene, kit, sound) {
  const { mesh, box, round, facet, matte } = kit;
  const wood = matte(0x9f7150), dark = matte(0x604b48), brass = matte(0xd6a456);
  const barrel = addGroup(THREE, scene, 'Pufferfish barrel', 2.87, 0, -.76);
  mesh(new THREE.CylinderGeometry(.35, .29, .65, 12), wood, 0, .325, 0, 1, 1, 1, barrel);
  for (const y of [.16, .49]) mesh(new THREE.CylinderGeometry(.358, .358, .055, 12), dark, 0, y, 0, 1, 1, 1, barrel);
  const lid = addGroup(THREE, barrel, 'Barrel lid', 0, .665, -.29);
  mesh(new THREE.CylinderGeometry(.356, .356, .059, 12), wood, 0, 0, .29, 1, 1, 1, lid);
  const puffer = addGroup(THREE, barrel, 'Surprise pufferfish', 0, .68, 0);
  const fish = matte(0xe2a45c);
  mesh(round, fish, 0, 0, 0, .235, .199, .21, puffer);
  mesh(facet, fish, 0, 0, -.24, .115, .104, .089, puffer);
  for (const side of [-1, 1]) {
    mesh(round, matte(0xffecd1), side * .101, .057, .16, .064, .073, .049, puffer);
    mesh(round, dark, side * .103, .057, .202, .024, .032, .018, puffer);
  }
  for (let i = 0; i < 7; i++) {
    const a = i * Math.PI * 2 / 7;
    mesh(facet, fish, .199 * Math.cos(a), .166, .16 * Math.sin(a), .07, .073, .064, puffer);
  }

  const hat = addGroup(THREE, scene, 'Gull and straw hat', -3.86, 0, 1.16);
  const brim = addGroup(THREE, hat, 'Stolen straw hat', 0, .075, 0);
  mesh(new THREE.CylinderGeometry(.32, .34, .044, 12), brass, 0, 0, 0, 1, 1, 1, brim);
  mesh(new THREE.CylinderGeometry(.13, .16, .115, 12), brass, 0, .063, 0, 1, 1, 1, brim);
  const gull = addGroup(THREE, hat, 'Hat stealing gull', .41, .23, -.11);
  const white = matte(0xf0e6d8);
  mesh(round, white, 0, 0, 0, .125, .137, .25, gull);
  mesh(round, white, 0, .104, .14, .094, .101, .094, gull);
  mesh(facet, brass, 0, .089, .248, .053, .037, .069, gull);
  const wings = [-1, 1].map(side => {
    const wing = addGroup(THREE, gull, 'Gull wing', .075 * side, .037, -.03);
    mesh(facet, matte(0xcdc8c4), side * .15, 0, 0, .205, .038, .103, wing);
    return wing;
  });

  const bell = addGroup(THREE, scene, 'Hiccup bell stand', 1.35, 0, 1.13);
  mesh(box, wood, 0, .66, 0, .12, 1.32, .13, bell);
  mesh(box, wood, .21, 1.28, 0, .5, .092, .1, bell);
  const cup = addGroup(THREE, bell, 'Hiccup bell', .35, 1.23, 0);
  mesh(new THREE.CylinderGeometry(.11, .20, .24, 12, 1, true), brass, 0, -.153, 0, 1, 1, 1, cup);
  mesh(round, dark, 0, -.28, 0, .038, .049, .038, cup);
  const pop = addGroup(THREE, bell, 'Bell hiccup stars', .38, 1.13, 0);
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5;
    mesh(facet, brass, .37 * Math.cos(a), .37 * Math.sin(a), .06, .039, .074, .041, pop);
  }

  const actions = [
    ['puffer-barrel', barrel, 'pufferPop', .47, (t, w) => {
      lid.rotation.x = -1.63 * w;
      puffer.visible = w > .04;
      puffer.position.y = .61 + .54 * w;
      puffer.scale.setScalar(.44 + w * (.92 + .16 * Math.sin(t * 9)));
    }],
    ['gull-hat', hat, 'gullHat', .26, (t, w) => {
      gull.position.set(.41 - .41 * w + .31 * w * Math.sin(t * 4), .23 + .87 * w, -.11 + .11 * w);
      gull.rotation.y = .72 * w * Math.sin(t * 5);
      wings.forEach((wing, i) => { wing.rotation.z = (i ? -1 : 1) * w * .91 * Math.sin(t * 7.4); });
      brim.position.set(gull.position.x * w, .075 + .87 * w, 0);
      brim.rotation.z = .37 * w * Math.sin(t * 8);
    }],
    ['hiccup-bell', bell, 'bellHiccups', 1.03, (t, w) => {
      cup.rotation.z = .69 * w * Math.sin(t * 9);
      const burst = w * Math.sin(t * 9) ** 4;
      pop.visible = burst > .035;
      pop.scale.setScalar(.67 + .63 * burst);
    }],
  ].map(([id, object, cue, y, pose]) => ({
    id, object, cue, pose, clock: createActionClock(2.55), hit: createHitBox(THREE, object, { y, radius: .48 }),
  }));
  return {
    targets: actions.map(({ id, object, cue, clock, hit }) => ({
      id, object, hit, onTap() { if (!clock.active) { clock.start(); sound(cue); } },
    })),
    update(dt) {
      for (const { clock, pose } of actions) {
        const t = clock.update(dt);
        pose(t, hold(t, [0, 1.98], .44));
      }
    },
    reset() {
      for (const { clock, pose } of actions) { clock.reset(); pose(0, 0); }
    },
  };
}
