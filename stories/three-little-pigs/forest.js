import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { seededRandom } from '../../core/random.js';
import { makeCollapsible } from './meadow.js';

// Scene 3's edge of the woods at sunset (this story's own models): Pod's very
// detailed stick house, a stick pile, oaks and firs, squirrels on a log, a toadstool
// ring, a deer, fireflies, a low sun and long evening shadows.
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const lambert = (THREE, color, extra = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra });
const BARK = [0x8a5a34, 0x7a4e2c, 0x9a6a3c, 0x6e4426];

/** One stick from a to b (local points), with a little knot partway. */
function stick(THREE, kit, parent, material, [ax, ay, az], [bx, by, bz], r = .045) {
  const a = new THREE.Vector3(ax, ay, az), b = new THREE.Vector3(bx, by, bz), d = b.clone().sub(a), length = d.length();
  const m = kit.mesh(kit.stick ?? (kit.stick = new THREE.CylinderGeometry(1, 1, 1, 5)), material, (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, r, length, r, parent);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}

/**
 * Pod's stick house: upright stick walls bound with vines, cross braces, a round
 * little door in a bent-stick frame, two crossed-stick windows with a warm glow,
 * a porch with a hanging lantern, a layered stick roof with moss and leaves, a twig
 * chimney, a bird box, a woodpile and a tiny fence. Decoration only (no fading walls).
 * Taps: the roof sticks wobble and creak softly; then a stick or two hop on the roof
 * and settle. Returns the tap target, plus `lantern` (world point) for the scene's glow.
 */
export function createStickHouse({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0, width = 3.8, depth = 3, height = 2.1, collapsible = false, fall = [1, 0], bits = null, peekers = false }) {
  const root = addGroup(THREE, scene, 'Stick house', x, 0, z, yaw);
  const bark = BARK.map(c => lambert(THREE, c)), vine = lambert(THREE, 0x4f7a3a), moss = lambert(THREE, 0x6f9a44), leaf = [0xd8762e, 0xc9a23a, 0x8aa040].map(c => lambert(THREE, c));
  const glow = new THREE.MeshBasicMaterial({ color: 0xffc46a }), dark = lambert(THREE, 0x4a2e1a), stone = lambert(THREE, 0x9a9488);
  const random = seededRandom(13);
  const body = addGroup(THREE, root, 'Stick house body');
  const W = width / 2, D = depth / 2;
  // A dark inner box so no gaps show through, then upright sticks on all four walls.
  // With `peekers` (scene 6) the dark box stops short of the front wall and the windows
  // are open, so two little pigs can stand inside and peek out.
  const hollow = peekers ? .55 : 0;
  kit.mesh(kit.box, dark, 0, height / 2, -hollow / 2, width - .1, height, depth - .1 - hollow, body);
  const doorHalf = .55;
  const wall = (len, place, skip = () => false) => {
    const n = Math.round(len / .11);
    for (let k = 0; k <= n; k++) {
      const u = -len / 2 + k * len / n;
      if (skip(u)) continue;
      const h = height + (random() - .3) * .18, [px, pz] = place(u);
      const tip = [px + (random() - .5) * .04, h, pz + (random() - .5) * .04], thick = .05 + random() * .015;
      // With peekers the windows are real holes: the sticks stop at the sill and go on above.
      if (peekers && pz === D && Math.abs(Math.abs(u) - width * .3) < .34) {
        stick(THREE, kit, body, bark[k % 4], [px, -.02, pz], [px, .93, pz], thick);
        stick(THREE, kit, body, bark[k % 4], [px, 1.57, pz], tip, thick);
      } else stick(THREE, kit, body, bark[k % 4], [px, -.02, pz], tip, thick);
    }
  };
  wall(width, u => [u, D], u => Math.abs(u) < doorHalf + .02); // the front, open for the door
  wall(width, u => [u, -D]);
  wall(depth, u => [W, u]);
  wall(depth, u => [-W, u]);
  // Corner posts (thick logs), and horizontal binding sticks wrapped with vine.
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) stick(THREE, kit, body, bark[3], [sx * W, -.05, sz * D], [sx * W, height + .15, sz * D], .1);
  for (const y of [.35, height - .25]) {
    for (const sz of [-1, 1]) stick(THREE, kit, body, bark[0], [-W - .12, y, sz * (D + .06)], [W + .12, y + .03, sz * (D + .06)], .045);
    for (const sx of [-1, 1]) stick(THREE, kit, body, bark[0], [sx * (W + .06), y, -D - .12], [sx * (W + .06), y + .03, D + .12], .045);
  }
  for (let k = 0; k < 14; k++) { // vine knots where the bindings cross the sticks
    const u = -W + .2 + k * (width - .4) / 13;
    if (Math.abs(u) < doorHalf + .1) continue;
    kit.mesh(kit.round, vine, u, height - .25, D + .1, .05, .06, .04, body);
    kit.mesh(kit.round, vine, u, .35, D + .1, .05, .06, .04, body);
  }
  // Cross braces on the side walls.
  for (const sx of [-1, 1]) {
    stick(THREE, kit, body, bark[2], [sx * (W + .1), .4, -D + .1], [sx * (W + .1), height - .3, D - .1], .04);
    stick(THREE, kit, body, bark[2], [sx * (W + .1), height - .3, -D + .1], [sx * (W + .1), .4, D - .1], .04);
  }
  // The round little door: planks, a bent-stick ring frame, a knob and a stone step.
  const door = addGroup(THREE, body, 'Round door', 0, .62, D + .06);
  for (let k = 0; k < 5; k++) { const w = Math.sqrt(1 - ((k - 2) / 2.6) ** 2); kit.mesh(kit.box, bark[k % 2 ? 2 : 1], (k - 2) * .2, 0, 0, .19, 1.1 * w, .05, door); }
  door.add(new THREE.Mesh(new THREE.TorusGeometry(.58, .07, 5, 18), bark[3]));
  kit.mesh(kit.round, lambert(THREE, 0xe8b84a), .3, -.05, .06, .05, .05, .05, door);
  kit.mesh(kit.facet, stone, 0, .05, D + .5, .55, .1, .32, body);
  // Windows: crossed sticks over a warm glowing pane, with little flower boxes.
  for (const s of [-1, 1]) {
    const wx = s * width * .3;
    if (!peekers) kit.mesh(kit.box, glow, wx, 1.25, D + .07, .55, .5, .02, body);
    for (const [a, b] of [...(peekers ? [] : [[[-.32, 1.25], [.32, 1.25]], [[0, .95], [0, 1.55]]]), [[-.32, 1.52], [.32, 1.52]], [[-.32, .98], [.32, .98]], [[-.3, .95], [-.3, 1.55]], [[.3, .95], [.3, 1.55]]])
      stick(THREE, kit, body, bark[3], [wx + a[0], a[1], D + .1], [wx + b[0], b[1], D + .1], .03);
    kit.mesh(kit.box, bark[1], wx, .86, D + .2, .7, .12, .18, body);
    for (let k = 0; k < 4; k++) kit.mesh(kit.round, leaf[k % 3], wx - .24 + k * .16, .96, D + .22, .07, .07, .07, body);
  }
  // The porch: two posts and a little stick awning, a lantern hanging from it.
  for (const s of [-1, 1]) stick(THREE, kit, body, bark[3], [s * .85, 0, D + .95], [s * .85, 1.75, D + .95], .06);
  for (let k = 0; k < 9; k++) stick(THREE, kit, body, bark[k % 4], [-1.05 + k * .26, 1.98, D + .05], [-1.05 + k * .26, 1.72, D + 1.1], .045);
  stick(THREE, kit, body, bark[0], [-1.1, 1.74, D + .98], [1.1, 1.74, D + .98], .05);
  const lanternAt = [.6, 1.42, D + .98];
  stick(THREE, kit, body, dark, [.6, 1.72, D + .98], [.6, 1.55, D + .98], .012);
  kit.mesh(kit.box, dark, ...lanternAt, .16, .03, .16, body);
  kit.mesh(kit.box, glow, lanternAt[0], lanternAt[1] - .1, lanternAt[2], .12, .16, .12, body);
  kit.mesh(new THREE.ConeGeometry(.12, .1, 4), dark, lanternAt[0], lanternAt[1] + .05, lanternAt[2], 1, 1, 1, body);
  // A woodpile on the right, a bird box on the left, a tiny fence along the front.
  for (let row = 0; row < 3; row++) for (let k = 0; k < 5 - row; k++) {
    const log = kit.mesh(new THREE.CylinderGeometry(.11, .11, .8, 6).rotateX(Math.PI / 2), bark[(row + k) % 4], W + .4, .11 + row * .19, -D + .5 + (k + row * .5) * .23, 1, 1, 1, body);
    log.rotation.y = Math.PI / 2;
  }
  const boxAt = [-W - .08, 1.55, .2];
  kit.mesh(kit.box, bark[2], boxAt[0] - .14, boxAt[1], boxAt[2], .26, .3, .26, body);
  kit.mesh(new THREE.CylinderGeometry(.05, .05, .02, 8).rotateZ(Math.PI / 2), dark, boxAt[0] - .28, boxAt[1] + .03, boxAt[2], 1, 1, 1, body);
  kit.mesh(new THREE.ConeGeometry(.24, .16, 4).rotateY(Math.PI / 4), bark[3], boxAt[0] - .14, boxAt[1] + .23, boxAt[2], 1, 1, 1, body);
  for (const s of [-1, 1]) {
    for (let k = 0; k < 5; k++) stick(THREE, kit, body, bark[k % 4], [s * (1.1 + k * .32), 0, D + 1.5], [s * (1.1 + k * .32), .5 + (k % 2) * .06, D + 1.5], .035);
    stick(THREE, kit, body, bark[0], [s * 1.05, .38, D + 1.5], [s * 2.45, .38, D + 1.5], .03);
  }
  batchStaticMeshes(THREE, body);
  // The roof (its own group, so it can wobble): layers of sticks laid down each slope,
  // ridge logs, moss and fallen leaves, and a twig chimney.
  const roof = addGroup(THREE, root, 'Stick roof', 0, height, 0);
  const rise = 1.5, half = W + .45, len = Math.hypot(half, rise), angle = Math.atan2(rise, half);
  kit.mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-W, 0), new THREE.Vector2(W, 0), new THREE.Vector2(W, rise * (1 - W / half)), new THREE.Vector2(0, rise), new THREE.Vector2(-W, rise * (1 - W / half))]), { depth: depth - .1, bevelEnabled: false }).translate(0, 0, -(depth - .1) / 2), dark, 0, 0, 0, 1, 1, 1, roof);
  const rows = Math.round((depth + .7) / .1);
  for (const s of [-1, 1]) for (let layer = 0; layer < 2; layer++) for (let k = 0; k <= rows; k++) {
    const zz = -D - .35 + k * (depth + .7) / rows + layer * .05, out = .05 + layer * .06, nx = s * Math.sin(angle) * out, ny = Math.cos(angle) * out;
    const over = .1 + random() * .12;
    stick(THREE, kit, roof, bark[(k + layer) % 4], [s * (half + over * Math.cos(angle)) + nx, -over * Math.sin(angle) + ny, zz], [nx * .3, rise + ny, zz + (random() - .5) * .04], .045 + random() * .015);
  }
  for (const dy of [0, .1]) stick(THREE, kit, roof, bark[3], [0, rise + .12 + dy, -D - .45], [0, rise + .12 + dy, D + .45], .08);
  for (let k = 0; k < 18; k++) { // moss patches and fallen leaves resting on the slopes
    const s = k % 2 ? 1 : -1, f = .2 + random() * .65, zz = (random() - .5) * depth;
    const px = s * half * (1 - f), py = rise * f + .16;
    const piece = kit.mesh(kit.round, k % 3 ? leaf[k % 3] : moss, px, py, zz, k % 3 ? .1 : .22, .04, k % 3 ? .07 : .18, roof);
    piece.rotation.z = -s * angle;
  }
  const chimney = addGroup(THREE, roof, 'Twig chimney', -W * .45, rise * .3, -D * .3);
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; stick(THREE, kit, chimney, bark[k % 4], [Math.sin(a) * .22, 0, Math.cos(a) * .22], [Math.sin(a) * .17, 1.2, Math.cos(a) * .17], .045); }
  for (const y of [.35, .8, 1.15]) kit.mesh(new THREE.TorusGeometry(.2, .03, 4, 10).rotateX(Math.PI / 2), vine, 0, y, 0, 1, 1, 1, chimney);
  batchStaticMeshes(THREE, roof);
  // Two loose sticks on the roof that hop on a tap.
  const loose = [-1, 1].map(s => {
    const holder = addGroup(THREE, root, 'Loose stick', s * half * .45, height + rise * .55 + .2, s * .4);
    holder.rotation.z = -s * angle;
    stick(THREE, kit, holder, bark[1], [-.35, 0, 0], [.35, 0, 0], .04);
    return { holder, s, y: holder.position.y };
  });
  const hit = createHitBox(THREE, root, { radius: 2.6, y: 1.7, name: 'stick-house hit area' });
  if (collapsible) { // scene 6: the wind blows it down into a heap of sticks
    const heap = addGroup(THREE, root, 'Stick heap');
    const heapRandom = seededRandom(37);
    for (let k = 0; k < 46; k++) {
      const a = heapRandom() * TAU, r = heapRandom() * W, yy = .08 + heapRandom() * .5 * (1 - r / W);
      const len = .8 + heapRandom() * .9, turnA = heapRandom() * Math.PI;
      const cx = Math.cos(a) * r, cz = Math.sin(a) * r * D / W;
      stick(THREE, kit, heap, bark[k % 4], [cx - Math.cos(turnA) * len / 2, yy, cz - Math.sin(turnA) * len / 2], [cx + Math.cos(turnA) * len / 2, yy + (heapRandom() - .5) * .3, cz + Math.sin(turnA) * len / 2], .05);
    }
    batchStaticMeshes(THREE, heap);
    const target = makeCollapsible({ THREE, root, body, roof, heap, bits, sound, reducedMotion, sounds: ['sticksFall', 'sticksRebuild', 'sticksWobble'], extras: loose.map(l => l.holder) }, { size: W, height, fall, fly: 2.2 });
    root.updateWorldMatrix(true, true);
    const lanternWorld = root.localToWorld(new THREE.Vector3(lanternAt[0], lanternAt[1] - .1, lanternAt[2]));
    // Where a pig stands inside to peek out of each front window (world x, z, facing out).
    const windows = [-1, 1].map(s => { const p = root.localToWorld(new THREE.Vector3(s * width * .3, 0, D - .3)); return { x: p.x, z: p.z, yaw }; });
    return Object.assign(target, { id: 'stick-house', object: root, hit, root, lantern: lanternWorld, chimney, windows });
  }
  let wobble = 0, hop = 0, clock = 0, built = 1;
  // Being built (scene 3's opening): the walls rise from the ground, then the roof
  // comes down onto them and the loose sticks last. 0 nothing yet, 1 finished.
  const roofHome = roof.position.y;
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, variation) { wobble = variation ? 0 : hold(t, 0, .8); hop = variation ? t : 0; },
    rest() { wobble = 0; hop = 0; } });
  root.updateWorldMatrix(true, true);
  const lantern = root.localToWorld(new THREE.Vector3(lanternAt[0], lanternAt[1] - .1, lanternAt[2]));
  return {
    id: 'stick-house', object: root, hit, root, lantern, chimney,
    get built() { return built; },
    /** How far the house is built, 0 (nothing) to 1 (finished): set by the story each frame. */
    setBuilt(value) { built = Math.max(0, Math.min(1, value)); },
    onTap() { sound(reaction.trigger() ? 'sticksWobble' : 'sticksCreak'); },
    update(dt) {
      reaction.update(dt);
      clock += dt * 6;
      const calm = reducedMotion() ? .4 : 1;
      body.scale.y = Math.max(.001, smooth(built / .6));
      body.visible = built > .001;
      const drop = (1 - smooth((built - .5) / .45)) * 3.2;
      roof.visible = built > .45;
      roof.position.y = roofHome + drop;
      roof.rotation.z = Math.sin(clock) * .025 * wobble * calm;
      roof.rotation.x = Math.sin(clock * .8) * .015 * wobble * calm;
      for (const { holder, s, y } of loose) {
        const jump = hop ? Math.sin(Math.PI * Math.max(0, Math.min(1, (hop - (s > 0 ? .15 : .4)) / .35))) : 0;
        holder.position.y = y + jump * .45 * calm + drop;
        holder.rotation.y = jump * .6 * s;
        holder.visible = built > .95;
      }
    },
    reset() { reaction.reset(); },
  };
}

/** A pile of gathered sticks. Taps: the sticks hop up in turn and stack again; then the pile shuffles. */
export function createStickPile({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0 }) {
  const root = addGroup(THREE, scene, 'Stick pile', x, 0, z, yaw);
  const bark = BARK.map(c => lambert(THREE, c)), rope = lambert(THREE, 0xc8a060);
  const random = seededRandom(19);
  const sticks = [];
  for (let k = 0; k < 14; k++) {
    const holder = addGroup(THREE, root, 'Pile stick', (random() - .5) * .5, .08 + Math.floor(k / 4) * .1, (random() - .5) * .5);
    holder.rotation.y = random() * Math.PI;
    stick(THREE, kit, holder, bark[k % 4], [-.8, 0, 0], [.8, 0, (random() - .5) * .1], .04 + random() * .02);
    sticks.push({ holder, y: holder.position.y, spin: holder.rotation.y, k });
  }
  const bundle = addGroup(THREE, root, 'Stick bundle', .9, .15, .4);
  for (let k = 0; k < 7; k++) stick(THREE, kit, bundle, bark[k % 4], [-.6, (k % 3) * .07, (k - 3) * .05], [.6, (k % 3) * .07, (k - 3) * .05], .035);
  kit.mesh(new THREE.TorusGeometry(.17, .025, 4, 10).rotateY(Math.PI / 2), rope, 0, .07, 0, 1, 1, 1, bundle);
  batchStaticMeshes(THREE, bundle);
  const hit = createHitBox(THREE, root, { radius: .9, y: .3, name: 'stick-pile hit area' });
  let hop = 0, shuffle = 0, clock = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, variation) { hop = variation ? 0 : t; shuffle = variation ? hold(t, 0, .78) : 0; },
    rest() { hop = 0; shuffle = 0; } });
  return {
    id: 'stick-pile', object: root, hit,
    get busy() { return reaction.active; }, // a story action should not tap it again mid-reaction
    onTap() { sound(reaction.trigger() ? 'sticksWobble' : 'sticksHop'); },
    update(dt) {
      reaction.update(dt);
      clock += dt * 5;
      const calm = reducedMotion() ? .4 : 1;
      for (const { holder, y, spin, k } of sticks) {
        const jump = hop ? Math.sin(Math.PI * Math.max(0, Math.min(1, (hop - k * .04) / .4))) : 0;
        holder.position.y = y + jump * .6 * calm;
        holder.rotation.y = spin + jump * .8 + Math.sin(clock + k) * .05 * shuffle;
      }
    },
    reset() { reaction.reset(); },
  };
}

/** An oak: a thick trunk with roots and big lumpy crowns. Returns the group (batched). */
function buildOak(THREE, kit, parent, { x, z, size = 1, seed = 1, colors }) {
  const random = seededRandom(seed);
  const tree = addGroup(THREE, parent, 'Oak', x, 0, z);
  tree.scale.setScalar(size);
  const bark = lambert(THREE, 0x6e4a2c), crowns = colors.map(c => lambert(THREE, c));
  kit.mesh(new THREE.CylinderGeometry(.28, .42, 2.4, 7).translate(0, 1.2, 0), bark, 0, 0, 0, 1, 1, 1, tree);
  for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + random(); stick(THREE, kit, tree, bark, [Math.sin(a) * .2, .5, Math.cos(a) * .2], [Math.sin(a) * .7, 0, Math.cos(a) * .7], .1); }
  for (const s of [-1, 1]) stick(THREE, kit, tree, bark, [0, 2, 0], [s * .8, 2.8, (random() - .5) * .5], .12);
  const crown = addGroup(THREE, tree, 'Oak crown', 0, 3.3, 0);
  kit.mesh(kit.facet, crowns[0], 0, 0, 0, 1.6, 1.2, 1.5, crown);
  for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + random(); kit.mesh(kit.facet, crowns[(k + 1) % crowns.length], Math.sin(a) * 1.1, (random() - .3) * .6, Math.cos(a) * 1.1, .9 + random() * .3, .75, .9, crown); }
  kit.mesh(kit.facet, crowns[1], 0, .9, 0, 1, .7, 1, crown);
  return { tree, crown };
}

/** A fir: a stack of dark cones on a short trunk. */
function buildFir(THREE, kit, parent, { x, z, size = 1, colors }) {
  const tree = addGroup(THREE, parent, 'Fir', x, 0, z);
  tree.scale.setScalar(size);
  kit.mesh(new THREE.CylinderGeometry(.14, .2, 1, 6).translate(0, .5, 0), lambert(THREE, 0x5a3a22), 0, 0, 0, 1, 1, 1, tree);
  const greens = colors.map(c => lambert(THREE, c));
  for (let k = 0; k < 4; k++) kit.mesh(kit.cone ?? (kit.cone = new THREE.ConeGeometry(1, 1, 7).translate(0, .5, 0)), greens[k % greens.length], 0, .7 + k * .9, 0, 1.3 - k * .25, 1.5, 1.3 - k * .25, tree);
  return tree;
}

/** The woods round the back: many oaks and firs (scenery, batched). Returns the spots (for shadows). */
export function createWoods({ THREE, scene, kit }, { seed = 7, count = 70, keepOut = () => false, oakColors = [0x5f8a3a, 0x6f9a40, 0x4f7a34], firColors = [0x2f5a3a, 0x3a6a44] }) {
  const random = seededRandom(seed);
  const group = addGroup(THREE, scene, 'Woods');
  const spots = [];
  for (let i = 0; i < count; i++) {
    // Thicker behind the house (negative z), thinner in front.
    const a = Math.PI + (random() - .5) * Math.PI * (i % 4 ? 1.3 : 2), r = 9 + random() * 18;
    const x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (keepOut(x, z)) continue;
    const size = .8 + random() * .6;
    if (i % 3) { buildFir(THREE, kit, group, { x, z, size, colors: firColors }); spots.push({ x, z, h: 4.2 * size, w: 1.4 * size }); }
    else { buildOak(THREE, kit, group, { x, z, size, seed: i, colors: oakColors }); spots.push({ x, z, h: 4.5 * size, w: 2.4 * size }); }
  }
  batchStaticMeshes(THREE, group);
  return { group, spots };
}

/** A tappable oak. Taps: leaves drift down slowly round it; then the crown sways. */
export function createOakTree({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { id, x, z, size = 1, seed = 1, colors = [0x5f8a3a, 0x6f9a40, 0x4f7a34] }) {
  const root = addGroup(THREE, scene, `Oak ${id}`, x, 0, z);
  const { tree, crown } = buildOak(THREE, kit, root, { x: 0, z: 0, size, seed, colors });
  const count = 26;
  const leaves = new THREE.InstancedMesh(new THREE.PlaneGeometry(.16, .12), lambert(THREE, 0xffffff, { side: THREE.DoubleSide }), count);
  leaves.name = 'Falling leaves';
  leaves.frustumCulled = false;
  const tones = [0xd8762e, 0xe0a83a, 0xb8502a, 0x9aa040], color = new THREE.Color();
  for (let i = 0; i < count; i++) leaves.setColorAt(i, color.set(tones[i % 4]));
  root.add(leaves);
  const random = seededRandom(seed + 5);
  const spots = Array.from({ length: count }, () => ({ a: random() * TAU, r: .4 + random() * 1.4, delay: random() * .4, spin: random() * 3 }));
  const hit = createHitBox(THREE, root, { radius: 1.6 * size, y: 3 * size, name: `${id} hit area` });
  const matrix = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), at = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), none = new THREE.Vector3(0, 0, 0);
  let fall = 0, sway = 0, clock = seed;
  const reaction = createTapReaction({ duration: 2.6, variations: 2,
    apply(t, variation) { fall = variation ? 0 : t; sway = variation ? hold(t, 0, .78) : 0; },
    rest() { fall = 0; sway = 0; } });
  const showLeaves = () => {
    spots.forEach((s, i) => {
      const f = Math.max(0, Math.min(1, (fall - s.delay) / .6));
      const on = fall > 0 && f > 0 && f < 1;
      const drift = Math.sin(f * 6 + s.a) * .3;
      q.setFromEuler(e.set(f * 4 + s.spin, f * 3, f * 2));
      leaves.setMatrixAt(i, matrix.compose(at.set(Math.sin(s.a) * s.r + drift, (3.3 - f * 3.2) * size, Math.cos(s.a) * s.r), q, on ? one : none));
    });
    leaves.instanceMatrix.needsUpdate = true;
  };
  showLeaves();
  return {
    id, object: root, hit,
    onTap() { sound(reaction.trigger() ? 'leaves' : 'leaves'); },
    update(dt) {
      reaction.update(dt);
      clock += dt * 3;
      const calm = reducedMotion() ? .4 : 1;
      crown.rotation.z = Math.sin(clock) * .04 * sway * calm;
      crown.rotation.x = Math.sin(clock * .7) * .03 * sway * calm;
      showLeaves();
    },
    reset() { reaction.reset(); },
  };
}

/** Two squirrels on a fallen log beside an oak. Taps: they race up the oak with acorns and back down; then they sit up and chatter. */
export function createSquirrels({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0, trunk }) {
  const root = addGroup(THREE, scene, 'Squirrels', x, 0, z, yaw);
  const fur = lambert(THREE, 0xc0622a), belly = lambert(THREE, 0xf2d8b0), eye = lambert(THREE, 0x1f1a24), acornCap = lambert(THREE, 0x7a5030), acornNut = lambert(THREE, 0xc89a5a), bark = lambert(THREE, 0x7a4e2c), wood = lambert(THREE, 0xc8a070);
  // The fallen log, with its pale cut end and a mushroom or two.
  const log = addGroup(THREE, root, 'Fallen log');
  kit.mesh(new THREE.CylinderGeometry(.28, .32, 1.7, 8).rotateZ(Math.PI / 2), bark, 0, .28, 0, 1, 1, 1, log);
  kit.mesh(new THREE.CylinderGeometry(.26, .26, .02, 8).rotateZ(Math.PI / 2), wood, .86, .28, 0, 1, 1, 1, log);
  kit.mesh(kit.round, lambert(THREE, 0x6f9a44), -.3, .52, .05, .3, .06, .18, log);
  batchStaticMeshes(THREE, log);
  const squirrels = [0, 1].map(k => {
    const group = addGroup(THREE, root, 'Squirrel', (k - .5) * .7, .55, 0);
    const holder = addGroup(THREE, group, 'Squirrel body');
    holder.rotation.y = k ? -1.2 : 1.2;
    kit.mesh(kit.round, fur, 0, .14, 0, .1, .13, .14, holder);
    kit.mesh(kit.round, belly, 0, .13, .07, .07, .1, .06, holder);
    kit.mesh(kit.round, fur, 0, .3, .08, .09, .09, .09, holder);
    for (const s of [-1, 1]) { kit.mesh(kit.round, eye, s * .045, .33, .15, .015, .02, .015, holder); kit.mesh(new THREE.ConeGeometry(.03, .07, 4), fur, s * .05, .4, .07, 1, 1, 1, holder); }
    const tail = addGroup(THREE, holder, 'Squirrel tail', 0, .1, -.12);
    kit.mesh(kit.round, fur, 0, .14, -.06, .08, .16, .08, tail);
    kit.mesh(kit.round, fur, 0, .3, .0, .09, .1, .09, tail);
    const acorn = addGroup(THREE, holder, 'Acorn', 0, .2, .16);
    kit.mesh(kit.round, acornNut, 0, 0, 0, .04, .05, .04, acorn);
    kit.mesh(kit.round, acornCap, 0, .035, 0, .045, .025, .045, acorn);
    return { group, holder, tail, k, home: group.position.clone() };
  });
  const hit = createHitBox(THREE, root, { radius: .95, y: .4, name: 'squirrels hit area' });
  let climb = 0, chatter = 0, clock = x;
  const reaction = createTapReaction({ duration: 2.6, variations: 2,
    apply(t, variation) { climb = variation ? 0 : hold(t, 0, .72, .28) * (reducedMotion() ? .3 : 1); chatter = variation ? hold(t, 0, .78) : 0; },
    rest() { climb = 0; chatter = 0; } });
  const base = new THREE.Vector3();
  return {
    id: 'squirrels', object: root, hit,
    get busy() { return reaction.active; }, // a story action should not tap it again mid-reaction
    onTap() { sound(reaction.trigger() ? 'squirrelChatter' : 'squirrels'); },
    update(dt) {
      reaction.update(dt);
      clock += dt * 2;
      root.worldToLocal(base.set(trunk.x, 0, trunk.z));
      for (const { group, holder, tail, k, home } of squirrels) {
        // Across to the trunk, then up it.
        const c = smooth(climb * 1.1 - k * .08);
        const across = smooth(c * 2), up = smooth(c * 2 - 1);
        group.position.set(home.x + (base.x - home.x + (k - .5) * .5) * across, home.y + up * (2.4 + k * .4), home.z + (base.z - home.z + .45) * across);
        holder.rotation.x = -1.2 * c - .4 * chatter; // tilts up the trunk gently
        tail.rotation.x = Math.sin(clock * 1.6 + k) * .15 + .3 * chatter * Math.sin(clock * 6);
      }
    },
    reset() { reaction.reset(); },
  };
}

/** A ring of big toadstools. Taps: they bounce one after another and puff glittery spores; then they all squash and spring together. */
export function createMushrooms({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false, sparkles }, { x, z }) {
  const root = addGroup(THREE, scene, 'Mushrooms', x, 0, z);
  const caps = [0xd8403a, 0xe8763a, 0xc84a5a].map(c => lambert(THREE, c)), stem = lambert(THREE, 0xf4ecd8), dot = lambert(THREE, 0xffffff);
  const shrooms = [[0, 0, .75], [.6, .25, .5], [-.55, .3, .55], [.25, -.55, .42], [-.3, -.5, .38]].map(([mx, mz, s], k) => {
    const group = addGroup(THREE, root, 'Toadstool', mx, 0, mz);
    kit.mesh(new THREE.CylinderGeometry(.12, .16, .6, 7).translate(0, .3, 0), stem, 0, 0, 0, s, s, s, group);
    const cap = addGroup(THREE, group, 'Toadstool cap', 0, .6 * s, 0);
    const dome = kit.mesh(new THREE.SphereGeometry(.42, 9, 5, 0, TAU, 0, Math.PI / 2), caps[k % 3], 0, 0, 0, s, s * .8, s, cap);
    dome.material.side = THREE.DoubleSide;
    for (let d = 0; d < 5; d++) { const a = d / 5 * TAU + k; kit.mesh(kit.round, dot, Math.sin(a) * .26 * s, .22 * s, Math.cos(a) * .26 * s, .05 * s, .03 * s, .05 * s, cap); }
    return { group, cap, s, k };
  });
  const hit = createHitBox(THREE, root, { radius: .95, y: .4, name: 'mushrooms hit area' });
  let bounce = 0, squash = 0, puffed = -1;
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, variation) { bounce = variation ? 0 : t; squash = variation ? Math.sin(Math.PI * smooth(t)) : 0; },
    rest() { bounce = 0; squash = 0; } });
  const at = new THREE.Vector3();
  return {
    id: 'mushrooms', object: root, hit,
    onTap() { puffed = -1; sound('mushroomBoing'); reaction.trigger(); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion() ? .4 : 1;
      for (const { group, cap, s, k } of shrooms) {
        const b = bounce ? Math.sin(Math.PI * Math.max(0, Math.min(1, (bounce - k * .1) / .35))) : 0;
        group.scale.set(1 + (b * .12 + squash * .15) * calm, 1 + (b * .22 - squash * .2) * calm, 1 + (b * .12 + squash * .15) * calm);
        if (b > .9 && puffed < k && sparkles) { puffed = k; sparkles.emit(cap.localToWorld(at.set(0, .3 * s, 0)), { amount: 8, spread: .25, speed: .5, size: .09, life: 1.6, tint: 0xfff0a0 }); }
      }
    },
    reset() { reaction.reset(); },
  };
}

/** A deer at the edge of the woods. Taps: she lifts her head and flicks her ears; then she gives two little prancing hops. */
export function createDeer({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0 }) {
  const root = addGroup(THREE, scene, 'Deer', x, 0, z, yaw);
  const fur = lambert(THREE, 0xb07040), pale = lambert(THREE, 0xf2e2c4), dark = lambert(THREE, 0x2a2224), spot = lambert(THREE, 0xf6ecd8);
  const body = addGroup(THREE, root, 'Deer body');
  kit.mesh(kit.round, fur, 0, .85, 0, .22, .24, .5, body);
  kit.mesh(kit.round, pale, 0, .78, .05, .16, .14, .36, body);
  for (let k = 0; k < 6; k++) kit.mesh(kit.round, spot, (k % 2 ? 1 : -1) * .17, .95, -.3 + k * .12, .03, .03, .03, body);
  kit.mesh(kit.round, pale, 0, .95, -.48, .06, .08, .05, body);
  const legs = [[-.12, .35], [.12, .35], [-.12, -.32], [.12, -.32]].map(([lx, lz]) => {
    const leg = addGroup(THREE, body, 'Deer leg', lx, .75, lz);
    kit.mesh(kit.box, fur, 0, -.36, 0, .07, .72, .07, leg);
    kit.mesh(kit.box, dark, 0, -.73, 0, .08, .06, .08, leg);
    return leg;
  });
  const neck = addGroup(THREE, body, 'Deer neck', 0, 1, .38);
  kit.mesh(kit.box, fur, 0, .2, .04, .12, .45, .14, neck).rotation.x = .3;
  const head = addGroup(THREE, neck, 'Deer head', 0, .45, .12);
  kit.mesh(kit.round, fur, 0, 0, .05, .11, .11, .16, head);
  kit.mesh(kit.round, pale, 0, -.04, .18, .07, .06, .07, head);
  kit.mesh(kit.round, dark, 0, -.02, .25, .03, .025, .02, head);
  for (const s of [-1, 1]) kit.mesh(kit.round, dark, s * .08, .03, .12, .02, .025, .02, head);
  const ears = [-1, 1].map(s => { const p = addGroup(THREE, head, 'Deer ear', s * .1, .08, 0); kit.mesh(kit.round, fur, s * .08, .02, 0, .1, .04, .05, p); return { p, s }; });
  const hit = createHitBox(THREE, root, { radius: .8, y: .9, name: 'deer hit area' });
  let look = 0, prance = 0, clock = z, graze = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, variation) { look = variation ? 0 : hold(t, 0, .75); prance = variation ? t : 0; },
    rest() { look = 0; prance = 0; } });
  return {
    id: 'deer', object: root, hit,
    onTap() { sound(reaction.trigger() ? 'deerHop' : 'deer'); },
    update(dt) {
      reaction.update(dt);
      clock += dt; graze += dt * .5;
      const calm = reducedMotion() ? .4 : 1;
      const down = (.5 + .5 * Math.sin(graze)) * (1 - look); // grazing, head up when tapped
      neck.rotation.x = .9 * down - .15 * look;
      head.rotation.y = Math.sin(clock * .8) * .3 * look;
      const hopNow = prance ? Math.abs(Math.sin(Math.PI * 2 * smooth(prance))) : 0;
      body.position.y = hopNow * .3 * calm;
      legs.forEach((leg, i) => { leg.rotation.x = (i < 2 ? -1 : 1) * hopNow * .5; });
      ears.forEach(({ p, s }) => { p.rotation.z = s * (Math.sin(clock * 5 + s) * .25 * look); });
    },
    reset() { reaction.reset(); },
  };
}

/** Fireflies that drift and twinkle near the woods (one instanced draw, no taps). */
export function createFireflies({ THREE, scene, reducedMotion = () => false }, { count = 40, seed = 3, area = [[-14, 14], [-14, -3]] }) {
  const random = seededRandom(seed);
  const flies = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.05, 0), new THREE.MeshBasicMaterial({ color: 0xfff27a, fog: false }), count);
  flies.name = 'Fireflies';
  flies.frustumCulled = false;
  scene.add(flies);
  const spots = Array.from({ length: count }, () => ({ x: area[0][0] + random() * (area[0][1] - area[0][0]), z: area[1][0] + random() * (area[1][1] - area[1][0]), y: .4 + random() * 2, p: random() * TAU, s: .3 + random() * .5 }));
  const matrix = new THREE.Matrix4(), q = new THREE.Quaternion(), at = new THREE.Vector3(), scale = new THREE.Vector3();
  let clock = 0;
  return {
    update(dt) {
      clock += dt * (reducedMotion() ? .3 : 1);
      spots.forEach((s, i) => {
        const glow = .4 + .6 * Math.max(0, Math.sin(clock * 1.5 + s.p * 3));
        at.set(s.x + Math.sin(clock * s.s + s.p) * .6, s.y + Math.sin(clock * s.s * 1.3 + s.p) * .3, s.z + Math.cos(clock * s.s + s.p) * .6);
        flies.setMatrixAt(i, matrix.compose(at, q, scale.setScalar(glow)));
      });
      flies.instanceMatrix.needsUpdate = true;
    },
  };
}

/**
 * Long evening shadows: soft dark strips on the ground stretching away from the low
 * sun (one instanced draw). spots: [{x, z, h, w}]; sun: [x, y, z] (its direction).
 */
export function createLongShadows({ THREE, scene }, { spots, sun, opacity = .22, maxLength = 14 }) {
  const shape = new THREE.CircleGeometry(.5, 10).rotateX(-Math.PI / 2).translate(0, 0, .5); // from the base, outward along +Z
  const shadows = new THREE.InstancedMesh(shape, new THREE.MeshBasicMaterial({ color: 0x2a1a3a, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }), spots.length);
  shadows.name = 'Long shadows';
  shadows.renderOrder = 1;
  const flat = Math.hypot(sun[0], sun[2]), slope = sun[1] / flat; // rise of the sun per unit of ground
  const away = Math.atan2(-sun[0], -sun[2]);
  const matrix = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), away), at = new THREE.Vector3(), scale = new THREE.Vector3();
  spots.forEach(({ x, z, h, w }, i) => shadows.setMatrixAt(i, matrix.compose(at.set(x, .03, z), q, scale.set(w, 1, Math.min(maxLength, h / slope)))));
  scene.add(shadows);
  return shadows;
}

/** A big low sun on the horizon (no fog, always behind everything). */
export function createSunDisc({ THREE, scene }, { direction, distance = 72, size = 7, color = 0xffd27a, halo = 0xffb070 }) {
  const group = new THREE.Group();
  group.name = 'Evening sun';
  const d = new THREE.Vector3(...direction).normalize().multiplyScalar(distance);
  group.position.copy(d);
  group.lookAt(0, 0, 0);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(size, 24), new THREE.MeshBasicMaterial({ color, fog: false, depthWrite: false }));
  const glow = new THREE.Mesh(new THREE.CircleGeometry(size * 1.8, 24), new THREE.MeshBasicMaterial({ color: halo, fog: false, transparent: true, opacity: .35, depthWrite: false }));
  glow.position.z = -.1;
  group.add(glow, disc);
  scene.add(group);
  return group;
}
