import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createActionClock, hold } from '../../core/story-timeline.js';
import { createLean } from './held-props.js';

// Ibu's kitchen in the yard (scene 7): a stone stove (tungku) with a clay pot, a low
// table with a banana leaf on it, and the cat that smells the food.
export const KITCHEN = Object.freeze({ stove: [2.2, .85], table: [1, .85], stump: [1.63, .98], leaf: [1.03, .665, .82], cat: [1.65, 1.8] });

function steamPuffs(THREE, kit, parent, count, size) {
  return Array.from({ length: count }, (_, i) => {
    const puff = kit.mesh(kit.round, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }), 0, 0, 0, size, size, size, parent);
    puff.name = 'Steam';
    puff.userData.offset = i / count;
    return puff;
  });
}
function drift(puffs, time, amount, rise, size) {
  for (const puff of puffs) {
    const u = (time * .38 + puff.userData.offset) % 1;
    puff.position.set(.09 * Math.sin(time * 1.4 + u * 5), rise * u, .05 * Math.cos(time + u * 4));
    puff.scale.setScalar(size * (.5 + u));
    puff.material.opacity = .5 * amount * Math.sin(Math.PI * u);
    puff.visible = amount > .01;
  }
}

export function createStove(THREE, scene, kit, sound) {
  const { mesh, matte, box, round, facet } = kit;
  const stove = addGroup(THREE, scene, 'Stone stove', KITCHEN.stove[0], 0, KITCHEN.stove[1]);
  const stone = [0x857b70, 0x978c7f].map(matte), clay = matte(0xa3573a), rim = matte(0x7f4130);
  mesh(new THREE.CylinderGeometry(.5, .54, .05, 12), matte(0x6d5f52), 0, .025, 0, 1, 1, 1, stove);
  for (let i = 0; i < 6; i++) {
    if (i === 1) continue; // the mouth of the stove, open toward the yard
    const a = i * Math.PI / 3 + .52;
    mesh(facet, stone[i % 2], .33 * Math.cos(a), .2, .33 * Math.sin(a), .17, .23, .17, stove);
  }
  for (const [x, turn] of [[-.09, .4], [.05, -.3], [.14, .2]]) {
    const log = mesh(new THREE.CylinderGeometry(.04, .045, .55, 6), matte(0x6b4830), x, .09, .3, 1, 1, 1, stove);
    log.rotation.set(Math.PI / 2, 0, turn);
  }
  const fire = addGroup(THREE, stove, 'Stove fire', 0, .06, .1);
  const flames = [[-.1, .2, 0xff7a2f], [.09, .18, 0xff8f36], [0, .27, 0xffb43d], [.01, .16, 0xffe07a]].map(([x, h, color], i) => {
    const flame = addGroup(THREE, fire, 'Flame', x, 0, .02 * i);
    mesh(facet, new THREE.MeshBasicMaterial({ color }), 0, h * .7, 0, .075, h, .06, flame);
    return flame;
  });
  const pot = addGroup(THREE, stove, 'Clay pot', 0, .4, 0);
  mesh(round, clay, 0, .17, 0, .33, .22, .33, pot);
  mesh(new THREE.CylinderGeometry(.3, .27, .1, 14, 1, true), new THREE.MeshLambertMaterial({ color: 0x7f4130, side: THREE.DoubleSide, flatShading: true }), 0, .36, 0, 1, 1, 1, pot);
  for (const side of [-1, 1]) mesh(box, rim, side * .33, .27, 0, .1, .05, .12, pot);
  mesh(new THREE.CylinderGeometry(.275, .275, .02, 14), matte(0xc4502c), 0, .375, 0, 1, 1, 1, pot);
  const bubbles = addGroup(THREE, pot, 'Bubbling curry', 0, .385, 0);
  const pops = [[.12, .05], [-.1, .1], [.02, -.13], [-.15, -.06]].map(([x, z], i) => {
    const pop = mesh(round, matte(i % 2 ? 0xe07a3a : 0xd8622f), x, 0, z, .045, .035, .045, bubbles);
    pop.name = 'Curry bubble';
    return pop;
  });
  const steam = steamPuffs(THREE, kit, addGroup(THREE, pot, 'Pot steam', 0, .5, 0), 4, .1);
  const flare = createActionClock(2.3);
  let time = 0;
  return {
    id: 'stove', object: stove, hit: createHitBox(THREE, stove, { radius: .62, y: .45 }),
    onTap() { if (!flare.active) flare.start(); sound('sizzle'); },
    update(dt, cooking = 0) {
      time += dt;
      const t = flare.update(dt), hot = t < 0 ? 0 : hold(t, [0, 1.7], .4), heat = Math.min(1.6, .55 + .3 * cooking + .8 * hot);
      flames.forEach((flame, i) => {
        flame.scale.set(.8 + .3 * heat, heat * (1 + .16 * Math.sin(time * 7 + i * 1.7)), 1);
        flame.rotation.z = .1 * Math.sin(time * 5 + i * 2.1);
      });
      pops.forEach((pop, i) => { pop.scale.setScalar(.018 + .035 * (.5 + .5 * Math.sin(time * (3 + i * .4) + i * 1.9)) * (.7 + .6 * Math.max(cooking, hot))); });
      pot.rotation.z = .035 * hot * Math.sin(time * 9);
      drift(steam, time, Math.min(1, .45 + .4 * cooking + .5 * hot), .75, .13);
    },
    reset() { flare.reset(); time = 0; this.update(0); },
  };
}

/** The table with the leaf: `fold(filled, folded)` puts the food on it and wraps it up. */
export function createLeafTable(THREE, scene, kit) {
  const { mesh, matte, box, round } = kit;
  const table = addGroup(THREE, scene, 'Low kitchen table', KITCHEN.table[0], 0, KITCHEN.table[1]);
  const wood = matte(0xa5794f), leg = matte(0x7a5038);
  mesh(box, wood, 0, .61, 0, .84, .07, .52, table);
  for (const x of [-.35, .35]) for (const z of [-.19, .19]) mesh(box, leg, x, .29, z, .07, .58, .07, table);
  mesh(box, matte(0x6f9f45), .33, .655, .14, .13, .02, .2, table);
  mesh(new THREE.CylinderGeometry(.19, .21, .38, 10), leg, KITCHEN.stump[0], .19, KITCHEN.stump[1], 1, 1, 1);
  const leaf = addGroup(THREE, scene, 'Open banana leaf', ...KITCHEN.leaf);
  const green = matte(0x5f9a45), pale = matte(0x7fb457);
  mesh(box, pale, 0, 0, 0, .32, .014, .34, leaf);
  const flaps = [-1, 1].map(side => {
    const flap = addGroup(THREE, leaf, 'Leaf flap', side * .16, 0, 0);
    mesh(box, green, side * .12, 0, 0, .24, .014, .34, flap);
    mesh(box, pale, side * .12, .009, 0, .24, .006, .03, flap);
    return { flap, side };
  });
  const food = addGroup(THREE, leaf, 'Rice and curry', 0, .01, 0);
  mesh(round, matte(0xfbf6e6), 0, .03, 0, .13, .07, .11, food);
  mesh(round, matte(0xc4502c), .03, .08, .01, .08, .035, .07, food);
  mesh(round, matte(0x6f9f45), -.05, .085, -.02, .03, .015, .03, food);
  return {
    leaf,
    fold(filled, folded) {
      food.visible = filled > .02;
      food.scale.setScalar(Math.max(.02, filled));
      for (const { flap, side } of flaps) flap.rotation.z = side * 2.35 * folded;
    },
  };
}

/** The wooden bowl that carries the curry from the pot to the leaf. */
export function createBowl(THREE, scene, kit) {
  const { mesh, matte } = kit;
  const bowl = addGroup(THREE, scene, 'Wooden bowl');
  mesh(new THREE.CylinderGeometry(.15, .09, .1, 12), matte(0x8a5a35), 0, .05, 0, 1, 1, 1, bowl);
  const curry = mesh(new THREE.CylinderGeometry(.13, .13, .02, 12), matte(0xc4502c), 0, .1, 0, 1, 1, 1, bowl);
  curry.name = 'Curry in the bowl';
  return { bowl, curry };
}

/** The stirring spoon: `hold(hand, amount, stroke)` moves it between the pot rim and her hand. */
export function createSpoon(THREE, scene, kit) {
  const { mesh, matte, round } = kit;
  const spoon = addGroup(THREE, scene, 'Stirring spoon');
  mesh(new THREE.CylinderGeometry(.018, .022, .72, 6), matte(0xc79f68), 0, .38, 0, 1, 1, 1, spoon);
  mesh(round, matte(0xc79f68), 0, .02, 0, .06, .035, .06, spoon);
  const lean = createLean(THREE, spoon), foot = new THREE.Vector3(), tip = new THREE.Vector3();
  const [x, z] = KITCHEN.stove, restTip = new THREE.Vector3(x + .35, 1.3, z - .1);
  return (hand, amount, stroke) => {
    foot.set(x + .13 * amount * Math.sin(stroke), .74, z + .1 * amount * Math.cos(stroke));
    lean(foot, tip.copy(restTip).lerp(hand, amount));
  };
}

export function createCat(THREE, scene, kit, sound) {
  const { mesh, matte, round, facet, box } = kit;
  const cat = addGroup(THREE, scene, 'Ginger cat', KITCHEN.cat[0], 0, KITCHEN.cat[1], .5);
  cat.scale.setScalar(1.35);
  const fur = matte(0xdc8b45), stripe = matte(0xb9682d), cream = matte(0xf7e6cb), dark = matte(0x3a2c28);
  const body = addGroup(THREE, cat, 'Cat body');
  mesh(round, fur, 0, .17, -.03, .13, .18, .15, body);
  mesh(round, cream, 0, .17, .075, .075, .12, .05, body);
  for (const y of [.18, .26]) mesh(box, stripe, 0, y, -.155, .15, .025, .04, body);
  for (const side of [-1, 1]) {
    mesh(round, fur, side * .09, .07, -.03, .07, .08, .11, body);
    mesh(round, cream, side * .055, .025, .13, .035, .028, .05, body);
    mesh(box, fur, side * .055, .11, .1, .045, .18, .05, body);
  }
  const head = addGroup(THREE, body, 'Cat head', 0, .39, .04);
  mesh(round, fur, 0, 0, 0, .12, .1, .105, head);
  mesh(round, cream, 0, -.03, .08, .055, .04, .04, head);
  mesh(facet, matte(0xd97a78), 0, -.012, .118, .014, .01, .01, head);
  for (const side of [-1, 1]) {
    mesh(facet, fur, side * .07, .1, -.005, .04, .06, .025, head);
    mesh(round, dark, side * .045, .015, .095, .015, .02, .01, head);
  }
  const tail = addGroup(THREE, cat, 'Cat tail', 0, .06, -.16);
  for (let i = 0; i < 4; i++) mesh(round, i % 2 ? stripe : fur, .02 * i, .03 + .075 * i, -.06 - .03 * i, .035, .055, .035, tail);
  const beg = createActionClock(2.2);
  let time = 0;
  return {
    id: 'kitchen-cat', object: cat, hit: createHitBox(THREE, cat, { radius: .36, y: .26 }),
    onTap() { if (!beg.active) beg.start(); sound('meow'); },
    update(dt, smell = 0) {
      time += dt;
      const t = beg.update(dt), w = t < 0 ? 0 : hold(t, [0, 1.6], .4);
      body.position.y = .1 * w * (.6 + .4 * Math.sin(Math.max(0, t) * 5));
      body.rotation.x = -.28 * w;
      head.rotation.x = -.2 * smell - .15 * w + .05 * Math.sin(time * 1.7);
      head.rotation.z = .16 * Math.sin(time * .8) * (1 - w) + .2 * w;
      tail.rotation.z = (.22 + .15 * w) * Math.sin(time * 2.1);
    },
    reset() { beg.reset(); time = 0; this.update(0); },
  };
}

/** The good smell that rises from the finished parcel. */
export function createAroma(THREE, parent, kit) {
  const puffs = steamPuffs(THREE, kit, addGroup(THREE, parent, 'Parcel aroma', 0, .08, 0), 3, .05);
  return (time, amount) => drift(puffs, time, amount, .42, .06);
}
