import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { reactiveProp } from './farm-activities.js';

function gagYard(context, name, build) {
  const { THREE, scene, kit, sound } = context;
  const root = addGroup(THREE, scene, name);
  const group = (name, x, y, z, parent = root) => addGroup(THREE, parent, name, x, y, z);
  const prop = (id, object, y, radius, cue, pose) => reactiveProp(id, object,
    createHitBox(THREE, object, { y, radius }), () => sound(cue), pose, () => pose(0, 0));
  const props = build({ THREE, ...kit, group, prop });
  return {
    props,
    update(dt, settled) { root.visible = settled; for (const target of props) target.update(dt); },
    reset() { for (const target of props) target.reset(); },
  };
}

export function createSingingGags(context) {
  return gagYard(context, 'Quiet kitchen jokes', ({ THREE, mesh, matte, box, round, facet, group, prop }) => {
    const cloth = matte(0xc3a884), wood = matte(0x8b6551), dark = matte(0x5a4240);
    const silver = matte(0xa5adba), flour = matte(0xf0e2cb), brown = matte(0xc8935d);
    const sack = group('Flour sack surprise', -4.1, 0, .78);
    mesh(round, cloth, 0, .45, 0, .47, .51, .38, sack);
    mesh(round, dark, 0, .85, 0, .37, .084, .29, sack);
    mesh(new THREE.TorusGeometry(.34, .067, 6, 14), cloth, 0, .854, 0, 1, .83, 1, sack).rotation.x = Math.PI / 2;
    const potato = group('Flour thief', 0, .69, .08, sack);
    mesh(round, brown, 0, 0, 0, .20, .25, .18, potato);
    mesh(round, flour, 0, .192, 0, .19, .092, .17, potato);
    for (const x of [-.073, .073]) mesh(round, dark, x, .066, .16, .029, .035, .018, potato);
    mesh(round, dark, 0, -.045, .172, .035, .025, .017, potato);
    const sackTap = prop('flour-thief', sack, .73, .42, 'flourThief', (_weight, t) => {
      const peek = hold(t, [.10, .72], .2);
      potato.visible = peek > .06;
      potato.position.y = .69 + .47 * peek;
      potato.rotation.y = .59 * peek * Math.sin(t * 13);
    });

    const drawer = group('Cutlery drill drawer', 4.17, 0, .31);
    mesh(box, wood, 0, .59, 0, 1.03, 1.18, .87, drawer);
    mesh(box, dark, 0, .87, .445, .92, .36, .035, drawer);
    const tray = group('Sliding cutlery tray', 0, .79, .34, drawer);
    mesh(box, wood, 0, 0, 0, .94, .11, .7, tray);
    mesh(box, wood, 0, .15, .358, .93, .30, .075, tray);
    mesh(box, silver, 0, .163, .404, .22, .049, .044, tray);
    const tools = [-1, 0, 1].map((side, i) => {
      const utensil = group('Saluting utensil', side * .26, .062, .14, tray);
      mesh(box, silver, 0, 0, -.129, .041, .042, .29, utensil);
      if (i === 1) mesh(round, silver, 0, .008, -.344, .074, .029, .10, utensil);
      else for (const x of [-.05, 0, .05]) mesh(box, silver, x, .014, -.341, .022, .022, .16, utensil);
      return utensil;
    });
    const drawerTap = prop('saluting-cutlery', drawer, .97, .49, 'cutlerySalute', (_weight, t) => {
      tray.position.z = .34 + .49 * hold(t, [.04, .76], .19);
      tools.forEach((utensil, i) => { utensil.rotation.x = .92 * hold(t, [.21 + i * .055, .63 + i * .067], .17); });
    });

    const bowl = group('Dish stack', -3.43, 0, -2.21);
    mesh(box, wood, 0, .44, 0, .91, .88, .75, bowl);
    const dishes = [0xb99caa, 0x8dacaa, 0xd0ad83, 0xc78975].map((color, i) => {
      const dish = group('Wobbly plate', 0, .9 + i * .105, 0, bowl);
      mesh(new THREE.CylinderGeometry(.36 - i * .019, .26 - i * .019, .094, 14), matte(color), 0, 0, 0, 1, 1, 1, dish);
      return dish;
    });
    const dishTap = prop('plate-balancing', bowl, 1.05, .48, 'dishWobble', (weight, t) => {
      dishes.forEach((dish, i) => {
        const wobble = weight * Math.sin(t * 18 - i * .64);
        dish.position.x = .10 * i * wobble;
        dish.rotation.z = .12 * (i + 1) * wobble;
      });
    });
    return [sackTap, drawerTap, dishTap];
  });
}

export function createDescentGags(context) {
  return gagYard(context, 'Beanstalk yard jokes', ({ THREE, mesh, matte, box, round, facet, group, prop }) => {
    const green = matte(0x83a946), pale = matte(0xeddda2), brown = matte(0x9c6b4b);
    const seed = matte(0xd7ae62), red = matte(0xb8594c), dark = matte(0x5d493d);
    const leaf = group('Parachute leaf', 3.81, .22, -1.11);
    mesh(round, green, 0, .06, 0, .56, .09, .29, leaf);
    const parachutes = [-1, 0, 1].map((side, i) => {
      const chute = group('Parachute seed', side * .22, .12, 0, leaf);
      const silk = group('Seed parachute canopy', 0, .31, 0, chute);
      mesh(round, i === 1 ? red : pale, 0, .083, 0, .2, .09, .18, silk);
      for (const sign of [-1, 1]) mesh(box, pale, sign * .07, -.071, 0, .015, .22, .015, silk).rotation.z = -sign * .24;
      mesh(round, seed, 0, 0, 0, .075, .095, .059, chute);
      return { chute, silk, side };
    });
    const parachuteTap = prop('seed-parachutes', leaf, .19, .48, 'seedChutes', (_weight, t) => {
      parachutes.forEach(({ chute, silk, side }, i) => {
        const p = span(t, [.07 + i * .068, .84 + i * .058]);
        const rise = smooth(span(p, [0, .32])), fall = smooth(span(p, [.32, 1]));
        chute.position.set(side * (.22 + .56 * rise * (1 - fall)), .12 + 1.44 * rise * (1 - fall), -.2 * rise * (1 - fall));
        silk.visible = p > .32 && p < .98;
      });
    });

    const elevator = group('Acorn lift', -3.53, 0, 2.12);
    mesh(box, brown, 0, .108, 0, .54, .21, .49, elevator);
    const cabin = group('Acorn cabin', 0, .4, 0, elevator);
    mesh(round, seed, 0, 0, 0, .25, .3, .24, cabin);
    const hatch = group('Acorn hatch', 0, .127, 0, cabin);
    mesh(round, brown, 0, 0, 0, .275, .138, .268, hatch);
    mesh(box, brown, .026, .144, 0, .058, .11, .06, hatch).rotation.z = -.38;
    const bug = group('Acorn lift passenger', 0, .12, .092, cabin);
    mesh(round, red, 0, .05, 0, .108, .107, .081, bug);
    for (const x of [-.042, .042]) mesh(round, dark, x, .077, .069, .021, .024, .016, bug);
    const acornTap = prop('acorn-elevator', elevator, .46, .41, 'acornLift', (_weight, t) => {
      const lift = hold(t, [.1, .64], .24), peek = hold(t, [.34, .63], .16);
      cabin.position.y = .4 + .88 * lift;
      hatch.position.y = .127 + .21 * peek;
      bug.position.y = .12 + .14 * peek;
      bug.visible = peek > .03;
    });

    const rocks = group('Skipping stones in dry grass', 3.47, 0, 2.93);
    const stepping = [-1, 0, 1].map((side, i) => {
      const stone = group('Hopping stone', side * .39, .11, i % 2 * .11, rocks);
      mesh(facet, matte([0x8e8d7d, 0xa5a192, 0x8c9e93][i]), 0, 0, 0, .27, .15, .25, stone);
      return stone;
    });
    const rocksTap = prop('hopping-stones', rocks, .18, .55, 'stoneHop', (_weight, t) => {
      stepping.forEach((stone, i) => {
        const leap = hold(t, [.07 + i * .149, .29 + i * .149], .19);
        stone.position.y = .11 + .53 * leap;
        stone.rotation.z = .19 * leap * (i % 2 ? -1 : 1);
      });
    });
    return [parachuteTap, acornTap, rocksTap];
  });
}
