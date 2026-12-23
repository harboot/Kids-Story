import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { addBirds, addBush } from './decor.js';
import { leapArc } from './magic.js';
import { createPatternGround, distanceToPath, hash2, waves } from './ground.js';

// The autumn mountain pass (scene 9): a road from the west through golden grass, red and
// orange maples, a pumpkin patch, a little wayside shrine, wooden lantern posts, pale
// standing rocks and a ring of misty violet hills. The trickster hides behind the big
// rock in the east.
const TAU = Math.PI * 2;
export const PASS_LAYOUT = Object.freeze({
  road: [[-24, 1.4], [-12, .8], [-4, 1], [2, 1.5], [6, 3.8], [12, 4.8], [24, 4]],
  rock: { x: 4.2, z: .85, r: 1.15 },
  maple: [-6.6, -6.4, 1.15],
  maples: [[9.6, -8.6, 1.1], [-12.6, -5.4, 1.2], [-11.6, 8.8, 1.1], [12.6, 9, 1.15], [3, -13.4, 1.2], [6.2, 13.6, 1.1], [-4.4, 14.6, 1.2], [15.4, -3.4, 1], [-3.6, -13.8, 1]],
  shrine: [1.8, -7.6], posts: [[-7.4, -1.2], [9.4, 6.6]],
  pumpkins: [[7.8, 1.2, .42], [8.5, 2, .32], [8.9, .8, .5], [7.7, 5.6, .3], [9.6, 1.9, .36], [-8.6, 5.2, .38], [-9.3, 4.4, .28]],
  spires: [[17.6, 9, 7], [-17.8, 4.6, 6], [-16, -11.6, 8], [10.8, -16.4, 9], [-8.6, -17.4, 7], [18.6, 1.6, 8], [11.6, 15.4, 6], [-13.6, 14.4, 7]],
});
const L = PASS_LAYOUT;

/** The ground: flat in the pass, hills rising beyond r 17. */
export function passTerrain(x, z) {
  const r = Math.hypot(x, z);
  return r > 17 ? (r - 17) * (.7 + .25 * Math.sin(Math.atan2(x, z) * 5)) : 0;
}

/** The height the camera must clear at (x, z): hills, trees, rocks, the shrine and lantern posts. */
export function passGround(x, z) {
  let h = Math.max(0, passTerrain(x, z));
  const near = (px, pz, d) => Math.hypot(x - px, z - pz) < d;
  for (const [tx, tz, s] of [L.maple, ...L.maples]) if (near(tx, tz, 2 * s)) h = Math.max(h, 4.7 * s);
  if (near(L.rock.x, L.rock.z, L.rock.r + .3)) h = Math.max(h, 1.5);
  if (near(...L.shrine, 1.4)) h = Math.max(h, 2.6);
  if (L.posts.some(p => near(...p, .7))) h = Math.max(h, 2.6);
  const r = Math.hypot(x, z);
  if (r > 16.5) h = Math.max(h, (r - 16.5) * 3);
  return h;
}

function passTint() {
  const grass = [0xc9a94e, 0xd6b85a, 0xb99a48, 0xe0c66a], leaves = [0xd8542e, 0xe8852e, 0xc23f2c];
  const trees = [L.maple, ...L.maples];
  return (x, z, h) => {
    const r = Math.hypot(x, z);
    const road = distanceToPath(L.road, x, z);
    if (road < 1.5 && r < 24) return h < .08 ? 0xa88c70 : h < .5 ? 0xd2b48c : 0xc6a67e;
    // Fallen leaves in a carpet round each maple, and a few blown over the meadow.
    if (trees.some(([tx, tz, s]) => Math.hypot(x - tx, z - tz) < 2.8 * s) && h < .6) return leaves[Math.floor(h * 5) % 3];
    if (r > 19) return h < .5 ? 0xa08a9a : 0x94809a;
    if (h < .035) return leaves[Math.floor(h * 85) % 3];
    return grass[Math.max(0, Math.min(3, Math.floor((waves(x, z) * .7 + h * .3) * 4)))];
  };
}

/** A maple: a forked trunk and a crown of faceted red and orange leaf balls (in its own group, so it can sway). */
function createMaple(THREE, parent, kit, [x, z, scale], i, name = 'Maple') {
  const { mesh, matte, facet } = kit;
  const bark = matte(0x5e4238), tones = [[0xd2452c, 0xe26a34], [0xe88a2e, 0xf0a840], [0xc23f3a, 0xd8583a]][i % 3].map(matte);
  const object = addGroup(THREE, parent, name, x, 0, z, i * 1.9);
  object.scale.setScalar(scale);
  mesh(new THREE.CylinderGeometry(.16, .27, 1.9, 6), bark, 0, .95, 0, 1, 1, 1, object).rotation.z = .08;
  mesh(new THREE.CylinderGeometry(.08, .13, 1.3, 5), bark, .42, 2.1, 0, 1, 1, 1, object).rotation.z = -.7;
  mesh(new THREE.CylinderGeometry(.08, .13, 1.3, 5), bark, -.45, 2.1, .1, 1, 1, 1, object).rotation.z = .75;
  const crown = addGroup(THREE, object, 'Maple crown', 0, 2.9, 0);
  [[0, .5, 0, 1.15], [.95, .05, .2, .85], [-.95, .1, .1, .9], [.1, -.05, .9, .75], [-.1, 0, -.9, .8], [.45, 1, -.3, .6]]
    .forEach(([px, py, pz, s], k) => { mesh(facet, tones[k % 2], px, py, pz, s, s * .75, s, crown).rotation.y = k; });
  return { object, crown };
}

/** Leaves that drift down inside the pass (one InstancedMesh); `gust` (0..1) sends more of them past the maple. */
function createLeafFall(THREE, parent, count = 46) {
  const leaves = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), count);
  leaves.name = 'Falling leaves';
  leaves.frustumCulled = false;
  parent.add(leaves);
  const tones = [0xe05a30, 0xf0a03a, 0xc8402e, 0xf2c24a].map(c => new THREE.Color(c));
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  const drops = Array.from({ length: count }, (_, i) => {
    leaves.setColorAt(i, tones[i % 4]);
    const own = i % 3 === 0; // every third leaf belongs to the tappable maple
    const a = hash2(i, 1) * TAU, r = own ? hash2(i, 2) * 2 : 3 + hash2(i, 2) * 12;
    return { own, x: (own ? L.maple[0] : 0) + Math.sin(a) * r, z: (own ? L.maple[1] : 0) + Math.cos(a) * r, phase: hash2(i, 3), rate: .09 + hash2(i, 4) * .05 };
  });
  return (time, gust) => {
    drops.forEach((d, i) => {
      const k = (time * d.rate + d.phase) % 1, spin = time * 1.6 + i;
      const size = (d.own ? .06 + .09 * gust : .085) * Math.min(1, k * 10, (1 - k) * 10);
      p.set(d.x + Math.sin(spin * .7) * .6, .05 + (1 - k) * (d.own ? 3.4 : 5), d.z + Math.cos(spin * .6) * .5);
      leaves.setMatrixAt(i, m.compose(p, q.setFromEuler(e.set(spin, spin * .6, 0)), s.set(size, size * .2, size * 1.3)));
    });
    leaves.instanceMatrix.needsUpdate = true;
  };
}

/** Builds the pass. Returns { maple, update(dt), reset() }. */
export function createAutumnPass(THREE, scene, kit) {
  const { mesh, matte, round, box, facet } = kit;
  scene.add(createPatternGround(THREE, { size: 110, segments: 110, tint: passTint(), height: passTerrain, name: 'Autumn ground' }));
  const pale = matte(0xe4dccf), pale2 = matte(0xcfc4ba), wood = matte(0x6e4a34), red = matte(0xb8322c), slate = matte(0x5a5870), gold = matte(0xe0b041), glow = matte(0xffd890);

  const rocks = addGroup(THREE, scene, 'Pale rocks');
  // The hiding rock: a cluster low enough to peek over.
  const R = L.rock;
  mesh(facet, pale, R.x, .5, R.z, 1.05, .85, .75, rocks).rotation.y = .4;
  mesh(facet, pale2, R.x - .85, .3, R.z + .2, .55, .5, .5, rocks).rotation.y = 1;
  mesh(facet, pale2, R.x + .8, .32, R.z + .25, .6, .55, .5, rocks).rotation.y = 2;
  for (const [x, z, s] of [[-3.4, -4.6, .5], [-10.2, -1.8, .6], [2.8, 8.4, .55], [-5.6, 7.6, .5], [10.6, -3, .65], [-1.6, -9.8, .6]]) {
    mesh(facet, pale, x, s * .4, z, s, s * .75, s * .85, rocks).rotation.y = x;
    mesh(facet, pale2, x + s, s * .2, z + s * .5, s * .5, s * .4, s * .5, rocks).rotation.y = z;
  }
  // Tall standing rocks round the edge.
  for (const [x, z, h] of L.spires) {
    const y = passTerrain(x, z);
    mesh(new THREE.CylinderGeometry(.5, 1.5, h, 6), pale, x, y + h / 2 - .5, z, 1, 1, 1, rocks).rotation.set(.04, x, .05);
    mesh(new THREE.CylinderGeometry(.35, 1, h * .6, 5), pale2, x + 1.5, y + h * .3 - .4, z + .8, 1, 1, 1, rocks).rotation.set(-.05, z, -.07);
    mesh(facet, matte(0xc87a3a), x, y + h - .5, z, .7, .35, .7, rocks);
  }

  const own = createMaple(THREE, scene, kit, L.maple, 0, 'Old maple');
  const others = L.maples.map((spot, i) => createMaple(THREE, scene, kit, spot, i + 1));
  let gust = 0;
  const mapleTap = createTapReaction({ duration: 2.4, apply(p) { gust = pulse(p); }, rest() { gust = 0; } });

  // Pumpkins on their vines.
  const patch = addGroup(THREE, scene, 'Pumpkin patch');
  const orange = matte(0xe8842a), orange2 = matte(0xd66f22), vine = matte(0x6a8a3a);
  L.pumpkins.forEach(([x, z, s], i) => {
    for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; mesh(round, k % 2 ? orange : orange2, x + Math.sin(a) * s * .38, s * .72, z + Math.cos(a) * s * .38, s * .62, s * .75, s * .62, patch); }
    mesh(new THREE.CylinderGeometry(.03, .05, .2, 5), vine, x, s * 1.5, z, 1, 1, 1, patch).rotation.z = .3;
    mesh(facet, vine, x + s * 1.2, .08, z + (i % 2 ? .3 : -.3), .3, .05, .22, patch).rotation.y = i;
  });

  // The wayside shrine: a stone base, a little red house with a slate roof and a lamp inside.
  const shrine = addGroup(THREE, scene, 'Wayside shrine', L.shrine[0], 0, L.shrine[1]);
  mesh(box, pale2, 0, .2, 0, 1.6, .4, 1.3, shrine);
  mesh(box, red, 0, .95, -.2, 1.1, 1.1, .6, shrine);
  mesh(box, matte(0x4a2a26), 0, .95, .11, .7, .8, .04, shrine);
  mesh(round, glow, 0, .85, .16, .14, .18, .08, shrine);
  mesh(new THREE.CylinderGeometry(.2, 1, .6, 4).rotateY(Math.PI / 4), slate, 0, 1.8, -.1, 1.15, 1, .9, shrine);
  mesh(round, gold, 0, 2.15, -.1, .1, .14, .1, shrine);
  // Lantern posts by the road.
  for (const [x, z] of L.posts) {
    const post = addGroup(THREE, scene, 'Lantern post', x, 0, z);
    mesh(new THREE.CylinderGeometry(.07, .09, 2.3, 6), wood, 0, 1.15, 0, 1, 1, 1, post);
    mesh(box, wood, .25, 2.2, 0, .7, .07, .07, post);
    mesh(round, matte(0xe85a34), .5, 1.85, 0, .2, .25, .2, post);
    mesh(box, gold, .5, 2.08, 0, .16, .05, .16, post);
    mesh(box, gold, .5, 1.6, 0, .16, .05, .16, post);
  }
  const bushes = addGroup(THREE, scene, 'Autumn bushes');
  const leafA = matte(0xc8742e), leafB = matte(0xa88a3a), berry = matte(0xd8283a);
  for (const [x, z, s, i] of [[-9.6, -4, .7, 0], [4.4, -9.6, .7, 1], [9.8, 10.4, .8, 2], [-8, 10.6, .7, 3], [1, 11.6, .7, 4], [12.4, -6.6, .8, 5], [-13.4, 3.6, .8, 6]])
    addBush(kit, bushes, x, z, s, i % 2 ? leafA : leafB, i % 3 === 0 ? berry : null);

  // Slow bands of mist low over the hills, and far violet ridges.
  const mistMat = new THREE.MeshBasicMaterial({ color: 0xf2e6f0, transparent: true, opacity: .4, depthWrite: false });
  const mist = Array.from({ length: 10 }, (_, i) => {
    const m = new THREE.Mesh(kit.round, mistMat);
    m.name = 'Mist';
    m.scale.set(5 + (i % 3), .8, 2.4);
    scene.add(m);
    return { m, a: i / 10 * TAU, r: 21 + (i % 3) * 3, y: 2.6 + (i % 2) * 1.6 };
  });
  const ridges = addGroup(THREE, scene, 'Far ridges');
  const tones = [matte(0x9a86a8), matte(0xb09ab8), matte(0x84749a)];
  for (let i = 0; i < 20; i++) {
    const a = i / 20 * TAU, r = 42 + (i * 53 % 11), h = 16 + (i * 31 % 13);
    mesh(new THREE.ConeGeometry(6 + (i % 3) * 1.4, h, 6), tones[i % 3], Math.sin(a) * r, h / 2 - 1, Math.cos(a) * r, 1, 1, 1, ridges);
  }
  const birds = addBirds(THREE, scene, kit, { count: 5, radius: 12, y: 11, color: 0x5a4a5a });
  const fall = createLeafFall(THREE, scene);

  let time = 0;
  const apply = () => {
    own.crown.rotation.z = .02 * Math.sin(time * .8) + .07 * gust * Math.sin(time * 5);
    others.forEach(({ crown }, i) => { crown.rotation.z = .02 * Math.sin(time * .8 + i); });
    mist.forEach(({ m, a, r, y }) => { const b = a + time * .012; m.position.set(Math.sin(b) * r, y, Math.cos(b) * r); m.rotation.y = b; });
    birds(time); fall(time, gust);
  };
  apply();
  return {
    maple: { object: own.object, tap: mapleTap, hit: createHitBox(THREE, own.object, { y: 2.4, radius: 1.7, name: 'Maple hit area' }) },
    update(dt) { const step = dt > 0 ? dt : 0; time += step; mapleTap.update(step); apply(); },
    reset() { time = 0; mapleTap.reset(); apply(); },
  };
}

/**
 * The granny's basket: heaped with peaches, until `trick(true)` shows what is really in
 * it: two frogs. Tap: a peach bounces (before) or a frog hops out and back in (after).
 */
export function createTrickBasket(THREE, scene, kit, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const { mesh, matte, round } = kit;
  const object = addGroup(THREE, scene, 'Fruit basket', x, 0, z, yaw);
  const straw = matte(0xd0a050), straw2 = matte(0xb08038), peach = matte(0xf6a46a), blush = matte(0xee7f6a), leaf = matte(0x6fa84c);
  mesh(new THREE.CylinderGeometry(.44, .32, .42, 12), straw, 0, .21, 0, 1, 1, 1, object);
  for (const y of [.12, .28]) mesh(new THREE.TorusGeometry(.38 + y * .15, .025, 4, 14).rotateX(Math.PI / 2), straw2, 0, y, 0, 1, 1, 1, object);
  mesh(new THREE.TorusGeometry(.44, .04, 5, 16).rotateX(Math.PI / 2), straw2, 0, .42, 0, 1, 1, 1, object);
  mesh(new THREE.TorusGeometry(.42, .03, 5, 14, Math.PI), straw2, 0, .42, 0, 1, 1.1, 1, object);
  const peaches = addGroup(THREE, object, 'Basket peaches', 0, .46, 0);
  for (let i = 0; i < 7; i++) {
    const a = i * TAU / 6, r = i === 6 ? 0 : .24;
    mesh(round, i % 2 ? peach : blush, Math.sin(a) * r, i === 6 ? .16 : 0, Math.cos(a) * r, .14, .14, .14, peaches);
    mesh(round, leaf, Math.sin(a) * r + .04, (i === 6 ? .16 : 0) + .13, Math.cos(a) * r, .06, .02, .035, peaches);
  }
  const green = matte(0x6fb04a), belly = matte(0xd8e8a0), dark = matte(0x24301a), white = matte(0xffffff);
  const frogs = [-1, 1].map(s => {
    const frog = addGroup(THREE, object, 'Frog', s * .17, .46, 0, s * .4);
    mesh(round, green, 0, .1, 0, .17, .13, .19, frog);
    mesh(round, belly, 0, .06, .07, .13, .09, .13, frog);
    for (const e of [-1, 1]) {
      mesh(round, green, e * .09, .23, .08, .065, .065, .06, frog);
      mesh(round, white, e * .095, .24, .125, .042, .045, .025, frog);
      mesh(round, dark, e * .095, .24, .148, .022, .026, .012, frog);
      mesh(round, green, e * .16, .04, -.03, .08, .05, .13, frog);
      mesh(round, green, e * .12, .01, .17, .05, .02, .06, frog);
    }
    return { frog, s };
  });
  let tricked = false, act = 0, clock = 0;
  const tap = createTapReaction({ duration: 2.4, apply(p) { act = p; }, rest() { act = 0; } });
  const basket = {
    id: 'fruit-basket', object, tap,
    hit: createHitBox(THREE, object, { y: .4, radius: .75, name: 'Basket hit area' }),
    get tricked() { return tricked; },
    trick(on = true) { tricked = on; },
    onTap() { tap.trigger(); sound(tricked ? 'croak' : 'peach'); },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      clock += step;
      tap.update(step);
      peaches.visible = !tricked;
      peaches.position.y = .46 + .1 * pulse(act) * Math.abs(Math.sin(act * TAU));
      frogs.forEach(({ frog, s }, i) => {
        frog.visible = tricked;
        // The right frog hops out beside the basket, sits, and hops back in; the left one bobs.
        const out = i ? smooth(act / .35) * (1 - smooth((act - .62) / .35)) : 0;
        const hop = i ? leapArc(act / .35, .6) + leapArc((act - .62) / .35, .6) : .16 * pulse(act) * Math.abs(Math.sin(act * TAU * 1.5));
        frog.position.set(s * .17 + .75 * out, .46 * (1 - out) + hop + .015 * Math.sin(clock * 2.4 + i * 2), .3 * out);
      });
    },
    reset() { tricked = false; clock = 0; tap.reset(); basket.update(0); },
  };
  basket.update(0);
  return basket;
}
