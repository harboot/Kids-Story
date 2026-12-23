import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { seededRandom } from '../../core/random.js';

// Inside Penny's brick house (scene 9, and the dinner of scene 10): a plank floor and
// rug, three little beds, a table with stools, a shelf of jars, a picture, a hanging
// lantern, a little iron stove with the soup pot, the wash tub full of soap foam in
// the fireplace, a clothesline of washing and a cat asleep in an armchair.
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const lambert = (THREE, color, extra = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra });

/**
 * The furniture and decoration (scenery, batched), in the house's own space: the
 * house sits at (x, z) and its inside spans ±innerW across and ±innerD deep.
 * With `dining` (scene 10) the round table gives way to a long dinner table laid with
 * bowls of soup, bread, cups of milk, flowers and Mother Pig's apple pie.
 * Returns the lantern's world position (for a warm light).
 */
export function createBrickInterior({ THREE, scene, kit }, { x, z, innerW = 3.35, innerD = 2.65, dining = false }) {
  const root = addGroup(THREE, scene, 'Brick house inside', x, 0, z);
  const random = seededRandom(19);
  const plank = [0xb88a5a, 0xa87a4c, 0xc49a68].map(c => lambert(THREE, c)), dark = lambert(THREE, 0x6a4a2c), wood = lambert(THREE, 0x9a6a3e);
  const cloth = [0xd84a4a, 0xf2c14e, 0x5a9ad8, 0x6ab86a, 0xf4f0e6].map(c => lambert(THREE, c)), plaster = lambert(THREE, 0xe8dcc4);
  const group = addGroup(THREE, root, 'Furniture');
  const { mesh, box, round } = kit;
  let pie = null;
  // Plank floor and a round rag rug.
  for (let k = 0; k < 14; k++) mesh(box, plank[k % 3], -innerW + (k + .5) * innerW * 2 / 14, .225, 0, innerW * 2 / 14 - .02, .03, innerD * 2, group);
  for (let k = 0; k < 3; k++) mesh(new THREE.CylinderGeometry(1.3 - k * .35, 1.3 - k * .35, .02, 18), cloth[k], -1.1, .245 + k * .005, .5, 1, 1, 1, group);
  // Three little beds along the back wall, with quilts and pillows.
  [-2.6, -1.7, -.8].forEach((bx, k) => {
    mesh(box, wood, bx, .35, -innerD + .7, .74, .26, 1.3, group);
    mesh(box, dark, bx, .62, -innerD + .1, .78, .6, .08, group);
    mesh(box, cloth[[0, 2, 3][k]], bx, .52, -innerD + .82, .76, .1, 1.08, group);
    mesh(box, cloth[4], bx, .55, -innerD + .24, .5, .12, .26, group);
  });
  if (dining) { // the long dinner table, a low bench in front, and the feast
    const tx = -.6, tz = .55, len = 3.6;
    mesh(box, wood, tx, .95, tz, len, .07, .95, group);
    for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mesh(box, dark, tx + lx * (len / 2 - .15), .58, tz + lz * .35, .1, .7, .1, group);
    mesh(box, cloth[0], tx, .992, tz, len - .2, .015, .7, group);
    for (let k = 0; k < 9; k++) mesh(box, cloth[4], tx - len / 2 + .3 + k * .375, .996, tz, .18, .016, .7, group); // a checked cloth
    mesh(box, wood, tx, .45, tz + .85, len - .6, .06, .3, group);
    for (const s of [-1, 1]) mesh(box, dark, tx + s * (len / 2 - .5), .22, tz + .85, .08, .42, .26, group);
    const bowls = [[-2.1, -.2], [-1.1, -.2], [-.1, -.2], [.85, .05], [-2.05, .25]];
    for (const [bx, bz] of bowls) {
      mesh(new THREE.CylinderGeometry(.16, .1, .1, 10), lambert(THREE, 0xf4ecd8), bx, 1.06, tz + bz, 1, 1, 1, group);
      mesh(new THREE.CylinderGeometry(.14, .14, .01, 10), lambert(THREE, 0xe8903a), bx, 1.1, tz + bz, 1, 1, 1, group);
      mesh(new THREE.CylinderGeometry(.04, .035, .09, 6), cloth[4], bx + .22, 1.05, tz + bz + .12, 1, 1, 1, group);
    }
    // The bread: a loaf and slices on a board; Mother Pig's apple pie; a jug and flowers.
    mesh(box, wood, -1.6, 1.01, tz + .2, .5, .03, .28, group);
    mesh(kit.round, lambert(THREE, 0xc8843a), -1.65, 1.1, tz + .2, .2, .1, .12, group);
    for (let k = 0; k < 3; k++) mesh(box, lambert(THREE, 0xf0d8a0), -1.4 + k * .05, 1.06, tz + .2, .03, .1, .12, group);
    pie = addGroup(THREE, root, 'Apple pie', -.55, 1.04, tz + .2); // its own group (not batched): Mother Pig carries it in (scene 10)
    mesh(new THREE.CylinderGeometry(.26, .22, .08, 14), lambert(THREE, 0xd8a050), 0, 0, 0, 1, 1, 1, pie);
    for (let k = -2; k <= 2; k++) { mesh(box, lambert(THREE, 0xb87830), k * .09, .05, 0, .03, .02, .44, pie); mesh(box, lambert(THREE, 0xb87830), 0, .05, k * .09, .44, .02, .03, pie); }
    mesh(new THREE.CylinderGeometry(.09, .12, .26, 8), lambert(THREE, 0x5a8ab8), .4, 1.13, tz + .2, 1, 1, 1, group);
    mesh(new THREE.CylinderGeometry(.06, .05, .16, 8), lambert(THREE, 0x8ac0e8), .05, 1.08, tz + .25, 1, 1, 1, group);
    for (let k = 0; k < 5; k++) mesh(kit.round, cloth[k % 4], .05 + Math.sin(k * 1.3) * .07, 1.22, tz + .25 + Math.cos(k * 1.3) * .07, .045, .045, .045, group);
  } else {
  // The table with a cloth, a jug and cups, and three stools.
  const tx = -1.1, tz = .5;
  mesh(new THREE.CylinderGeometry(.75, .75, .07, 16), wood, tx, .95, tz, 1, 1, 1, group);
  mesh(new THREE.CylinderGeometry(.12, .2, .7, 8), dark, tx, .58, tz, 1, 1, 1, group);
  mesh(new THREE.CylinderGeometry(.8, .8, .02, 16), cloth[4], tx, .995, tz, 1, 1, 1, group);
  mesh(new THREE.CylinderGeometry(.09, .12, .26, 8), lambert(THREE, 0x5a8ab8), tx + .2, 1.13, tz - .1, 1, 1, 1, group);
  for (let k = 0; k < 3; k++) mesh(new THREE.CylinderGeometry(.06, .05, .1, 8), cloth[k + 1], tx + Math.sin(k * 2.1 + 1) * .45, 1.06, tz + Math.cos(k * 2.1 + 1) * .45, 1, 1, 1, group);
  for (let k = 0; k < 3; k++) {
    const a = k * TAU / 3 + .5, sx = tx + Math.sin(a) * 1.05, sz = tz + Math.cos(a) * 1.05;
    mesh(new THREE.CylinderGeometry(.22, .22, .06, 10), wood, sx, .55, sz, 1, 1, 1, group);
    for (let l = 0; l < 3; l++) mesh(box, dark, sx + Math.sin(l * 2.1) * .14, .37, sz + Math.cos(l * 2.1) * .14, .04, .34, .04, group);
  }
  }
  // A shelf of jars and a little picture on the left wall, a clock on the back wall.
  mesh(box, dark, -innerW + .14, 2, -1.3, .28, .05, 1.4, group);
  for (let k = 0; k < 5; k++) mesh(new THREE.CylinderGeometry(.08, .08, .2 + random() * .12, 8), lambert(THREE, [0xd88a3a, 0xc84a3a, 0x8ab84a, 0xe8c84a, 0x6a9ac8][k]), -innerW + .14, 2.15, -1.85 + k * .26, 1, 1, 1, group);
  mesh(box, dark, -innerW + .03, 2.1, 1.2, .04, .7, .9, group);
  mesh(box, lambert(THREE, 0x8ac0e8), -innerW + .06, 2.1, 1.2, .02, .58, .78, group);
  mesh(new THREE.ConeGeometry(.22, .3, 4), lambert(THREE, 0x6a9a4a), -innerW + .08, 2.02, 1.2, 1, 1, 1, group).rotation.z = -Math.PI / 2;
  mesh(new THREE.CylinderGeometry(.22, .22, .06, 14).rotateX(Math.PI / 2), plaster, .6, 2.5, -innerD + .04, 1, 1, 1, group);
  mesh(box, dark, .6, 2.5, -innerD + .08, .03, .16, .02, group);
  mesh(box, dark, .65, 2.52, -innerD + .08, .1, .03, .02, group);
  // A beam across the room under the roof, with the lantern hanging from it.
  mesh(box, dark, 0, 3.3, 0, innerW * 2, .16, .2, group);
  mesh(box, dark, 0, 3.05, 0, .02, .5, .02, group);
  mesh(new THREE.CylinderGeometry(.12, .16, .3, 6), lambert(THREE, 0xffe0a0, { emissive: 0xffb050, emissiveIntensity: .8 }), 0, 2.7, 0, 1, 1, 1, group);
  mesh(new THREE.ConeGeometry(.2, .14, 6), dark, 0, 2.92, 0, 1, 1, 1, group);
  // The little iron stove beside the fireplace (the soup pot sits on it).
  const stove = [innerW - .5, 1.9];
  mesh(box, lambert(THREE, 0x3a3a40), stove[0], .62, stove[1], .8, .8, .8, group);
  mesh(box, lambert(THREE, 0x2a2a30), stove[0], 1.05, stove[1], .9, .06, .9, group);
  mesh(box, lambert(THREE, 0xff8a3a, { emissive: 0xff6a20, emissiveIntensity: .6 }), stove[0] - .41, .5, stove[1], .02, .22, .4, group);
  for (const [lx, lz] of [[-.32, -.32], [.32, -.32], [-.32, .32], [.32, .32]]) mesh(box, lambert(THREE, 0x2a2a30), stove[0] + lx, .26, stove[1] + lz, .08, .12, .08, group);
  // A broom and a mop leaning in the corner, and a basket of logs by the fireplace.
  for (const [bx, bz, c] of [[-innerW + .25, -innerD + .3, 0xc89a4a], [-innerW + .4, -innerD + .25, 0xe8e0d0]]) {
    const handle = mesh(new THREE.CylinderGeometry(.025, .025, 1.6, 5), wood, bx, 1, bz, 1, 1, 1, group);
    handle.rotation.z = .2;
    mesh(new THREE.ConeGeometry(.16, .4, 6), lambert(THREE, c), bx - .14, .4, bz, 1, 1, 1, group);
  }
  mesh(new THREE.CylinderGeometry(.3, .26, .3, 10), lambert(THREE, 0xa8804a), innerW - .45, .38, -2.25, 1, 1, 1, group);
  for (let k = 0; k < 4; k++) mesh(new THREE.CylinderGeometry(.07, .07, .5, 6).rotateZ(Math.PI / 2), dark, innerW - .45, .52 + (k % 2) * .1, -2.35 + k * .07, 1, 1, 1, group);
  batchStaticMeshes(THREE, group);
  root.updateWorldMatrix(true, true);
  return {
    root,
    lantern: root.localToWorld(new THREE.Vector3(0, 2.6, 0)),
    stove: root.localToWorld(new THREE.Vector3(stove[0], 1.08, stove[1])),
    pie, // with `dining`: Mother Pig's apple pie on the table (a group of its own)
  };
}

/**
 * The wash tub full of soap foam (in the fireplace, right under the chimney). Taps:
 * the foam swells and bubbles float up; `plop()` is Wolfie landing in it: a big
 * splash of foam and bubbles. `rim` is the world height of its rim.
 */
export function createSoapTub({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { x, z, bubbles, splash }) {
  const root = addGroup(THREE, scene, 'Soap tub', x, .27, z);
  const wood = lambert(THREE, 0xb8864e), hoop = lambert(THREE, 0x6a6a72), foamWhite = lambert(THREE, 0xffffff), foamBlue = lambert(THREE, 0xe4f2ff);
  const body = addGroup(THREE, root, 'Tub body');
  const R = .72, H = .62;
  for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, stave = kit.mesh(kit.box, wood, Math.sin(a) * R, H / 2, Math.cos(a) * R, .26, H, .07, body); stave.rotation.y = a; }
  kit.mesh(new THREE.CylinderGeometry(R - .05, R - .05, .06, 16), wood, 0, .04, 0, 1, 1, 1, body);
  for (const y of [.12, H - .1]) kit.mesh(new THREE.TorusGeometry(R + .04, .025, 4, 20).rotateX(Math.PI / 2), hoop, 0, y, 0, 1, 1, 1, body);
  batchStaticMeshes(THREE, body);
  const foam = addGroup(THREE, root, 'Soap foam', 0, H - .05, 0);
  const random = seededRandom(23);
  for (let k = 0; k < 14; k++) { const a = random() * TAU, r = random() * R * .8, s = .22 + random() * .16; kit.mesh(kit.round, k % 3 ? foamWhite : foamBlue, Math.sin(a) * r, random() * .14, Math.cos(a) * r, s, s * .8, s, foam); }
  const hit = createHitBox(THREE, root, { radius: .95, y: .55, name: 'soap-tub hit area' });
  let swell = 0, burst = 0, emitClock = 0;
  const reaction = createTapReaction({ duration: 2.2, variations: 1, apply(t) { swell = hold(t, 0, .7); }, rest() { swell = 0; } });
  const at = new THREE.Vector3();
  const top = () => root.localToWorld(at.set(0, H + .1, 0));
  return {
    id: 'soap-tub', object: root, hit, rim: .27 + H,
    onTap() { reaction.trigger(); sound('bubbles'); bubbles?.emit(top(), { amount: 10, spread: .5, speed: .8, size: .09 }); },
    /** Wolfie lands in the tub: plop! */
    plop() { burst = 1; sound('plop'); splash?.emit(top(), { amount: 40, spread: .7, speed: 2.6, size: .09 }); bubbles?.emit(top(), { amount: 18, spread: .6, speed: 1, size: .1 }); },
    update(dt) {
      reaction.update(dt);
      burst = Math.max(0, burst - dt * .8);
      const calm = reducedMotion() ? .4 : 1, grow = 1 + (.35 * swell + .5 * Math.sin(Math.PI * burst)) * calm;
      foam.scale.set(grow, 1 + (.8 * swell + 1.2 * Math.sin(Math.PI * burst)) * calm, grow);
      emitClock -= dt;
      if (swell > .3 && emitClock <= 0) { emitClock = .25; bubbles?.emit(top(), { amount: 2, spread: .5, speed: .7, size: .08 }); }
    },
    reset() { reaction.reset(); burst = 0; },
  };
}

/** The clothesline across the room, with washing pegged on it. Taps: the washing swings; then it flaps one after another. */
export function createWashing({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { x, z, from = -3.2, to = .4, y = 2.45 }) {
  const root = addGroup(THREE, scene, 'Washing line', x, 0, z);
  const line = kit.mesh(kit.box, lambert(THREE, 0xe8e0d0), (from + to) / 2, y, 0, to - from, .02, .02, root);
  line.name = 'Line';
  const colors = [0xd84a4a, 0xf2c14e, 0x5a9ad8, 0x6ab86a, 0xf4a0c0, 0xf4f0e6];
  const count = 6, items = [];
  for (let k = 0; k < count; k++) {
    const px = from + (k + .5) * (to - from) / count, pivot = addGroup(THREE, root, 'Washing', px, y, 0);
    const shirt = k % 2 === 0, w = shirt ? .42 : .3, h = shirt ? .5 : .34;
    kit.mesh(kit.box, lambert(THREE, colors[k]), 0, -h / 2, 0, w, h, .02, pivot);
    if (shirt) for (const s of [-1, 1]) kit.mesh(kit.box, lambert(THREE, colors[k]), s * .26, -.1, 0, .14, .16, .02, pivot);
    kit.mesh(kit.box, lambert(THREE, 0x8a6a4a), 0, .02, 0, .03, .08, .04, pivot);
    items.push({ pivot, k });
  }
  const hit = new THREE.Mesh(new THREE.BoxGeometry(to - from, .8, .5), new THREE.MeshBasicMaterial({ visible: false }));
  hit.name = 'clothesline hit area';
  hit.position.set((from + to) / 2, y - .3, 0);
  root.add(hit);
  let swing = 0, flap = 0, clock = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 2, apply(t, v) { swing = v ? 0 : hold(t, 0, .8); flap = v ? t : 0; }, rest() { swing = 0; flap = 0; } });
  return {
    id: 'clothesline', object: root, hit,
    onTap() { reaction.trigger(); sound('washing'); },
    update(dt) {
      reaction.update(dt);
      clock += dt * 4;
      const calm = reducedMotion() ? .4 : 1;
      for (const { pivot, k } of items) {
        const wave = flap ? Math.sin(Math.PI * Math.max(0, Math.min(1, (flap - k * .1) / .4))) : 0;
        pivot.rotation.x = (Math.sin(clock + k * .7) * .35 * swing + wave * .6 + Math.sin(clock * .4 + k) * .03) * calm;
      }
    },
    reset() { reaction.reset(); },
  };
}

/** The soup pot on the stove. Taps: the lid bobs and a puff of steam rises; then it bubbles. */
export function createSoupPot({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false, sparkles }, { x, y, z, fire = false }) {
  const root = addGroup(THREE, scene, 'Soup pot', x, y, z);
  const iron = lambert(THREE, 0x3a3a44);
  kit.mesh(new THREE.CylinderGeometry(.32, .26, .36, 12), iron, 0, .18, 0, 1, 1, 1, root);
  for (const s of [-1, 1]) kit.mesh(new THREE.TorusGeometry(.08, .02, 4, 8, Math.PI), iron, s * .34, .3, 0, 1, 1, 1, root).rotation.y = s * Math.PI / 2;
  kit.mesh(new THREE.CylinderGeometry(.3, .3, .02, 12), lambert(THREE, 0xe8a03a), 0, .33, 0, 1, 1, 1, root);
  const lid = addGroup(THREE, root, 'Pot lid', 0, .37, 0);
  const flames = [];
  if (fire) { // on the hearth: logs and a little fire under it, and an iron stand
    root.position.y += .3;
    for (const s of [-1, 1]) kit.mesh(new THREE.CylinderGeometry(.06, .06, .6, 6).rotateZ(Math.PI / 2), lambert(THREE, 0x5a3a22), 0, -.24, s * .1, 1, 1, 1, root).rotation.y = s * .5;
    for (const [lx, lz] of [[-.25, -.25], [.25, -.25], [-.25, .25], [.25, .25]]) kit.mesh(kit.box, iron, lx, -.12, lz, .03, .3, .03, root);
    for (let k = 0; k < 3; k++) flames.push(kit.mesh(new THREE.ConeGeometry(.08 - k * .015, .26, 5), lambert(THREE, [0xff8a2a, 0xffb43a, 0xffe07a][k], { emissive: [0xff5a10, 0xff8a20, 0xffc040][k], emissiveIntensity: .9 }), (k - 1) * .08, -.12, (k % 2) * .05, 1, 1, 1, root));
  }
  let flicker = x;
  kit.mesh(new THREE.CylinderGeometry(.33, .33, .04, 12), iron, 0, 0, 0, 1, 1, 1, lid);
  kit.mesh(kit.round, iron, 0, .05, 0, .05, .04, .05, lid);
  // A wide tap area: the pot itself is small, up on the stove.
  const hit = createHitBox(THREE, root, { radius: .7, y: .2, name: 'soup-pot hit area' });
  let bob = 0, steamed = false;
  const reaction = createTapReaction({ duration: 2, variations: 1, apply(t) { bob = pulse(t); }, rest() { bob = 0; } });
  const at = new THREE.Vector3();
  return {
    id: 'soup-pot', object: root, hit,
    onTap() { steamed = false; reaction.trigger(); sound('potLid'); },
    update(dt) {
      reaction.update(dt);
      flicker += dt * 8;
      flames.forEach((flame, k) => flame.scale.set(1, .8 + .25 * Math.sin(flicker + k * 2), 1));
      lid.position.y = .37 + bob * .14 * (reducedMotion() ? .4 : 1);
      lid.rotation.z = bob * .2;
      if (bob > .5 && !steamed && sparkles) { steamed = true; sparkles.emit(root.localToWorld(at.set(0, .6, 0)), { amount: 10, spread: .25, speed: .6, size: .12, life: 1.6, tint: 0xf4f4f4 }); }
    },
    reset() { reaction.reset(); },
  };
}

/** A little ginger cat curled up asleep in an armchair. Taps: she wakes, stretches and yawns; then her tail swishes and she purrs. */
export function createCat({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0 }) {
  const root = addGroup(THREE, scene, 'Cat in an armchair', x, 0, z, yaw);
  const chair = addGroup(THREE, root, 'Armchair');
  const cover = lambert(THREE, 0x7a4a8a), legs = lambert(THREE, 0x5a3a22);
  kit.mesh(kit.box, cover, 0, .5, 0, .95, .3, .85, chair);
  kit.mesh(kit.box, cover, 0, 1.05, -.36, .95, .9, .2, chair);
  for (const s of [-1, 1]) kit.mesh(kit.box, cover, s * .42, .78, 0, .16, .3, .85, chair);
  for (const [lx, lz] of [[-.4, -.35], [.4, -.35], [-.4, .35], [.4, .35]]) kit.mesh(kit.box, legs, lx, .18, lz, .08, .36, .08, chair);
  const ginger = lambert(THREE, 0xf09a3a), white = lambert(THREE, 0xfff4e6), dark = lambert(THREE, 0x2a2224);
  const cat = addGroup(THREE, root, 'Cat', 0, .66, .05);
  const body = kit.mesh(kit.round, ginger, 0, .1, 0, .24, .15, .18, cat);
  const head = addGroup(THREE, cat, 'Cat head', .2, .14, .05);
  kit.mesh(kit.round, ginger, 0, 0, 0, .12, .11, .11, head);
  kit.mesh(kit.round, white, .08, -.03, 0, .05, .04, .06, head);
  for (const s of [-1, 1]) { kit.mesh(new THREE.ConeGeometry(.04, .08, 4), ginger, 0, .11, s * .06, 1, 1, 1, head); kit.mesh(kit.round, dark, .1, .03, s * .045, .012, .012, .012, head); }
  const tail = addGroup(THREE, cat, 'Cat tail', -.2, .08, 0);
  kit.mesh(new THREE.CylinderGeometry(.03, .025, .32, 5), ginger, 0, .16, 0, 1, 1, 1, tail);
  tail.rotation.x = 1.3;
  const hit = createHitBox(THREE, root, { radius: .75, y: .7, name: 'cat hit area' });
  let stretch = 0, swish = 0, breathe = x, wag = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 2, apply(t, v) { stretch = v ? 0 : hold(t, 0, .78); swish = v ? hold(t, 0, .8) : 0; }, rest() { stretch = 0; swish = 0; } });
  return {
    id: 'cat', object: root, hit,
    onTap() { sound(reaction.trigger() ? 'purr' : 'meow'); },
    update(dt) {
      reaction.update(dt);
      breathe += dt * 1.6;
      wag += dt * 5;
      const calm = reducedMotion() ? .4 : 1;
      body.scale.set(.24 + stretch * .08, .15 + Math.sin(breathe) * .006 + stretch * .03, .18);
      cat.position.y = .66 + stretch * .08;
      head.position.y = .14 + stretch * .14;
      head.rotation.z = stretch * .5;
      tail.rotation.set(1.3 - stretch * .9, Math.sin(wag) * .6 * swish * calm, 0);
    },
    reset() { reaction.reset(); },
  };
}
