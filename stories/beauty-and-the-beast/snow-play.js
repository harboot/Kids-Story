import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth } from '../../core/story-timeline.js';

// Winter play (scene 7): robins that fly from the rowan to the tray and to the Beast's paw, a snowman
// with ram's horns, and the snowballs. Every mover is driven by plain 0..1 values.
const BARK = 0x7d5549, SNOW = 0xfafcff, SHADE = 0xe2ebf6;

/** The rowan at [x, z]: forked branches with snow on them and bunches of berries. Returns its perches. */
export function createRowan(THREE, scene, [x, z]) {
  const tree = addGroup(THREE, scene, 'Rowan', x, 0, z), paint = createPainter(THREE), pipe = new THREE.CylinderGeometry(.7, 1, 1, 8), ball = new THREE.IcosahedronGeometry(1, 1), low = new THREE.IcosahedronGeometry(1, 0), up = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), perches = [];
  const limb = (p, r, r1, snow = true) => { for (let i = 0; i + 1 < p.length; i++) { a.set(...p[i]); b.set(...p[i + 1]); const long = a.distanceTo(b), k = i / (p.length - 1), thick = r + (r1 - r) * k; q.setFromUnitVectors(up, b.clone().sub(a).normalize()); e.setFromQuaternion(q); paint.add(pipe, BARK, { at: [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2], turn: [e.x, e.y, e.z], scale: [thick, long * 1.06, thick] }); if (snow) paint.add(ball, SNOW, { at: [(a.x + b.x) / 2, (a.y + b.y) / 2 + thick * .8, (a.z + b.z) / 2], turn: [0, Math.atan2(-(b.z - a.z), b.x - a.x), Math.asin((b.y - a.y) / long)], scale: [long * .52, .05, thick * .9] }); } };
  limb([[0, 0, 0], [.06, .9, .02], [-.03, 1.75, 0], [.04, 2.5, -.05]], .24, .15, false); paint.add(ball, SNOW, { at: [0, .03, 0], scale: [.75, .12, .7] });
  const arms = [[[0, 1.7, 0], [.75, 2.15, .3], [1.65, 2.3, .55]], [[0, 2, 0], [-.7, 2.5, .2], [-1.45, 2.75, .5]], [[0, 2.4, 0], [.6, 3.1, -.1], [1.35, 3.5, .1]], [[0, 2.45, -.05], [-.4, 3.2, -.3], [-.8, 3.9, -.35]], [[0, 2.45, -.05], [.1, 3.3, .1], [.15, 4.2, .1]], [[.05, 2, 0], [.4, 2.6, -.7], [.9, 3, -1.25]]];
  for (const [n, arm] of arms.entries()) { limb(arm, .12, .05); const [ex, ey, ez] = arm[2], [mx, my, mz] = arm[1]; if (n < 3) perches.push([x + (ex + mx) / 2, (ey + my) / 2 + .2, z + (ez + mz) / 2], [x + ex * .95, ey + .17, z + ez * .95]);
    for (const [px, py, pz] of [[ex, ey, ez], [mx * .9, my, mz * .9]]) for (let t = 0; t < 2; t++) { const s = t ? 1 : -1, tx = px + s * .28, ty = py + .22, tz = pz + .16; limb([[px, py, pz], [tx, ty, tz]], .04, .03, false); for (let k = 0; k < 7; k++) { const c = k * 2.4; paint.add(low, [0xc93a46, 0xa92f40, 0xdd5548][k % 3], { at: [tx + Math.sin(c) * .09, ty - .1 - .03 * (k % 3), tz + Math.cos(c) * .09], scale: [.055, .055, .055] }); } paint.add(ball, SNOW, { at: [tx, ty + .03, tz], scale: [.15, .07, .13] }); } }
  paint.mesh('Rowan wood', tree, { flatShading: true }); return perches;
}

/** Five robins. `down` 0..1 brings them from `perches` to `tray`; `paw` 0..1 takes the first to `hand` (a Vector3). */
export function createRobins(THREE, scene, perches, tray, sound) {
  const flock = addGroup(THREE, scene, 'Winter robins'), ball = new THREE.SphereGeometry(1, 10, 7), body = createPainter(THREE), brown = 0x8a6350, wing = createPainter(THREE), from = new THREE.Vector3(), to = new THREE.Vector3();
  body.add(ball, (px, y, pz) => (pz > .25 && y > -.75 ? 0xe5734a : y < -.3 ? 0xf3e8da : brown), { at: [0, .15, 0], turn: [-.25, 0, 0], scale: [.125, .13, .165] }); body.add(ball, (px, y, pz) => (pz > .35 && y < .35 ? 0xe5734a : brown), { at: [0, .3, .09], scale: [.1, .095, .1] }); for (const s of [-1, 1]) { body.add(ball, 0x2b2530, { at: [s * .07, .325, .155], scale: [.02, .024, .02] }); body.add(ball, 0xffffff, { at: [s * .077, .335, .172], scale: [.006, .007, .006] }); body.add(new THREE.CylinderGeometry(.008, .008, .07, 4), 0xb5804e, { at: [s * .045, .02, .01] }); } body.add(new THREE.ConeGeometry(.024, .07, 5), 0xf0b04c, { at: [0, .295, .21], turn: [Math.PI / 2, 0, 0] }); body.add(ball, 0x6f4c40, { at: [0, .15, -.2], turn: [-.2, 0, 0], scale: [.05, .018, .12] });
  wing.add(ball, 0x6f4c40, { at: [.12, 0, -.02], scale: [.13, .022, .085] }); const shape = body.geometry(), feather = wing.geometry(), coat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const birds = Array.from({ length: 5 }, (_, i) => { const bird = addGroup(THREE, flock, `Robin ${i + 1}`), skin = new THREE.Mesh(shape, coat); skin.name = 'Robin feathers'; bird.add(skin); bird.scale.setScalar(1.15); const wings = [-1, 1].map(s => { const one = addGroup(THREE, bird, `Robin wing ${s}`, s * .095, .19, -.01), leaf = new THREE.Mesh(feather, coat); leaf.name = 'Wing feathers'; leaf.rotation.y = s < 0 ? Math.PI : 0; one.add(leaf); return one; }); return { bird, wings, fly: 0 }; });
  let time = 0, age = 9, started = false; const box = { id: 'robins', object: flock, hit: createHitBox(THREE, flock, { radius: 1, y: 0 }), onTap() { if (age > 4) age = 0; sound('bird'); } }; box.hit.position.set(tray[0], tray[1] + .2, tray[2]);
  return { object: flock, birds, down: 1, paw: 0, hand: new THREE.Vector3(...tray), target: box,
    update(dt) {
      time += dt; age += dt; const up = hold(age, [0, 1.9], 1.1);
      birds.forEach((one, i) => {
        const { bird, wings } = one, k = smooth(this.down * 1.5 - i * .125), p = i ? 0 : smooth(this.paw), a = i * 2.3, j = i * 2.4 + time * 1.5;
        from.set(...perches[i % perches.length]); to.set(tray[0] + (i - 2) * .3, tray[1], tray[2] + .12 * Math.sin(a)); bird.position.lerpVectors(from, to, k); bird.position.y += .8 * Math.sin(Math.PI * k); if (p > 0) { bird.position.lerp(this.hand, p); bird.position.y += .5 * Math.sin(Math.PI * p); }
        bird.position.x += .9 * up * Math.sin(j); bird.position.z += .9 * up * Math.cos(j); bird.position.y += (.7 + .1 * i) * up;
        const wanted = Math.min(1, Math.max(Math.sin(Math.PI * k), Math.sin(Math.PI * p), up) * 1.6), fly = one.fly += Math.max(-1.5 * dt, Math.min(1.5 * dt, wanted - one.fly)), peck = (1 - fly) * k * (1 - p) * Math.max(0, Math.sin(time * 2.2 + i * 1.9)); bird.rotation.x = .75 * peck * peck; const wish = (i - 2) * -.35 + .4 * Math.sin(time * .5 + i); bird.rotation.y = started ? bird.rotation.y + (wish - bird.rotation.y) * Math.min(1, dt * 2) : wish;
        wings.forEach((w, n) => { const s = n ? 1 : -1; w.rotation.z = s * (-1.2 * (1 - fly) + .62 * fly * Math.sin(time * 7.5 + i)); w.rotation.y = s * .5 * (1 - fly); });
      }); started = true;
    },
    reset() { time = 0; age = 9; started = false; for (const one of birds) one.fly = 0; this.down = 1; this.paw = 0; this.hand.set(...tray); } };
}

/** The snowman: `build` 0 is one big ball, then the middle, the head, and last horns, nose and scarf. */
export function createSnowman(THREE, scene, [x, z, yaw], sound) {
  const man = addGroup(THREE, scene, 'Horned snowman', x, 0, z, yaw), ball = new THREE.SphereGeometry(1, 16, 11), low = new THREE.IcosahedronGeometry(1, 1), lump = (name, r, more) => { const group = addGroup(THREE, man, name), paint = createPainter(THREE); paint.add(ball, (px, y) => (y < -.45 ? SHADE : SNOW), { at: [0, 0, 0], scale: [r, r * .93, r] }); more?.(paint); paint.mesh('Packed snow', group, { flatShading: true }); return group; };
  const base = lump('Snowman base', .72), middle = lump('Snowman middle', .52, p => { for (let i = 0; i < 3; i++) p.add(low, 0x3c3a48, { at: [0, .22 - i * .2, .46 + .03 * (i === 1)], scale: [.05, .05, .03] }); }), head = lump('Snowman head', .38, p => { for (const s of [-1, 1]) p.add(low, 0x2f2d3a, { at: [s * .13, .09, .33], scale: [.045, .055, .03] }); for (let i = 0; i < 5; i++) p.add(low, 0x2f2d3a, { at: [(i - 2) * .07, -.13 + .025 * Math.abs(i - 2), .345 - .012 * Math.abs(i - 2)], scale: [.02, .02, .015] }); });
  const extra = addGroup(THREE, man, 'Snowman horns'), horn = createPainter(THREE); for (const s of [-1, 1]) { horn.add(new THREE.TorusGeometry(.19, .055, 7, 14, 4.4), (px, y, pz) => (pz > 2 ? 0xf0dfba : 0xcdb187), { at: [s * .42, .22, 0], turn: [0, s > 0 ? 0 : Math.PI, 0] }); horn.add(new THREE.CylinderGeometry(.025, .04, .8, 6), BARK, { at: [s * .82, -.72, 0], turn: [0, 0, s * -1.05] }); } horn.add(new THREE.ConeGeometry(.06, .34, 7), 0xf0904a, { at: [0, 0, .5], turn: [Math.PI / 2, 0, 0] }); horn.add(new THREE.TorusGeometry(.36, .1, 7, 18), 0xc8485c, { at: [0, -.37, 0], turn: [Math.PI / 2, 0, 0], scale: [1, 1, .8] }); horn.add(new THREE.BoxGeometry(.18, .55, .06), 0xc8485c, { at: [.2, -.66, .43], turn: [-.18, 0, .12] }); horn.add(new THREE.BoxGeometry(.18, .07, .065), 0xffe0a8, { at: [.225, -.86, .47], turn: [-.18, 0, .12] }); horn.mesh('Horns, nose and scarf', extra, { flatShading: true });
  let time = 0, age = 9; const fall = (part, k, y, r) => { part.visible = k > 0; part.position.y = y + .5 * (1 - smooth(k)); part.scale.setScalar(Math.max(.01, Math.min(1, k * 2.2))); };
  return { object: man, build: 1, target: { id: 'snowman', object: man, hit: createHitBox(THREE, man, { radius: .95, y: 1.3 }), onTap() { if (age > 3.4) age = 0; sound('swirl'); } },
    update(dt) { time += dt; age += dt; const b = this.build * 3, t = hold(age, [0, 2.4], .7); base.position.y = .62; fall(middle, Math.min(1, b), 1.52); fall(head, Math.min(1, b - 1), 2.2); fall(extra, Math.min(1, b - 2), 2.2); man.rotation.z = .1 * t * Math.sin(age * 5); head.rotation.y = .5 * t * Math.sin(age * 3); extra.rotation.y = head.rotation.y; man.position.y = .1 * t * Math.abs(Math.sin(age * 5)); },
    reset() { time = 0; age = 9; this.build = 1; } };
}

/** One snowball that lies, rolls or flies: place(x, y, z, r, roll); r 0 hides it. */
export function createSnowball(THREE, scene, name) {
  const paint = createPainter(THREE); paint.add(new THREE.IcosahedronGeometry(1, 2), (px, y, pz) => (Math.sin(px * 5) * Math.sin(pz * 5 + y * 4) > .45 ? SHADE : SNOW)); const object = addGroup(THREE, scene, name); paint.mesh('Round snow', object, { flatShading: true }); object.visible = false;
  return { object, place(x, y, z, r, roll = 0) { object.visible = r > .01; object.position.set(x, y, z); object.scale.setScalar(Math.max(.01, r)); object.rotation.set(0, 0, roll); } };
}

/** Falling snow over the whole yard, one instanced mesh. */
export function createSnowfall(THREE, scene, count = 460) {
  const snow = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), count), dummy = new THREE.Object3D(); snow.name = 'Falling snow'; snow.frustumCulled = false; scene.add(snow);
  return { update(time) { for (let i = 0; i < count; i++) { dummy.position.set(12 * Math.sin(i * 31) + .5 * Math.sin(time * .7 + i), 9 - (i * 1.56 + time * .62) % 9, 11 * Math.cos(i * 13) - 1); dummy.scale.setScalar(.018 + .009 * (i % 3)); dummy.updateMatrix(); snow.setMatrixAt(i, dummy.matrix); } snow.instanceMatrix.needsUpdate = true; } };
}
