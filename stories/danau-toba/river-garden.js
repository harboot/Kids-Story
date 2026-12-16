import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { grassBlade } from './river-terrain.js';
import { riverCenter, fishingRiverLevel as riverLevel } from './valley.js';

export function createRiverGarden(THREE, scene, kit, sound, reducedMotion) {
  const { mesh, round, facet, box, matte } = kit;
  const garden = addGroup(THREE, scene, 'Wild riverbanks');
  const greens = [0x58894e, 0x6c9b55, 0x81ab62].map(matte);
  const bladeGeometry = grassBlade(THREE);
  const bladeMaterials = [0x5e8c52, 0x769d59, 0x89aa61].map(color =>
    new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }));
  const petals = [0xf2d888, 0xd6919d, 0xaf9fd2, 0xf3edca].map(matte);
  const pollen = matte(0xd79b4b);
  const flowers = addGroup(THREE, garden, 'Butterfly flowers', -1.56, 0, 1.28);
  function bloom(parent, x, z, height, index) {
    mesh(box, greens[index % 3], x, height * .5, z, .018, height, .019, parent);
    mesh(facet, greens[(index + 1) % 3], x + .061, height * .52, z, .104, .027, .041, parent).rotation.z = .27;
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * .4;
      mesh(round, petals[index % 4], x + .063 * Math.cos(angle), height, z + .063 * Math.sin(angle), .049, .022, .043, parent);
    }
    mesh(round, pollen, x, height + .018, z, .047, .032, .046, parent);
  }
  for (let i = 0; i < 6; i++) bloom(flowers, Math.cos(i * 2.4) * .57, Math.sin(i * 2.4) * .39, .30 + i % 3 * .105, i);
  for (let i = 0; i < 39; i++) {
    const side = i % 2 ? -1 : 1;
    const z = -10.4 + i * .51;
    const x = riverCenter(z) + side * (2.25 + i % 5 * .20);
    if (side < 0 && z > -1.3 && z < 1) continue;
    if (i % 2 === 0 || i % 5 === 0) {
      bloom(garden, x, z, .27 + i % 4 * .075, i);
      bloom(garden, x + side * .26, z + .19, .30 + i % 3 * .075, i + 1);
    }
    for (let blade = -1; blade <= 1; blade++) {
      mesh(bladeGeometry, bladeMaterials[(i + blade + 3) % 3], x + blade * .039, .009, z,
        .085, .31 + (i + blade + 3) % 3 * .074, .17, garden).rotation.y = blade * 2.05 + i;
    }
  }
  // Pale strokes and lily pads follow the river, leaving the fishing area open.
  const waterMarks = Array.from({ length: 20 }, (_, i) => {
    const z = -13.2 + i * 1.16;
    const x = riverCenter(z) + 1.3 * Math.sin(i * 2.41);
    const glint = mesh(round, matte(i % 3 ? 0x9ecabb : 0xc4ded0), x, riverLevel + .015, z,
      .09 + i % 3 * .021, .009, .24 + i % 4 * .085, garden);
    glint.name = 'River glint';
    return { glint, x, z };
  });
  const padGeometry = new THREE.CylinderGeometry(.285, .25, .035, 9, 1, false, .37, Math.PI * 1.85);
  for (const [i, z] of [-7.6, -6.9, -4.1, 3.7, 4.55, 5.11, 7.0].entries()) {
    const x = riverCenter(z) + (i % 2 ? -1.32 : 1.32);
    mesh(padGeometry, greens[i % 3], x, riverLevel + .026, z, 1 + i % 2 * .33, 1, .83, garden).rotation.y = i * .9;
    if (i % 2 === 0) {
      for (let p = 0; p < 6; p++) {
        const a = p * Math.PI / 3;
        mesh(facet, petals[1], x + .064 * Math.sin(a), riverLevel + .091, z + .064 * Math.cos(a), .047, .061, .05, garden);
      }
      mesh(round, pollen, x, riverLevel + .115, z, .055, .041, .052, garden);
    }
  }
  const mist = addGroup(THREE, garden, 'Distant morning clouds');
  for (let i = 0; i < 11; i++) {
    mesh(round, matte(i % 3 ? 0xe3eddd : 0xd4e4d9), -25 + i * 5.6, 11.1 + Math.sin(i * 2.14) * 1.68,
      -30 - i % 3 * 4.5, 4.35, 1.03 + i % 3 * .21, 1.63, mist);
  }

  const butterflies = [0xf9c66a, 0xd5a2d6, 0xf0b2a1].map((color, i) => {
    const insect = addGroup(THREE, flowers, 'Flower butterfly');
    mesh(round, matte(0x5d473c), 0, 0, 0, .02, .017, .071, insect);
    const wings = [-1, 1].map(side => {
      const wing = addGroup(THREE, insect, 'Butterfly wing');
      for (const [z, scale] of [[-.044, .76], [.035, 1]]) {
        mesh(round, matte(color), side * .073 * scale, 0, z, .079 * scale, .018, .063 * scale, wing);
        mesh(round, petals[3], side * .099 * scale, .016, z, .026 * scale, .01, .024 * scale, wing);
      }
      return wing;
    });
    return { insect, wings, i };
  });

  const crab = addGroup(THREE, garden, 'Pebble-juggling crab', .27, 0, 3.42, .15);
  const shell = matte(0xb76547), clawMat = matte(0xd38857), dark = matte(0x4d4237);
  mesh(round, shell, 0, .12, 0, .181, .109, .124, crab);
  for (const side of [-1, 1]) {
    mesh(round, petals[3], side * .070, .221, .061, .034, .039, .029, crab);
    mesh(round, dark, side * .073, .229, .082, .016, .017, .012, crab);
    for (let leg = 0; leg < 3; leg++) {
      mesh(box, shell, side * .153, .062, -.073 + leg * .057, .139, .026, .031, crab).rotation.z = -side * .35;
    }
  }
  const claws = [-1, 1].map(side => {
    const claw = addGroup(THREE, crab, 'Crab claw', side * .163, .142, .089);
    mesh(round, clawMat, side * .042, 0, .044, .079, .049, .065, claw);
    mesh(facet, clawMat, side * .089, .01, .094, .061, .035, .061, claw);
    return claw;
  });
  const pebbles = [0xc7a18a, 0x9ca899, 0xe0bc88].map((color, i) => {
    const stone = mesh(facet, matte(color), -.115 + i * .10, .18, .16, .052, .043, .046, crab);
    stone.name = 'Juggling pebble';
    return stone;
  });

  const perchX = 4.86, perchZ = -.61;
  const perch = addGroup(THREE, garden, 'Kingfisher branch', perchX, 0, perchZ);
  mesh(box, matte(0x805a42), -.04, .37, 0, .09, .78, .09, perch).rotation.z = -.20;
  mesh(box, matte(0x9e7351), -.14, .72, 0, .47, .07, .078, perch).rotation.z = -.11;
  const bird = addGroup(THREE, perch, 'Kingfisher', -.14, .78, 0, -1.14);
  const blue = matte(0x3c8597), orange = matte(0xd68a50);
  mesh(round, blue, 0, .109, -.015, .104, .141, .146, bird);
  mesh(round, orange, 0, .101, .074, .086, .116, .087, bird);
  mesh(round, blue, 0, .248, .068, .097, .092, .102, bird);
  mesh(facet, dark, 0, .226, .203, .038, .032, .112, bird);
  mesh(facet, blue, 0, .071, -.151, .055, .056, .115, bird);
  for (const side of [-1, 1]) mesh(round, dark, side * .083, .267, .114, .024, .021, .019, bird);
  const reed = addGroup(THREE, bird, 'Kingfisher’s mistaken catch', 0, .22, .254, 0);
  mesh(box, greens[1], 0, 0, .041, .039, .034, .238, reed).rotation.z = -.55;
  mesh(facet, greens[2], 0, 0, .155, .085, .024, .117, reed).rotation.z = -.55;
  const splash = mesh(new THREE.RingGeometry(.87, 1, 22).rotateX(-Math.PI / 2),
    matte(0xc2dfd5), perchX - .99, riverLevel + .018, perchZ + .28, 1, 1, 1, garden);
  splash.name = 'Kingfisher splash';

  const flutter = createActionClock(2.4), juggle = createActionClock(2.3), dive = createActionClock(2.48);
  let time = 0;
  function update(dt) {
    time += reducedMotion() ? 0 : dt;
    const flutterTime = flutter.update(dt), juggleTime = juggle.update(dt), diveTime = dive.update(dt);
    mist.position.x = .81 * Math.sin(time * .086);
    waterMarks.forEach(({ glint, x, z }, i) => {
      glint.position.x = x + .055 * Math.sin(time * .95 + i);
      glint.position.z = z + .105 * Math.sin(time * 1.07 + i * 1.21);
    });
    for (const { insect, wings, i } of butterflies) {
      const excitement = hold(flutterTime, [0, 1.59], .66);
      const angle = i * 2.09 + time * .72 + 4.4 * smooth(span(flutterTime, [0, 2.4])) * excitement;
      const radius = .42 + excitement * .38;
      insect.position.set(Math.cos(angle) * radius, .49 + i * .11 + .08 * Math.sin(time * 2.1 + i) + .41 * excitement,
        Math.sin(angle) * radius * .72);
      insect.rotation.y = i * .75 + .25 * Math.sin(angle);
      wings.forEach((wing, index) => { wing.rotation.z = (index ? 1 : -1) * .23 * Math.sin(time * 22 + i); });
    }
    pebbles.forEach((stone, i) => {
      const lift = hold(juggleTime, [i * .18, 1.52 + i * .12], .39);
      const phase = Math.max(0, juggleTime) * 7.3 - i * 1.86;
      stone.position.set(-.115 + i * .10 + .17 * lift * Math.sin(phase),
        .18 + (.16 + .39 * Math.abs(Math.sin(phase))) * lift, .16 + .09 * lift);
    });
    claws.forEach((claw, i) => {
      claw.rotation.z = (i ? 1 : -1) * .49 * hold(juggleTime, [0, 1.64], .52)
        * Math.sin(Math.max(0, juggleTime) * 7.3 + i * Math.PI);
    });
    const plunge = hold(diveTime, [0, .65], .65);
    bird.position.set(-.14 - .84 * plunge, .78 + (riverLevel - .79) * plunge, .27 * plunge);
    bird.rotation.x = .60 * plunge - .30 * hold(diveTime, [1.31, 1.74], .33);
    reed.visible = diveTime > .84;
    reed.rotation.y = .55 * hold(diveTime, [1.34, 1.77], .35) * Math.sin(diveTime * 13);
    const spread = span(diveTime, [.57, 1.42]);
    splash.visible = spread >= 0 && spread <= 1;
    const size = .13 + .46 * smooth(spread);
    splash.scale.set(size, 1, size);
    if (dive.passed(.56)) sound('splash');
  }
  function target(id, object, radius, y, action, cue) {
    return { id, object, hit: createHitBox(THREE, object, { radius, y }),
      onTap() { if (!action.active) { action.start(); sound(cue); } } };
  }
  return {
    targets: [
      target('butterfly-flowers', flowers, .64, .34, flutter, 'flutter'),
      target('juggling-crab', crab, .38, .20, juggle, 'pebbles'),
      target('kingfisher', perch, .44, .71, dive, 'kingfisher'),
    ],
    update,
    reset() { time = 0; flutter.reset(); juggle.reset(); dive.reset(); },
  };
}
