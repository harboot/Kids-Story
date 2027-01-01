import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { closeUpPlan } from '../../core/close-ups.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { pulse } from '../../core/tap-reactions.js';
import { growingTube } from './beanstalk.js';
import { reactiveProp } from './farm-activities.js';

// What the magic left round the stalk in scene 3: six small jokes for a tap. Every part that
// moves is one painted mesh.
const SCARE = { x: 2.95, z: 1.45 }, CLOUD_Y = 3.37;
const GREEN = 0x84aa4a, LIME = 0xc5d76c, DARK = 0x4b3931, WOOD = 0xa67548, RED = 0xd9715b, CREAM = 0xffe1a3;

export const MAGIC_CLOSE_UPS = Object.freeze({
  'popcorn-pod': closeUpPlan({ look: [2.49, 1.4, -.95], angle: .1, distance: 2.9, height: .8 }),
  'mushroom-scarecrow': closeUpPlan({ look: [SCARE.x, 1.35, SCARE.z], angle: -.2, distance: 3.1, height: .6 }),
  'sneeze-cloud': closeUpPlan({ look: [SCARE.x, 2.5, SCARE.z], angle: -.1, distance: 4.5, height: .1 }),
  'measuring-snail': closeUpPlan({ look: [1.8, .9, -.76], angle: .1, distance: 3.7, height: 1 }),
  'worm-door': closeUpPlan({ look: [2.55, .25, -.12], angle: .1, distance: 2.5, height: 1.3 }),
  'talking-boots': closeUpPlan({ look: [2.9, 1.45, -1.3], angle: .05, distance: 3.9, height: .6 }),
});

export function createMagicYard(THREE, scene, kit, sound) {
  const yard = addGroup(THREE, scene, 'Enchanted garden'), { box, facet } = kit, ball = new THREE.IcosahedronGeometry(1, 2);
  const group = (name, x, y, z, parent = yard) => addGroup(THREE, parent, name, x, y, z);
  const paint = (name, parent, draw) => { const brush = createPainter(THREE); draw((shape, color, at, scale, turn) => brush.add(shape, color, { at, scale, turn })); return brush.mesh(name, parent); };
  const line = points => new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const prop = (id, root, radius, y, cue, animate) => reactiveProp(id, root,
    createHitBox(THREE, root, { radius, y }), () => sound(cue), animate, () => animate(0, 0));
  const eyes = (add, x, y, z, size) => {
    for (const side of [-1, 1]) { add(ball, 0xffffff, [side * x, y, z], [size, size * 1.1, size * .6]); add(ball, DARK, [side * x, y, z + size * .45], [size * .55, size * .65, size * .35]); add(ball, 0xffffff, [side * x + size * .2, y + size * .25, z + size * .75], [size * .16, size * .16, size * .1]); }
  };

  // A bean pod that pops its beans like corn, on a bent stem.
  const pod = group('Popcorn pod', 2.49, 1.21, -.95), lid = group('Pod lid', 0, .06, -.14, pod);
  paint('Pod', pod, add => {
    add(growingTube(THREE, line([[-.1, -1.2, -.7], [-.25, -.7, -.45], [-.42, -.2, -.1], [-.4, -.02, 0]]), 14, 6, t => .05 - .02 * t), 0x6b9f46);
    add(ball, GREEN, [0, -.06, 0], [.45, .09, .24]);
    for (let i = -2; i <= 2; i++) add(ball, 0x97bd55, [i * .16, -.07, 0], [.085, .1, .22]);
    add(new THREE.ConeGeometry(.04, .2, 6), LIME, [.48, -.03, 0], [1, 1, 1], [0, 0, -1.2]);
    for (const k of [0, 1, 2]) add(ball, 0x6b9f46, [-.44, .01, (k - 1) * .07], [.1, .02, .04], [0, (k - 1) * .5, .3]);
  });
  paint('Lid', lid, add => { add(ball, LIME, [0, .013, .14], [.44, .1, .24]); for (let i = -2; i <= 2; i++) add(ball, 0xd6e58a, [i * .16, .03, .14], [.08, .1, .2]); });
  const seeds = [-1, 0, 1].map(i => {
    const seed = group('Popping bean', i * .19, 0, .035, pod);
    paint('Bean', seed, add => { for (const [x, y, z] of [[0, 0, 0], [.035, .02, .01], [-.03, .025, -.01], [0, .045, .015]]) add(ball, y > .02 ? 0xfff3d0 : CREAM, [x, y, z], [.05, .047, .05]); });
    return seed;
  });
  const podTap = prop('popcorn-pod', pod, .43, .04, 'podPop', (_weight, t) => {
    lid.rotation.x = -.95 * hold(t, [.05, .76], .15);
    seeds.forEach((seed, i) => {
      const bounce = span(t, [.19 + i * .09, .79 + i * .05]);
      seed.position.y = bounce < 0 || bounce > 1 ? 0 : .56 * Math.abs(Math.sin(2 * Math.PI * bounce)) * (1 - .5 * bounce);
    });
  });

  // A scarecrow with a patched shirt, straw hands and a toadstool for a hat; a frog lives in it.
  const scarecrow = group('Mushroom scarecrow', SCARE.x, 0, SCARE.z), cap = group('Mushroom hat', 0, 1.43, 0, scarecrow);
  paint('Straw man', scarecrow, add => {
    add(box, WOOD, [0, .67, 0], [.075, 1.35, .09]);
    add(box, 0x8f6340, [0, 1, -.02], [1.06, .05, .05]);
    add(new THREE.CylinderGeometry(.15, .25, .56, 9), 0x6e97a6, [0, .84, 0]);
    for (let k = 0; k < 9; k++) add(new THREE.ConeGeometry(.05, .13, 3), k % 2 ? 0x6e97a6 : 0x5f8795, [Math.sin(k * .7) * .22, .52, Math.cos(k * .7) * .22], [1, 1, 1], [0, k * .7, Math.PI]);
    add(box, 0xe0a05a, [.07, .8, .225], [.12, .13, .02], [-.16, 0, .2]); add(box, 0xc86a62, [-.09, .95, .17], [.09, .1, .02], [-.16, 0, -.25]);
    for (const side of [-1, 1]) {
      add(new THREE.CylinderGeometry(.075, .1, .38, 8), 0x6e97a6, [side * .31, 1, 0], [1, 1, 1], [0, 0, side * 1.57]);
      for (let k = 0; k < 7; k++) add(new THREE.ConeGeometry(.012, .2, 3), k % 2 ? 0xe6c26c : 0xd2a84e, [side * .57, 1 + (k - 3) * .018, Math.sin(k * 2) * .03], [1, 1, 1], [(k - 3) * .1, 0, side * (-1.57 + (k - 3) * .12)]);
    }
    for (let k = 0; k < 10; k++) add(new THREE.ConeGeometry(.014, .17, 3), 0xe6c26c, [Math.sin(k * .63) * .13, 1.12, Math.cos(k * .63) * .12], [1, 1, 1], [1.9, k * .63, 0]);
    add(ball, CREAM, [0, 1.27, 0], [.19, .2, .17]);
    eyes(add, .07, 1.3, .145, .035);
    add(new THREE.ConeGeometry(.03, .12, 6), 0xe58a45, [0, 1.25, .21], [1, 1, 1], [1.5, 0, 0]);
    for (let k = -2; k <= 2; k++) add(ball, DARK, [k * .03, 1.175 + k * k * .006, .15], [.012, .012, .01]);
    for (const side of [-1, 1]) add(ball, 0xf0a98a, [side * .11, 1.23, .13], [.03, .02, .015]);
  });
  paint('Toadstool', cap, add => {
    add(new THREE.SphereGeometry(1, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), RED, [0, 0, 0], [.36, .24, .34]);
    add(new THREE.CylinderGeometry(.36, .2, .05, 18), 0xf6ead0, [0, -.02, 0], [1, 1, .95]);
    for (const [a, up] of [[.2, .5], [1.5, .8], [2.6, .45], [3.8, .6], [5, .4], [5.7, .95]]) add(ball, CREAM, [Math.sin(a) * .36 * Math.cos(up), .24 * Math.sin(up), Math.cos(a) * .34 * Math.cos(up)], [.05, .035, .05]);
  });
  const frog = group('Hat frog', 0, 1.48, 0, scarecrow);
  paint('Frog', frog, add => {
    add(ball, GREEN, [0, 0, 0], [.11, .085, .09]); add(ball, 0xe3ecaa, [0, -.02, .035], [.085, .055, .06]);
    for (const side of [-1, 1]) { add(ball, GREEN, [side * .06, .07, .02], [.046, .046, .042]); add(ball, GREEN, [side * .1, -.045, .03], [.05, .035, .06]); }
    eyes(add, .06, .078, .05, .03);
    add(ball, DARK, [0, .0, .088], [.05, .006, .008]);
  });
  let rainHat = 0, peek = 0;
  const scareTap = prop('mushroom-scarecrow', scarecrow, .41, 1.16, 'frogCroak', lift => { peek = lift; });

  // A little cloud with a cold, right over the scarecrow.
  const cloud = group('Sneezing cloud', SCARE.x, CLOUD_Y, SCARE.z);
  paint('Puffs', cloud, add => {
    const soft = (x, y) => (y < -.45 ? 0xcfd6e4 : y < 0 ? 0xeae8ee : 0xffffff);
    for (const [x, y, z, s] of [[-.4, -.02, 0, .34], [0, .12, 0, .46], [.42, 0, 0, .33], [-.17, .26, -.08, .3], [.24, .25, -.06, .28], [-.66, -.08, 0, .2], [.67, -.07, 0, .2]]) add(ball, soft, [x, y, z], [s, s * .76, s * .8]);
    eyes(add, .13, .15, .35, .04);
    add(ball, 0xe98a8a, [0, .04, .39], [.05, .042, .04]);
    for (const side of [-1, 1]) add(ball, 0xf4b8b4, [side * .24, .05, .31], [.055, .035, .03]);
    add(ball, DARK, [0, -.055, .355], [.035, .02, .015]);
  });
  const drops = [0, 1, 2].map(i => {
    const drop = group('Sneeze drop', SCARE.x + (i - 1) * .15, 3.13, SCARE.z + .1);
    paint('Drop', drop, add => { add(ball, 0x87cde1, [0, -.03, 0], [.05, .055, .05]); add(new THREE.ConeGeometry(.044, .11, 7), 0x87cde1, [0, .035, 0]); });
    return drop;
  });
  const cloudTap = prop('sneeze-cloud', cloud, .55, .04, 'cloudSneeze', (_weight, t) => {
    const squeeze = pulse(smooth(span(t, [0, .4])));
    cloud.scale.set(1 + .25 * squeeze, 1 - .31 * squeeze, 1);
    drops.forEach((drop, i) => {
      const fall = span(t, [.33 + i * .048, .59 + i * .06]);
      drop.visible = fall > 0 && fall < 1;
      drop.position.y = 3.13 - 1.42 * Math.max(0, Math.min(1, fall)) ** 1.65;
    });
    rainHat = hold(t, [.58, .82], .16);
  });

  // A snail that measures the stalk with the tape from its shell.
  const snail = group('Measuring snail', 1.8, .02, -.76), shell = group('Measuring snail shell', -.06, .27, .01, snail);
  paint('Snail body', snail, add => {
    add(growingTube(THREE, line([[-.42, .03, 0], [-.2, .07, 0], [.08, .08, 0], [.24, .14, 0], [.3, .27, .01]]), 16, 8, t => .035 + .065 * Math.sin(Math.PI * (.12 + .7 * t))), LIME);
    add(ball, 0xd3e283, [.3, .29, .01], [.1, .09, .09]);
    for (const side of [-1, 1]) { add(new THREE.CylinderGeometry(.011, .016, .15, 5), 0xb3c65c, [.33, .41, side * .045], [1, 1, 1], [side * .2, 0, -.15]); add(ball, 0xffffff, [.345, .495, side * .062], [.032, .034, .03]); add(ball, DARK, [.368, .497, side * .066], [.014, .02, .016]); }
    add(ball, DARK, [.392, .265, .01], [.008, .008, .03]); add(ball, 0xf0a98a, [.355, .27, .075], [.02, .016, .014]);
  });
  paint('Shell', shell, add => {
    add(ball, RED, [0, 0, 0], [.21, .215, .13]);
    const spiral = line(Array.from({ length: 22 }, (_, i) => { const a = i * .55, r = .17 * (1 - i / 23); return [Math.cos(a) * r, Math.sin(a) * r, 0]; }));
    for (const side of [-1, 1]) add(growingTube(THREE, spiral, 40, 5, t => .02 * (1 - .5 * t)), CREAM, [0, 0, side * .115]);
  });
  const tape = group('Measuring tape', -.09, .32, .16, snail);
  paint('Tape', tape, add => { add(box, CREAM, [0, .5, 0], [.147, 1, .026]); for (let i = 0; i < 37; i++) add(box, i % 5 ? DARK : 0xc0503f, [-.042 + (i % 5 ? 0 : .02), (i + .5) / 37, .015], [i % 5 ? .057 : .1, .008, .009]); });
  const snailTap = prop('measuring-snail', snail, .36, .23, 'tapeZip', (_weight, t) => {
    tape.visible = t > .02 && t < .96;
    tape.scale.y = Math.max(.001, 12.8 * hold(t, [.02, .46], .36));
    shell.rotation.z = -2 * Math.PI * smooth(span(t, [.34, .97]));
  });

  // Two doorways and one worm that never remembers which is its own.
  const dirt = group('Worm doorways', 2.55, .015, -.12);
  paint('Mounds', dirt, add => {
    for (const x of [-.25, .25]) {
      add(ball, 0x8d6040, [x, .01, 0], [.19, .09, .17]); add(ball, DARK, [x, .075, 0], [.1, .035, .085]);
      for (let k = 0; k < 7; k++) add(facet, k % 2 ? 0x9a6b47 : 0x744d36, [x + Math.sin(k * .9) * .17, .03, Math.cos(k * .9) * .15], [.035, .03, .035], [k, k, 0]);
      add(box, WOOD, [x, .13, -.14], [.17, .2, .025]); add(ball, 0xf0c168, [x + .05, .13, -.122], [.014, .014, .012]);
      add(new THREE.ConeGeometry(.14, .09, 4), x > 0 ? RED : 0x6e97a6, [x, .27, -.14], [1, 1, .4], [0, Math.PI / 4, 0]);
    }
  });
  const worm = group('Lost worm', .25, -.07, 0, dirt);
  paint('Worm', worm, add => {
    for (let k = 0; k < 4; k++) add(ball, k % 2 ? 0xe58a78 : RED, [0, -.02 + k * .052, 0], [.064, .038, .062]);
    add(ball, 0xf3a390, [0, .195, .01], [.074, .077, .07]); eyes(add, .028, .212, .066, .019); add(ball, DARK, [0, .178, .077], [.02, .006, .006]);
    add(new THREE.CylinderGeometry(.055, .065, .05, 9), 0x517f80, [0, .275, 0]); add(new THREE.CylinderGeometry(.09, .09, .012, 10), 0x436a6b, [0, .25, 0]);
  });
  let side = -1;
  const wormTap = prop('worm-door', dirt, .38, .08, 'wormPop', (lift, t) => {
    worm.visible = lift > .015;
    worm.position.set(.25 * side, -.07 + .21 * lift, 0);
    worm.rotation.y = .49 * lift * Math.sin(t * 17);
  });

  // One boot was carried up by a leaf, the other stayed; they talk it over.
  const boots = group('Talking boots', 2.86, 2.35, -1.4);
  const boot = (parent, x, y, z) => {
    const pivot = group('Chatty boot', x, y, z, parent);
    paint('Boot', pivot, add => {
      add(new THREE.CylinderGeometry(.105, .09, .25, 9), 0x517f80, [0, .17, -.01]); add(ball, 0x517f80, [0, .075, .08], [.1, .07, .17]);
      add(new THREE.CylinderGeometry(.118, .118, .045, 9), 0xd9b679, [0, .285, -.01]); add(box, DARK, [0, .018, .05], [.18, .036, .3]);
      for (const y of [.13, .18, .23]) add(box, CREAM, [0, y, .09 - (y - .13) * .2], [.09, .012, .014], [0, 0, y > .15 && y < .2 ? .4 : -.4]);
      add(ball, DARK, [0, .065, .235], [.05, .012, .02]);
    });
    return pivot;
  };
  const hanging = boot(boots, 0, 0, 0), grounded = boot(yard, 2.98, .02, -1.18);
  const bootsTap = prop('talking-boots', boots, .38, .13, 'bootTalk', (_weight, t) => {
    const kick = smooth(span(t, [.04, .48])), reply = smooth(span(t, [.52, .96]));
    hanging.rotation.x = -.43 * Math.sin(2 * Math.PI * kick) ** 2;
    grounded.position.y = .02 + .17 * Math.sin(2 * Math.PI * reply) ** 2;
  });

  // The snail's shining trail, empty pods, toadstools, and the fence post a root picked up.
  paint('Garden after the magic', yard, add => {
    for (let i = 0; i < 11; i++) add(ball, 0xc4d9b4, [1.02 + i * .05, .012, -.73 + .1 * Math.sin(i * .6)], [.045, .006, .03]);
    for (const [x, z] of [[1.45, -2.5], [3.2, -2.1], [3.3, .1]]) { add(ball, LIME, [x, .05, z], [.2, .05, .075], [0, x * 2, 0]); add(ball, 0x93b552, [x, .07, z], [.15, .04, .04], [0, x * 2, 0]); }
    for (const [x, z, s] of [[3.35, -1.15, 1], [3.5, -.95, .7], [1.2, -2.75, .9], [1.38, -2.95, .6], [3.25, -2.95, 1.1]]) {
      add(new THREE.CylinderGeometry(.03, .04, .14, 7), 0xf6ead0, [x, .07 * s, z], [s, s, s]);
      add(new THREE.SphereGeometry(.1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), s > .8 ? RED : 0xe5a04f, [x, .12 * s, z], [s, s * .85, s]);
      for (const a of [.5, 2.4, 4.4]) add(ball, 0xfff6df, [x + Math.sin(a) * .06 * s, .18 * s, z + Math.cos(a) * .06 * s], [.014, .01, .014]);
    }
    const at = (dx, y) => [3.11 + dx * .97, .17 + y + dx * .23, -2.57];
    for (const dx of [-.41, .41]) add(box, WOOD, at(dx, .235), [.105, .56, .105], [0, 0, .23]);
    for (const y of [.18, .36]) add(box, 0xbb8a55, at(0, y), [.93, .085, .05], [0, 0, .23]);
    add(growingTube(THREE, line([[2.5, .05, -2.2], [2.9, .2, -2.5], [3.3, .2, -2.6], [3.6, -.05, -2.7]]), 12, 6, t => .09 - .04 * t), 0x7c7a48);
  });

  const props = [podTap, scareTap, cloudTap, snailTap, { ...wormTap, onTap() { side *= -1; wormTap.onTap(); } }, bootsTap];
  let time = 0;
  return {
    props,
    update(dt, settled) {
      time += dt;
      yard.visible = settled;
      for (const target of props) target.update(dt);
      cap.position.y = 1.43 + .26 * peek + .09 * rainHat;
      cap.scale.set(1 + .62 * rainHat, 1 - .26 * rainHat, 1 + .62 * rainHat);
      frog.visible = peek > .025;
      cloud.position.y = CLOUD_Y + .05 * Math.sin(time * 1.1);
      boots.rotation.z = .05 * Math.sin(time * 1.3);
    },
    reset() { side = -1; time = 0; for (const target of props) target.reset(); },
  };
}
