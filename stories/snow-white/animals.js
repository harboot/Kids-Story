import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth, turnToward } from '../../core/story-timeline.js';

// The animals who love Snow White: rabbits that hop after her, songbirds that land on her hand,
// and butterflies over the flowers. Plain animals: no clothes, no talking.
const toward = (from, to, step) => from + Math.max(-step, Math.min(step, to - from));
const tint = (THREE, color, k) => new THREE.Color(color).multiplyScalar(k).getHex();

/**
 * A rabbit. A tap makes it hop on the spot. `go({ x, z, yaw })` sends it hopping there,
 * `place({ x, z, yaw })` puts it there at once. Channels 0..1: `up` (on its hind legs), `nibble`.
 */
export function createRabbit(THREE, scene, kit, { id, x, z, yaw = 0, color = 0xd5c4ac, sound = () => {} }) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, scene, id, x, 0, z, yaw), body = addGroup(THREE, object, 'Rabbit body');
  const fur = matte(color), dark = matte(tint(THREE, color, .84)), white = matte(0xfff3e2), pink = matte(0xe2a3a2), black = matte(0x2e2428), glint = matte(0xffffff);
  const trunk = addGroup(THREE, body, 'Rabbit trunk', 0, .3, -.2);
  mesh(round, fur, 0, .06, -.08, .31, .31, .36, trunk); mesh(round, dark, 0, .15, -.12, .25, .25, .31, trunk); mesh(round, fur, 0, .08, .2, .24, .27, .24, trunk); mesh(round, white, 0, .02, .29, .18, .23, .18, trunk);
  for (const [dx, dy, dz, r] of [[0, .05, -.44, .13], [.06, .1, -.47, .08], [-.06, .09, -.47, .08]]) mesh(round, white, dx, dy, dz, r, r, r, trunk);
  for (const s of [-1, 1]) { mesh(round, fur, s * .24, -.03, -.12, .13, .22, .25, trunk); mesh(round, white, s * .24, -.24, .06, .085, .06, .2, trunk); }
  const paws = [-1, 1].map(s => { const paw = addGroup(THREE, trunk, 'Rabbit paw', s * .13, -.02, .33); mesh(round, fur, 0, -.1, 0, .065, .15, .07, paw); mesh(round, white, 0, -.235, .04, .068, .045, .09, paw); return paw; });
  const head = addGroup(THREE, trunk, 'Rabbit head', 0, .34, .26);
  mesh(round, fur, 0, .11, 0, .21, .21, .22, head); mesh(round, fur, 0, .05, .12, .16, .135, .15, head);
  for (const s of [-1, 1]) {
    mesh(round, white, s * .055, .005, .2, .08, .07, .08, head); mesh(round, fur, s * .13, .02, .08, .09, .09, .11, head);
    mesh(round, black, s * .158, .135, .125, .038, .048, .036, head); mesh(round, glint, s * .168, .153, .147, .012, .014, .012, head); mesh(round, dark, s * .15, .195, .11, .05, .016, .04, head);
  }
  mesh(round, pink, 0, .05, .272, .03, .022, .02, head); mesh(round, matte(0xffffff), 0, -.058, .245, .026, .03, .014, head);
  const ears = [-1, 1].map(s => { const ear = addGroup(THREE, head, 'Rabbit ear', s * .095, .27, -.05); mesh(round, fur, 0, .25, 0, .08, .29, .055, ear); mesh(round, pink, 0, .25, .034, .048, .23, .03, ear); return ear; });
  const hit = createHitBox(THREE, object, { radius: .72, y: .62 });
  let time = x * 3, reaction = 3, glad = 0, run = 0, hops = 0, stand = 0;
  const goal = { x, z, yaw };
  const rabbit = {
    id, object, hit, up: 0, nibble: 0, speed: 1.7,
    onTap() { reaction = 0; sound('rabbit'); },
    go(spot) { Object.assign(goal, spot); },
    place(spot) { Object.assign(goal, spot); object.position.set(goal.x, 0, goal.z); object.rotation.y = goal.yaw; run = 0; },
    get arrived() { return Math.hypot(goal.x - object.position.x, goal.z - object.position.z) < .05; },
    update(dt) {
      const step = dt > 0 ? dt : 0, at = object.position, dx = goal.x - at.x, dz = goal.z - at.z, far = Math.hypot(dx, dz);
      time += step; reaction += step;
      glad = toward(glad, hold(reaction, [0, 1.9], .5), 2.4 * step);
      const running = far > .04; run = toward(run, running ? Math.min(1, .35 + far) : 0, 3 * step);
      if (running) { const move = Math.min(far, rabbit.speed * run * step); at.x += dx / far * move; at.z += dz / far * move; }
      object.rotation.y = turnToward(object.rotation.y, running && far > .25 ? Math.atan2(dx, dz) : goal.yaw, step, 3.2);
      hops += step * 7.5 * Math.max(run, glad); stand = toward(stand, rabbit.up * (1 - run), 1.8 * step);
      const leap = Math.sin(hops) ** 2, air = Math.max(.22 * run, .34 * glad) * leap, tilt = Math.sin(hops * 2) * Math.max(run, .5 * glad), twitch = Math.sin(time * 9) * (.5 + .5 * Math.sin(time * .9));
      body.position.y = air;
      trunk.rotation.x = -.62 * stand - .16 * tilt; trunk.position.y = .3 + .07 * stand; trunk.scale.y = 1 + .012 * Math.sin(time * 3.4);
      head.rotation.x = .5 * stand + .1 * tilt + .22 * rabbit.nibble + .03 * twitch * rabbit.nibble; head.rotation.y = .24 * Math.sin(time * .7) * (1 - run); head.rotation.z = .06 * Math.sin(time * .5);
      for (const [i, paw] of paws.entries()) paw.rotation.x = -.5 * stand + .55 * tilt + .16 * rabbit.nibble * Math.sin(time * 8 + i);
      ears.forEach((ear, i) => { const s = i ? 1 : -1; ear.rotation.z = -s * (.14 + .05 * Math.sin(time * 1.7 + i * 2)); ear.rotation.x = -.12 - .4 * run - .2 * tilt + .07 * Math.sin(time * 1.1 + i); });
    },
    reset() { time = x * 3; reaction = 3; glad = run = hops = stand = 0; rabbit.up = rabbit.nibble = 0; rabbit.speed = 1.7; rabbit.place({ x, z, yaw }); rabbit.update(0); },
  };
  rabbit.update(0);
  return rabbit;
}

/**
 * A songbird on a little stone birdbath. A tap makes it flutter up and sing. `visit` (0..1) takes
 * it to `spot` (a world place, for example her hand), where it sits facing `facing`.
 */
export function createSongbird(THREE, scene, kit, { id, x, z, yaw = .2, color = 0x598faf, belly = 0xfae3bc, throat = 0xe9a06c, bath = true, home = .45, size = 1.25, call = 'bird', sound = () => {} }) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, scene, id, x, 0, z, yaw), HOME = bath ? .98 : home, bird = addGroup(THREE, object, 'Songbird flight', 0, HOME, bath ? .3 : 0);
  const plume = matte(color), dark = matte(tint(THREE, color, .74)), pale = matte(tint(THREE, color, 1.3)), cream = matte(belly), blush = matte(throat), beak = matte(0xe5a445), black = matte(0x26272f), stone = matte(0xd6d0bd), shade = matte(0xbcb5a0);
  if (bath) {
    const profile = points => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), 18);
    mesh(profile([[.34, 0], [.34, .07], [.25, .12], [.13, .2], [.1, .5], [.14, .68], [.2, .74]]), stone, 0, 0, 0, 1, 1, 1, object);
    mesh(profile([[.0, .74], [.2, .74], [.42, .86], [.46, .95], [.42, .97], [.36, .9], [0, .87]]), stone, 0, 0, 0, 1, 1, 1, object);
    mesh(new THREE.CylinderGeometry(.385, .385, .012, 18), matte(0x8fd0e0), 0, .925, 0, 1, 1, 1, object); mesh(round, shade, 0, .5, 0, .125, .05, .125, object);
  }
  const body = addGroup(THREE, bird, 'Songbird body', 0, .19, 0), head = addGroup(THREE, body, 'Songbird head', 0, .2, .11);
  mesh(round, plume, 0, 0, -.02, .16, .17, .23, body); mesh(round, cream, 0, -.03, .07, .13, .14, .15, body); mesh(round, blush, 0, .06, .125, .1, .09, .085, body);
  mesh(round, plume, 0, .02, 0, .135, .13, .135, head); mesh(round, dark, 0, .075, -.03, .11, .075, .115, head); mesh(round, cream, 0, -.03, .07, .085, .06, .07, head);
  for (const [i, r] of [[0, .05], [1, .04], [2, .028]]) mesh(round, dark, 0, .135 + .025 * i, -.05 - .035 * i, r * .5, r, r * .8, head).rotation.x = -.6;
  const bill = addGroup(THREE, head, 'Songbird beak', 0, 0, .12); for (const [s, r] of [[1, .034], [-1, .026]]) mesh(new THREE.ConeGeometry(r, .1, 7), beak, 0, .009 * s, .035, 1, 1, .6, bill).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { mesh(round, black, s * .1, .035, .078, .022, .025, .018, head); mesh(round, matte(0xffffff), s * .106, .044, .092, .007, .008, .006, head); mesh(round, beak, s * .05, -.165, .05, .03, .02, .06, body); mesh(round, beak, s * .05, -.13, .03, .012, .04, .012, body); }
  const tail = addGroup(THREE, body, 'Songbird tail', 0, .01, -.2); for (const [s, l] of [[-1, .2], [1, .2], [0, .25]]) mesh(round, s ? dark : plume, s * .045, 0, -l * .8, .045, .018, l, tail).rotation.y = -s * .18;
  const wings = [-1, 1].map(s => { const wing = addGroup(THREE, body, 'Bird wing', s * .125, .05, 0); mesh(round, plume, s * .12, 0, -.02, .17, .035, .12, wing); for (let i = 0; i < 4; i++) mesh(round, i % 2 ? pale : dark, s * (.16 + .05 * i), -.008, -.07 - .05 * (3 - i), .13 - .012 * i, .016, .06, wing).rotation.y = s * (.5 - .12 * i); return wing; });
  bird.scale.setScalar(size);
  const hit = createHitBox(THREE, object, { radius: .72, y: 1 }), from = new THREE.Vector3(0, HOME, bath ? .3 : 0), to = new THREE.Vector3();
  let time = z * 2, reaction = 3, glad = 0, beat = 0, fly = 0, last = 0;
  const songbird = {
    id, object, hit, visit: 0, spot: new THREE.Vector3(x, 1, z), facing: 0,
    onTap() { reaction = 0; sound(call); },
    update(dt) {
      const step = dt > 0 ? dt : 0; time += step; reaction += step;
      glad = toward(glad, hold(reaction, [0, 1.9], .6), 2 * step);
      const v = smooth(songbird.visit), moving = step > 0 ? Math.min(1, Math.abs(songbird.visit - last) / step * 4) : 0; last = songbird.visit;
      fly = toward(fly, Math.max(moving, glad), 2 * step); beat += step * (4 + 8 * fly);
      to.copy(songbird.spot); object.updateWorldMatrix(true, false); object.worldToLocal(to);
      bird.position.lerpVectors(from, to, v); bird.position.y += .9 * Math.sin(Math.PI * v) + .75 * glad * (1 - .75 * v); bird.position.x += .14 * glad * Math.sin(time * 2.4);
      bird.rotation.y = (songbird.facing - yaw) * v + .25 * Math.sin(time * .8) * (1 - v) + .8 * Math.sin(Math.PI * v);
      body.rotation.x = -.1 - .22 * fly + .05 * Math.sin(time * 2.2) * (1 - fly); head.rotation.set(.12 * Math.sin(time * 2.7) * (1 - fly), .5 * Math.sin(time * 1.1) * (1 - fly), .12 * Math.sin(time * 1.6)); tail.rotation.x = .12 * Math.sin(time * 3.1) - .2 * fly;
      bill.scale.y = 1 + .9 * glad * Math.sin(time * 11) ** 2;
      // Folded, the wings lie along the back; in the air they beat.
      wings.forEach((wing, i) => { const s = i ? 1 : -1; wing.rotation.y = s * 1.15 * (1 - fly); wing.rotation.z = -s * .95 * (1 - fly) + s * fly * .44 * Math.sin(beat); });
    },
    reset() { time = z * 2; reaction = 3; glad = beat = fly = last = 0; songbird.visit = 0; songbird.update(0); },
  };
  songbird.update(0);
  return songbird;
}

/**
 * A spotted fawn on thin legs. A tap makes it skip. `go({ x, z, yaw })` and `place()` as the
 * rabbit's; `graze` (0..1) lowers its head, `nuzzle` stretches it out to someone.
 */
export function createFawn(THREE, scene, kit, { id = 'fawn', x, z, yaw = 0, color = 0xc08a58, sound = () => {} }) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, scene, id, x, 0, z, yaw), body = addGroup(THREE, object, 'Fawn body', 0, .74, 0), coat = matte(color), dark = matte(tint(THREE, color, .78)), cream = matte(0xfbeeda), hoof = matte(0x4a3830), black = matte(0x2a2024), pink = matte(0xe0a49c), white = matte(0xffffff);
  mesh(round, coat, 0, .02, -.14, .19, .21, .27, body); mesh(round, coat, 0, .03, .16, .175, .2, .22, body); mesh(round, dark, 0, .11, -.02, .13, .13, .34, body); mesh(round, cream, 0, -.07, .02, .14, .13, .28, body);
  for (let i = 0; i < 14; i++) { const q = i % 2 ? 1 : -1, u = Math.floor(i / 2); mesh(round, cream, q * (.145 + .012 * (u % 2)), .12 - .05 * (u % 3), -.28 + u * .075, .014, .02, .02, body); }
  const tail = addGroup(THREE, body, 'Fawn tail', 0, .1, -.38); mesh(round, coat, 0, .01, -.02, .05, .07, .06, tail); mesh(round, cream, 0, -.02, -.035, .04, .06, .04, tail);
  const neck = addGroup(THREE, body, 'Fawn neck', 0, .1, .3), head = addGroup(THREE, neck, 'Fawn head', 0, .36, .12);
  mesh(new THREE.CylinderGeometry(.085, .125, .42, 12), coat, 0, .16, .05, 1, 1, 1, neck).rotation.x = .32; mesh(round, cream, 0, .12, .12, .075, .15, .05, neck).rotation.x = .3;
  mesh(round, coat, 0, .04, .02, .125, .125, .135, head); mesh(round, coat, 0, .0, .13, .08, .075, .12, head); mesh(round, cream, 0, -.03, .16, .06, .045, .09, head); mesh(round, black, 0, .03, .245, .035, .026, .022, head);
  const ears = [-1, 1].map(q => { const ear = addGroup(THREE, head, 'Fawn ear', q * .1, .11, -.02); mesh(round, coat, q * .09, .05, 0, .11, .055, .035, ear).rotation.z = q * .5; mesh(round, pink, q * .09, .05, .022, .08, .034, .02, ear).rotation.z = q * .5; mesh(round, black, q * .098, .05, .085, .032, .04, .03, head); mesh(round, white, q * .108, .068, .108, .01, .012, .009, head); return ear; });
  const legs = [[.09, .2, 0], [-.09, .2, Math.PI], [.1, -.24, Math.PI], [-.1, -.24, 0]].map(([lx, lz, lag]) => { const hip = addGroup(THREE, body, 'Fawn leg', lx, -.1, lz), knee = addGroup(THREE, hip, 'Fawn knee', 0, -.3, 0); mesh(new THREE.CylinderGeometry(.06, .032, .32, 9), coat, 0, -.14, 0, 1, 1, 1, hip); mesh(round, coat, 0, -.3, 0, .036, .04, .036, hip); mesh(new THREE.CylinderGeometry(.03, .024, .28, 8), dark, 0, -.15, 0, 1, 1, 1, knee); mesh(new THREE.CylinderGeometry(.03, .042, .065, 9), hoof, 0, -.305, .008, 1, 1, 1, knee); return { hip, knee, lag }; });
  object.scale.setScalar(1.12); const hit = createHitBox(THREE, object, { radius: .78, y: .8 }), goal = { x, z, yaw };
  let time = z, reaction = 3, glad = 0, run = 0, phase = 0, low = 0, reach = 0;
  const fawn = { id, object, hit, graze: 0, nuzzle: 0, speed: 1.3,
    onTap() { reaction = 0; sound('fawn'); }, go(spot) { Object.assign(goal, spot); },
    place(spot) { Object.assign(goal, spot); object.position.set(goal.x, 0, goal.z); object.rotation.y = goal.yaw; run = 0; },
    update(dt) {
      const step = dt > 0 ? dt : 0, at = object.position, dx = goal.x - at.x, dz = goal.z - at.z, far = Math.hypot(dx, dz), { sin, max } = Math; time += step; reaction += step;
      glad = toward(glad, hold(reaction, [0, 1.8], .5), 2.2 * step); const running = far > .04; run = toward(run, running ? Math.min(1, .3 + far) : 0, 2.4 * step);
      if (running) { const move = Math.min(far, fawn.speed * run * step); at.x += dx / far * move; at.z += dz / far * move; }
      object.rotation.y = turnToward(object.rotation.y, running && far > .25 ? Math.atan2(dx, dz) : goal.yaw, step, 2.6); phase += step * (6.5 * max(run, glad)); low = toward(low, fawn.graze * (1 - run), 1.1 * step); reach = toward(reach, fawn.nuzzle, 1.1 * step);
      const go = max(run, .7 * glad); body.position.y = .74 + .03 * go * Math.abs(sin(phase)) + .16 * glad * sin(phase) ** 2; body.rotation.x = .05 * go * sin(phase * 2) + .1 * low;
      for (const { hip, knee, lag } of legs) { const swing = sin(phase + lag); hip.rotation.x = -.42 * go * swing - .1 * low; knee.rotation.x = .5 * go * max(0, swing) * (hip.position.z > 0 ? 1 : .8); }
      neck.rotation.x = 1.35 * low + .5 * reach + .05 * sin(time * 1.1) - .06 * go; neck.rotation.y = .3 * sin(time * .55) * (1 - low) * (1 - reach); head.rotation.x = -.25 * low - .3 * reach + .05 * sin(time * 5) * low; head.rotation.z = .07 * sin(time * .8);
      ears.forEach((ear, i) => { const q = i ? 1 : -1; ear.rotation.z = q * (.1 + .12 * sin(time * 1.4 + i * 2)); ear.rotation.y = q * .2 * sin(time * .9 + i); }); tail.rotation.x = .3 * sin(time * 6) * (.3 + .7 * glad) - .3 * go;
    },
    reset() { time = z; reaction = 3; glad = run = phase = low = reach = 0; fawn.graze = fawn.nuzzle = 0; fawn.speed = 1.3; fawn.place({ x, z, yaw }); fawn.update(0); } };
  fawn.update(0);
  return fawn;
}

/** The Queen's raven on its brass stand: a tap makes it spread its wings and caw. */
export function createRaven(THREE, scene, kit, { id = 'raven', x, z, yaw = 0, sound = () => {} }) {
  const raven = createSongbird(THREE, scene, kit, { id, x, z, yaw, color: 0x3c3a52, belly: 0x4a4864, throat: 0x54527a, bath: false, home: 1.28, size: 1.5, call: 'raven', sound }), { mesh, round, matte } = kit, brass = matte(0xd0a050);
  mesh(new THREE.LatheGeometry([[.3, 0], [.3, .05], [.12, .12], [.04, .2], [.035, .7], [.06, .74], [.035, .78], [.03, 1.24]].map(([r, y]) => new THREE.Vector2(r, y)), 14), brass, 0, 0, 0, 1, 1, 1, raven.object);
  mesh(new THREE.CylinderGeometry(.03, .03, .7, 8).rotateZ(Math.PI / 2), brass, 0, 1.25, 0, 1, 1, 1, raven.object); for (const s of [-1, 1]) mesh(round, brass, s * .36, 1.25, 0, .05, .05, .05, raven.object);
  return raven;
}

/** Butterflies over the flowers: two instanced wings each, always on their way. `spots` are [x, y, z]. */
export function createButterflies(THREE, scene, spots, { name = 'Garden butterflies', colors = [0xf6b13c, 0x6fa8e0, 0xf08ab0, 0xfff0b0] } = {}) {
  const shape = new THREE.Shape(); shape.moveTo(0, -.03); shape.bezierCurveTo(.06, .1, .24, .16, .23, .05); shape.bezierCurveTo(.22, -.02, .14, -.03, .12, -.04); shape.bezierCurveTo(.2, -.08, .14, -.19, .07, -.15); shape.bezierCurveTo(.03, -.12, .01, -.06, 0, -.03);
  const wings = new THREE.InstancedMesh(new THREE.ShapeGeometry(shape, 5).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), spots.length * 2);
  wings.name = name; wings.frustumCulled = false; wings.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(wings);
  const tone = new THREE.Color(), place = new THREE.Matrix4(), part = new THREE.Matrix4(), at = new THREE.Vector3(), turn = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), flip = new THREE.Matrix4();
  spots.forEach((_, i) => { for (const n of [0, 1]) wings.setColorAt(i * 2 + n, tone.set(colors[i % colors.length])); });
  let time = 0;
  const flock = {
    update(dt) {
      if (dt > 0) time += dt;
      spots.forEach(([x, y, z], i) => {
        const a = time * (.32 + .05 * (i % 3)) + i * 2.1, r = .7 + .25 * (i % 3);
        at.set(x + Math.sin(a) * r, y + .22 * Math.sin(time * 1.3 + i) + .12 * Math.sin(time * 3.1 + i), z + Math.sin(a * 2) * r * .6);
        place.compose(at, turn.setFromEuler(e.set(-.15, Math.atan2(Math.cos(a), 1.2 * Math.cos(a * 2)), 0, 'YXZ')), one);
        for (const n of [0, 1]) { const s = n ? -1 : 1; part.makeRotationZ(s * (.25 + .95 * Math.sin(time * 9 + i) ** 2)); if (n) part.multiply(flip.makeScale(-1, 1, 1)); wings.setMatrixAt(i * 2 + n, part.premultiply(place)); }
      });
      wings.instanceMatrix.needsUpdate = true;
    },
    reset() { time = 0; flock.update(0); },
  };
  flock.update(0);
  return flock;
}
