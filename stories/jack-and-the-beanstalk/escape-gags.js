import { closeUpPlan } from '../../core/close-ups.js';
import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { hash2, pickTone } from '../../core/terrain.js';
import { reactiveProp } from './farm-activities.js';
import { paintEyes, paintPart } from './kitchen-gags.js';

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

export const SINGING_CLOSE_UPS = Object.freeze({
  'flour-thief': closeUpPlan({ look: [-4.1, 1, .78], angle: -.12, distance: 3.1, height: .9, arrive: 1.4, back: 1.5 }),
  'saluting-cutlery': closeUpPlan({ look: [4.17, 1, .75], angle: -.25, distance: 3.2, height: 1.1, arrive: 1.5, back: 1.6 }),
  'plate-balancing': closeUpPlan({ look: [-3.43, 1.1, -2.21], angle: -.5, distance: 3.2, height: 1.5, arrive: 1.6, back: 1.7 }),
  'escape-door': closeUpPlan({ look: [8.9, 1.75, -1.75], angle: -1, distance: 4.6, height: 1.1, arrive: 1.8, back: 1.9 }),
});

export function createSingingGags(context) {
  return gagYard(context, 'Quiet kitchen jokes', ({ THREE, box, round, facet, group, prop }) => {
    const paint = (name, parent, draw) => paintPart(THREE, name, parent, draw), ring = (radius, tube) => new THREE.TorusGeometry(radius, tube, 6, 18).rotateX(Math.PI / 2);
    const CLOTH = 0xcdb389, WOOD = 0x8b6551, PALE = 0xa97c5c, DARK = 0x5a4240, SILVER = 0xb4bcc8, FLOUR = 0xf6ead4;
    const sack = group('Flour sack surprise', -4.1, 0, .78);
    paint('Sack', sack, add => {
      add(new THREE.LatheGeometry([[0, 0], [.4, .01], [.5, .16], [.48, .5], [.37, .76], [.39, .86], [.31, .84], [.28, .7]].map(([r, y]) => new THREE.Vector2(r, y)), 18), (x, y, z) => pickTone([CLOTH, 0xd8c09a, 0xc4a77c], hash2(Math.round(Math.atan2(x, z) * 3), Math.round(y * 9))), [0, 0, 0], [1, 1, .84]);
      add(round, FLOUR, [0, .74, 0], [.3, .07, .25]); add(ring(.385, .03), 0xe2cda6, [0, .855, 0], [1, 1, .84]);
      for (const k of [-1, 0, 1]) add(round, 0xb96f4a, [k * .1, .4 + (k ? 0 : .05), .405], [.035, .09, .02], [0, 0, k * .5]); add(box, 0xb96f4a, [0, .26, .41], [.02, .18, .015]);
      for (let k = 0; k < 7; k++) add(round, FLOUR, [Math.sin(k * 2.2) * .56, .015, Math.cos(k * 2.2) * .5], [.1, .02, .08]);
    });
    const potato = group('Flour thief', 0, .69, .08, sack);
    paint('Potato', potato, add => {
      add(new THREE.IcosahedronGeometry(1, 2), (x, y) => (y > .55 ? FLOUR : pickTone([0xc8935d, 0xbd8650, 0xd3a26c], hash2(Math.round(x * 5), Math.round(y * 5)))), [0, 0, 0], [.2, .25, .18]);
      paintEyes(add, round, .07, .07, .15, .038); add(round, DARK, [0, -.05, .172], [.04, .03, .017]); add(round, 0xe58a7c, [0, -.062, .18], [.024, .013, .013]);
      for (const side of [-1, 1]) { add(round, 0xe59c80, [side * .12, .005, .145], [.03, .02, .016]); add(round, 0xc8935d, [side * .2, -.04, .05], [.06, .035, .035], [0, 0, side * .7]); }
      add(round, 0x8fae57, [.03, .27, 0], [.035, .06, .02], [0, 0, -.5]); add(round, 0x8fae57, [-.035, .265, 0], [.03, .05, .02], [0, 0, .6]);
    });
    const sackTap = prop('flour-thief', sack, .73, .42, 'flourThief', (_weight, t) => {
      const peek = hold(t, [.10, .72], .2);
      potato.visible = peek > .06;
      potato.position.y = .69 + .47 * peek;
      potato.rotation.y = .59 * peek * Math.sin(t * 13);
    });

    const drawer = group('Cutlery drill drawer', 4.17, 0, .31);
    paint('Chest of drawers', drawer, add => {
      add(box, WOOD, [0, .6, 0], [1.03, 1.1, .85]); add(box, PALE, [0, 1.18, 0], [1.14, .07, .96]); add(box, DARK, [0, .87, .43], [.95, .36, .02]);
      add(box, PALE, [0, .4, .435], [.93, .42, .05]); add(ring(.06, .016), 0xe9c068, [0, .4, .475], [1, 1, 1], [Math.PI / 2, 0, 0]);
      for (const x of [-.44, .44]) for (const z of [-.34, .34]) add(round, DARK, [x, .05, z], [.08, .07, .08]);
      add(box, 0xa9504a, [0, 1.222, 0], [.5, .012, .98]); for (const k of [-2, -1, 0, 1, 2]) add(box, 0xf1e2c0, [k * .1, 1.224, .49], [.02, .02, .04]);
    });
    const tray = group('Sliding cutlery tray', 0, .79, .34, drawer);
    paint('Tray', tray, add => { add(box, WOOD, [0, 0, 0], [.94, .07, .7]); add(box, PALE, [0, .1, .358], [.93, .34, .07]); add(ring(.06, .016), 0xe9c068, [0, .1, .4], [1, 1, 1], [Math.PI / 2, 0, 0]); add(box, 0x8d5a58, [0, .04, -.02], [.86, .012, .62]); });
    const tools = [-1, 0, 1].map((side, i) => {
      const utensil = group('Saluting utensil', side * .26, .062, .14, tray);
      paint('Utensil', utensil, add => {
        add(box, SILVER, [0, 0, -.12], [.04, .035, .28]); add(round, SILVER, [0, 0, .03], [.032, .024, .045]);
        if (i === 1) { add(round, SILVER, [0, .008, -.344], [.085, .03, .115]); add(round, 0xd9dee6, [0, .024, -.344], [.06, .022, .085]); } else { add(box, SILVER, [0, .005, -.27], [.14, .026, .05]); for (const x of [-.05, 0, .05]) add(box, SILVER, [x, .008, -.35], [.022, .022, .16]); }
        for (const x of [-.02, .02]) add(round, DARK, [x * (i === 1 ? 1.4 : 1.6), .038, i === 1 ? -.35 : -.27], [.011, .01, .014]);
      });
      return utensil;
    });
    const drawerTap = prop('saluting-cutlery', drawer, .97, .49, 'cutlerySalute', (_weight, t) => {
      tray.position.z = .34 + .49 * hold(t, [.04, .76], .19);
      tools.forEach((utensil, i) => { utensil.rotation.x = .92 * hold(t, [.21 + i * .055, .63 + i * .067], .17); });
    });

    const bowl = group('Dish stack', -3.43, 0, -2.21);
    paint('Dish stand', bowl, add => { for (const x of [-.38, .38]) for (const z of [-.3, .3]) add(box, WOOD, [x, .41, z], [.09, .82, .09]); add(box, PALE, [0, .84, 0], [.95, .08, .78]); add(box, WOOD, [0, .3, 0], [.8, .05, .64]); add(round, 0x7c9fa6, [-.18, .45, 0], [.17, .14, .17]); add(round, 0xc9805f, [.2, .42, .05], [.13, .11, .13]); });
    const dishes = [0xb99caa, 0x8dacaa, 0xd0ad83, 0xc78975].map((color, i) => {
      const dish = group('Wobbly plate', 0, .9 + i * .105, 0, bowl), r = .36 - i * .019;
      paint('Plate', dish, add => { add(new THREE.CylinderGeometry(r, r - .1, .07, 18), color, [0, 0, 0]); add(ring(r - .005, .018), 0xf3e6ca, [0, .036, 0]); for (let k = 0; k < 8; k++) add(round, 0xf3e6ca, [Math.sin(k * .785) * (r - .03), .005, Math.cos(k * .785) * (r - .03)], [.022, .018, .022]); if (i === 3) { add(facet, 0xf1c552, [.06, .08, .05], [.08, .06, .07]); add(round, 0xd9604f, [-.1, .085, 0], [.06, .06, .06]); } });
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

export const DESCENT_CLOSE_UPS = Object.freeze({
  'golden-hen': closeUpPlan({ look: [.75, 1.2, 1.15], angle: -.2, distance: 3.4, height: 1, arrive: 1.5, back: 1.6 }),
  'seed-parachutes': closeUpPlan({ look: [3.81, .9, -1.11], angle: -.1, distance: 3.9, height: 1.2, arrive: 1.5, back: 1.6 }),
  'acorn-elevator': closeUpPlan({ look: [-3.53, .85, 2.12], angle: .1, distance: 3.3, height: .9, arrive: 1.5, back: 1.6 }),
  'hopping-stones': closeUpPlan({ look: [3.47, .4, 2.93], angle: .05, distance: 3.1, height: 1.1, arrive: 1.3, back: 1.4 }),
});

export function createDescentGags(context) {
  return gagYard(context, 'Beanstalk yard jokes', ({ THREE, box, round, facet, group, prop }) => {
    const paint = (name, parent, draw) => paintPart(THREE, name, parent, draw), dome = new THREE.SphereGeometry(1, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2);
    const GREEN = 0x83b04a, LIME = 0xb9d668, SEED = 0xd7ae62, RED = 0xc9604f, PALE = 0xf6e9bd, DARK = 0x5d493d, WOOD = 0x9c6b4b;
    const leaf = group('Parachute leaf', 3.81, .22, -1.11);
    paint('Leaf', leaf, add => {
      add(new THREE.SphereGeometry(1, 16, 8), (x, _y, z) => (Math.abs(z) < .1 || Math.abs((x * 5 + Math.abs(z) * 3) % 1) < .16 ? LIME : GREEN), [0, .05, 0], [.64, .07, .34]);
      add(new THREE.ConeGeometry(1, 1, 7), GREEN, [-.7, .06, 0], [.12, .22, .05], [0, 0, 1.57]); add(box, 0x6f9a3c, [.72, .02, 0], [.3, .04, .04], [0, 0, -.25]);
      for (const k of [-1, 0, 1]) add(round, 0xcfeaf0, [k * .3, .125, .18 * (k || .9)], [.03, .024, .03]);
    });
    const parachutes = [-1, 0, 1].map((side, i) => {
      const chute = group('Parachute seed', side * .22, .12, 0, leaf);
      const silk = group('Seed parachute canopy', 0, .31, 0, chute), tone = [0xf0b24e, RED, 0x7fb0c4][i];
      paint('Canopy', silk, add => {
        add(dome, (x, _y, z) => (Math.floor((Math.atan2(x, z) + Math.PI) / (Math.PI / 4)) % 2 ? tone : PALE), [0, .03, 0], [.23, .16, .23]);
        for (let k = 0; k < 4; k++) { const a = k * 1.571 + .6; add(box, PALE, [Math.sin(a) * .1, -.1, Math.cos(a) * .1], [.008, .27, .008], [-Math.cos(a) * .68, 0, Math.sin(a) * .68]); }
      });
      paint('Seed', chute, add => { add(round, SEED, [0, 0, 0], [.08, .1, .065]); add(round, WOOD, [0, .075, 0], [.055, .035, .05]); paintEyes(add, round, .028, .02, .053, .018); add(round, DARK, [0, -.025, .062], [.016, .009, .008]); });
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
    paint('Lift post', elevator, add => {
      add(new THREE.CylinderGeometry(.34, .4, .2, 10), WOOD, [0, .1, 0]); add(new THREE.CylinderGeometry(.3, .3, .02, 14), 0xd9b184, [0, .205, 0]); for (const r of [.1, .2]) add(new THREE.TorusGeometry(r, .008, 4, 16), 0xb98a5c, [0, .218, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
      for (const x of [-.34, .34]) { add(box, WOOD, [x, .95, 0], [.05, 1.9, .05]); add(round, GREEN, [x, 1.2, .03], [.08, .03, .06], [0, 0, x]); } add(box, WOOD, [0, 1.9, 0], [.8, .06, .07]); add(new THREE.TorusGeometry(.07, .022, 6, 14), 0xe9c068, [0, 1.83, 0]);
    });
    const cabin = group('Acorn cabin', 0, .4, 0, elevator);
    paint('Acorn', cabin, add => { add(new THREE.SphereGeometry(1, 16, 10), (x, y) => (Math.abs(x) < .1 && y < .5 ? 0xe5c27a : SEED), [0, 0, 0], [.25, .29, .24]); add(new THREE.ConeGeometry(.05, .08, 8), DARK, [0, -.3, 0], [1, 1, 1], [Math.PI, 0, 0]); add(round, 0xfff3cf, [0, .02, .225], [.07, .08, .02]); });
    const hatch = group('Acorn hatch', 0, .127, 0, cabin);
    paint('Acorn cap', hatch, add => { add(dome, (x, y, z) => pickTone([WOOD, 0xad7a56, 0x8a5c3e], hash2(Math.round(Math.atan2(x, z) * 4), Math.round(y * 6))), [0, -.02, 0], [.29, .17, .28]); add(box, DARK, [.026, .18, 0], [.045, .1, .045], [0, 0, -.38]); });
    const bug = group('Acorn lift passenger', 0, .12, .092, cabin);
    paint('Ladybird', bug, add => { add(round, RED, [0, .05, 0], [.11, .11, .085]); add(round, DARK, [0, .13, .03], [.07, .055, .06]); for (const side of [-1, 1]) { add(round, DARK, [side * .06, .07, .06], [.02, .022, .016]); add(box, DARK, [side * .04, .2, .03], [.008, .06, .008], [0, 0, -side * .4]); add(round, DARK, [side * .053, .23, .03], [.014, .014, .014]); } paintEyes(add, round, .03, .14, .082, .018); });
    const acornTap = prop('acorn-elevator', elevator, .46, .41, 'acornLift', (_weight, t) => {
      const lift = hold(t, [.1, .64], .24), peek = hold(t, [.34, .63], .16);
      cabin.position.y = .4 + .88 * lift;
      hatch.position.y = .127 + .21 * peek;
      bug.position.y = .12 + .14 * peek;
      bug.visible = peek > .03;
    });

    const rocks = group('Skipping stones in dry grass', 3.47, 0, 2.93);
    paint('Dry grass', rocks, add => { for (let k = 0; k < 22; k++) { const a = k * 2.4, far = .45 + .35 * hash2(k, 1); add(new THREE.ConeGeometry(.02, .2 + .14 * hash2(k, 2), 4), pickTone([0xd6bf72, 0xb9b45a, 0xe2cf8c], hash2(k, 3)), [Math.cos(a) * far * 1.3, .1, Math.sin(a) * far * .8], [1, 1, 1], [.4 * hash2(k, 4) - .2, 0, .5 * hash2(k, 5) - .25]); } });
    const stepping = [-1, 0, 1].map((side, i) => {
      const stone = group('Hopping stone', side * .39, .11, i % 2 * .11, rocks), tone = [0x9a998a, 0xb3ae9d, 0x94a79b][i];
      paint('Stone', stone, add => { add(new THREE.IcosahedronGeometry(1, 1), tone, [0, 0, 0], [.2, .13, .18], [0, i, 0]); add(facet, 0x8fb35c, [-.06, .1, -.05], [.09, .04, .08]); paintEyes(add, round, .05, .035, .15, .026); add(round, DARK, [0, -.025, .172], [.026, .012, .01]); for (const x of [-1, 1]) add(round, 0xe0a694, [x * .1, -.01, .145], [.022, .014, .012]); });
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
