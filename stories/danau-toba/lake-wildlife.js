import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { lakeLevel } from './lake-weather.js';
import { hillContourPoint, hillHeight, hillRadiusAtHeight, valley } from './valley.js';

export function createLakeWildlife(THREE, scene, kit, sound, reducedMotion) {
  const { mesh, round, facet, box, matte } = kit;
  const [hx, hz] = valley.hill;
  const shoreline = addGroup(THREE, scene, 'Shore rocks and reeds');
  const shoreRadius = hillRadiusAtHeight(lakeLevel);
  const rock = [0xa29f85, 0xb7b192, 0x929785].map(matte);
  const reed = [0x718e51, 0x8fa55f].map(matte);
  for (let i = 0; i < 19; i++) {
    const angle = i * Math.PI * 2 / 19;
    const radius = shoreRadius + .012 * Math.sin(i * 2.4);
    const [x, z] = hillContourPoint(angle, radius);
    const y = hillHeight(x, z);
    mesh(facet, rock[i % 3], x, y - .06, z, .22 + i % 4 * .13, .19 + i % 3 * .07, .22 + i % 2 * .12, shoreline).rotation.y = angle;
    if (i % 3 === 0) for (const side of [-1, 0, 1]) {
      mesh(facet, reed[i % 2], x + .16 + side * .070, y + .14, z, .036, .22 + side * .033, .042, shoreline).rotation.z = side * .28;
    }
  }
  const flowers = addGroup(THREE, scene, 'Butterfly meadow', hx + .67, hillHeight(hx + .67, hz + 1.16), hz + 1.16);
  const dark = matte(0x424438), gold = matte(0xf3b771);
  const colors = [0xf3a66b, 0xd997b3, 0x91a8d0, 0xf3d883].map(matte);
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4, x = Math.cos(a) * (.21 + i % 4 * .19), z = Math.sin(a) * (.23 + i % 3 * .21);
    const y = .19 + i % 4 * .067;
    mesh(box, matte(0x6c934f), x, y * .5, z, .018, y, .018, flowers);
    for (let p = 0; p < 5; p++) {
      const angle = p * Math.PI * .4;
      mesh(round, colors[i % 4], x + Math.cos(angle) * .055, y, z + Math.sin(angle) * .055, .048, .027, .048, flowers);
    }
    mesh(round, gold, x, y + .014, z, .039, .028, .039, flowers);
  }
  const butterflies = colors.map((color, i) => {
    const insect = addGroup(THREE, flowers, 'Lake butterfly');
    mesh(round, dark, 0, 0, 0, .023, .021, .077, insect);
    const wings = [-1, 1].map(side => {
      const wing = addGroup(THREE, insect, 'Lake butterfly wing');
      mesh(round, color, side * .086, 0, .036, .092, .017, .073, wing);
      mesh(round, color, side * .069, 0, -.046, .065, .016, .062, wing);
      mesh(round, gold, side * .102, .015, .027, .024, .012, .027, wing);
      return wing;
    });
    return { insect, wings, i };
  });

  const perch = addGroup(THREE, scene, 'Lakeside songbird branch', hx - 1.85, hillHeight(hx - 1.85, hz - .22), hz - .22);
  mesh(box, matte(0x856649), -.02, .30, 0, .067, .65, .071, perch).rotation.z = .23;
  mesh(box, matte(0x927552), 0, .55, .01, .65, .061, .084, perch).rotation.z = -.21;
  const birds = [[0x469ca4, 0xe9bb6c], [0xb76966, 0xebae72], [0x6b9b64, 0xe9d083], [0x7886b6, 0xcaa5bd]].map(([color, breast], i) => {
    const body = matte(color), bib = matte(breast);
    const bird = addGroup(THREE, scene, 'Lakeside songbird');
    mesh(round, body, 0, .075, 0, .119, .111, .177, bird);
    mesh(round, bib, 0, .08, .089, .092, .094, .095, bird);
    mesh(round, body, 0, .195, .107, .092, .085, .094, bird);
    mesh(facet, gold, 0, .184, .223, .042, .037, .083, bird);
    mesh(facet, body, 0, .056, -.205, .06, .048, .14, bird);
    const wings = [-1, 1].map(side => {
      mesh(round, dark, side * .08, .214, .145, .017, .018, .015, bird);
      const pivot = addGroup(THREE, bird, 'Songbird wing', side * .084, .100, -.025);
      mesh(facet, body, side * .14, 0, -.014, .17, .048, .09, pivot);
      mesh(facet, bib, side * .162, .014, -.012, .080, .025, .051, pivot);
      return pivot;
    });
    return { bird, wings, i };
  });

  const [fishX, fishZ] = hillContourPoint(.93, shoreRadius + .080);
  const fishSpot = addGroup(THREE, scene, 'Ripple by the shore', fishX, lakeLevel + .03, fishZ);
  const rippleGeometry = new THREE.RingGeometry(.86, 1, 22).rotateX(-Math.PI / 2);
  const wake = mesh(rippleGeometry, matte(0xb6d9d1), 0, .01, 0, .43, 1, .34, fishSpot);
  wake.name = 'Fish ripple';
  const fish = addGroup(THREE, fishSpot, 'Leaping lake fish', 0, 0, 0, .7);
  const scales = matte(0xd7a358);
  mesh(round, scales, 0, 0, 0, .158, .090, .062, fish);
  mesh(facet, scales, -.18, .01, 0, .108, .095, .029, fish);
  mesh(round, dark, .094, .025, .054, .020, .019, .011, fish);
  const second = mesh(rippleGeometry, matte(0x9fc9bc), 0, .013, 0, .32, 1, .26, fishSpot);
  second.name = 'Outer fish ripple';

  const flutter = createActionClock(2.44), flock = createActionClock(2.6), leap = createActionClock(2.27);
  let time = 0;
  function target(id, object, radius, y, action, cue) {
    return { id, object, hit: createHitBox(THREE, object, { radius, y }),
      onTap() { if (object.visible && !action.active) { action.start(); sound(cue); } } };
  }
  return {
    targets: [
      target('lake-flowers', flowers, .58, .29, flutter, 'flutter'),
      target('songbird-branch', perch, .48, .48, flock, 'songbirds'),
      target('lake-fish-ripple', fishSpot, .49, .14, leap, 'lakeFish'),
    ],
    update(dt, clearing) {
      time += reducedMotion() ? 0 : dt;
      const flowerTime = flutter.update(dt), birdTime = flock.update(dt), fishTime = leap.update(dt);
      const floral = hold(flowerTime, [0, 1.73], .54);
      const takingOff = hold(birdTime, [0, 1.82], .64);
      for (const { insect, wings, i } of butterflies) {
        insect.visible = clearing > .19 + i * .13;
        const angle = i * Math.PI / 2 + time * .72 + floral * 1.29;
        const radius = .43 + i * .067 + floral * .32;
        insect.position.set(Math.cos(angle) * radius, .41 + .095 * i + .39 * floral + .087 * Math.sin(time * 1.95 + i),
          Math.sin(angle) * radius);
        insect.rotation.y = i * .9 + .34 * Math.sin(angle);
        wings.forEach((wing, index) => { wing.rotation.z = (index ? 1 : -1) * .24 * Math.sin(time * 23 + i); });
      }
      for (const { bird, wings, i } of birds) {
        bird.visible = clearing > .24 + i * .105;
        const angle = i * 1.57 + time * .37;
        const radius = 3.11 + i * .76 + 1.36 * takingOff;
        bird.position.set(hx + Math.cos(angle) * radius, 9.28 + i * .48 + takingOff * .87 + .21 * Math.sin(time * 1.09 + i),
          hz + Math.sin(angle) * radius * .72);
        bird.rotation.y = -angle;
        wings.forEach((wing, index) => { wing.rotation.z = (index ? 1 : -1) * .32 * Math.sin(time * 17 + i); });
      }

      fishSpot.visible = clearing > .48;
      const flying = hold(fishTime, [.06, .39], .32) + hold(fishTime, [.95, 1.24], .31);
      fish.visible = flying > .035;
      fish.position.y = .03 + .60 * flying;
      fish.rotation.z = .38 * flying * Math.sin(fishTime * 7);
      wake.scale.set(.37 + .18 * flying, 1, .31 + .17 * flying);
      const returnRipple = span(fishTime, [1.48, 2.2]);
      second.visible = returnRipple >= 0 && returnRipple < 1;
      const radius = .22 + .42 * smooth(returnRipple);
      second.scale.set(radius, 1, radius * .8);
    },
    reset() { time = 0; flutter.reset(); flock.reset(); leap.reset(); },
  };
}
