import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { seededRandom } from '../../core/random.js';
import { addPainted, createHalo, leafGeometry, lobeGeometry, loftGeometry, paintedGeometry, strandGeometry, turnedGeometry } from './finish.js';

// The rocky shore near the village at night (scene 7): a striped lighthouse with a
// turning beam, fishing boats at their moorings, the old fisherman's boat, a big
// friendly crab, waves that roll in and break, and boulders, nets, lantern posts,
// shells and beach grass. All original designs.
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const ease = (value, target, dt, rate = 7, speed = 2.4) => value + Math.max(-dt * speed, Math.min(dt * speed, (target - value) * Math.min(1, dt * rate)));
const ball = (THREE, r, detail = 2) => new THREE.IcosahedronGeometry(r, detail);
const rod = (THREE, r, h, sides = 7, r2 = r) => new THREE.CylinderGeometry(r, r2, h, sides);
/** Instances of one geometry; `places` are [x, y, z, size (number or [x, y, z]), yaw, tint]. */
function scatter(THREE, parent, name, geometry, material, places) {
  const batch = new THREE.InstancedMesh(geometry, material, places.length), spot = new THREE.Object3D(), color = new THREE.Color();
  places.forEach(([x, y, z, size = 1, yaw = 0, tint = 0xffffff], i) => { spot.position.set(x, y, z); spot.rotation.y = yaw; spot.scale.set(...(Array.isArray(size) ? size : [size, size, size])); spot.updateMatrix(); batch.setMatrixAt(i, spot.matrix); batch.setColorAt(i, color.set(tint)); });
  batch.name = name; batch.computeBoundingSphere();
  parent.add(batch);
  return batch;
}
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * The lighthouse on its rocky islet: red and white bands, a gallery with a rail, a
 * glowing lamp room and two soft light beams that turn slowly. Tap: the beams swing
 * round to shine on Big Blue (`aim` [x, z]) and brighten, then turn on again.
 */
export function createLighthouse({ THREE, scene, sound = () => {}, reducedMotion }, { x, z, aim }) {
  const root = addGroup(THREE, scene, 'Lighthouse', x, 0, z), dark = 0x34384e, around = (n, make) => Array.from({ length: n }, (_, k) => make(k / n * TAU, k)).flat();
  const radius = y => .6 + .46 * (1 - y / 7.1) ** 1.35; // the tower narrows in a curve
  addPainted(THREE, root, 'Lighthouse tower', [
    ...[[0, 0, 3.2], [1.9, 1, 1.6], [-1.7, 1.2, 1.4], [.6, -1.9, 1.5], [-2.3, -.8, 1.1]].map(([rx, rz, s], k) => ({ geometry: lobeGeometry(THREE, k + 2, 2), color: 0x82869c, low: 0x3c4256, at: [rx, -.4, rz], size: [s, s * .55, s], turn: [0, k * 2, 0] })),
    ...Array.from({ length: 6 }, (_, k) => ({ geometry: turnedGeometry(THREE, [0, .5, 1].map(t => [radius((k + t) * 1.15) + .02, .35 + (k + t) * 1.15]), 20), color: k % 2 ? 0xe8505a : 0xfff8ec, low: k % 2 ? 0xc23a4a : 0xdcd4d4 })),
    { geometry: new THREE.BoxGeometry(.56, 1.05, .14), color: 0x8a5a3a, low: 0x5e3a28, at: [0, 1.35, 1] }, { geometry: rod(THREE, .28, .14, 14).rotateX(Math.PI / 2), color: 0x8a5a3a, at: [0, 1.87, 1] },
    ...[0, 1, 2].map(k => ({ geometry: new THREE.BoxGeometry(.8 - k * .1, .12, .5 - k * .12), color: 0xa0a4b4, at: [0, .5 + k * .12, 1.35 - k * .1] })),
    { geometry: turnedGeometry(THREE, [[.58, 7], [.8, 7.25], [1.08, 7.38], [1.08, 7.5], [0, 7.5]], 20), color: dark },
    ...around(14, a => ({ geometry: rod(THREE, .022, .45, 5), color: dark, at: [Math.sin(a) * 1.01, 7.72, Math.cos(a) * 1.01] })), ...[7.74, 7.95].map(y => ({ geometry: new THREE.TorusGeometry(1.01, .025, 5, 24).rotateX(Math.PI / 2), color: dark, at: [0, y, 0] })),
    ...around(8, a => ({ geometry: rod(THREE, .03, .95, 5), color: dark, at: [Math.sin(a) * .6, 8, Math.cos(a) * .6] })),
    { geometry: turnedGeometry(THREE, [[.78, 8.42], [.74, 8.52], [.5, 8.85], [.18, 9.06], [.1, 9.1], [.12, 9.2], [0, 9.3]], 18), color: 0xe8505a, low: 0xb03444 }, { geometry: rod(THREE, .02, .5, 5), color: dark, at: [0, 9.5, 0] },
  ], { double: true });
  addPainted(THREE, root, 'Lighthouse windows', [1.15, 2.6, 4.3].map((h, k) => ({ geometry: new THREE.CapsuleGeometry(.11, .2, 3, 8), color: 0xffe2a0, low: 0xffc060, at: [0, h + 1.5, radius(h + 1.15) + .01], size: [1, 1, .4] })), { lit: false });
  const lamp = addPainted(THREE, root, 'Lighthouse lamp', [{ geometry: turnedGeometry(THREE, [[.3, -.42], [.5, -.2], [.52, .1], [.36, .36], [0, .42]], 14), color: 0xfffbe0, low: 0xffdc80 }], { lit: false });
  lamp.position.y = 8;
  const halo = createHalo(THREE, root, { color: 0xffe0a0, size: 5, opacity: .5, position: [0, 8, 0] });
  // The beams: two long soft cones from the lamp, on a turning pivot.
  const pivot = addGroup(THREE, root, 'Lighthouse beams', 0, 8, 0);
  const beamMaterial = new THREE.MeshBasicMaterial({ color: 0xfff2c0, vertexColors: true, transparent: true, opacity: .26, depthWrite: false, side: THREE.DoubleSide, fog: false, blending: THREE.AdditiveBlending });
  const beamGeometry = new THREE.ConeGeometry(2.2, 24, 16, 6, true).translate(0, -12, 0), reach = beamGeometry.attributes.position, fade = [];
  for (let i = 0; i < reach.count; i++) { const k = (1 + reach.getY(i) / 24) ** 1.6; fade.push(k, k, k); } // bright at the lamp, gone at its end
  beamGeometry.setAttribute('color', new THREE.Float32BufferAttribute(fade, 3));
  beamGeometry.rotateX(-Math.PI / 2 - .06); // pointing along +z, a little down
  for (const s of [0, Math.PI]) { const beam = new THREE.Mesh(beamGeometry, beamMaterial); beam.name = 'Light beam'; beam.rotation.y = s; beam.raycast = () => {}; pivot.add(beam); }
  const light = new THREE.PointLight(0xffe0a0, 2, 10, 1.4);
  light.position.set(0, 8, 0);
  root.add(light);
  const hit = createHitBox(THREE, root, { radius: 1.6, y: 5, name: 'lighthouse hit area' });
  hit.scale.set(1, 2.6, 1);
  const toAim = Math.atan2(aim[0] - x, aim[1] - z);
  let angle = 0, focus = 0, focusFor = 0;
  return {
    id: 'lighthouse', object: root, hit,
    onTap() { focusFor = 2.4; sound('lighthouse'); },
    update(dt) {
      const calm = reducedMotion?.() ? .4 : 1;
      focusFor = Math.max(0, focusFor - dt);
      focus = ease(focus, focusFor > 0 ? 1 : 0, dt, 4, 2);
      if (focusFor > 0) angle += Math.max(-dt * 1.4, Math.min(dt * 1.4, wrap(toAim - angle) * Math.min(1, dt * 3)));
      else angle += dt * .5 * calm;
      angle = wrap(angle);
      pivot.rotation.y = angle;
      beamMaterial.opacity = .26 + focus * .3;
      halo.scale.setScalar(5 + focus * 3);
      lamp.scale.setScalar(1 + focus * .15);
    },
    reset() { angle = focus = focusFor = 0; },
  };
}

/**
 * A little wooden fishing boat in one mesh: a clinker hull with a raised bow (+z), ribs, benches,
 * a floor, oars and (optional) a mast with its sail rolled up. `kit` is not used any more.
 * `half` 1 or -1 makes only the bow or the stern half, splintered at z 0 (scene 9's broken boat).
 */
export function buildBoat(THREE, kit, parent, color, { mast = true, half = 0 } = {}) {
  const from = half > 0 ? 0 : -1, to = half < 0 ? 0 : 1, has = z => !half || Math.sign(z) === half;
  const tone = (k, hex = color) => new THREE.Color(hex).multiplyScalar(k).getHex(), LONG = 1.85;
  const line = (u, v) => { // u -1 (stern) to 1 (bow), v 0 (keel) to 1 (rail)
    const full = u > 0 ? (1 - u ** 2.4) ** .75 : 1 - .28 * u * u, belly = Math.sin(Math.PI / 2 * (.18 + .82 * v) ** .8);
    return [full * belly * .82, -.28 + v * (.62 + (u > 0 ? .3 * u * u : .08 * u * u)), u * (LONG - .12 * (1 - v))];
  };
  const strake = (v0, v1, out, c, side) => { // one plank along the hull
    const positions = [], index = [], n = 16;
    for (let i = 0; i <= n; i++) for (const v of [v0, v1]) { const [x, y, z] = line(from + (to - from) * i / n, v); positions.push(side * (x + out * (v === v0 ? 1 : .3)), y, z); }
    for (let i = 0; i < n; i++) { const a = i * 2; if (side > 0) index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); else index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); g.setIndex(index); g.computeVertexNormals();
    return { geometry: g, color: c };
  };
  const rail = s => Array.from({ length: 13 }, (_, i) => { const [x, y, z] = line(from + (to - from) * i / 12, 1); return [s * x, y, z]; }), wood = 0x9a6c42, pale = 0xd8b07a;
  const stern = new THREE.Shape([...[0, .25, .5, .75, 1].map(v => line(-1, v)), ...[1, .75, .5, .25, 0].map(v => { const [x, y, z] = line(-1, v); return [-x, y, z]; })].map(([x, y]) => new THREE.Vector2(x, y)));
  const width = (u, v) => line(u, v)[0] * 2;
  addPainted(THREE, parent, 'Boat shape', [
    ...[-1, 1].flatMap(s => [[0, .3, .6], [.3, .55, .85], [.55, .8, 1], [.8, 1, 1.12]].map(([a, b, k]) => strake(a, b, .03, tone(k), s))),
    ...[-1, 1].map(s => ({ geometry: strandGeometry(THREE, rail(s), Array(13).fill(.042), { sides: 6 }), color: 0xfff2dc, low: 0xe0c8a8 })),
    ...(half > 0 ? [] : [{ geometry: new THREE.ShapeGeometry(stern), color: tone(.9), at: [0, 0, -LONG] }]), ...(half < 0 ? [] : [{ geometry: strandGeometry(THREE, [[0, -.3, .9], [0, -.2, 1.5], [0, .2, 1.84], [0, .72, 1.95]], [.05, .06, .055, .05], { sides: 6 }), color: 0xfff2dc }]),
    { geometry: new THREE.BoxGeometry(width(0, .2) * .92, .04, half > 0 ? 1 : half ? 1.6 : 2.6), color: pale, low: pale, at: [0, -.1, half > 0 ? .5 : half ? -.8 : -.3] },
    ...[[.55, .55], [-.35, .6], [-1.25, .6]].filter(([z]) => has(z)).map(([z, v]) => ({ geometry: new THREE.BoxGeometry(width(z / LONG, v) * .98, .06, .3), color: pale, low: wood, at: [0, .14, z] })),
    ...(half ? Array.from({ length: 11 }, (_, k) => { const s = k < 5.5 ? -1 : 1, v = Math.abs(k - 5) / 5, [x, y] = line(0, v); return { geometry: new THREE.ConeGeometry(.085, .26 + (k % 3) * .13, 4).rotateX(-half * Math.PI / 2), color: 0xf0cc94, low: 0xc89a68, at: [s * x, y, -half * .05], size: [1, .5, 1] }; }) : []), // the splinters
    ...(half ? [] : [-1, 1]).flatMap(s => [{ geometry: new THREE.TorusGeometry(.06, .016, 5, 10), color: 0x5a5a68, at: [s * .84, .44, -.1], turn: [0, Math.PI / 2, 0] },
      { geometry: rod(THREE, .026, 1.9, 6), color: pale, at: [s * .62, .42, -.3], turn: [1.42, 0, s * .1] }, { geometry: ball(THREE, .1), color: pale, at: [s * .71, .58, -1.28], size: [.7, .22, 2], turn: [-.15, 0, 0] }]),
    ...(mast ? [{ geometry: rod(THREE, .035, 2.4, 8, .05), color: wood, at: [0, 1.25, .55] }, { geometry: rod(THREE, .025, 1.7, 6).rotateX(Math.PI / 2), color: wood, at: [0, .95, -.25] }, { geometry: strandGeometry(THREE, [[0, 1.04, .5], [0, 1.06, .1], [0, 1.05, -.4], [0, 1.02, -1]], [.07, .13, .12, .05], { sides: 8 }), color: 0xfff6e4, low: 0xd8c8b4 },
      ...[.2, -.25, -.65].map(z => ({ geometry: new THREE.TorusGeometry(.125, .012, 4, 10), color: wood, at: [0, 1.05, z] })), { geometry: strandGeometry(THREE, [[0, 2.42, .55], [0, 1.5, 1.35], [0, .74, 1.92]], [.01, .01, .01], { sides: 3 }), color: 0xe0c890 }, { geometry: leafGeometry(THREE, .4, .2).rotateX(Math.PI / 2), color: 0xf06a5a, at: [0, 2.35, .55], turn: [Math.PI, 0, 0] }] : []),
  ], { double: true });
}

/** Fishing boats at their moorings, rocking on the swell (decoration). */
export function createMooredBoats({ THREE, scene, kit, reducedMotion }, spots) {
  const colors = [0x3a6ab8, 0xe8a040, 0x4f8a5a, 0xd8603a];
  const boats = spots.map(({ x, z, yaw }, k) => {
    const root = addGroup(THREE, scene, 'Moored boat', x, -.3, z, yaw);
    buildBoat(THREE, kit, root, colors[k % colors.length], { mast: k % 2 === 0 });
    const px = x + Math.sin(yaw) * 2.3, pz = z + Math.cos(yaw) * 2.3; // the mooring post
    addPainted(THREE, scene, 'Mooring post', [{ geometry: turnedGeometry(THREE, [[.11, -.9], [.09, .5], [.12, .56], [.1, .68], [0, .7]], 9), color: 0x9a7450, low: 0x3c3038, at: [px, 0, pz] }, { geometry: new THREE.TorusGeometry(.11, .025, 5, 12).rotateX(Math.PI / 2), color: 0xe0c890, at: [px, .4, pz] },
      { geometry: strandGeometry(THREE, [[px, .4, pz], [px - Math.sin(yaw) * .25, .2, pz - Math.cos(yaw) * .25], [x + Math.sin(yaw) * 1.9, .35, z + Math.cos(yaw) * 1.9]], [.016, .016, .016], { sides: 4 }), color: 0xe0c890 }]);
    return { root, k };
  });
  let clock = 0;
  return {
    update(dt) { clock += dt * (reducedMotion?.() ? .4 : 1); for (const { root, k } of boats) { root.position.y = -.3 + Math.sin(clock * 1.1 + k) * .06; root.rotation.z = Math.sin(clock * .9 + k * 2) * .05; } },
    reset() { clock = 0; },
  };
}

/** The old fisherman's boat on the water (a group his figure stands in); it rocks gently. */
export function createFishermanBoat({ THREE, scene, kit, reducedMotion }, { x, z, yaw = 0 }) {
  const root = addGroup(THREE, scene, "Fisherman's boat", x, -.3, z, yaw);
  buildBoat(THREE, kit, root, 0x8a3a3a, { mast: false });
  addPainted(THREE, root, 'Boat lantern', [{ geometry: turnedGeometry(THREE, [[.07, -.14], [.11, -.06], [.11, .06], [.07, .14]], 9), color: 0xfff0b0, low: 0xffb050, at: [0, .84, 1.62] }], { lit: false });
  addPainted(THREE, root, 'Lantern frame', [.68, 1].map(y => ({ geometry: rod(THREE, .1, .04, 9), color: 0x3a3c4c, at: [0, y, 1.62] })));
  createHalo(THREE, root, { color: 0xffc070, size: 1.5, opacity: .45, position: [0, .84, 1.62] });
  let clock = 0;
  return {
    root,
    update(dt) { clock += dt * (reducedMotion?.() ? .4 : 1); root.position.y = -.3 + Math.sin(clock * 1.2) * .05; root.rotation.z = Math.sin(clock * .8) * .04; },
    reset() { clock = 0; },
  };
}

/**
 * A big friendly crab on the sand: a round orange shell, eyes on stalks, six legs
 * and two big claws. Tap: it scuttles sideways and back, waving its claws, or it
 * snaps its claws "click-click" with its eyes popping up.
 */
export function createCrab({ THREE, scene, sound = () => {}, reducedMotion }, { x, z, yaw = 0 }) {
  const root = addGroup(THREE, scene, 'Crab', x, 0, z, yaw);
  const body = addGroup(THREE, root, 'Crab body', 0, .35, 0), red = 0xf0703e, deep = 0xb84426, pale = 0xffd49a;
  const line = (points, radii, sides = 7) => strandGeometry(THREE, points, radii, { sides });
  addPainted(THREE, body, 'Crab shell', [{ geometry: lobeGeometry(THREE, 2, 3), color: red, low: deep, size: [.56, .27, .43] }, { geometry: ball(THREE, 1, 2), color: pale, at: [0, -.1, .04], size: [.47, .15, .36] },
    ...[[-.2, .2, -.05, .07], [.22, .2, -.1, .08], [0, .245, -.16, .06], [.06, .24, .1, .045], [-.34, .1, -.12, .05], [.36, .1, .06, .05]].map(([a, b, c, size]) => ({ geometry: ball(THREE, size, 1), color: 0xffa070, at: [a, b, c], size: [1, .4, 1] })),
    { geometry: line([[-.13, .03, .41], [-.06, -.03, .43], [.06, -.03, .43], [.13, .03, .41]], [.008, .018, .018, .008], 5), color: 0x5a1e14 }, ...[-1, 1].map(s => ({ geometry: ball(THREE, .05, 1), color: 0xff9a90, at: [s * .24, .03, .36], size: [1, .7, .5] }))]);
  const eyes = [-1, 1].map(s => {
    const stalk = addGroup(THREE, body, 'Crab eye', s * .15, .15, .29);
    addPainted(THREE, stalk, 'Crab eye shape', [{ geometry: line([[0, 0, 0], [s * .01, .12, .015], [0, .22, 0]], [.04, .028, .035]), color: red, low: deep }, { geometry: ball(THREE, .1), color: 0xffffff, at: [0, .28, 0] }, { geometry: ball(THREE, .056), color: 0x1e1614, at: [-s * .01, .285, .062], size: [1, 1.15, .7] }, { geometry: ball(THREE, .018, 1), color: 0xffffff, at: [.015, .315, .1] }]);
    return stalk;
  });
  const legs = [];
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    const leg = addGroup(THREE, body, 'Crab leg', s * .42, -.05, .13 - k * .18, 0);
    addPainted(THREE, leg, 'Crab leg shape', [{ geometry: line([[0, 0, 0], [s * .2, .1, -.02 - k * .05], [s * .33, -.06, -.03 - k * .07], [s * .38, -.29, -.02 - k * .08]], [.05, .045, .035, .006]), color: red, low: deep }]);
    legs.push({ leg, s, k });
  }
  const claws = [-1, 1].map(s => {
    const arm = addGroup(THREE, body, 'Crab claw', s * .42, .05, .3);
    addPainted(THREE, arm, 'Crab arm', [{ geometry: line([[0, 0, 0], [s * .12, .12, .07], [s * .16, .28, .17]], [.05, .06, .065]), color: red, low: deep }]);
    const pincer = addGroup(THREE, arm, 'Pincer', s * .16, .32, .2), top = addGroup(THREE, pincer, 'Pincer top', 0, .05, .07);
    addPainted(THREE, pincer, 'Pincer shape', [{ geometry: ball(THREE, 1, 2), color: red, low: deep, size: [.15, .15, .15] }, { geometry: line([[0, -.06, .05], [s * .02, -.1, .17], [0, -.03, .32]], [.09, .065, .008]), color: pale, low: red }]);
    addPainted(THREE, top, 'Pincer finger', [{ geometry: line([[0, 0, -.03], [s * .02, .07, .12], [0, 0, .27]], [.09, .075, .008]), color: pale, low: red }]);
    return { arm, top, s };
  });
  const hit = createHitBox(THREE, root, { radius: .8, y: .4, name: 'Crab hit area' });
  let clock = x, walk = 0, w = { scuttle: 0, snap: 0 }, want = { ...w }, side = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, v) { want = { scuttle: v ? 0 : hold(t, 0, .9), snap: v ? hold(t, 0, .8) : 0 }; side = v ? 0 : Math.sin(TAU * smooth(t / .9)) * (t < .9 ? 1 : 0); },
    rest() { want = { scuttle: 0, snap: 0 }; side = 0; } });
  let offset = 0;
  return {
    id: 'crab', object: root, hit,
    onTap() { const v = reaction.trigger(); sound(v ? 'snip' : 'scuttle'); },
    update(dt) {
      reaction.update(dt);
      for (const key of Object.keys(w)) w[key] = ease(w[key], want[key], dt);
      const calm = reducedMotion?.() ? .4 : 1;
      clock += dt;
      walk += dt * (1.2 + w.scuttle * 7) * calm;
      offset = ease(offset, side * .9, dt, 5, 2);
      body.position.x = offset;
      body.position.y = .35 + Math.abs(Math.sin(walk)) * .04 * (.3 + w.scuttle);
      for (const { leg, s, k } of legs) leg.rotation.x = Math.sin(walk + k * 2 + (s > 0 ? Math.PI : 0)) * .3 * (.2 + w.scuttle);
      const snapClock = clock * 9;
      for (const { arm, top, s } of claws) {
        arm.rotation.z = s * (-.2 - .9 * w.scuttle - .5 * w.snap) + Math.sin(clock * 3 + s) * .2 * w.scuttle;
        top.rotation.x = -.15 - (.35 + Math.sin(snapClock + s) * .35) * w.snap - Math.sin(clock * 1.3) * .05;
      }
      for (const eye of eyes) eye.scale.y = 1 + w.snap * .4;
    },
    reset() { reaction.reset(); offset = side = 0; for (const key of Object.keys(w)) w[key] = want[key] = 0; },
  };
}

/**
 * Silvery waves rolling in to the shore: rows of foam that come in and fade, again
 * and again. Tap: a big wave rises, rolls in and breaks with a splash along the shore.
 * `splash(point)` is called where it breaks. The shore runs along x at `shore` (z).
 */
export function createWaves({ THREE, scene, sound = () => {}, reducedMotion }, { from = -10, to = 10, shore = -1.2, out = -5, splash = () => {} }) {
  const root = addGroup(THREE, scene, 'Waves', 0, 0, 0);
  const foam = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x3a5274 });
  const rows = [0, 1, 2].map(k => { // a long curling crest: foam on top, green-blue water in front of it
    const row = addGroup(THREE, root, 'Wave crest', 0, -.28, out), positions = [], colors = [], index = [], n = 64, c = new THREE.Color();
    const profile = [[-.62, 0, 0x5aa0c4], [-.3, .05, 0x7ec0da], [-.08, .095, 0xf4fbff], [.06, .085, 0xffffff], [.16, .035, 0xe0f4ff], [.36, .004, 0x9ad0e6]];
    for (let i = 0; i <= n; i++) {
      const px = from + (to - from) * i / n, bend = Math.sin(px * .55 + k * 2) * .22 + Math.sin(px * 1.9 + k) * .07, high = .75 + .3 * Math.sin(px * .8 + k * 1.4) + .15 * Math.sin(px * 3.1), end = Math.min(1, i / 5, (n - i) / 5);
      profile.forEach(([pz, py, tint], m) => { positions.push(px, py * high * end, pz * (.8 + .2 * end) + bend + (m === 4 ? Math.sin(px * 6.3) * .05 : 0)); c.set(tint); colors.push(c.r, c.g, c.b); });
      if (i) for (let m = 0; m < 5; m++) { const a = (i - 1) * 6 + m, b = a + 6; index.push(a, a + 1, b, a + 1, b + 1, b); }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geometry.setIndex(index); geometry.computeVertexNormals();
    const crest = new THREE.Mesh(geometry, foam); crest.name = 'Sea foam'; row.add(crest);
    return { row, k };
  });
  // The thin sheet of water that runs up the sand after a wave and slides back.
  const wash = new THREE.Mesh(new THREE.PlaneGeometry(to - from, 1, 40, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: .2, depthWrite: false }));
  { const p = wash.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) > .1) p.setZ(i, p.getZ(i) + Math.sin(p.getX(i) * .9) * .22 + Math.sin(p.getX(i) * 2.3) * .1); }
  wash.name = 'Sea wash'; wash.raycast = () => {}; wash.position.set((from + to) / 2, .0, shore + 1);
  root.add(wash);
  const hit = createHitBox(THREE, root, { radius: 1.4, y: 0, name: 'waves hit area' });
  hit.position.set((from + to) / 2 - 5, -.2, (shore + out) / 2);
  const at = new THREE.Vector3();
  let clock = 0, big = 0, bigWant = 0, broke = true, bigClock = -1;
  return {
    id: 'waves', object: root, hit,
    onTap() { bigClock = 0; broke = false; sound('wave'); },
    update(dt) {
      const calm = reducedMotion?.() ? .4 : 1;
      clock += dt * .28 * calm;
      if (bigClock >= 0) { bigClock += dt; if (bigClock > 2.4) bigClock = -1; }
      bigWant = bigClock >= 0 ? hold(bigClock / 2.4, 0, .6) : 0;
      big = ease(big, bigWant, dt, 5, 2);
      const tide = Math.max(0, Math.sin(clock * TAU * 3)); // (a wave arrives three times a round)
      wash.position.z = shore + .55 + tide * .75; wash.position.y = -.16 + tide * .13; wash.scale.z = .5 + tide * .9; wash.material.opacity = .05 + .2 * tide;
      for (const { row, k } of rows) {
        const u = (clock + k / 3) % 1, lead = k === 0 ? big : 0;
        row.position.z = out + (shore - out) * smooth(u);
        row.position.y = -.28 + Math.sin(Math.PI * u) * (.06 + lead * .5);
        row.scale.set(1, Math.max(.05, Math.sin(Math.PI * u) * (1 + lead * 3)), 1 + lead);
        if (k === 0 && lead > .6 && u > .75 && !broke) {
          broke = true; sound('splash');
          for (let i = 0; i < 6; i++) splash(at.set(from + 1 + i * (to - from - 2) / 5, -.3, shore));
        }
      }
    },
    reset() { clock = big = bigWant = 0; bigClock = -1; broke = true; },
  };
}

/**
 * The shore's decoration (batched): boulders along the waterline, a tide pool, an
 * upturned rowing boat, fishing nets drying on poles, lantern posts with warm
 * lights, driftwood, shells and starfish, and tufts of beach grass.
 */
export function createShoreDecor({ THREE, scene }, { boulders, lanterns, seed = 7, clear = () => false }) {
  const random = seededRandom(seed), group = addGroup(THREE, scene, 'Shore decor'), lit = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  // Boulders, dark and wet at their feet, with pebbles round them.
  const boulder = paintedGeometry(THREE, [{ geometry: lobeGeometry(THREE, 2.2, 2), color: 0xa4a8ba, low: 0x3e4458 }]), stones = boulders.map(([bx, bz, s]) => [bx, s * .15 - .2, bz, [s, s * .66, s * .88], random() * TAU, [0xffffff, 0xe8dcd8, 0xd8e0f0][Math.floor(random() * 3)]]);
  for (let k = 0; k < 60; k++) { const [bx, bz, s] = boulders[k % boulders.length], a = random() * TAU, d = s * (1 + random() * .7), size = .08 + random() * .16; stones.push([bx + Math.sin(a) * d, bz + Math.cos(a) * d > 0 ? .02 : -.06, bz + Math.cos(a) * d, [size * 1.3, size * .7, size], a, k % 2 ? 0xffffff : 0xe0c8c0]); }
  for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; stones.push([-5.4 + Math.sin(a) * 1, .03, 1.6 + Math.cos(a) * .95, [.25, .16, .2], a]); } // round the tide pool
  scatter(THREE, group, 'Boulders', boulder, lit, stones);
  const star = (sx, sz, s, c) => Array.from({ length: 5 }, (_, k) => ({ geometry: strandGeometry(THREE, [[0, .03, 0], [0, .04, .1 * s], [0, .015, .24 * s]], [.055 * s, .05 * s, .012 * s], { sides: 6 }), color: c, at: [sx, .01, sz], turn: [0, k / 5 * TAU, 0] }));
  const net = (nx, nz, yaw) => {
    const at = (a, y, d = 0) => [nx + Math.cos(yaw) * a + Math.sin(yaw) * d, y, nz - Math.sin(yaw) * a + Math.cos(yaw) * d], sag = a => 1.55 - .28 * (1 - a * a), rope = (points, r = .012) => ({ geometry: strandGeometry(THREE, points, points.map(() => r), { sides: 3 }), color: 0xd0c48a });
    return [...[-1, 1].map(s => ({ geometry: rod(THREE, .05, 1.9, 7, .065), color: 0x9a7450, low: 0x5a4030, at: at(s, .95) })), ...[0, .28, .56, .84].map(d => rope([-1, -.5, 0, .5, 1].map(a => at(a, sag(a) - d, Math.sin(a * 5 + d * 4) * .05)), d ? .012 : .022)),
      ...Array.from({ length: 11 }, (_, k) => { const a = -1 + k * .2; return rope([0, .28, .56, .84].map((d, i) => at(a + (i % 2 ? .07 : -.03), sag(a) - d, Math.sin(a * 5 + d * 4) * .05))); }), ...Array.from({ length: 6 }, (_, k) => ({ geometry: ball(THREE, .075, 1), color: k % 2 ? 0xffd166 : 0xf0705a, at: at(-.8 + k * .32, sag(-.8 + k * .32) + .05) }))];
  };
  const upturned = addGroup(THREE, group, 'Upturned boat', 4.6, .42, 3.2, .5);
  upturned.rotation.z = Math.PI - .12;
  buildBoat(THREE, null, upturned, 0x4a86d0, { mast: false });
  addPainted(THREE, group, 'Beach things', [
    { geometry: new THREE.CircleGeometry(.95, 18).rotateX(-Math.PI / 2), color: 0x5aa4cc, at: [-5.4, .025, 1.6] }, { geometry: new THREE.CircleGeometry(.6, 16).rotateX(-Math.PI / 2), color: 0x3a7cac, at: [-5.4, .03, 1.6] },
    ...star(-5.3, 1.5, 1, 0xff9a6a), ...star(3.6, 1.2, 1.1, 0xff8a8a), ...star(-1.2, 3.4, .9, 0xffc060), ...net(-7.4, 3.6, .3), ...net(7.2, 4.6, -.4),
    ...lanterns.flatMap(([lx, lz]) => [{ geometry: rod(THREE, .045, 1.8, 7, .07), color: 0x8a6848, low: 0x4c3a34, at: [lx, .9, lz] }, { geometry: turnedGeometry(THREE, [[.17, 1.94], [.1, 2.05], [.03, 2.14], [0, 2.16]], 8), color: 0x3a3c4c, at: [lx, 0, lz] }, { geometry: rod(THREE, .13, .05, 8), color: 0x3a3c4c, at: [lx, 1.6, lz] }]),
    ...Array.from({ length: 6 }, () => { const a = random() * TAU, r = 3 + random() * 9, px = Math.sin(a) * r, pz = Math.abs(Math.cos(a) * r) + .4, t = random() * TAU; return clear(px, pz) ? null : { geometry: strandGeometry(THREE, [[-.6, .05, 0], [-.2, .09, .06], [.25, .07, -.04], [.62, .14, .05]], [.05, .085, .07, .02], { sides: 7 }), color: 0xc8b498, low: 0x8a7460, at: [px, .01, pz], turn: [0, t, 0] }; }).filter(Boolean),
  ], { double: true });
  addPainted(THREE, group, 'Lantern glass', lanterns.map(([lx, lz]) => ({ geometry: turnedGeometry(THREE, [[.09, 1.62], [.12, 1.72], [.12, 1.84], [.09, 1.94]], 8), color: 0xfff0b8, low: 0xffb858, at: [lx, 0, lz] })), { lit: false });
  for (const [lx, lz] of lanterns) createHalo(THREE, group, { color: 0xffc070, size: 2.2, opacity: .45, position: [lx, 1.78, lz] });
  // Shells and beach grass.
  const spots = (n, make) => Array.from({ length: n }, (_, k) => make(k)).filter(([px, , pz]) => !clear(px, pz));
  scatter(THREE, group, 'Shells', paintedGeometry(THREE, Array.from({ length: 5 }, (_, k) => ({ geometry: strandGeometry(THREE, [[0, .01, -.07], [(k - 2) * .025, .05, 0], [(k - 2) * .045, .015, .07]], [.01, .022, .016], { sides: 5 }), color: 0xffffff, low: 0xe8c0b0 }))), lit, spots(34, k => [-11 + random() * 22, .01, .2 + random() * 6, .8 + random() * .7, random() * TAU, [0xfff0e0, 0xffd0c8, 0xf0e0b8][k % 3]]));
  scatter(THREE, group, 'Beach grass', paintedGeometry(THREE, Array.from({ length: 9 }, (_, k) => ({ geometry: leafGeometry(THREE, .5 + (k % 3) * .14, .035).rotateX(.25 + (k % 4) * .12), color: 0xa8c07a, low: 0x4c7058, turn: [0, k * 2.4, 0], at: [Math.sin(k * 2.4) * .05, 0, Math.cos(k * 2.4) * .05] }))), lit, spots(70, () => [-14 + random() * 28, 0, 5.6 + random() * 9, .8 + random() * .7, random() * TAU]));
  return group;
}

/**
 * The sea's own ripples: a small tiling normal map (no image file) and the lit material that
 * uses it. `flow(dt)` lets the ripples drift. `size` = metres covered by one tile over `span` metres.
 */
export function createSeaMaterial(THREE, { color, emissive, span = 300, size = 7, strength = .55, vertexColors = true }) {
  const n = 64, data = new Uint8Array(n * n * 4);
  const high = (i, j) => { const u = i / n * TAU, v = j / n * TAU; return Math.sin(u + Math.sin(v * 2) * .8) + .6 * Math.sin(v * 2 + Math.sin(u * 3) * .7) + .35 * Math.sin(u * 4 - v * 3) + .25 * Math.sin(u * 3 + v * 6); };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const dx = (high(i + 1, j) - high(i - 1, j)) * 1.6, dy = (high(i, j + 1) - high(i, j - 1)) * 1.6, l = Math.hypot(dx, dy, 1), at = (j * n + i) * 4;
    data.set([(-dx / l * .5 + .5) * 255, (-dy / l * .5 + .5) * 255, (1 / l * .5 + .5) * 255, 255], at);
  }
  const ripples = new THREE.DataTexture(data, n, n);
  ripples.wrapS = ripples.wrapT = THREE.RepeatWrapping; ripples.repeat.set(span / size, span / size);
  ripples.magFilter = THREE.LinearFilter; ripples.minFilter = THREE.LinearMipmapLinearFilter; ripples.generateMipmaps = true; ripples.needsUpdate = true;
  const material = new THREE.MeshLambertMaterial({ color, emissive, vertexColors, normalMap: ripples, normalScale: new THREE.Vector2(strength, strength) });
  return { material, flow(dt) { ripples.offset.x = (ripples.offset.x + dt * .02) % 1; ripples.offset.y = (ripples.offset.y + dt * .035) % 1; }, reset() { ripples.offset.set(0, 0); } };
}

/** Far land (the colours are a night's; `colors` for another hour), one mesh: round hills [x, z, width, height, depth] and snow-capped mountains [x, z, width, height]. */
export function createNightLand(THREE, scene, { hills = [], peaks = [], colors = {} }) {
  const { hill = [0x4a6076, 0x2c3c58], rock = [0x54668c, 0x4a5a80, 0x5c6c94], foot = 0x2c3a5c, snow = [0xf0f4ff, 0xa8b8d8] } = colors;
  const parts = hills.map(([x, z, w, h, d], k) => ({ geometry: lobeGeometry(THREE, k * 1.7 + 1, 2), color: hill[0], low: hill[1], at: [x, -1.2, z], size: [w, h, d], turn: [0, k, 0] }));
  peaks.forEach(([x, z, w, h], k) => {
    const rough = (from, to, low, high, grow) => { // one slice of the mountain, its ridges running down
      const rows = 4, sides = 11, g = new THREE.CylinderGeometry(w * Math.max(0, 1 - to) ** 1.25 + .01, w * (1 - from) ** 1.25 * grow, h * (to - from), sides, rows, true), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const a = Math.round(Math.atan2(p.getX(i), p.getZ(i)) / TAU * sides), u = from + (p.getY(i) / (h * (to - from)) + .5) * (to - from), r = w * Math.max(0, 1 - u) ** 1.25 * grow * (1 + .2 * Math.sin(a * 2.3 + k) + .1 * Math.sin(a * 4.1 + u * 9)), d = Math.hypot(p.getX(i), p.getZ(i)) || 1; p.setX(i, p.getX(i) / d * r); p.setZ(i, p.getZ(i) / d * r); }
      g.computeVertexNormals();
      return { geometry: g, color: high, low, at: [x, -1.5 + h * (from + to) / 2, z] };
    };
    parts.push(rough(0, 1, foot, rock[k % 3], 1), rough(.66, 1, snow[1], snow[0], 1.06));
  });
  return addPainted(THREE, scene, 'Night scenery', parts);
}
