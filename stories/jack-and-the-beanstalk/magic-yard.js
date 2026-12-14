import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { pulse } from '../../core/tap-reactions.js';
import { reactiveProp } from './farm-activities.js';

export function createMagicYard(THREE, scene, kit, sound) {
  const yard = addGroup(THREE, scene, 'Enchanted garden');
  const { mesh, matte, box, round, facet } = kit;
  const green = matte(0x84aa4a), lime = matte(0xc5d76c), dark = matte(0x4b3931);
  const wood = matte(0xa67548), red = matte(0xd9715b), cream = matte(0xffe1a3);
  const group = (name, x, y, z, parent = yard) => addGroup(THREE, parent, name, x, y, z);
  const prop = (id, root, radius, y, cue, animate) => reactiveProp(id, root,
    createHitBox(THREE, root, { radius, y }), () => sound(cue), animate, () => animate(0, 0));

  const pod = group('Popcorn pod', 2.49, 1.21, -.95);
  const lid = group('Pod lid', 0, .06, -.14, pod);
  mesh(round, green, 0, -.058, 0, .43, .077, .235, pod);
  mesh(round, lime, 0, .013, .14, .43, .098, .235, lid);
  const seeds = [-1, 0, 1].map(i => {
    const seed = group('Popping bean', i * .19, 0, .035, pod);
    mesh(round, cream, 0, 0, 0, .075, .066, .067, seed);
    return seed;
  });
  const podTap = prop('popcorn-pod', pod, .43, .04, 'podPop', (_weight, t) => {
    lid.rotation.x = -.95 * hold(t, [.05, .76], .15);
    seeds.forEach((seed, i) => {
      const bounce = span(t, [.19 + i * .09, .79 + i * .05]);
      seed.position.y = bounce < 0 || bounce > 1 ? 0 : .56 * Math.abs(Math.sin(2 * Math.PI * bounce)) * (1 - .5 * bounce);
    });
  });

  const scarecrow = group('Mushroom scarecrow', 3.35, 0, -.82);
  const cap = group('Mushroom hat', 0, 1.43, 0, scarecrow);
  mesh(box, wood, 0, .67, 0, .075, 1.35, .09, scarecrow);
  mesh(box, matte(0x6e97a6), 0, .96, 0, .74, .17, .16, scarecrow);
  mesh(box, matte(0x6e97a6), 0, .84, 0, .34, .44, .21, scarecrow);
  mesh(round, cream, 0, 1.26, 0, .18, .19, .16, scarecrow);
  mesh(round, red, 0, .04, 0, .32, .15, .28, cap);
  for (const x of [-.17, .1]) mesh(round, cream, x, .142, .065, .044, .025, .038, cap);
  const frog = group('Hat frog', 0, 1.48, 0, scarecrow);
  mesh(round, green, 0, 0, 0, .106, .08, .083, frog);
  for (const side of [-1, 1]) {
    mesh(round, lime, side * .06, .066, .011, .048, .042, .045, frog);
    mesh(round, dark, side * .06, .069, .049, .022, .021, .019, frog);
  }
  let rainHat = 0, peek = 0;
  const scareTap = prop('mushroom-scarecrow', scarecrow, .41, 1.16, 'frogCroak', lift => { peek = lift; });

  const cloud = group('Sneezing cloud', 3.35, 3.37, -.82);
  const white = matte(0xf5eee4), water = matte(0x87cde1);
  for (const [x, y, s] of [[-.35, 0, .35], [0, .13, .48], [.39, 0, .35]]) mesh(round, white, x, y, 0, s, s * .69, .32, cloud);
  for (const x of [-.126, .126]) mesh(round, dark, x, .11, .307, .033, .045, .024, cloud);
  mesh(round, dark, 0, -.006, .323, .036, .023, .024, cloud);
  const drops = [0, 1, 2].map(i => {
    const drop = group('Sneeze drop', 3.35 + (i - 1) * .15, 3.13, -.72);
    mesh(facet, water, 0, 0, 0, .052, .11, .049, drop);
    return drop;
  });
  const cloudTap = prop('sneeze-cloud', cloud, .55, .04, 'cloudSneeze', (_weight, t) => {
    const squeeze = pulse(smooth(span(t, [0, .4])));
    cloud.scale.set(1 + .25 * squeeze, 1 - .31 * squeeze, 1);
    drops.forEach((drop, i) => {
      const fall = span(t, [.33 + i * .048, .59 + i * .06]);
      drop.visible = fall > 0 && fall < 1;
      drop.position.y = 3.13 - 1.67 * Math.max(0, Math.min(1, fall)) ** 1.65;
    });
    rainHat = hold(t, [.58, .82], .16);
  });

  const snail = group('Measuring snail', 1.8, .02, -.76);
  mesh(round, lime, 0, .13, 0, .28, .11, .15, snail);
  mesh(round, lime, .23, .21, .01, .13, .13, .11, snail);
  const shell = group('Measuring snail shell', -.06, .27, .01, snail);
  mesh(round, red, 0, 0, 0, .204, .209, .153, shell);
  mesh(new THREE.TorusGeometry(.101, .019, 5, 14, Math.PI * 1.7), cream, 0, 0, .143, 1, 1, 1, shell);
  const tape = group('Measuring tape', -.09, .32, .16, snail);
  mesh(box, cream, 0, .5, 0, .147, 1, .026, tape);
  for (let i = 0; i < 37; i++) mesh(box, dark, -.042, (i + .5) / 37, .015, .057, .008, .009, tape);
  const snailTap = prop('measuring-snail', snail, .36, .23, 'tapeZip', (_weight, t) => {
    tape.visible = t > .02 && t < .96;
    tape.scale.y = Math.max(.001, 12.8 * hold(t, [.02, .46], .36));
    shell.rotation.z = -2 * Math.PI * smooth(span(t, [.34, .97]));
  });

  const dirt = group('Worm doorways', 2.55, .015, -.12);
  for (const x of [-.25, .25]) {
    mesh(round, wood, x, .02, 0, .18, .09, .165, dirt);
    mesh(round, dark, x, .082, 0, .095, .033, .081, dirt);
  }
  const worm = group('Lost worm', .25, -.07, 0, dirt);
  mesh(round, red, 0, .08, 0, .066, .132, .064, worm);
  mesh(round, cream, 0, .18, .012, .072, .075, .069, worm);
  for (const x of [-.024, .024]) mesh(round, dark, x, .204, .071, .012, .014, .007, worm);
  let side = -1;
  const wormTap = prop('worm-door', dirt, .38, .08, 'wormPop', (lift, t) => {
    worm.visible = lift > .015;
    worm.position.set(.25 * side, -.07 + .21 * lift, 0);
    worm.rotation.y = .49 * lift * Math.sin(t * 17);
  });

  const boots = group('Talking boots', 2.86, 2.35, -1.4);
  function boot(parent, x, y, z) {
    const pivot = group('Chatty boot', x, y, z, parent);
    mesh(box, matte(0x517f80), 0, .13, 0, .17, .27, .18, pivot);
    mesh(round, matte(0x517f80), 0, .064, .085, .11, .07, .18, pivot);
    mesh(box, dark, 0, .022, .059, .183, .042, .295, pivot);
    return pivot;
  }
  const hanging = boot(boots, 0, 0, 0);
  const grounded = boot(yard, 2.98, .02, -1.18);
  const bootsTap = prop('talking-boots', boots, .38, .13, 'bootTalk', (_weight, t) => {
    const kick = smooth(span(t, [.04, .48])), reply = smooth(span(t, [.52, .96]));
    hanging.rotation.x = -.43 * Math.sin(2 * Math.PI * kick) ** 2;
    grounded.position.y = .02 + .17 * Math.sin(2 * Math.PI * reply) ** 2;
  });

  for (let i = 0; i < 11; i++) mesh(facet, matte(0x9ab579), 1.47 + i * .07, .004,
    -.73 + .16 * Math.sin(i * .49), .074, .009, .035, yard);
  for (const [x, z] of [[1.72, -2], [2.9, -2.1], [2.9, -.3]]) {
    const husk = mesh(facet, lime, x, .052, z, .19, .058, .076, yard);
    husk.rotation.y = x * 2;
  }
  const fence = group('Fence lifted by roots', 3.11, .17, -2.57);
  fence.rotation.z = .23;
  for (const x of [-.41, .41]) mesh(box, wood, x, .235, 0, .105, .56, .105, fence);
  mesh(box, wood, 0, .32, 0, .93, .085, .059, fence);
  mesh(box, wood, 2.02, 1.08, -1.43, .056, .045, .47, yard).rotation.x = -.3;
  mesh(round, wood, 2.02, 1.13, -1.67, .094, .035, .141, yard);
  const props = [podTap, scareTap, cloudTap, snailTap,
    { ...wormTap, onTap() { side *= -1; wormTap.onTap(); } }, bootsTap];

  return {
    props,
    update(dt, settled) {
      yard.visible = settled;
      for (const target of props) target.update(dt);
      cap.position.y = 1.43 + .26 * peek + .09 * rainHat;
      cap.scale.set(1 + .62 * rainHat, 1 - .26 * rainHat, 1 + .62 * rainHat);
      frog.visible = peek > .025;
    },
    reset() { side = -1; for (const target of props) target.reset(); },
  };
}
