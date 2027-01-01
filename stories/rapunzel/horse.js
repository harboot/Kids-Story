import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createPainter } from './painted.js';

// The prince's horse (scenes 3, 4, 8, 9 and 10): cream with brown patches, a dark mane, a
// red saddle cloth. Faces +z. `saddle` is where a rider sits (put the rider's root in it).
// `pose(dt, { walk, graze, travel, alert })`: four-beat walking legs (`travel` is the way in
// metres since the last frame, so the hooves do not slide), the head down to graze, ears
// up and head high when `alert`; the tap reaction (a head toss and a tail swish) is on top.
// Each joint is one painted mesh, shaped by rings (`loft`).
export const SADDLE_HEIGHT = 1.42;
const STRIDE = 1.45; // metres of one full walking cycle
const COAT = 0xf3ece0, SHADE = 0xded2c2, PATCH = 0x8f5c3a, DARK = 0x3b2a24, LEATHER = 0x6a4430, GOLD = 0xd6aa55, CLOTH = 0xa8423a;

/** A smooth reading of `rows` ([t, a, b, …], t rising) at `t`. */
function profile(rows) {
  return t => {
    let i = 0;
    while (i < rows.length - 2 && t > rows[i + 1][0]) i++;
    const a = rows[i], b = rows[i + 1], k = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0])));
    const slope = (at, n) => { const p = rows[Math.max(0, at - 1)], q = rows[Math.min(rows.length - 1, at + 1)]; return (q[n] - p[n]) / (q[0] - p[0]); };
    return a.slice(1).map((value, j) => {
      const n = j + 1, h = b[0] - a[0], k2 = k * k, k3 = k2 * k;
      return value * (2 * k3 - 3 * k2 + 1) + b[n] * (3 * k2 - 2 * k3) + h * (slope(i, n) * (k3 - 2 * k2 + k) + slope(i + 1, n) * (k3 - k2));
    });
  };
}

/**
 * A closed skin through rings along one axis. `rows`: [t, offset, half width, out, in] where
 * `out` is the half size toward +y (for an axis along z) or +z (for an axis along y).
 */
function loft(THREE, rows, axis, { rings = 14, sides = 14 } = {}) {
  const read = profile(rows), first = rows[0][0], last = rows.at(-1)[0], points = [], index = [];
  const put = (t, x, o) => points.push(...(axis === 'z' ? [x, o, t] : [x, t, o]));
  for (let r = 0; r <= rings; r++) {
    const t = first + (last - first) * r / rings, [offset, wide, out, back] = read(t);
    for (let i = 0; i < sides; i++) { const a = i / sides * Math.PI * 2, c = Math.cos(a); put(t, Math.sin(a) * wide, offset + c * (c > 0 ? out : back)); }
  }
  for (const t of [first, last]) put(t, 0, read(t)[0]);
  const flip = axis === 'z', face = (a, b, c) => index.push(...(flip ? [a, b, c] : [a, c, b]));
  for (let r = 0; r < rings; r++) for (let i = 0; i < sides; i++) {
    const a = r * sides + i, b = r * sides + (i + 1) % sides;
    face(a, a + sides, b);
    face(b, a + sides, b + sides);
  }
  const low = (rings + 1) * sides;
  for (let i = 0; i < sides; i++) { face(low, i, (i + 1) % sides); face(low + 1, rings * sides + (i + 1) % sides, rings * sides + i); }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

//   z, middle, half width, up, down
const BODY = [[-.86, .07, .05, .07, .09], [-.78, .06, .2, .21, .24], [-.62, .03, .32, .32, .33], [-.42, .01, .345, .35, .35], [-.15, -.03, .325, .325, .35],
  [.1, -.04, .325, .32, .35], [.32, -.01, .315, .355, .36], [.52, 0, .285, .36, .35], [.68, -.02, .21, .28, .29], [.8, -.05, .08, .12, .14]];
//   y, middle, half width, front, back
const NECK = [[-.3, -.16, .2, .3, .22], [-.1, -.07, .2, .25, .22], [.12, 0, .155, .18, .17], [.36, .035, .115, .135, .14], [.58, .05, .095, .12, .115], [.7, .05, .06, .08, .08]];
//   z, middle, half width, up, down
const HEAD = [[-.13, .02, .03, .04, .05], [-.07, .02, .095, .1, .11], [.03, .015, .122, .125, .15], [.13, 0, .116, .11, .145], [.23, -.03, .086, .082, .1],
  [.33, -.052, .07, .066, .07], [.42, -.066, .074, .064, .068], [.48, -.076, .06, .046, .052], [.505, -.08, .03, .02, .026]];
//   y, middle, half width, front, back
const FORE = [[.16, -.02, .07, .1, .12], [.04, 0, .11, .14, .15], [-.14, 0, .098, .11, .115], [-.3, 0, .068, .075, .075], [-.44, .005, .056, .06, .055], [-.52, .005, .06, .066, .056]];
const HIND = [[.2, .02, .08, .14, .14], [.06, 0, .135, .19, .2], [-.12, 0, .12, .165, .15], [-.28, -.015, .078, .09, .1], [-.43, -.05, .054, .058, .07], [-.52, -.06, .056, .06, .07]];
const SHIN = [[.04, 0, .05, .055, .05], [-.05, 0, .05, .054, .05], [-.2, 0, .038, .042, .042], [-.33, .005, .044, .046, .052], [-.39, .02, .04, .044, .04]];
const skin = { BODY: profile(BODY), HEAD: profile(HEAD), NECK: profile(NECK) };

/** A strip that lies on the body (or the head) from z0 to z1, over the angles a0..a1 from the top. */
function strap(THREE, read, z0, z1, a0, a1, off, { rows = 6, columns = 14 } = {}) {
  const points = [], index = [];
  for (let r = 0; r <= rows; r++) for (let i = 0; i <= columns; i++) {
    const z = z0 + (z1 - z0) * r / rows, a = a0 + (a1 - a0) * i / columns, [middle, wide, up, down] = read(z), c = Math.cos(a);
    points.push(Math.sin(a) * (wide + off), middle + c * ((c > 0 ? up : down) + off), z);
  }
  for (let r = 0; r < rows; r++) for (let i = 0; i < columns; i++) {
    const a = r * (columns + 1) + i;
    index.push(a, a + columns + 1, a + 1, a + 1, a + columns + 1, a + columns + 2);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

const near = (x, y, z, px, py, pz, r) => Math.hypot(x - px, y - py, z - pz) < r;
function bodyColor(x, y, z) {
  if (near(x, y, z, .3, .16, -.52, .3) || near(x, y, z, .28, -.08, -.3, .17) || near(x, y, z, -.3, .02, .42, .25) || near(x, y, z, -.24, .24, -.7, .2)) return PATCH;
  return y < -.22 ? SHADE : COAT;
}

export function createHorse(THREE, scene, kit, x, z, yaw, sound, { name = 'Prince’s horse' } = {}) {
  const object = addGroup(THREE, scene, name, x, 0, z, yaw);
  const body = addGroup(THREE, object, 'Horse body', 0, 1.15, 0);
  const ball = new THREE.SphereGeometry(1, 10, 7), box = new THREE.BoxGeometry(1, 1, 1);
  const paint = (title, parent, build) => { const painter = createPainter(THREE); build(painter); return painter.mesh(title, parent, { side: THREE.DoubleSide }); };

  paint('Horse trunk', body, p => {
    p.add(loft(THREE, BODY, 'z', { rings: 26, sides: 20 }), bodyColor);
    // Muscle over the shoulders and the haunches.
    for (const side of [-1, 1]) {
      p.add(ball, side > 0 ? COAT : PATCH, { at: [side * .2, -.04, .46], turn: [.35, 0, 0], scale: [.13, .27, .19] });
      p.add(ball, side > 0 ? PATCH : COAT, { at: [side * .21, 0, -.5], turn: [-.25, 0, 0], scale: [.145, .29, .25] });
    }
    // The red cloth over the back with a gold hem, the girth, and the saddle with its flaps.
    const pad = (z0, z1, half, off, color) => p.add(strap(THREE, skin.BODY, z0, z1, -half, half, off, { columns: 20 }), color);
    pad(-.36, .32, 1.72, .012, GOLD);
    pad(-.33, .29, 1.66, .018, CLOTH);
    p.add(strap(THREE, skin.BODY, -.03, .05, 0, Math.PI * 2, .02, { rows: 1, columns: 26 }), 0x573626);
    pad(-.17, .15, 1.42, .028, LEATHER);
    pad(-.24, .2, .72, .045, 0x7a5238);
    p.add(ball, LEATHER, { at: [0, .375, .2], turn: [.3, 0, 0], scale: [.08, .075, .045] });
    p.add(ball, LEATHER, { at: [0, .365, -.27], turn: [-.35, 0, 0], scale: [.16, .09, .045] });
    p.add(ball, 0x8a6044, { at: [0, .318, -.05], scale: [.15, .04, .2] });
    for (const side of [-1, 1]) {
      p.add(box, 0x573626, { at: [side * .365, -.06, .04], turn: [0, 0, side * .06], scale: [.014, .32, .034] });
      p.add(new THREE.TorusGeometry(.055, .011, 5, 12), 0xaab0b8, { at: [side * .372, -.26, .04], turn: [0, Math.PI / 2, 0], scale: [1, 1.1, 1] });
      p.add(ball, GOLD, { at: [side * .3, .1, .21], scale: [.018, .018, .018] });
    }
    // The breast strap with a gold medal.
    p.add(strap(THREE, skin.BODY, .5, .545, .9, Math.PI * 2 - .9, .05, { rows: 1, columns: 22 }), 0x573626);
  });
  const saddle = addGroup(THREE, body, 'Saddle', 0, SADDLE_HEIGHT - 1.15, -.02);

  const neck = addGroup(THREE, body, 'Horse neck', 0, .12, .6);
  neck.rotation.x = .5;
  paint('Horse crest', neck, p => {
    p.add(loft(THREE, NECK, 'y', { rings: 14, sides: 16 }), (px, py, pz) => (near(px, py, pz, .12, .12, 0, .17) || (py < -.04 && px < -.1) ? PATCH : COAT));
    // The mane falls to one side in long overlapping locks.
    for (let i = 0; i < 15; i++) {
      const v = i / 14, y = -.06 + v * .78, [middle, wide, , back] = skin.NECK(Math.min(.68, y));
      p.add(ball, i % 2 ? DARK : 0x553c30, { at: [-.035 - wide * .5, y - .07, middle - back * .82], turn: [-.12, 0, -.5 + .1 * Math.sin(i * 2)], scale: [.04, .145 - .03 * v, .05] });
      p.add(ball, 0x46322a, { at: [0, y, middle - back - .005], scale: [.03, .05, .045] });
    }
    for (const side of [-1, 1]) {
      const rein = new THREE.CatmullRomCurve3([[side * .09, .56, .34], [side * .155, .4, .2], [side * .2, .08, .06], [side * .16, .16, -.28]].map(v => new THREE.Vector3(...v)));
      p.add(new THREE.TubeGeometry(rein, 14, .01, 5), 0x573626);
    }
  });
  const head = addGroup(THREE, neck, 'Horse head', 0, .62, .08);
  head.rotation.x = .05;
  paint('Horse face', head, p => {
    p.add(loft(THREE, HEAD, 'z', { rings: 20, sides: 16 }), (px, py, pz) => {
      if (pz > .37) return 0xc89a86; // the soft nose
      if (Math.abs(px) < .03 && py > 0) return 0xffffff; // a white blaze
      return px > .03 && pz < .22 ? PATCH : COAT;
    });
    for (const side of [-1, 1]) {
      p.add(ball, side > 0 ? PATCH : COAT, { at: [side * .075, -.05, .06], scale: [.052, .095, .09] });
      p.add(ball, 0x1d1513, { at: [side * .108, .04, .11], scale: [.02, .03, .032] });
      p.add(ball, 0xffffff, { at: [side * .126, .053, .122], scale: [.006, .008, .008] });
      p.add(ball, side > 0 ? 0x7c4d30 : SHADE, { at: [side * .108, .072, .108], turn: [0, 0, side * -.3], scale: [.022, .012, .038] });
      p.add(ball, 0x7a4a40, { at: [side * .046, -.062, .474], turn: [0, side * .5, 0], scale: [.014, .019, .014] });
      p.add(ball, 0x9a6a5a, { at: [side * .045, -.108, .44], turn: [.15, 0, 0], scale: [.03, .006, .05] });
      // Cheek straps of the bridle with a gold ring at the bit.
      p.add(box, 0x573626, { at: [side * .102, -.005, .2], turn: [1.2, side * -.25, 0], scale: [.012, .24, .018] });
      p.add(new THREE.TorusGeometry(.022, .006, 4, 10), GOLD, { at: [side * .085, -.075, .33], turn: [0, Math.PI / 2, 0] });
    }
    const band = (z0, z1, off) => p.add(strap(THREE, skin.HEAD, z0, z1, 0, Math.PI * 2, off, { rows: 1, columns: 18 }), 0x573626);
    band(.28, .305, .008);
    p.add(strap(THREE, skin.HEAD, -.005, .02, -1.9, 1.9, .009, { rows: 1 }), 0x573626);
    for (const [px, pz, k] of [[0, .05, 1], [.03, .08, .8], [-.03, .09, .9]]) p.add(ball, DARK, { at: [px, .115, pz], turn: [.5, 0, px * 6], scale: [.026, .05 * k, .075 * k] });
  });
  const ears = [-1, 1].map(side => {
    const ear = addGroup(THREE, head, 'Horse ear', side * .062, .105, -.03);
    paint('Horse ear shell', ear, p => {
      p.add(ball, side > 0 ? PATCH : COAT, { at: [0, .065, 0], scale: [.032, .085, .022] });
      p.add(ball, 0xd8a890, { at: [0, .06, .014], scale: [.018, .06, .014] });
    });
    return { ear, side };
  });
  const lids = addGroup(THREE, head, 'Horse eyelids');
  paint('Horse eyelid', lids, p => { for (const side of [-1, 1]) p.add(ball, side > 0 ? 0x7c4d30 : SHADE, { at: [side * .109, .041, .111], scale: [.023, .033, .035] }); });

  const tail = addGroup(THREE, body, 'Horse tail', 0, .17, -.8), tailEnd = addGroup(THREE, tail, 'Horse tail end', 0, -.3, -.03);
  paint('Horse dock', tail, p => p.add(loft(THREE, [[-.38, -.02, .085, .07, .08], [-.2, -.02, .08, .065, .07], [-.05, 0, .05, .045, .05], [.05, .03, .03, .03, .03]], 'y', { rings: 8, sides: 12 }), px => (Math.round(px * 60) % 2 ? DARK : 0x553c30)));
  paint('Horse brush', tailEnd, p => p.add(loft(THREE, [[-.5, -.05, .015, .015, .015], [-.36, -.04, .075, .05, .06], [-.15, -.01, .1, .075, .085], [.04, .01, .082, .065, .075]], 'y', { rings: 10, sides: 12 }), px => (Math.round(px * 60) % 2 ? DARK : 0x553c30)));
  tail.rotation.x = .35;

  const thigh = [loft(THREE, FORE, 'y', { rings: 12, sides: 12 }), loft(THREE, HIND, 'y', { rings: 12, sides: 12 })], cannon = loft(THREE, SHIN, 'y', { rings: 10, sides: 10 });
  const hoof = new THREE.CylinderGeometry(.048, .072, .09, 12);
  const legs = [[-.19, .48], [.19, .48], [-.19, -.52], [.19, -.52]].map(([lx, lz], i) => {
    const leg = addGroup(THREE, object, 'Horse leg', lx, .98, lz), hind = i > 1;
    const tone = i === 3 || i === 0 ? PATCH : COAT;
    paint('Horse thigh', leg, p => p.add(thigh[hind ? 1 : 0], (px, py) => (py > -.24 - px ? tone : COAT)));
    const shin = addGroup(THREE, leg, 'Horse shin', 0, -.5, hind ? -.055 : .005);
    paint('Horse cannon', shin, p => {
      p.add(cannon, (px, py) => (py < -.18 ? 0xfaf6ee : COAT));
      p.add(hoof, 0x4c3c32, { at: [0, -.435, .028], turn: [-.06, 0, 0], scale: [1, 1, 1.1] });
      if (hind) p.add(ball, SHADE, { at: [0, .01, -.035], scale: [.035, .05, .04] });
    });
    // A walk has four beats: hind left, fore left, hind right, fore right.
    return { leg, shin, hind, beat: [[.25, .75], [0, .5]][hind ? 1 : 0][i % 2 ? 0 : 1] * Math.PI * 2 };
  });
  let phase = 0, swish = 0, toss = 0;
  const tap = createTapReaction({ duration: 2.3, apply(t) { toss = pulse(t) ** 2; }, rest() { toss = 0; } });
  return {
    id: 'horse', object, saddle, body,
    hit: createHitBox(THREE, object, { y: 1.1, radius: .9 }),
    get busy() { return tap.active; },
    onTap() { tap.trigger(); sound('neigh'); },
    reset() { phase = 0; swish = 0; tap.reset(); },
    pose(dt, { walk = 0, graze = 0, alert = 0, travel = null } = {}) {
      phase += travel === null ? dt * 5.2 * (walk > .01 ? 1 : 0) : travel / STRIDE * Math.PI * 2;
      swish += dt * 1.6;
      tap.update(dt);
      legs.forEach(({ leg, shin, hind, beat }, i) => {
        // The hoof goes back steadily on the ground, then swings forward with a bent knee.
        const at = (((phase + beat) / (Math.PI * 2)) % 1 + 1) % 1, lift = at > .62 ? (at - .62) / .38 : 0;
        const swing = at < .62 ? 1 - 2 * at / .62 : -1 + 2 * smooth(lift), bend = Math.sin(Math.PI * lift);
        const paw = i < 2 ? toss * Math.max(0, Math.sin(swish * 4 + i * .6)) : 0;
        leg.rotation.x = -.36 * walk * swing - .25 * paw;
        shin.rotation.x = walk * ((hind ? .55 : .8) * bend + (hind ? .06 : 0)) + .6 * paw;
      });
      body.position.y = 1.15 + .018 * walk * Math.cos(phase * 2) + .004 * Math.sin(swish * .9);
      body.rotation.set(.012 * walk * Math.sin(phase * 2), 0, .018 * walk * Math.sin(phase));
      neck.rotation.x = .5 + .7 * graze - .4 * toss - .16 * alert + .05 * walk * Math.sin(phase * 2 + .6) + .012 * Math.sin(swish * .9);
      neck.rotation.y = .03 * Math.sin(swish * .41);
      head.rotation.x = .05 - .2 * toss + .3 * graze + .12 * alert - .03 * walk * Math.sin(phase * 2 + .6);
      head.rotation.y = .25 * toss * Math.sin(swish * 3);
      ears.forEach(({ ear, side }) => {
        const flick = Math.max(0, Math.sin(swish * .8 + side * 1.3)) ** 24;
        ear.rotation.set(-.12 + .34 * alert - .2 * graze, side * (.35 - .3 * alert + .7 * flick), -side * (.22 - .12 * alert));
      });
      lids.visible = Math.sin(swish * .93) > .992;
      tail.rotation.x = .35 + .25 * toss + .04 * walk * Math.sin(phase * 2);
      tail.rotation.y = .25 * Math.sin(swish) + .5 * toss * Math.sin(swish * 4);
      tailEnd.rotation.set(-.12 - .1 * walk, 0, .2 * Math.sin(swish - .9) + .4 * toss * Math.sin(swish * 4 - .9));
    },
  };
}

// Where each rider sits (hips on the seat): the prince in front, Rapunzel behind him.
const SEATS = Object.freeze({ prince: [0, .06, .02], rapunzel: [0, .08, -.4] });

/**
 * Puts riders on `horse` and takes them off again. Call it while they stand on the grass
 * (their hips are measured then). Returns place(person, ground, groundYaw, k, horseYaw):
 * k = 0 stands on `ground` facing `groundYaw`, k = 1 sits in the saddle (as its child),
 * and between them the rider swings up or down. Place the horse and update its matrix first.
 */
export function createRiders(THREE, scene, horse, people) {
  scene.updateMatrixWorld(true);
  const seats = new Map(people.map(person => {
    const [x, y, z] = SEATS[person.id];
    const hips = person.rig.joints.get('hips').getWorldPosition(new THREE.Vector3()).y - person.object.position.y;
    return [person, [x, y - hips, z]];
  }));
  const seat = new THREE.Vector3();
  return (person, ground, groundYaw, k, horseYaw) => {
    const { object } = person;
    if (k >= 1) {
      if (object.parent !== horse.saddle) horse.saddle.add(object);
      object.position.set(...seats.get(person));
      object.rotation.set(0, 0, 0);
      return;
    }
    if (object.parent !== scene) scene.add(object);
    if (k <= 0) { object.position.set(ground[0], 0, ground[2]); object.rotation.set(0, groundYaw, 0); return; }
    horse.saddle.localToWorld(seat.set(...seats.get(person)));
    object.position.set(ground[0] + (seat.x - ground[0]) * k, seat.y * k + .35 * Math.sin(Math.PI * k), ground[2] + (seat.z - ground[2]) * k);
    object.rotation.set(0, groundYaw + Math.atan2(Math.sin(horseYaw - groundYaw), Math.cos(horseYaw - groundYaw)) * k, 0);
  };
}
